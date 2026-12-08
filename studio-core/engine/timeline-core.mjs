// Pure ESM deterministic timeline compiler shared by Browser Studio/Player AND Node CLI.
// Zero Node-only imports so Vite bundles it cleanly in browser AND Node runs it directly.

const DEFAULT_SFX_ROOT = '';

const VALID_TRANSITIONS = new Set([
  'cut',
  'flash-cut',
  'zoom-punch',
  'zoom-through',
  'whip-pan-up',
  'whip-pan-down',
  'whip-pan-left',
  'whip-pan-right',
  'diagonal-slash',
  'split-curtain-v',
  'split-curtain-h',
  'spin-whip',
  'perspective-flip',
  'shutter-blinds',
  'fade-blur',
  'iris-wipe',
]);

const DEFAULT_TRANSITION_DUR = {
  cut: 0,
  'flash-cut': 0.24,
  'zoom-punch': 0.34,
  'zoom-through': 0.42,
  'whip-pan-up': 0.34,
  'whip-pan-down': 0.34,
  'whip-pan-left': 0.34,
  'whip-pan-right': 0.34,
  'diagonal-slash': 0.38,
  'split-curtain-v': 0.42,
  'split-curtain-h': 0.42,
  'spin-whip': 0.42,
  'perspective-flip': 0.46,
  'shutter-blinds': 0.44,
  'fade-blur': 0.42,
  'iris-wipe': 0.44,
};

export function parseSrtTime(ts) {
  const m = String(ts || '')
    .trim()
    .match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return (
    Number(m[1]) * 3600 +
    Number(m[2]) * 60 +
    Number(m[3]) +
    Number(m[4].padEnd(3, '0').slice(0, 3)) / 1000
  );
}

export function parseSrt(srtText) {
  if (!srtText || typeof srtText !== 'string') return [];
  const normalized = srtText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const blocks = normalized.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;
    const id = timeLineIdx > 0 && /^\d+$/.test(lines[0]) ? Number(lines[0]) : cues.length + 1;
    const [rawStart, rawEnd] = lines[timeLineIdx].split('-->').map((s) => s.trim());
    const startSec = parseSrtTime(rawStart);
    const endSec = parseSrtTime(rawEnd);
    const text = lines.slice(timeLineIdx + 1).join('\n');
    if (endSec > startSec && text) {
      cues.push({ id, startSec, endSec, text });
    }
  }
  return cues;
}

function normalizeTransition(spec) {
  if (!spec) return { type: 'cut', durationSec: 0 };
  if (typeof spec === 'string') {
    const type = VALID_TRANSITIONS.has(spec) ? spec : 'cut';
    return { type, durationSec: DEFAULT_TRANSITION_DUR[type] ?? 0 };
  }
  const type = VALID_TRANSITIONS.has(spec.type) ? spec.type : 'cut';
  const rawDur =
    typeof spec.durationSec === 'number'
      ? spec.durationSec
      : typeof spec.durSec === 'number'
        ? spec.durSec
        : undefined;
  const durationSec =
    typeof rawDur === 'number' && rawDur >= 0
      ? rawDur
      : DEFAULT_TRANSITION_DUR[type] ?? 0;
  return { type, durationSec };
}

function normalizeTiming(scene) {
  if (scene.timing && typeof scene.timing === 'object') {
    if (scene.timing.mode === 'beats') {
      const count = Math.max(0.25, Number(scene.timing.count) || 4);
      return { mode: 'beats', count };
    }
    if (scene.timing.mode === 'seconds') {
      const duration = Math.max(0.2, Number(scene.timing.duration) || 2.5);
      return { mode: 'seconds', duration };
    }
    if (scene.timing.mode === 'srt') {
      return {
        mode: 'srt',
        cueIds: Array.isArray(scene.timing.cueIds) ? scene.timing.cueIds : undefined,
        startSec: typeof scene.timing.startSec === 'number' ? scene.timing.startSec : undefined,
        endSec: typeof scene.timing.endSec === 'number' ? scene.timing.endSec : undefined,
        duration: typeof scene.timing.duration === 'number' ? scene.timing.duration : undefined,
      };
    }
  }
  if (typeof scene.beats === 'number' && scene.beats > 0) {
    return { mode: 'beats', count: scene.beats };
  }
  if (typeof scene.durationSec === 'number' && scene.durationSec > 0) {
    return { mode: 'seconds', duration: scene.durationSec };
  }
  return { mode: 'beats', count: 4 };
}

function resolveTimingDurationSec(timing, secPerBeat, srtCues) {
  if (timing.mode === 'beats') {
    return Math.max(0.2, timing.count * secPerBeat);
  }
  if (timing.mode === 'seconds') {
    return Math.max(0.2, timing.duration);
  }
  if (timing.mode === 'srt') {
    if (Array.isArray(timing.cueIds) && timing.cueIds.length && srtCues.length) {
      const matched = srtCues.filter((c) => timing.cueIds.includes(c.id));
      if (matched.length) {
        const minStart = Math.min(...matched.map((c) => c.startSec));
        const maxEnd = Math.max(...matched.map((c) => c.endSec));
        if (maxEnd > minStart) return Math.max(0.2, maxEnd - minStart);
      }
    }
    if (typeof timing.startSec === 'number' && typeof timing.endSec === 'number' && timing.endSec > timing.startSec) {
      return Math.max(0.2, timing.endSec - timing.startSec);
    }
    if (typeof timing.duration === 'number' && timing.duration > 0) {
      return Math.max(0.2, timing.duration);
    }
    return Math.max(0.2, 4 * secPerBeat);
  }
  return Math.max(0.2, 4 * secPerBeat);
}

function joinPosix(base, rel) {
  const cleanBase = String(base || DEFAULT_SFX_ROOT).replace(/\/+$/, '');
  const cleanRel = String(rel || '').replace(/^\/+/, '');
  return `${cleanBase}/${cleanRel}`;
}

/**
 * Compile storyboard.json into deterministic absolute scene slices, resolved SFX cues,
 * chapter markers, and QA contact sheet shots.
 */
export function compileTimeline(doc, options = {}) {
  const {
    styleKits = [],
    uiStyles = [],
    sfxById = {},
    sfxRoot = DEFAULT_SFX_ROOT,
    srtCues = [],
  } = options;

  const fps = Math.max(1, Number(doc?.canvas?.fps) || 60);
  const width = Math.max(100, Number(doc?.canvas?.width) || 1080);
  const height = Math.max(100, Number(doc?.canvas?.height) || 1920);
  const bpm = Math.max(30, Number(doc?.audio?.bpm) || 120);
  const secPerBeat = 60 / bpm;
  const beatOffsetSec = Number(doc?.audio?.beatOffsetSec) || 0;

  const rawKitId = String(doc?.styleKitId || '');
  const directUiStyleId = rawKitId.startsWith('style:')
    ? rawKitId.slice('style:'.length)
    : rawKitId.startsWith('ui-')
      ? rawKitId
      : null;
  const directUiStyle = directUiStyleId
    ? uiStyles.find((s) => s.id === directUiStyleId) || null
    : null;

  const activeKit =
    styleKits.find((k) => k.id === rawKitId) ||
    styleKits[0] ||
    null;
  const sfxPalette = directUiStyle?.recommendedSfx || activeKit?.sfxPalette || {
    whoosh: 'sfx-whoosh-fast-soft',
    pop: 'sfx-pop-medium-bubble',
    impact: 'sfx-impact-deep-soft',
    click: 'sfx-click-button-soft',
    data: 'sfx-data-bar-grow',
  };

  const parsedSrt =
    srtCues.length > 0
      ? srtCues
      : doc?.subtitles?.srtContent
        ? parseSrt(doc.subtitles.srtContent)
        : [];

  const rawScenes = Array.isArray(doc?.scenes) ? doc.scenes : [];
  const compiledScenes = [];
  const resolvedSfx = [];
  const chapters = [];
  const contactSheetShots = [];

  let cursorSec = 0;
  let cursorBeat = 0;

  rawScenes.forEach((rawScene, index) => {
    const id = rawScene.id || `scene-${String(index + 1).padStart(2, '0')}`;
    const title = rawScene.title || rawScene.name || `分镜 ${index + 1}`;
    const chapterTitle = rawScene.chapter || `Act ${Math.floor(index / 2) + 1}`;
    const timing = normalizeTiming(rawScene);
    const durationSec = Number(resolveTimingDurationSec(timing, secPerBeat, parsedSrt).toFixed(4));
    const startSec = Number(cursorSec.toFixed(4));
    const endSec = Number((startSec + durationSec).toFixed(4));
    const beatCount = Number((durationSec / secPerBeat).toFixed(4));
    const startBeat = Number(cursorBeat.toFixed(4));
    const endBeat = Number((startBeat + beatCount).toFixed(4));
    const themeRole =
      rawScene.themeRole === 'accent' || rawScene.themeRole === 'secondary'
        ? rawScene.themeRole
        : 'primary';

    const transitionIn = normalizeTransition(rawScene.transition);
    const localSfx = Array.isArray(rawScene.localSfx) ? rawScene.localSfx : [];

    const compiledScene = {
      index,
      id,
      title,
      chapter: chapterTitle,
      type: rawScene.type || 'hero-kinetic-title',
      themeRole,
      uiStyleIdOverride: rawScene.uiStyleId,
      l0Backdrop: rawScene.l0Backdrop,
      l0Props: rawScene.l0Props && typeof rawScene.l0Props === 'object' ? rawScene.l0Props : {},
      timing,
      startSec,
      endSec,
      durationSec,
      startBeat,
      endBeat,
      beatCount,
      transitionIn,
      props: rawScene.props && typeof rawScene.props === 'object' ? rawScene.props : {},
      localSfx,
      raw: rawScene,
    };
    compiledScenes.push(compiledScene);

    // Chapter grouping
    const prevChapter = chapters[chapters.length - 1];
    if (prevChapter && prevChapter.title === chapterTitle) {
      prevChapter.endSec = endSec;
      prevChapter.sceneIds.push(id);
    } else {
      chapters.push({
        index: chapters.length,
        title: chapterTitle,
        startSec,
        endSec,
        sceneIds: [id],
      });
    }

    // Contact sheet start / mid / end timestamps
    const edgePad = Math.min(0.18, durationSec * 0.15);
    const startShotT = Number(Math.min(endSec, startSec + edgePad).toFixed(3));
    const midShotT = Number((startSec + durationSec * 0.5).toFixed(3));
    const endShotT = Number(Math.max(startSec, endSec - edgePad).toFixed(3));

    contactSheetShots.push(
      {
        sceneIndex: index,
        sceneId: id,
        sceneTitle: title,
        slot: 'start',
        t: startShotT,
        localT: Number((startShotT - startSec).toFixed(3)),
        label: `#${String(index + 1).padStart(2, '0')} ${title} · START (${startShotT.toFixed(2)}s)`,
      },
      {
        sceneIndex: index,
        sceneId: id,
        sceneTitle: title,
        slot: 'mid',
        t: midShotT,
        localT: Number((midShotT - startSec).toFixed(3)),
        label: `#${String(index + 1).padStart(2, '0')} ${title} · MID (${midShotT.toFixed(2)}s)`,
      },
      {
        sceneIndex: index,
        sceneId: id,
        sceneTitle: title,
        slot: 'end',
        t: endShotT,
        localT: Number((endShotT - startSec).toFixed(3)),
        label: `#${String(index + 1).padStart(2, '0')} ${title} · END (${endShotT.toFixed(2)}s)`,
      }
    );

    // Resolve localSfx into absolute timeline SFX cues
    localSfx.forEach((cue, cueIdx) => {
      if (!cue || typeof cue !== 'object') return;
      let localSec = 0;
      if (typeof cue.atLocalSec === 'number') {
        localSec = cue.atLocalSec;
      } else if (typeof cue.atLocalBeat === 'number') {
        localSec = cue.atLocalBeat * secPerBeat;
      }
      localSec = Math.max(0, Math.min(durationSec, localSec));

      const role = cue.role || 'pop';
      const resolvedSfxId = cue.sfxId || sfxPalette[role] || sfxPalette.pop || 'sfx-pop-medium-bubble';
      const catalogEntry = sfxById[resolvedSfxId];

      let fileRel = cue.file || catalogEntry?.fileRel || '';
      if (!fileRel && resolvedSfxId) {
        const stem = resolvedSfxId.replace(/^sfx-/, '');
        fileRel = `sfx/${stem}.wav`;
      }
      const absPath = fileRel.startsWith('/') ? fileRel : joinPosix(sfxRoot, fileRel);
      const syncOffsetSec = Number(catalogEntry?.syncHint?.at) || 0;
      const atSec = Number(Math.max(0, startSec + localSec - syncOffsetSec).toFixed(4));
      const gainDb = typeof cue.gainDb === 'number' ? cue.gainDb : -6;

      resolvedSfx.push({
        id: cue.id || `${id}-sfx-${cueIdx + 1}`,
        sceneId: id,
        sceneIndex: index,
        atSec,
        localSec: Number(localSec.toFixed(4)),
        role,
        sfxId: resolvedSfxId,
        fileRel,
        absPath,
        gainDb,
        syncOffsetSec,
        label: cue.label || cue.note || catalogEntry?.name || role,
      });
    });

    cursorSec = endSec;
    cursorBeat = endBeat;
  });

  resolvedSfx.sort((a, b) => a.atSec - b.atSec);

  const durationSec = Number(cursorSec.toFixed(4));
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const totalBeats = Number((durationSec / secPerBeat).toFixed(4));

  return {
    fps,
    bpm,
    secPerBeat,
    beatOffsetSec,
    width,
    height,
    durationSec,
    totalFrames,
    totalBeats,
    scenes: compiledScenes,
    resolvedSfx,
    chapters,
    contactSheetShots,
  };
}

/**
 * Find the active compiled scene at time t, plus optional incoming/outgoing transition state.
 */
export function resolveActiveSceneAt(timeline, t) {
  const scenes = timeline?.scenes || [];
  if (!scenes.length) {
    return { active: null, previous: null, transitionProgress: 1 };
  }
  const clamped = Math.max(0, Math.min(timeline.durationSec, t));
  let idx = scenes.findIndex((s) => clamped >= s.startSec && clamped < s.endSec);
  if (idx === -1) {
    idx = clamped >= timeline.durationSec ? scenes.length - 1 : 0;
  }
  const active = scenes[idx];
  const previous = idx > 0 ? scenes[idx - 1] : null;
  const localT = Math.max(0, clamped - active.startSec);
  const transDur = active.transitionIn?.durationSec || 0;
  const transitionProgress =
    previous && transDur > 0 && localT < transDur
      ? Math.max(0, Math.min(1, localT / transDur))
      : 1;

  return { active, previous, transitionProgress };
}

/**
 * Sample deterministic audio/pacing energy [0..1] at global time t.
 */
export function sampleEnergyAt(doc, timeline, t, pacingTemplate = null) {
  const curve = doc?.audio?.energyCurve;
  if (Array.isArray(curve) && curve.length > 0) {
    const win = Number(doc.audio.energyWindowSec) || 0.25;
    const fIdx = Math.max(0, t / win);
    const i0 = Math.min(curve.length - 1, Math.floor(fIdx));
    const i1 = Math.min(curve.length - 1, i0 + 1);
    const frac = fIdx - i0;
    return Math.max(0, Math.min(1, curve[i0] * (1 - frac) + curve[i1] * frac));
  }
  if (pacingTemplate && Array.isArray(pacingTemplate.segments) && pacingTemplate.segments.length) {
    const totalSegSec = pacingTemplate.segments.reduce((acc, s) => acc + (Number(s.sec) || 1), 0);
    const scaledT = timeline.durationSec > 0 ? (t / timeline.durationSec) * totalSegSec : 0;
    let acc = 0;
    for (const seg of pacingTemplate.segments) {
      const segDur = Number(seg.sec) || 1;
      if (scaledT <= acc + segDur) {
        return Math.max(0, Math.min(1, Number(seg.energy) || 0.65));
      }
      acc += segDur;
    }
  }
  // Fallback subtle beat-synced musical energy wave
  const beat = (t * (timeline?.bpm || 120)) / 60;
  return 0.55 + 0.25 * Math.exp(-((beat % 1) * 4));
}
