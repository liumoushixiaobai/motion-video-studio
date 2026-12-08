import React, { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  MousePointer2,
  Pencil,
  Shield,
  Square,
  ZoomIn,
} from 'lucide-react';
import type { MarkerTool, StudioMarker } from '@core/types';

export type StageTool = 'select' | MarkerTool;

export interface PendingPinDraft {
  tool: MarkerTool;
  x: number;
  y: number;
  w?: number;
  h?: number;
  points?: Array<{ x: number; y: number }>;
  componentHint: string;
  sceneId: string;
  sceneTitle: string;
  sceneType: string;
  globalT: number;
  localT: number;
  screenshotDataUrl: string;
}

interface StageCanvasProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  width: number;
  height: number;
  activeSceneId: string | null;
  markers: StudioMarker[];
  selectedMarkerId: string | null;
  tool: StageTool;
  showSafeZone: boolean;
  onChangeTool: (tool: StageTool) => void;
  onToggleSafeZone: () => void;
  onSelectMarker: (marker: StudioMarker) => void;
  onRequestHitTest: (x: number, y: number) => Promise<{
    componentHint: string;
    sceneId: string;
    sceneTitle: string;
    sceneType: string;
    globalT: number;
    localT: number;
  }>;
  onCaptureAnnotatedPng: (annotation: {
    tool: MarkerTool;
    number: number;
    x: number;
    y: number;
    w?: number;
    h?: number;
    points?: Array<{ x: number; y: number }>;
  }) => Promise<string>;
  onCreateMarker: (draft: PendingPinDraft, note: string) => Promise<void>;
  nextMarkerNumber: number;
}

export function StageCanvas({
  iframeRef,
  width,
  height,
  activeSceneId,
  markers,
  selectedMarkerId,
  tool,
  showSafeZone,
  onChangeTool,
  onToggleSafeZone,
  onSelectMarker,
  onRequestHitTest,
  onCaptureAnnotatedPng,
  onCreateMarker,
  nextMarkerNumber,
}: StageCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [zoomMode, setZoomMode] = useState<'fit' | '50' | '75' | '100'>('fit');
  const [fitScale, setFitScale] = useState(0.32);

  // Drawing interaction state
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurr, setDragCurr] = useState<{ x: number; y: number } | null>(null);
  const [freePoints, setFreePoints] = useState<Array<{ x: number; y: number }>>([]);
  const [pendingDraft, setPendingDraft] = useState<PendingPinDraft | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Measure container for crisp automatic 9:16 fit scaling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const availW = Math.max(200, rect.width - 64);
      const availH = Math.max(240, rect.height - 92);
      const s = Math.min(availW / width, availH / height, 0.92);
      setFitScale(Math.max(0.14, s));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  const scale =
    zoomMode === 'fit'
      ? fitScale
      : zoomMode === '50'
        ? 0.3
        : zoomMode === '75'
          ? 0.42
          : 0.56;

  const displayW = Math.round(width * scale);
  const displayH = Math.round(height * scale);

  const visibleMarkers = markers.filter(
    (m) => m.status === 'open' && (!activeSceneId || m.sceneId === activeSceneId)
  );

  const getNormCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return { x: 0.5, y: 0.5 };
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const finalizePin = async (spec: {
    tool: MarkerTool;
    x: number;
    y: number;
    w?: number;
    h?: number;
    points?: Array<{ x: number; y: number }>;
  }) => {
    const hitX = spec.w ? spec.x + spec.w / 2 : spec.x;
    const hitY = spec.h ? spec.y + spec.h / 2 : spec.y;
    const [hit, png] = await Promise.all([
      onRequestHitTest(hitX, hitY),
      onCaptureAnnotatedPng({ ...spec, number: nextMarkerNumber }),
    ]);
    setPendingDraft({
      ...spec,
      componentHint: hit.componentHint,
      sceneId: hit.sceneId,
      sceneTitle: hit.sceneTitle,
      sceneType: hit.sceneType,
      globalT: hit.globalT,
      localT: hit.localT,
      screenshotDataUrl: png,
    });
    setDraftNote('');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool === 'select') return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    const pt = getNormCoords(e);
    if (tool === 'point') {
      void finalizePin({ tool: 'point', x: pt.x, y: pt.y });
    } else if (tool === 'box') {
      setDragStart(pt);
      setDragCurr(pt);
    } else if (tool === 'freehand') {
      setFreePoints([pt]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool === 'box' && dragStart) {
      setDragCurr(getNormCoords(e));
    } else if (tool === 'freehand' && freePoints.length > 0) {
      const pt = getNormCoords(e);
      setFreePoints((prev) => [...prev, pt]);
    }
  };

  const handlePointerUp = () => {
    if (tool === 'box' && dragStart && dragCurr) {
      const x = Math.min(dragStart.x, dragCurr.x);
      const y = Math.min(dragStart.y, dragCurr.y);
      const w = Math.abs(dragCurr.x - dragStart.x);
      const h = Math.abs(dragCurr.y - dragStart.y);
      setDragStart(null);
      setDragCurr(null);
      if (w > 0.015 && h > 0.015) {
        void finalizePin({ tool: 'box', x, y, w, h });
      } else {
        void finalizePin({ tool: 'point', x: dragStart.x, y: dragStart.y });
      }
    } else if (tool === 'freehand' && freePoints.length > 1) {
      const pts = freePoints;
      setFreePoints([]);
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);
      void finalizePin({
        tool: 'freehand',
        x: minX,
        y: minY,
        w: Math.max(0.02, maxX - minX),
        h: Math.max(0.02, maxY - minY),
        points: pts,
      });
    } else {
      setDragStart(null);
      setDragCurr(null);
      setFreePoints([]);
    }
  };

  const handleSaveDraft = async () => {
    if (!pendingDraft || submitting) return;
    setSubmitting(true);
    try {
      await onCreateMarker(pendingDraft, draftNote.trim() || '请微调此处视觉样式/排版');
      setPendingDraft(null);
      setDraftNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const toolButtons: Array<{ id: StageTool; label: string; icon: React.ReactNode }> = [
    { id: 'select', label: '预览', icon: <MousePointer2 className="w-3.5 h-3.5" /> },
    { id: 'point', label: 'M 点选', icon: <Crosshair className="w-3.5 h-3.5" /> },
    { id: 'box', label: '□ 框选', icon: <Square className="w-3.5 h-3.5" /> },
    { id: 'freehand', label: '✎ 涂鸦', icon: <Pencil className="w-3.5 h-3.5" /> },
  ];

  return (
    <main
      ref={containerRef}
      className="flex-1 min-w-0 min-h-0 studio-dot-grid relative flex flex-col items-center justify-center overflow-auto p-4 select-none"
    >
      {/* Floating Apple Frosted Pill Toolbar */}
      <div className="apple-float absolute top-3.5 left-1/2 -translate-x-1/2 z-30 rounded-full px-2 py-1.5 flex items-center gap-1 w-max max-w-[96%] whitespace-nowrap">
        <div className="flex items-center gap-0.5 bg-[#F5F5F7] rounded-full p-0.5 border border-black/[0.06] shrink-0">
          {toolButtons.map((btn) => {
            const active = tool === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onChangeTool(btn.id)}
                className={`h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? btn.id === 'select'
                      ? 'bg-white text-[#1D1D1F] shadow-xs'
                      : 'bg-[#FF3B30] text-white shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {btn.icon}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        <div className="w-px h-4 bg-black/[0.1] mx-1 shrink-0" />

        <button
          type="button"
          onClick={onToggleSafeZone}
          className={`h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer ${
            showSafeZone
              ? 'bg-[#0071E3] text-white shadow-xs'
              : 'bg-[#E8E8ED]/80 text-[#1D1D1F] hover:bg-[#DFDFE6]'
          }`}
        >
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span>安全区</span>
        </button>

        <div className="flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#E8E8ED]/80 text-[#1D1D1F] text-[11px] font-medium whitespace-nowrap shrink-0">
          <ZoomIn className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
          <select
            value={zoomMode}
            onChange={(e) => setZoomMode(e.target.value as 'fit' | '50' | '75' | '100')}
            className="bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="fit">自适应 ({Math.round(fitScale * 100)}%)</option>
            <option value="50">50%</option>
            <option value="75">75%</option>
            <option value="100">100%</option>
          </select>
        </div>
      </div>

      {/* Centered Crisp 9:16 Stage Frame */}
      <div
        className="relative mt-10 rounded-[24px] bg-white p-[6px] border border-black/[0.08]"
        style={{
          boxShadow: '0 2px 6px rgba(0,0,0,0.05), 0 20px 50px rgba(0,0,0,0.09)',
        }}
      >
        <div
          className="relative overflow-hidden rounded-[18px] bg-[#F5F5F7]"
          style={{ width: `${displayW}px`, height: `${displayH}px` }}
        >
          {/* Isolated 1080x1920 Logical Viewport Iframe */}
          <iframe
            ref={iframeRef}
            src="/player.html"
            title="Deterministic Stage Player"
            className="border-0 origin-top-left block bg-white"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              transform: `scale(${scale})`,
              pointerEvents: tool === 'select' ? 'auto' : 'none',
            }}
          />

          {/* Interactive AI Pin Overlay Layer */}
          <div
            ref={overlayRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`absolute inset-0 z-20 ${
              tool === 'select' ? 'pointer-events-none' : 'pointer-events-auto cursor-crosshair'
            }`}
          >
            {/* Existing Open Markers on Current Scene */}
            {visibleMarkers.map((m) => {
              const isSelected = m.id === selectedMarkerId;
              const badge = `#${String(m.number).padStart(2, '0')}`;
              if (m.tool === 'box' && m.w && m.h) {
                return (
                  <div
                    key={m.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectMarker(m);
                    }}
                    className={`pointer-events-auto absolute rounded-md border-2 border-[#FF3B30] bg-[#FF3B30]/12 cursor-pointer transition ${
                      isSelected ? 'ring-2 ring-[#FF3B30]/40' : ''
                    }`}
                    style={{
                      left: `${m.x * 100}%`,
                      top: `${m.y * 100}%`,
                      width: `${m.w * 100}%`,
                      height: `${m.h * 100}%`,
                    }}
                  >
                    <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-full bg-[#FF3B30] text-white text-[10px] font-mono font-bold shadow-sm">
                      {badge}
                    </span>
                  </div>
                );
              }
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectMarker(m);
                  }}
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-[#FF3B30] text-white text-[10px] font-mono font-bold border-2 border-white shadow-md cursor-pointer transition hover:scale-110 ${
                    isSelected ? 'ring-4 ring-[#FF3B30]/30 scale-110' : ''
                  }`}
                  style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}
                  title={m.note}
                >
                  {badge}
                </button>
              );
            })}

            {/* Live Box Drawing Preview */}
            {tool === 'box' && dragStart && dragCurr && (
              <div
                className="absolute border-2 border-[#FF3B30] bg-[#FF3B30]/15 rounded-md pointer-events-none"
                style={{
                  left: `${Math.min(dragStart.x, dragCurr.x) * 100}%`,
                  top: `${Math.min(dragStart.y, dragCurr.y) * 100}%`,
                  width: `${Math.abs(dragCurr.x - dragStart.x) * 100}%`,
                  height: `${Math.abs(dragCurr.y - dragStart.y) * 100}%`,
                }}
              />
            )}

            {/* Live Freehand SVG Preview */}
            {tool === 'freehand' && freePoints.length > 1 && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <polyline
                  fill="none"
                  stroke="#FF3B30"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={freePoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                />
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Inline AI Pin Note Popover */}
      {pendingDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px] p-4">
          <div className="apple-panel w-full max-w-[400px] rounded-[18px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#FF3B30] text-white text-[11px] font-mono font-bold">
                  #{String(nextMarkerNumber).padStart(2, '0')}
                </span>
                <span className="text-[13px] font-semibold text-[#1D1D1F]">创建 AI 精准微调标注</span>
              </div>
              <span className="text-[11px] font-mono text-[#86868B]">
                {pendingDraft.sceneId} · {pendingDraft.localT.toFixed(2)}s
              </span>
            </div>

            {pendingDraft.screenshotDataUrl && (
              <div className="rounded-[12px] overflow-hidden border border-black/[0.08] bg-[#F5F5F7] max-h-[210px] flex items-center justify-center">
                <img
                  src={pendingDraft.screenshotDataUrl}
                  alt="Annotated Pin Preview"
                  className="max-h-[210px] object-contain"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] font-mono">
                UI Hint: {pendingDraft.componentHint}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] font-mono">
                {pendingDraft.tool}
              </span>
            </div>

            <textarea
              autoFocus
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  void handleSaveDraft();
                }
              }}
              placeholder="描述你希望 AI 精准修改什么，例如：主标题字号增大 15%，卡片阴影更柔和…"
              className="w-full px-3 py-2 rounded-[12px] bg-[#F5F5F7] border border-black/[0.08] text-[12px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:outline-none focus:border-[#0071E3] resize-none"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDraft(null)}
                className="h-8 px-3.5 rounded-full bg-[#E8E8ED] text-[#1D1D1F] text-[12px] font-medium cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSaveDraft()}
                className="h-8 px-4 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? '保存中…' : '保存标注 (⌘↵)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
