import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { toPng } from 'html-to-image';
import { computeSceneClockState, SceneClockProvider } from '@core/clock';
import { resolveStyleTokens, SceneThemeSurface } from '@core/theme';
import { compileTimeline, parseSrt, resolveActiveSceneAt, sampleEnergyAt } from '@core/timeline';
import { SceneTransitionComposer } from '@core/transitions';
import { SafeZoneOverlay, SubtitleOverlay } from '@core/captions';
import type {
  CompiledScene,
  CompiledTimeline,
  LibraryBundle,
  MarkerTool,
  SrtCue,
  StoryboardDocument,
} from '@core/types';
import { BACKDROP_MAP, SCENE_MAP } from '@kit/registry';
import { CUSTOM_SCENE_LOADERS, PROJECT_DIR } from 'virtual:project-custom-scenes';

interface SeekOptions {
  isExporting?: boolean;
  transparent?: boolean;
  showSafeZone?: boolean;
  isolateSceneId?: string | null;
}

interface HitTestResult {
  componentHint: string;
  rect: { x: number; y: number; w: number; h: number } | null;
  sceneId: string;
  sceneTitle: string;
  sceneType: string;
  globalT: number;
  localT: number;
}

interface AnnotationDrawSpec {
  tool: MarkerTool;
  number: number;
  x: number;
  y: number;
  w?: number;
  h?: number;
  points?: Array<{ x: number; y: number }>;
}

declare global {
  interface Window {
    __seek?: (t: number, opts?: SeekOptions) => Promise<void>;
    __getTimelineMeta?: () => Record<string, unknown>;
    __hitTest?: (normX: number, normY: number) => HitTestResult;
    __captureAnnotatedPng?: (annotation?: AnnotationDrawSpec) => Promise<string>;
  }
}

class SceneErrorBoundary extends Component<
  { sceneId: string; children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { sceneId: string; children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { sceneId: string }) {
    if (prevProps.sceneId !== this.props.sceneId && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="w-full h-full flex items-center justify-center p-14 bg-[#F5F5F7] text-[#1D1D1F]">
          <div className="max-w-[820px] w-full rounded-[28px] bg-white border border-black/10 p-10 shadow-xl">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] text-[22px] font-semibold mb-4">
              Scene Render Error · {this.props.sceneId}
            </div>
            <pre className="text-[22px] font-mono text-[#6E6E73] whitespace-pre-wrap break-words leading-relaxed">
              {this.state.error.message}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function FallbackMissingScene({ scene }: { scene: CompiledScene }) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-16 text-center"
      data-ui-id={`missing-scene-${scene.id}`}
    >
      <div className="rounded-[28px] bg-white/85 backdrop-blur-xl border border-black/10 px-12 py-10 shadow-lg max-w-[820px]">
        <div className="text-[24px] font-mono uppercase tracking-widest text-[#86868B] mb-3">
          {scene.type}
        </div>
        <div className="text-[48px] font-bold tracking-tight text-[#1D1D1F] mb-3">
          {scene.title}
        </div>
        <div className="text-[26px] text-[#6E6E73]">
          未在 @kit/registry 或自定义 scenes/ 中找到该组件
        </div>
      </div>
    </div>
  );
}

function extractComponentFromModule(mod: Record<string, unknown> | null | undefined): React.ComponentType<any> | null {
  if (!mod) return null;
  if (typeof mod.default === 'function') return mod.default as React.ComponentType<any>;
  for (const val of Object.values(mod)) {
    if (typeof val === 'function') return val as React.ComponentType<any>;
  }
  return null;
}

function drawAnnotationOnCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ann: AnnotationDrawSpec
) {
  const red = '#FF3B30';
  const badgeText = `#${String(ann.number).padStart(2, '0')}`;
  ctx.save();

  if (ann.tool === 'box' && ann.w && ann.h) {
    const bx = ann.x * w;
    const by = ann.y * h;
    const bw = ann.w * w;
    const bh = ann.h * h;
    ctx.fillStyle = 'rgba(255, 59, 48, 0.14)';
    ctx.strokeStyle = red;
    ctx.lineWidth = Math.max(3, w * 0.005);
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    // Badge on top-left corner of box
    const badgeW = Math.max(46, w * 0.085);
    const badgeH = Math.max(26, w * 0.048);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.roundRect(bx, Math.max(6, by - badgeH - 6), badgeW, badgeH, badgeH / 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(badgeH * 0.56)}px -apple-system, "SF Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + badgeW / 2, Math.max(6, by - badgeH - 6) + badgeH / 2);
  } else if (ann.tool === 'freehand' && ann.points && ann.points.length > 1) {
    ctx.strokeStyle = red;
    ctx.lineWidth = Math.max(4, w * 0.007);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ann.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * w, pt.y * h);
      else ctx.lineTo(pt.x * w, pt.y * h);
    });
    ctx.stroke();

    const first = ann.points[0];
    const r = Math.max(16, w * 0.028);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.arc(first.x * w, first.y * h, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(r * 0.9)}px -apple-system, "SF Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, first.x * w, first.y * h);
  } else {
    const px = ann.x * w;
    const py = ann.y * h;
    const outerR = Math.max(20, w * 0.036);
    ctx.fillStyle = 'rgba(255, 59, 48, 0.22)';
    ctx.beginPath();
    ctx.arc(px, py, outerR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = red;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(3, w * 0.005);
    ctx.beginPath();
    ctx.arc(px, py, outerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(outerR * 0.85)}px -apple-system, "SF Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, px, py);
  }
  ctx.restore();
}

export function PlayerApp() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const initialExport = params.get('export') === '1';
  const initialTransparent = params.get('transparent') === '1';
  const useSnapshot = params.get('snapshot') === '1';

  const [storyboard, setStoryboard] = useState<StoryboardDocument | null>(null);
  const [library, setLibrary] = useState<LibraryBundle | null>(null);
  const [srtCues, setSrtCues] = useState<SrtCue[]>([]);
  const [customMap, setCustomMap] = useState<Record<string, React.ComponentType<any>>>({});

  const [globalT, setGlobalT] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(initialExport);
  const [transparent, setTransparent] = useState<boolean>(initialTransparent);
  const [showSafeZone, setShowSafeZone] = useState<boolean>(false);
  const [isolateSceneId, setIsolateSceneId] = useState<string | null>(null);
  const [ready, setReady] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pendingCustomLoadsRef = useRef<Promise<void>>(Promise.resolve());
  const sentReadyRef = useRef(false);
  const fontsReadyRef = useRef(false);

  const loadCustomScenesForDoc = useCallback(async (doc: StoryboardDocument) => {
    const customTypes = Array.from(
      new Set(
        (doc.scenes || [])
          .map((s) => s.type)
          .filter((t) => typeof t === 'string' && t.startsWith('custom:'))
      )
    );
    if (!customTypes.length) return;

    const loadedEntries: Array<[string, React.ComponentType<any>]> = [];
    await Promise.all(
      customTypes.map(async (sceneType) => {
        const rel = sceneType.slice('custom:'.length).trim();
        const loader =
          CUSTOM_SCENE_LOADERS[sceneType] ||
          CUSTOM_SCENE_LOADERS[rel] ||
          CUSTOM_SCENE_LOADERS[rel.replace(/^\.\/scenes\//, '').replace(/\.(tsx|ts|jsx|js)$/, '')];

        try {
          let mod: Record<string, unknown> | null = null;
          if (loader) {
            mod = await loader();
          } else if (PROJECT_DIR) {
            const cleanRel = rel.replace(/^\.\//, '');
            const absFsUrl = `/@fs${PROJECT_DIR}/${cleanRel}`;
            mod = (await import(/* @vite-ignore */ absFsUrl)) as Record<string, unknown>;
          }
          const comp = extractComponentFromModule(mod);
          if (comp) {
            loadedEntries.push([sceneType, comp]);
          }
        } catch (err) {
          console.error(`[Player] Failed to load custom scene ${sceneType}:`, err);
        }
      })
    );

    if (loadedEntries.length > 0) {
      setCustomMap((prev) => {
        const next = { ...prev };
        for (const [k, comp] of loadedEntries) next[k] = comp;
        return next;
      });
    }
  }, []);

  const loadSrtForDoc = useCallback(async (doc: StoryboardDocument) => {
    if (doc.subtitles?.srtContent) {
      setSrtCues(parseSrt(doc.subtitles.srtContent));
      return;
    }
    const srtPath = doc.subtitles?.srtPath || doc.audio?.srtPath;
    if (!srtPath) {
      setSrtCues([]);
      return;
    }
    try {
      const resp = await fetch(`/api/file?path=${encodeURIComponent(srtPath)}`);
      if (resp.ok) {
        const text = await resp.text();
        setSrtCues(parseSrt(text));
      }
    } catch {
      setSrtCues([]);
    }
  }, []);

  const fetchInitialData = useCallback(async () => {
    const sbUrl = useSnapshot ? '/api/storyboard?snapshot=1' : '/api/storyboard';
    const [sbRes, libRes] = await Promise.all([
      fetch(sbUrl),
      fetch('/api/library'),
    ]);
    const sb: StoryboardDocument = await sbRes.json();
    const lib: LibraryBundle = await libRes.json();

    const customPromise = loadCustomScenesForDoc(sb);
    pendingCustomLoadsRef.current = customPromise;
    await Promise.all([customPromise, loadSrtForDoc(sb)]);

    setLibrary(lib);
    setStoryboard(sb);
    setReady(true);
  }, [loadCustomScenesForDoc, loadSrtForDoc]);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  const timeline: CompiledTimeline | null = useMemo(() => {
    if (!storyboard) return null;
    return compileTimeline(storyboard, {
      styleKits: library?.styleKits ?? [],
      uiStyles: library?.uiStyles ?? [],
      sfxById: library?.sfxById ?? {},
      sfxRoot: library?.sfxRoot,
      srtCues,
    });
  }, [storyboard, library, srtCues]);

  const activePacing = useMemo(() => {
    if (!storyboard?.pacingId || !library?.pacing?.length) return null;
    return library.pacing.find((p) => p.id === storyboard.pacingId) ?? null;
  }, [storyboard?.pacingId, library?.pacing]);

  const stateRef = useRef({
    storyboard,
    timeline,
    globalT,
  });
  stateRef.current = { storyboard, timeline, globalT };

  // Render helper for a single compiled scene at a specific globalT
  const renderCompiledScene = useCallback(
    (scene: CompiledScene, targetGlobalT: number, forceTransparent: boolean) => {
      if (!storyboard || !timeline) return null;
      const energy = sampleEnergyAt(storyboard, timeline, targetGlobalT, activePacing);
      const clock = computeSceneClockState({
        globalT: targetGlobalT,
        sceneStartSec: scene.startSec,
        sceneDurationSec: scene.durationSec,
        fps: timeline.fps,
        bpm: timeline.bpm,
        beatOffsetSec: timeline.beatOffsetSec,
        energy,
        width: timeline.width,
        height: timeline.height,
        isExporting,
      });

      const tokens = resolveStyleTokens({
        styleKitId: storyboard.styleKitId,
        role: scene.themeRole,
        uiStyleIdOverride: scene.uiStyleIdOverride,
        styleKits: library?.styleKits,
        uiStyles: library?.uiStyles,
      });

      const BackdropComp =
        !forceTransparent && scene.l0Backdrop ? BACKDROP_MAP[scene.l0Backdrop] : null;
      const SceneComp = scene.type.startsWith('custom:')
        ? customMap[scene.type]
        : SCENE_MAP[scene.type];

      return (
        <SceneClockProvider value={clock}>
          <SceneThemeSurface tokens={tokens} transparent={forceTransparent}>
            {/* L0 Deterministic 60fps Canvas / Ambient Backdrop */}
            {BackdropComp && (
              <div className="absolute inset-0 z-0 pointer-events-none">
                <BackdropComp {...scene.l0Props} />
              </div>
            )}

            {/* L1 Deterministic React + Tailwind UI Scene */}
            <div className="relative z-10 w-full h-full">
              <SceneErrorBoundary sceneId={scene.id}>
                {SceneComp ? (
                  <SceneComp {...scene.props} scene={scene} />
                ) : (
                  <FallbackMissingScene scene={scene} />
                )}
              </SceneErrorBoundary>
            </div>
          </SceneThemeSurface>
        </SceneClockProvider>
      );
    },
    [storyboard, timeline, activePacing, isExporting, library?.styleKits, library?.uiStyles, customMap]
  );

  // Expose deterministic window.__seek / __getTimelineMeta / __hitTest / __captureAnnotatedPng
  useEffect(() => {
    window.__seek = async (t: number, opts?: SeekOptions) => {
      await pendingCustomLoadsRef.current;
      flushSync(() => {
        setGlobalT(Math.max(0, Number(t) || 0));
        if (opts && typeof opts.isExporting === 'boolean') setIsExporting(opts.isExporting);
        if (opts && typeof opts.transparent === 'boolean') setTransparent(opts.transparent);
        if (opts && typeof opts.showSafeZone === 'boolean') setShowSafeZone(opts.showSafeZone);
        if (opts && opts.isolateSceneId !== undefined) setIsolateSceneId(opts.isolateSceneId);
      });
      if (!fontsReadyRef.current && document.fonts && document.fonts.ready) {
        await document.fonts.ready;
        fontsReadyRef.current = true;
      }
      // Wait for any newly mounted <img> elements inside stageRef (e.g. real painting artworks) to load & decode
      const stageNode = stageRef.current;
      if (stageNode) {
        const imgs = Array.from(stageNode.querySelectorAll('img'));
        const pendingImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0);
        if (pendingImgs.length > 0) {
          await Promise.race([
            Promise.all(
              pendingImgs.map(
                (img) =>
                  new Promise<void>((resolve) => {
                    if (img.complete && img.naturalWidth > 0) {
                      resolve();
                      return;
                    }
                    const finish = () => {
                      img.removeEventListener('load', finish);
                      img.removeEventListener('error', finish);
                      if (typeof img.decode === 'function') {
                        img.decode().catch(() => undefined).finally(() => resolve());
                      } else {
                        resolve();
                      }
                    };
                    img.addEventListener('load', finish, { once: true });
                    img.addEventListener('error', finish, { once: true });
                  })
              )
            ),
            new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
          ]);
        }
      }
      if (opts?.isExporting || initialExport) {
        // L0 canvases paint synchronously in useLayoutEffect during flushSync;
        // yield one micro-paint tick with a hard 16ms safety cap so backgrounded headless tabs can never deadlock.
        await new Promise<void>((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          const timer = window.setTimeout(done, 16);
          requestAnimationFrame(() => {
            window.clearTimeout(timer);
            done();
          });
        });
      } else {
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
      }
    };

    window.__getTimelineMeta = () => {
      const { storyboard: sb, timeline: tl, globalT: curT } = stateRef.current;
      if (!sb || !tl) return { ready: false };
      const { active } = resolveActiveSceneAt(tl, curT);
      return {
        ready: true,
        title: sb.title,
        styleKitId: sb.styleKitId,
        pacingId: sb.pacingId,
        width: tl.width,
        height: tl.height,
        fps: tl.fps,
        bpm: tl.bpm,
        durationSec: tl.durationSec,
        totalFrames: tl.totalFrames,
        totalBeats: tl.totalBeats,
        currentT: curT,
        currentSceneId: active?.id ?? null,
        scenes: tl.scenes.map((s) => ({
          index: s.index,
          id: s.id,
          title: s.title,
          type: s.type,
          themeRole: s.themeRole,
          startSec: s.startSec,
          endSec: s.endSec,
          durationSec: s.durationSec,
        })),
        chapters: tl.chapters,
        resolvedSfx: tl.resolvedSfx,
        contactSheetShots: tl.contactSheetShots,
      };
    };

    window.__hitTest = (normX: number, normY: number): HitTestResult => {
      const { timeline: tl, globalT: curT } = stateRef.current;
      const stageEl = stageRef.current;
      const resolved = tl ? resolveActiveSceneAt(tl, curT) : { active: null };
      const active = resolved.active;
      const localT = active ? Math.max(0, curT - active.startSec) : 0;

      let componentHint = active?.type || 'stage';
      let rect: { x: number; y: number; w: number; h: number } | null = null;

      if (stageEl) {
        const bounds = stageEl.getBoundingClientRect();
        const clientX = bounds.left + normX * bounds.width;
        const clientY = bounds.top + normY * bounds.height;
        const stack = document.elementsFromPoint(clientX, clientY);
        for (const el of stack) {
          const uiTarget = (el as HTMLElement).closest?.('[data-ui-id]') as HTMLElement | null;
          if (uiTarget && stageEl.contains(uiTarget)) {
            const uiId = uiTarget.getAttribute('data-ui-id');
            if (uiId) {
              componentHint = uiId;
              const r = uiTarget.getBoundingClientRect();
              rect = {
                x: Number(((r.left - bounds.left) / bounds.width).toFixed(4)),
                y: Number(((r.top - bounds.top) / bounds.height).toFixed(4)),
                w: Number((r.width / bounds.width).toFixed(4)),
                h: Number((r.height / bounds.height).toFixed(4)),
              };
              break;
            }
          }
        }
      }

      return {
        componentHint,
        rect,
        sceneId: active?.id || 'scene-01',
        sceneTitle: active?.title || '',
        sceneType: active?.type || '',
        globalT: Number(curT.toFixed(3)),
        localT: Number(localT.toFixed(3)),
      };
    };

    window.__captureAnnotatedPng = async (annotation?: AnnotationDrawSpec): Promise<string> => {
      const stageEl = stageRef.current;
      const tl = stateRef.current.timeline;
      const w = tl?.width || 1080;
      const h = tl?.height || 1920;
      const outW = Math.round(w * 0.5);
      const outH = Math.round(h * 0.5);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(0, 0, outW, outH);

      if (stageEl) {
        try {
          const rawUrl = await toPng(stageEl, {
            width: w,
            height: h,
            pixelRatio: 0.5,
            cacheBust: false,
            skipAutoScale: true,
          });
          await new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(img, 0, 0, outW, outH);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = rawUrl;
          });
        } catch {
          // Fallback: copy any L0 canvas onto output
          const innerCanvas = stageEl.querySelector('canvas');
          if (innerCanvas) {
            try {
              ctx.drawImage(innerCanvas, 0, 0, outW, outH);
            } catch {
              // ignore
            }
          }
        }
      }

      if (annotation) {
        drawAnnotationOnCanvas(ctx, outW, outH, annotation);
      }
      return canvas.toDataURL('image/png');
    };
  }, []);

  // postMessage bridge for parent Studio iframe
  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || !msg.type) return;

      if (msg.type === 'SEEK' && window.__seek) {
        await window.__seek(msg.t, msg.opts);
      } else if (msg.type === 'SET_STORYBOARD' && msg.storyboard) {
        const nextDoc = msg.storyboard as StoryboardDocument;
        const loadP = loadCustomScenesForDoc(nextDoc);
        pendingCustomLoadsRef.current = loadP;
        await loadP;
        void loadSrtForDoc(nextDoc);
        flushSync(() => setStoryboard(nextDoc));
      } else if (msg.type === 'RELOAD') {
        await fetchInitialData();
      } else if (msg.type === 'SET_SAFE_ZONE') {
        setShowSafeZone(Boolean(msg.visible));
      } else if (msg.type === 'HIT_TEST' && window.__hitTest) {
        const result = window.__hitTest(Number(msg.x) || 0.5, Number(msg.y) || 0.5);
        window.parent?.postMessage({ type: 'HIT_TEST_RESULT', requestId: msg.requestId, result }, '*');
      } else if (msg.type === 'CAPTURE_PNG' && window.__captureAnnotatedPng) {
        const dataUrl = await window.__captureAnnotatedPng(msg.annotation);
        window.parent?.postMessage({ type: 'CAPTURE_PNG_RESULT', requestId: msg.requestId, dataUrl }, '*');
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [fetchInitialData, loadCustomScenesForDoc, loadSrtForDoc]);

  useEffect(() => {
    if (ready && timeline && !sentReadyRef.current) {
      sentReadyRef.current = true;
      window.parent?.postMessage(
        { type: 'PLAYER_READY', meta: window.__getTimelineMeta?.() },
        '*'
      );
    }
  }, [ready, timeline]);

  if (!storyboard || !timeline) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-[#F5F5F7] text-[#6E6E73] text-sm font-medium">
        Loading Stage Engine...
      </div>
    );
  }

  const resolved = resolveActiveSceneAt(timeline, globalT);
  const isolatedScene = isolateSceneId
    ? timeline.scenes.find((s) => s.id === isolateSceneId) ?? resolved.active
    : resolved.active;

  const activeScene = isolatedScene;
  const previousScene = isolateSceneId ? null : resolved.previous;
  const transitionProgress = isolateSceneId ? 1 : resolved.transitionProgress;

  const activeTokens = resolveStyleTokens({
    styleKitId: storyboard.styleKitId,
    role: activeScene?.themeRole ?? 'primary',
    uiStyleIdOverride: activeScene?.uiStyleIdOverride,
    styleKits: library?.styleKits,
    uiStyles: library?.uiStyles,
  });

  const activeClock = computeSceneClockState({
    globalT,
    sceneStartSec: activeScene?.startSec ?? 0,
    sceneDurationSec: activeScene?.durationSec ?? 4,
    fps: timeline.fps,
    bpm: timeline.bpm,
    beatOffsetSec: timeline.beatOffsetSec,
    energy: sampleEnergyAt(storyboard, timeline, globalT, activePacing),
    width: timeline.width,
    height: timeline.height,
    isExporting,
  });

  const incomingNode = activeScene ? renderCompiledScene(activeScene, globalT, transparent) : null;
  const outgoingNode =
    previousScene && transitionProgress < 0.999
      ? renderCompiledScene(previousScene, Math.max(previousScene.startSec, previousScene.endSec - 0.001), transparent)
      : undefined;

  return (
    <div
      ref={stageRef}
      className="relative overflow-hidden select-none"
      style={{
        width: `${timeline.width}px`,
        height: `${timeline.height}px`,
        backgroundColor: transparent ? 'transparent' : activeTokens.bg,
      }}
      data-stage-root="true"
      data-scene-id={activeScene?.id ?? ''}
      data-ui-style={activeTokens.uiStyleId}
      data-ui-archetype={activeTokens.uiArchetype || 'apple-bento-glass'}
      data-micro-motif={activeTokens.designSpec?.microMotif || ''}
    >
      {/* L0 + L1 Cross-Scene Deterministic Compositor */}
      <SceneTransitionComposer
        type={activeScene?.transitionIn.type ?? 'cut'}
        progress={transitionProgress}
        incoming={incomingNode}
        outgoing={outgoingNode}
      />

      {/* L2 Subtitle & Safe-Zone Overlay */}
      <SceneClockProvider value={activeClock}>
        <SceneThemeSurface
          tokens={activeTokens}
          transparent
          className="!absolute !inset-0 pointer-events-none z-40"
        >
          <SubtitleOverlay
            cues={srtCues}
            enabled={storyboard.subtitles?.enabled !== false && srtCues.length > 0}
            bottomPx={storyboard.subtitles?.positionY ?? 310}
          />
          <SafeZoneOverlay visible={showSafeZone} />
        </SceneThemeSurface>
      </SceneClockProvider>
    </div>
  );
}
