import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipBack,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CompiledScene, CompiledTimeline, ResolvedSfxCue } from '@core/types';

interface TimelineDockProps {
  timeline: CompiledTimeline;
  currentT: number;
  isPlaying: boolean;
  selectedSceneId: string | null;
  audioEnabled: boolean;
  bgmLoaded: boolean;
  sfxLoadedCount: number;
  peaks: number[];
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  onStepFrame: (delta: number) => void;
  onToggleAudio: () => void;
  onSelectScene: (sceneId: string) => void;
  onResizeSceneDuration: (scene: CompiledScene, nextDurationSec: number, commit: boolean) => void;
  onAuditionSfx: (cue: ResolvedSfxCue) => void;
}

function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const cs = Math.floor((safe - Math.floor(safe)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function TimelineDock({
  timeline,
  currentT,
  isPlaying,
  selectedSceneId,
  audioEnabled,
  bgmLoaded,
  sfxLoadedCount,
  peaks,
  onTogglePlay,
  onSeek,
  onStepFrame,
  onToggleAudio,
  onSelectScene,
  onResizeSceneDuration,
  onAuditionSfx,
}: TimelineDockProps) {
  const [pxPerSec, setPxPerSec] = useState(56);
  const trackContainerRef = useRef<HTMLDivElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [resizingState, setResizingState] = useState<{
    scene: CompiledScene;
    startClientX: number;
    initialDurationSec: number;
  } | null>(null);

  const [scrubbing, setScrubbing] = useState(false);

  const totalWidth = Math.max(760, Math.ceil((timeline.durationSec + 1.5) * pxPerSec));
  const currentBeat = (currentT - timeline.beatOffsetSec) / timeline.secPerBeat;

  // Draw crisp Apple Silver-Blue BGM waveform on HTML5 canvas
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const w = Math.max(100, Math.round(timeline.durationSec * pxPerSec));
    const h = 42;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Center hairline
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, h / 2, w, 1);

    const data = peaks.length > 0 ? peaks : Array.from({ length: 120 }, () => 0.14);
    const barGap = 2.5;
    const barCount = Math.max(24, Math.floor(w / barGap));

    for (let i = 0; i < barCount; i++) {
      const idx = Math.min(data.length - 1, Math.floor((i / barCount) * data.length));
      const amp = data[idx] ?? 0.12;
      const barH = Math.max(3, amp * (h - 8));
      const x = i * barGap;
      const y = (h - barH) / 2;
      ctx.fillStyle = peaks.length > 0 ? 'rgba(0, 113, 227, 0.36)' : 'rgba(134, 134, 139, 0.25)';
      ctx.beginPath();
      ctx.roundRect(x, y, 1.6, barH, 1);
      ctx.fill();
    }
  }, [peaks, timeline.durationSec, pxPerSec]);

  // Right-edge drag-to-resize scene clip logic
  useEffect(() => {
    if (!resizingState) return;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - resizingState.startClientX;
      const deltaSec = dx / pxPerSec;
      const rawNext = Math.max(0.3, resizingState.initialDurationSec + deltaSec);
      onResizeSceneDuration(resizingState.scene, rawNext, false);
    };
    const onUp = (e: PointerEvent) => {
      const dx = e.clientX - resizingState.startClientX;
      const deltaSec = dx / pxPerSec;
      const rawNext = Math.max(0.3, resizingState.initialDurationSec + deltaSec);
      onResizeSceneDuration(resizingState.scene, rawNext, true);
      setResizingState(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [resizingState, pxPerSec, onResizeSceneDuration]);

  // Ruler scrubbing
  const seekFromClientX = (clientX: number) => {
    const el = trackContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft - 88; // 88px left track header
    const t = Math.max(0, Math.min(timeline.durationSec, x / pxPerSec));
    onSeek(t);
  };

  useEffect(() => {
    if (!scrubbing) return;
    const onMove = (e: PointerEvent) => seekFromClientX(e.clientX);
    const onUp = () => setScrubbing(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [scrubbing, pxPerSec, timeline.durationSec]);

  const beatCount = Math.ceil(timeline.durationSec / timeline.secPerBeat) + 2;

  return (
    <section className="h-[222px] shrink-0 bg-white border-t border-black/[0.08] flex flex-col select-none z-20">
      {/* Transport Bar */}
      <div className="h-10 px-4 border-b border-black/[0.06] flex items-center justify-between gap-4 bg-[#FAFAFC]">
        {/* Left: Playback controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSeek(0)}
            className="w-7 h-7 rounded-full hover:bg-black/[0.06] text-[#1D1D1F] flex items-center justify-center cursor-pointer"
            title="回到开头"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onStepFrame(-1)}
            className="w-7 h-7 rounded-full hover:bg-black/[0.06] text-[#1D1D1F] flex items-center justify-center cursor-pointer"
            title="上一帧 (←)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-8 h-8 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white flex items-center justify-center shadow-xs cursor-pointer transition active:scale-95"
            title="播放 / 暂停 (Space)"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => onStepFrame(1)}
            className="w-7 h-7 rounded-full hover:bg-black/[0.06] text-[#1D1D1F] flex items-center justify-center cursor-pointer"
            title="下一帧 (→)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="ml-2 px-2.5 py-1 rounded-full bg-white border border-black/[0.08] text-[12px] font-mono tabular-nums text-[#1D1D1F]">
            <span>{formatTimecode(currentT)}</span>
            <span className="text-[#86868B] mx-1">/</span>
            <span className="text-[#6E6E73]">{formatTimecode(timeline.durationSec)}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[11px] font-mono text-[#6E6E73] tabular-nums">
            <span>Beat {Math.max(0, currentBeat).toFixed(1)}</span>
            <span>·</span>
            <span>{timeline.bpm} BPM</span>
          </div>
        </div>

        {/* Right: Audio Sync Toggle & Zoom */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleAudio}
            className={`h-7 px-3 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
              audioEnabled
                ? 'bg-[#34C759]/12 text-[#1D8F3A] border border-[#34C759]/30'
                : 'bg-[#E8E8ED] text-[#6E6E73]'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>BGM + SFX 实时混音</span>
            <span className="text-[10px] opacity-80">
              ({bgmLoaded ? 'BGM ✓' : '无BGM'} · {sfxLoadedCount} 音效)
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-[#86868B]">
            <span>缩放</span>
            <input
              type="range"
              min={28}
              max={120}
              value={pxPerSec}
              onChange={(e) => setPxPerSec(Number(e.target.value))}
              className="w-20 accent-[#0071E3] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Scrollable Multi-Track Timeline */}
      <div ref={trackContainerRef} className="flex-1 overflow-x-auto overflow-y-hidden relative">
        <div className="relative h-full" style={{ width: `${totalWidth + 88}px` }}>
          {/* Row 1: BPM Beat Ruler */}
          <div className="h-7 flex border-b border-black/[0.06] bg-[#F5F5F7]/75">
            <div className="w-[88px] shrink-0 sticky left-0 z-20 bg-[#F5F5F7] border-r border-black/[0.06] px-2.5 flex items-center text-[10px] font-semibold text-[#86868B]">
              节拍标尺
            </div>
            <div
              className="relative flex-1 cursor-ew-resize"
              onPointerDown={(e) => {
                setScrubbing(true);
                seekFromClientX(e.clientX);
              }}
            >
              {Array.from({ length: beatCount }).map((_, b) => {
                const sec = timeline.beatOffsetSec + b * timeline.secPerBeat;
                if (sec < 0) return null;
                const left = sec * pxPerSec;
                const isBar = b % 4 === 0;
                return (
                  <div
                    key={b}
                    className="absolute top-0 bottom-0 pointer-events-none"
                    style={{ left: `${left}px` }}
                  >
                    <div
                      className={`w-px ${
                        isBar ? 'h-full bg-black/[0.16]' : 'h-2.5 mt-4.5 bg-black/[0.09]'
                      }`}
                    />
                    {isBar && (
                      <span className="absolute top-1 left-1 text-[9px] font-mono text-[#6E6E73] whitespace-nowrap">
                        B{b} · {sec.toFixed(1)}s
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 2: Scene Clips Track (with drag-to-resize right handles) */}
          <div className="h-[58px] flex border-b border-black/[0.06] bg-white">
            <div className="w-[88px] shrink-0 sticky left-0 z-20 bg-white border-r border-black/[0.06] px-2.5 flex items-center text-[11px] font-semibold text-[#1D1D1F]">
              分镜轨道
            </div>
            <div className="relative flex-1 py-1.5">
              {timeline.scenes.map((scene) => {
                const left = scene.startSec * pxPerSec;
                const width = Math.max(26, scene.durationSec * pxPerSec - 3);
                const isActive =
                  currentT >= scene.startSec && currentT < scene.endSec;
                const isSelected = selectedSceneId === scene.id;
                const rolePill =
                  scene.themeRole === 'accent'
                    ? 'A'
                    : scene.themeRole === 'secondary'
                      ? 'S'
                      : 'P';

                return (
                  <div
                    key={scene.id}
                    onClick={() => {
                      onSelectScene(scene.id);
                      onSeek(scene.startSec + 0.01);
                    }}
                    className={`absolute top-1.5 bottom-1.5 rounded-[10px] px-2.5 flex flex-col justify-center overflow-hidden cursor-pointer transition-colors border ${
                      isSelected || isActive
                        ? 'bg-[#0071E3] text-white border-[#005BB5] shadow-xs'
                        : scene.themeRole === 'accent'
                          ? 'bg-[#EAEAEF] text-[#1D1D1F] border-black/[0.12] hover:bg-[#E1E1E8]'
                          : 'bg-[#F5F5F7] text-[#1D1D1F] border-black/[0.09] hover:bg-[#ECECF1]'
                    }`}
                    style={{ left: `${left}px`, width: `${width}px` }}
                    title={`${scene.title} (${scene.startSec.toFixed(2)}s - ${scene.endSec.toFixed(2)}s) · 拖拽右边缘调整时长`}
                  >
                    <div className="flex items-center gap-1 pr-2 min-w-0">
                      <span
                        className={`text-[9px] font-mono font-bold px-1 rounded ${
                          isSelected || isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-black/[0.07] text-[#6E6E73]'
                        }`}
                      >
                        {String(scene.index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-semibold truncate">{scene.title}</span>
                    </div>
                    <div
                      className={`text-[9px] font-mono truncate mt-0.5 ${
                        isSelected || isActive ? 'text-white/80' : 'text-[#86868B]'
                      }`}
                    >
                      {scene.timing.mode === 'beats'
                        ? `${scene.timing.count}拍 · ${scene.durationSec.toFixed(1)}s`
                        : `${scene.durationSec.toFixed(1)}s`}{' '}
                      · [{rolePill}]
                    </div>

                    {/* Working Right-Edge Drag-to-Resize Handle */}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setResizingState({
                          scene,
                          startClientX: e.clientX,
                          initialDurationSec: scene.durationSec,
                        });
                      }}
                      title="拖拽调整分镜时长（后续分镜与音效自动顺延）"
                      className={`absolute top-0 right-0 bottom-0 w-2.5 cursor-col-resize flex items-center justify-center group ${
                        isSelected || isActive ? 'hover:bg-white/25' : 'hover:bg-[#0071E3]/20'
                      }`}
                    >
                      <div
                        className={`w-0.5 h-5 rounded-full ${
                          isSelected || isActive ? 'bg-white/70' : 'bg-black/25 group-hover:bg-[#0071E3]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Resolved SFX Cues Track (Green Diamonds) */}
          <div className="h-[34px] flex border-b border-black/[0.06] bg-[#FAFAFC]">
            <div className="w-[88px] shrink-0 sticky left-0 z-20 bg-[#FAFAFC] border-r border-black/[0.06] px-2.5 flex items-center text-[10px] font-semibold text-[#1D8F3A]">
              SFX 音效
            </div>
            <div className="relative flex-1">
              {timeline.resolvedSfx.map((cue) => {
                const left = cue.atSec * pxPerSec;
                return (
                  <button
                    key={cue.id}
                    type="button"
                    onClick={() => onAuditionSfx(cue)}
                    title={`${cue.label} (${cue.role}) · ${cue.atSec.toFixed(2)}s · ${cue.gainDb}dB（点击试听）`}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 rounded-[3px] bg-[#34C759] hover:scale-125 border border-white shadow-xs transition cursor-pointer"
                    style={{ left: `${left}px` }}
                  />
                );
              })}
            </div>
          </div>

          {/* Row 4: Real BGM Waveform Track */}
          <div className="h-[48px] flex bg-white">
            <div className="w-[88px] shrink-0 sticky left-0 z-20 bg-white border-r border-black/[0.06] px-2.5 flex items-center text-[10px] font-semibold text-[#6E6E73]">
              BGM 波形
            </div>
            <div
              className="relative flex-1 flex items-center cursor-ew-resize"
              onPointerDown={(e) => {
                setScrubbing(true);
                seekFromClientX(e.clientX);
              }}
            >
              <canvas ref={waveCanvasRef} className="block" />
            </div>
          </div>

          {/* Global Playhead Needle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-30"
            style={{ left: `${88 + currentT * pxPerSec}px` }}
          >
            <div className="w-2.5 h-2.5 -ml-[5px] bg-[#0071E3] rounded-b-full shadow-xs" />
            <div className="w-[1.5px] h-full bg-[#0071E3] -ml-[0.75px]" />
          </div>
        </div>
      </div>
    </section>
  );
}
