import React from 'react';
import {
  CheckCircle2,
  Download,
  Grid2x2,
  Loader2,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { PacingTemplate, StyleKit, UiStyleItem } from '@core/types';
import { StylePickerPopover } from './StylePickerPopover';

export interface RenderJobState {
  state: 'idle' | 'running' | 'done' | 'error';
  phase?: string;
  percent?: number;
  doneFrames?: number;
  totalFrames?: number;
  renderFps?: number;
  outputPath?: string | null;
  error?: string | null;
}

interface TopBarProps {
  title: string;
  width: number;
  height: number;
  fps: number;
  bpm: number;
  durationSec: number;
  sceneCount: number;
  saving: boolean;
  styleKitId: string;
  styleKits: StyleKit[];
  uiStyles: UiStyleItem[];
  pacing: PacingTemplate | null;
  contactSheetLoading: boolean;
  renderJob: RenderJobState;
  onChangeStyleKit: (kitId: string) => void;
  onGenerateContactSheet: () => void;
  onStartRender: () => void;
}

export function TopBar({
  title,
  width,
  height,
  fps,
  bpm,
  durationSec,
  sceneCount,
  saving,
  styleKitId,
  styleKits,
  uiStyles,
  pacing,
  contactSheetLoading,
  renderJob,
  onChangeStyleKit,
  onGenerateContactSheet,
  onStartRender,
}: TopBarProps) {
  const aspectLabel = height > width ? '9:16' : width > height ? '16:9' : '1:1';
  const isRendering = renderJob.state === 'running';

  return (
    <header className="apple-glass h-14 shrink-0 border-b border-black/[0.08] px-4 flex items-center justify-between gap-3 z-40 relative select-none">
      {/* Left: Brand + Project Identity */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-[9px] bg-[#0071E3] text-white flex items-center justify-center shadow-sm shrink-0">
          <Sparkles className="w-4 h-4" strokeWidth={2.2} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[14px] font-semibold tracking-tight text-[#1D1D1F] truncate max-w-[220px]">
              {title}
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#E8E8ED] text-[#1D1D1F] text-[11px] font-medium tabular-nums shrink-0">
              {aspectLabel} · {fps}fps
            </span>
            <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-[#6E6E73] shrink-0">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  saving ? 'bg-[#0071E3] animate-pulse' : 'bg-[#34C759]'
                }`}
              />
              {saving ? '同步中' : '已实时保存'}
            </span>
          </div>
          <div className="text-[11px] text-[#86868B] tabular-nums">
            {sceneCount} 个分镜 · {durationSec.toFixed(2)}s · {bpm} BPM
          </div>
        </div>
      </div>

      {/* Center: Live Style Kit / 156-Skin Switcher + Pacing Pill */}
      <div className="flex items-center gap-2.5">
        <StylePickerPopover
          styleKitId={styleKitId}
          styleKits={styleKits}
          uiStyles={uiStyles}
          onChangeStyleKit={onChangeStyleKit}
        />

        <div
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8E8ED]/80 text-[#1D1D1F] text-[12px] font-medium"
          title={pacing?.description || '当前节奏模板'}
        >
          <Zap className="w-3.5 h-3.5 text-[#0071E3]" />
          <span className="truncate max-w-[170px]">{pacing?.name || `${bpm} BPM 节拍对齐`}</span>
        </div>
      </div>

      {/* Right: QA Contact Sheet + 60fps Export */}
      <div className="flex items-center gap-2 shrink-0">
        {renderJob.state === 'done' && renderJob.outputPath && (
          <div
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#34C759]/12 text-[#1D8F3A] text-[11px] font-medium max-w-[200px] truncate"
            title={renderJob.outputPath}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">已导出 MP4</span>
          </div>
        )}

        <button
          type="button"
          onClick={onGenerateContactSheet}
          disabled={contactSheetLoading}
          className="h-8 px-3 rounded-full bg-[#E8E8ED] hover:bg-[#DFDFE6] active:scale-[0.98] transition text-[#1D1D1F] text-[12px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {contactSheetLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0071E3]" />
          ) : (
            <Grid2x2 className="w-3.5 h-3.5 text-[#1D1D1F]" />
          )}
          <span>{contactSheetLoading ? '生成拼图中…' : '拼图自检'}</span>
        </button>

        <button
          type="button"
          onClick={onStartRender}
          disabled={isRendering}
          className="h-8 px-3.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.98] transition text-white text-[12px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-80"
        >
          {isRendering ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span className="tabular-nums">导出中 {renderJob.percent ?? 0}%</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>导出 MP4</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
