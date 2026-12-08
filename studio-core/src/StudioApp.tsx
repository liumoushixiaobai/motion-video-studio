import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StudioAudioEngine } from '@core/audio-preview';
import { compileTimeline, resolveActiveSceneAt } from '@core/timeline';
import type {
  CompiledScene,
  LibraryBundle,
  MarkerTool,
  ResolvedSfxCue,
  StoryboardDocument,
  StoryboardScene,
  StudioCheckpoint,
  StudioMarker,
} from '@core/types';
import { TopBar, type RenderJobState } from './components/TopBar';
import { SceneInspectorSidebar } from './components/SceneInspectorSidebar';
import { StageCanvas, type PendingPinDraft, type StageTool } from './components/StageCanvas';
import { AiPinSidebar } from './components/AiPinSidebar';
import { TimelineDock } from './components/TimelineDock';
import { AddSceneModal } from './components/AddSceneModal';
import { ContactSheetModal } from './components/ContactSheetModal';

interface ProjectMeta {
  projectDir: string;
  slug: string;
  title: string;
  customScenes: Array<{ key: string; name: string; relPath: string }>;
  hasContactSheet?: boolean;
  contactSheetUrl?: string | null;
}

export function StudioApp() {
  const [project, setProject] = useState<ProjectMeta | null>(null);
  const [storyboard, setStoryboard] = useState<StoryboardDocument | null>(null);
  const [library, setLibrary] = useState<LibraryBundle | null>(null);
  const [markers, setMarkers] = useState<StudioMarker[]>([]);
  const [checkpoints, setCheckpoints] = useState<StudioCheckpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Playback & selection state
  const [currentT, setCurrentT] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  // Stage controls
  const [tool, setTool] = useState<StageTool>('select');
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [addSceneOpen, setAddSceneOpen] = useState(false);

  // Audio state
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [bgmLoaded, setBgmLoaded] = useState(false);
  const [sfxLoadedCount, setSfxLoadedCount] = useState(0);
  const [peaks, setPeaks] = useState<number[]>([]);

  // Contact sheet modal
  const [csModalOpen, setCsModalOpen] = useState(false);
  const [csLoading, setCsLoading] = useState(false);
  const [csImageUrl, setCsImageUrl] = useState<string | null>(null);
  const [csOutputPath, setCsOutputPath] = useState<string | null>(null);
  const [csError, setCsError] = useState<string | null>(null);

  // Render status & toast
  const [renderJob, setRenderJob] = useState<RenderJobState>({ state: 'idle' });
  const [toast, setToast] = useState<string | null>(null);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const audioRef = useRef<StudioAudioEngine | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const playStartPerfRef = useRef<number>(0);
  const playStartSecRef = useRef<number>(0);
  const pendingRpcRef = useRef(new Map<string, (payload: any) => void>());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  // Init WebAudio engine
  useEffect(() => {
    audioRef.current = new StudioAudioEngine();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Fetch initial project, storyboard, library, markers, checkpoints
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [projRes, sbRes, libRes, mkRes, cpRes] = await Promise.all([
          fetch('/api/project'),
          fetch('/api/storyboard'),
          fetch('/api/library'),
          fetch('/api/markers'),
          fetch('/api/checkpoints'),
        ]);
        const [proj, sb, lib, mk, cp] = await Promise.all([
          projRes.json(),
          sbRes.json(),
          libRes.json(),
          mkRes.json(),
          cpRes.json(),
        ]);
        if (!mounted) return;
        setProject(proj);
        setStoryboard(sb);
        setLibrary(lib);
        setMarkers(Array.isArray(mk?.markers) ? mk.markers : []);
        setCheckpoints(Array.isArray(cp?.checkpoints) ? cp.checkpoints : []);
        if (proj?.contactSheetUrl) setCsImageUrl(proj.contactSheetUrl);
        if (proj?.renderJob) setRenderJob(proj.renderJob);
        if (Array.isArray(sb?.scenes) && sb.scenes[0]?.id) {
          setSelectedSceneId(sb.scenes[0].id);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const timeline = useMemo(() => {
    if (!storyboard) return null;
    return compileTimeline(storyboard, {
      styleKits: library?.styleKits ?? [],
      uiStyles: library?.uiStyles ?? [],
      sfxById: library?.sfxById ?? {},
      sfxRoot: library?.sfxRoot,
    });
  }, [storyboard, library]);

  const activePacing = useMemo(() => {
    if (!storyboard?.pacingId || !library?.pacing?.length) return null;
    return library.pacing.find((p) => p.id === storyboard.pacingId) ?? null;
  }, [storyboard?.pacingId, library?.pacing]);

  const activeSceneAtPlayhead = useMemo(() => {
    if (!timeline) return null;
    return resolveActiveSceneAt(timeline, currentT).active;
  }, [timeline, currentT]);

  // Sync audio assets (BGM + compiled resolvedSfx) when storyboard/timeline changes
  useEffect(() => {
    if (!storyboard || !timeline || !audioRef.current) return;
    const bgmPath = storyboard.audio?.bgmPath || storyboard.audio?.bgm;
    const bgmStartSec =
      storyboard.audio?.bgmStartSec ?? storyboard.audio?.sliceStartSec ?? 0;

    let cancelled = false;
    void audioRef.current
      .syncAssets({
        bgmPath,
        bgmStartSec,
        bgmGainDb: storyboard.audio?.bgmGainDb ?? -3,
        sfxGainDb: storyboard.audio?.sfxGainDb ?? 0,
        durationSec: timeline.durationSec,
        resolvedSfx: timeline.resolvedSfx,
      })
      .then((status) => {
        if (cancelled) return;
        setBgmLoaded(status.bgmLoaded);
        setSfxLoadedCount(status.sfxLoadedCount);
        setPeaks(status.peaks);
      });

    return () => {
      cancelled = true;
    };
  }, [storyboard, timeline]);

  // Push messages to isolated Stage Player iframe
  const postToPlayer = useCallback((msg: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*');
  }, []);

  // Listen to Stage Player responses (PLAYER_READY, HIT_TEST_RESULT, CAPTURE_PNG_RESULT)
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'PLAYER_READY') {
        if (storyboard) {
          postToPlayer({ type: 'SET_STORYBOARD', storyboard });
        }
        postToPlayer({ type: 'SET_SAFE_ZONE', visible: showSafeZone });
        postToPlayer({ type: 'SEEK', t: currentT });
      } else if (
        (msg.type === 'HIT_TEST_RESULT' || msg.type === 'CAPTURE_PNG_RESULT') &&
        msg.requestId
      ) {
        const resolver = pendingRpcRef.current.get(msg.requestId);
        if (resolver) {
          pendingRpcRef.current.delete(msg.requestId);
          resolver(msg);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [storyboard, showSafeZone, currentT, postToPlayer]);

  // Persist storyboard with debounce + immediate iframe live refresh
  const commitStoryboard = useCallback(
    (nextDoc: StoryboardDocument, immediateDisk = false) => {
      setStoryboard(nextDoc);
      postToPlayer({ type: 'SET_STORYBOARD', storyboard: nextDoc });

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }

      const persist = async () => {
        setSaving(true);
        try {
          await fetch('/api/storyboard', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextDoc),
          });
        } finally {
          setSaving(false);
        }
      };

      if (immediateDisk) {
        void persist();
      } else {
        saveTimerRef.current = window.setTimeout(() => {
          void persist();
        }, 220);
      }
    },
    [postToPlayer]
  );

  // Seek helper
  const seekTo = useCallback(
    (t: number) => {
      const maxT = timeline?.durationSec ?? 10;
      const clamped = Math.max(0, Math.min(maxT, t));
      setCurrentT(clamped);
      playStartSecRef.current = clamped;
      playStartPerfRef.current = performance.now();
      audioRef.current?.seek(clamped);
      postToPlayer({ type: 'SEEK', t: clamped });
    },
    [timeline?.durationSec, postToPlayer]
  );

  // Playback loop
  const togglePlay = useCallback(() => {
    if (!timeline) return;
    if (isPlaying) {
      setIsPlaying(false);
      const stoppedAt = audioRef.current?.pause() ?? currentT;
      setCurrentT(stoppedAt);
      postToPlayer({ type: 'SEEK', t: stoppedAt });
    } else {
      const startSec = currentT >= timeline.durationSec - 0.04 ? 0 : currentT;
      playStartSecRef.current = startSec;
      playStartPerfRef.current = performance.now();
      audioRef.current?.setMuted(!audioEnabled);
      audioRef.current?.play(startSec);
      setIsPlaying(true);
    }
  }, [isPlaying, timeline, currentT, audioEnabled, postToPlayer]);

  useEffect(() => {
    if (!isPlaying || !timeline) return;
    let active = true;
    const tick = () => {
      if (!active) return;
      const elapsedPerf = (performance.now() - playStartPerfRef.current) / 1000;
      const nextT = audioEnabled && audioRef.current?.isPlaying()
        ? audioRef.current.getCurrentTime()
        : playStartSecRef.current + elapsedPerf;

      if (nextT >= timeline.durationSec) {
        setCurrentT(timeline.durationSec);
        postToPlayer({ type: 'SEEK', t: timeline.durationSec });
        audioRef.current?.pause();
        setIsPlaying(false);
        return;
      }

      setCurrentT(nextT);
      postToPlayer({ type: 'SEEK', t: nextT });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, timeline, audioEnabled, postToPlayer]);

  const stepFrame = useCallback(
    (delta: number) => {
      if (!timeline) return;
      if (isPlaying) {
        setIsPlaying(false);
        audioRef.current?.pause();
      }
      seekTo(currentT + delta / timeline.fps);
    },
    [timeline, isPlaying, currentT, seekTo]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFrame(e.shiftKey ? -10 : -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepFrame(e.shiftKey ? 10 : 1);
      } else if (e.key === 'm' || e.key === 'M') {
        setTool((cur) => (cur === 'point' ? 'select' : 'point'));
      } else if (e.key === 'Escape') {
        setTool('select');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, stepFrame]);

  // Toggle safe zone
  const handleToggleSafeZone = () => {
    setShowSafeZone((prev) => {
      const next = !prev;
      postToPlayer({ type: 'SET_SAFE_ZONE', visible: next });
      return next;
    });
  };

  // Toggle audio mute
  const handleToggleAudio = () => {
    setAudioEnabled((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(!next);
      return next;
    });
  };

  // Scene mutations
  const handleChangeStyleKit = (kitId: string) => {
    if (!storyboard) return;
    commitStoryboard({ ...storyboard, styleKitId: kitId }, true);
    const label = kitId.startsWith('style:')
      ? library?.uiStyles.find((s) => s.id === kitId.slice(6))?.name || kitId
      : library?.styleKits.find((k) => k.id === kitId)?.name || kitId;
    showToast(`已切换全片风格 → ${label}`);
  };

  const handleUpdateScene = useCallback(
    (sceneId: string, updater: (scene: StoryboardScene) => StoryboardScene) => {
      if (!storyboard) return;
      const nextScenes = storyboard.scenes.map((s) => (s.id === sceneId ? updater(s) : s));
      commitStoryboard({ ...storyboard, scenes: nextScenes });
    },
    [storyboard, commitStoryboard]
  );

  const handleResizeSceneDuration = useCallback(
    (scene: CompiledScene, nextDurationSec: number, commit: boolean) => {
      if (!storyboard || !timeline) return;
      const nextScenes = storyboard.scenes.map((raw) => {
        if (raw.id !== scene.id) return raw;
        if (scene.timing.mode === 'beats') {
          const beats = Math.max(0.5, Math.round((nextDurationSec / timeline.secPerBeat) * 2) / 2);
          return { ...raw, timing: { mode: 'beats' as const, count: beats } };
        }
        const dur = Math.max(0.3, Math.round(nextDurationSec * 10) / 10);
        return { ...raw, timing: { mode: 'seconds' as const, duration: dur } };
      });
      commitStoryboard({ ...storyboard, scenes: nextScenes }, commit);
    },
    [storyboard, timeline, commitStoryboard]
  );

  const handleAddScene = (entry: {
    type: string;
    title: string;
    themeRole?: 'primary' | 'accent' | 'secondary';
    l0Backdrop?: string;
    beats?: number;
    defaultProps?: Record<string, unknown>;
  }) => {
    if (!storyboard) return;
    const id = `scene-${String(storyboard.scenes.length + 1).padStart(2, '0')}-${Date.now().toString(36).slice(-3)}`;
    const newScene: StoryboardScene = {
      id,
      title: entry.title,
      type: entry.type,
      themeRole: entry.themeRole || 'primary',
      l0Backdrop: entry.l0Backdrop,
      timing: { mode: 'beats', count: entry.beats || 4 },
      transition: { type: 'cut', durationSec: 0 },
      props: entry.defaultProps || {},
      localSfx: [{ atLocalBeat: 0, role: 'pop', gainDb: -6, label: '入场弹出' }],
    };
    commitStoryboard({ ...storyboard, scenes: [...storyboard.scenes, newScene] }, true);
    setSelectedSceneId(id);
    showToast(`已添加分镜「${entry.title}」`);
  };

  const handleMoveScene = (sceneId: string, dir: -1 | 1) => {
    if (!storyboard) return;
    const idx = storyboard.scenes.findIndex((s) => s.id === sceneId);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= storyboard.scenes.length) return;
    const copy = [...storyboard.scenes];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commitStoryboard({ ...storyboard, scenes: copy }, true);
  };

  const handleDuplicateScene = (sceneId: string) => {
    if (!storyboard) return;
    const idx = storyboard.scenes.findIndex((s) => s.id === sceneId);
    if (idx === -1) return;
    const orig = storyboard.scenes[idx];
    const clone: StoryboardScene = {
      ...JSON.parse(JSON.stringify(orig)),
      id: `${orig.id}-copy-${Date.now().toString(36).slice(-3)}`,
      title: `${orig.title || orig.id} 副本`,
    };
    const copy = [...storyboard.scenes];
    copy.splice(idx + 1, 0, clone);
    commitStoryboard({ ...storyboard, scenes: copy }, true);
    setSelectedSceneId(clone.id);
  };

  const handleDeleteScene = (sceneId: string) => {
    if (!storyboard || storyboard.scenes.length <= 1) return;
    const nextScenes = storyboard.scenes.filter((s) => s.id !== sceneId);
    commitStoryboard({ ...storyboard, scenes: nextScenes }, true);
    if (selectedSceneId === sceneId) {
      setSelectedSceneId(nextScenes[0]?.id ?? null);
    }
  };

  // Player RPC helpers for AI Pin creation
  const requestHitTest = useCallback(
    (x: number, y: number) =>
      new Promise<{
        componentHint: string;
        sceneId: string;
        sceneTitle: string;
        sceneType: string;
        globalT: number;
        localT: number;
      }>((resolve) => {
        const requestId = `hit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const fallback = {
          componentHint: activeSceneAtPlayhead?.type || 'stage',
          sceneId: activeSceneAtPlayhead?.id || 'scene-01',
          sceneTitle: activeSceneAtPlayhead?.title || '',
          sceneType: activeSceneAtPlayhead?.type || '',
          globalT: currentT,
          localT: activeSceneAtPlayhead ? Math.max(0, currentT - activeSceneAtPlayhead.startSec) : 0,
        };
        const timer = window.setTimeout(() => {
          pendingRpcRef.current.delete(requestId);
          resolve(fallback);
        }, 1200);
        pendingRpcRef.current.set(requestId, (msg) => {
          window.clearTimeout(timer);
          resolve(msg.result || fallback);
        });
        postToPlayer({ type: 'HIT_TEST', requestId, x, y });
      }),
    [activeSceneAtPlayhead, currentT, postToPlayer]
  );

  const captureAnnotatedPng = useCallback(
    (annotation: {
      tool: MarkerTool;
      number: number;
      x: number;
      y: number;
      w?: number;
      h?: number;
      points?: Array<{ x: number; y: number }>;
    }) =>
      new Promise<string>((resolve) => {
        const requestId = `cap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const timer = window.setTimeout(() => {
          pendingRpcRef.current.delete(requestId);
          resolve('');
        }, 4500);
        pendingRpcRef.current.set(requestId, (msg) => {
          window.clearTimeout(timer);
          resolve(typeof msg.dataUrl === 'string' ? msg.dataUrl : '');
        });
        postToPlayer({ type: 'CAPTURE_PNG', requestId, annotation });
      }),
    [postToPlayer]
  );

  // Markers CRUD
  const nextMarkerNumber = useMemo(
    () => markers.reduce((acc, m) => Math.max(acc, Number(m.number) || 0), 0) + 1,
    [markers]
  );

  const handleCreateMarker = async (draft: PendingPinDraft, note: string) => {
    const resp = await fetch('/api/markers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool: draft.tool,
        sceneId: draft.sceneId,
        sceneTitle: draft.sceneTitle,
        sceneType: draft.sceneType,
        globalT: draft.globalT,
        localT: draft.localT,
        componentHint: draft.componentHint,
        x: draft.x,
        y: draft.y,
        w: draft.w,
        h: draft.h,
        points: draft.points,
        note,
        screenshotDataUrl: draft.screenshotDataUrl,
      }),
    });
    const data = await resp.json();
    if (data.ok && Array.isArray(data.markers)) {
      setMarkers(data.markers);
      if (data.marker?.id) setSelectedMarkerId(data.marker.id);
      showToast(`已保存标注 #${String(data.marker.number).padStart(2, '0')} 并截图至 .studio/markers/`);
    }
  };

  const handleUpdateMarker = async (
    id: string,
    patch: { note?: string; status?: 'open' | 'resolved' }
  ) => {
    setMarkers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    const resp = await fetch(`/api/markers/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await resp.json();
    if (data.ok && Array.isArray(data.markers)) {
      setMarkers(data.markers);
    }
  };

  const handleDeleteMarker = async (id: string) => {
    const resp = await fetch(`/api/markers/${encodeURIComponent(id)}`, { method: 'DELETE' });
    const data = await resp.json();
    if (data.ok && Array.isArray(data.markers)) {
      setMarkers(data.markers);
      if (selectedMarkerId === id) setSelectedMarkerId(null);
    }
  };

  // Checkpoints CRUD
  const handleCreateCheckpoint = async (label: string) => {
    const resp = await fetch('/api/checkpoints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    const data = await resp.json();
    if (data.ok && Array.isArray(data.checkpoints)) {
      setCheckpoints(data.checkpoints);
      showToast(`已保存快照「${data.checkpoint.label}」`);
    }
  };

  const handleRestoreCheckpoint = async (id: string) => {
    const resp = await fetch(`/api/checkpoints/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    });
    const data = await resp.json();
    if (data.ok && data.storyboard) {
      setStoryboard(data.storyboard);
      postToPlayer({ type: 'SET_STORYBOARD', storyboard: data.storyboard });
      showToast('已一键回滚至选定快照');
    }
  };

  // Contact sheet generation
  const handleGenerateContactSheet = async () => {
    setCsModalOpen(true);
    setCsLoading(true);
    setCsError(null);
    try {
      const resp = await fetch('/api/contact-sheet', { method: 'POST' });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || '生成失败');
      }
      setCsImageUrl(data.url);
      setCsOutputPath(data.outputPath);
    } catch (err) {
      setCsError(err instanceof Error ? err.message : String(err));
    } finally {
      setCsLoading(false);
    }
  };

  // Render MP4 + live status polling
  const handleStartRender = async () => {
    if (!storyboard) return;
    const resp = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fps: storyboard.canvas?.fps || 60 }),
    });
    const data = await resp.json();
    if (data.status) {
      setRenderJob(data.status);
      showToast('已启动 60fps 并行无损渲染导出…');
    } else if (!resp.ok) {
      showToast(data.error || '启动导出失败');
    }
  };

  useEffect(() => {
    if (renderJob.state !== 'running') return;
    const timer = window.setInterval(async () => {
      try {
        const resp = await fetch('/api/render/status');
        const status: RenderJobState = await resp.json();
        setRenderJob(status);
        if (status.state === 'done') {
          showToast(`✓ 导出完成: ${status.outputPath || '成片.mp4'}`);
        } else if (status.state === 'error') {
          showToast(`导出失败: ${status.error || '未知错误'}`);
        }
      } catch {
        // ignore transient poll errors
      }
    }, 750);
    return () => window.clearInterval(timer);
  }, [renderJob.state, showToast]);

  const handleAuditionSfx = (cue: ResolvedSfxCue) => {
    audioRef.current?.previewSfx(cue.absPath, cue.gainDb);
  };

  if (loading || !storyboard || !timeline) {
    return (
      <div className="w-screen h-screen bg-[#F5F5F7] flex items-center justify-center">
        <div className="apple-panel rounded-[20px] px-7 py-5 text-[13px] font-medium text-[#6E6E73]">
          正在启动 Apple Silver-White Video Studio…
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden bg-[#F5F5F7] text-[#1D1D1F]">
      {/* 1. Top Frosted Bar */}
      <TopBar
        title={storyboard.title || project?.title || '未命名视频工程'}
        width={timeline.width}
        height={timeline.height}
        fps={timeline.fps}
        bpm={timeline.bpm}
        durationSec={timeline.durationSec}
        sceneCount={timeline.scenes.length}
        saving={saving}
        styleKitId={storyboard.styleKitId}
        styleKits={library?.styleKits ?? []}
        uiStyles={library?.uiStyles ?? []}
        pacing={activePacing}
        contactSheetLoading={csLoading}
        renderJob={renderJob}
        onChangeStyleKit={handleChangeStyleKit}
        onGenerateContactSheet={() => void handleGenerateContactSheet()}
        onStartRender={() => void handleStartRender()}
      />

      {/* 2-4. Main 3-Column Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Sidebar: 分镜与参数 */}
        <SceneInspectorSidebar
          scenes={timeline.scenes}
          selectedSceneId={selectedSceneId || activeSceneAtPlayhead?.id || null}
          bpm={timeline.bpm}
          uiStyles={library?.uiStyles ?? []}
          onSelectScene={(sceneId, jumpToStart) => {
            setSelectedSceneId(sceneId);
            if (jumpToStart) {
              const target = timeline.scenes.find((s) => s.id === sceneId);
              if (target) seekTo(target.startSec + 0.01);
            }
          }}
          onOpenAddScene={() => setAddSceneOpen(true)}
          onMoveScene={handleMoveScene}
          onDuplicateScene={handleDuplicateScene}
          onDeleteScene={handleDeleteScene}
          onUpdateScene={handleUpdateScene}
        />

        {/* Center Stage: 9:16 Crisp Viewport + Floating Frosted Toolbar + AI Pin Overlay */}
        <StageCanvas
          iframeRef={iframeRef}
          width={timeline.width}
          height={timeline.height}
          activeSceneId={activeSceneAtPlayhead?.id ?? null}
          markers={markers}
          selectedMarkerId={selectedMarkerId}
          tool={tool}
          showSafeZone={showSafeZone}
          onChangeTool={setTool}
          onToggleSafeZone={handleToggleSafeZone}
          onSelectMarker={(m) => {
            setSelectedMarkerId(m.id);
            setSelectedSceneId(m.sceneId);
            seekTo(m.globalT);
          }}
          onRequestHitTest={requestHitTest}
          onCaptureAnnotatedPng={captureAnnotatedPng}
          onCreateMarker={handleCreateMarker}
          nextMarkerNumber={nextMarkerNumber}
        />

        {/* Right Sidebar: AI 精准微调 + Checkpoints */}
        <AiPinSidebar
          projectDir={project?.projectDir || ''}
          markers={markers}
          selectedMarkerId={selectedMarkerId}
          checkpoints={checkpoints}
          onSelectMarker={(m) => {
            setSelectedMarkerId(m.id);
            setSelectedSceneId(m.sceneId);
            seekTo(m.globalT);
          }}
          onUpdateMarker={(id, patch) => void handleUpdateMarker(id, patch)}
          onDeleteMarker={(id) => void handleDeleteMarker(id)}
          onCreateCheckpoint={handleCreateCheckpoint}
          onRestoreCheckpoint={handleRestoreCheckpoint}
        />
      </div>

      {/* 5. Bottom Timeline Dock */}
      <TimelineDock
        timeline={timeline}
        currentT={currentT}
        isPlaying={isPlaying}
        selectedSceneId={selectedSceneId || activeSceneAtPlayhead?.id || null}
        audioEnabled={audioEnabled}
        bgmLoaded={bgmLoaded}
        sfxLoadedCount={sfxLoadedCount}
        peaks={peaks}
        onTogglePlay={togglePlay}
        onSeek={seekTo}
        onStepFrame={stepFrame}
        onToggleAudio={handleToggleAudio}
        onSelectScene={setSelectedSceneId}
        onResizeSceneDuration={handleResizeSceneDuration}
        onAuditionSfx={handleAuditionSfx}
      />

      {/* Modals */}
      <AddSceneModal
        open={addSceneOpen}
        customScenes={project?.customScenes ?? []}
        onClose={() => setAddSceneOpen(false)}
        onAddScene={handleAddScene}
      />

      <ContactSheetModal
        open={csModalOpen}
        imageUrl={csImageUrl}
        outputPath={csOutputPath}
        loading={csLoading}
        error={csError}
        onClose={() => setCsModalOpen(false)}
        onRegenerate={() => void handleGenerateContactSheet()}
      />

      {/* Subtle Apple Toast Pill */}
      {toast && (
        <div className="fixed bottom-[236px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full apple-float text-[12px] font-medium text-[#1D1D1F]">
          {toast}
        </div>
      )}
    </div>
  );
}
