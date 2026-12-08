import React from 'react';
import { useSceneClock, useStyleTokens } from './clock';
import { parseSrt } from './timeline';
import type { SrtCue } from './types';

export { parseSrt };

export interface SubtitleOverlayProps {
  cues: SrtCue[];
  enabled?: boolean;
  bottomPx?: number;
}

/**
 * Deterministic SRT subtitle overlay pinned inside Douyin L2 safe area.
 */
export function SubtitleOverlay({
  cues,
  enabled = true,
  bottomPx = 310,
}: SubtitleOverlayProps) {
  const { globalT } = useSceneClock();
  const tokens = useStyleTokens();

  if (!enabled || !cues.length) return null;

  const activeCue = cues.find((c) => globalT >= c.startSec && globalT <= c.endSec);
  if (!activeCue) return null;

  const localIn = Math.min(1, Math.max(0, (globalT - activeCue.startSec) / 0.14));
  const localOut = Math.min(1, Math.max(0, (activeCue.endSec - globalT) / 0.12));
  const alpha = Math.min(localIn, localOut);
  const yShift = (1 - localIn) * 10;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 flex justify-center px-16 z-40"
      style={{
        bottom: `${bottomPx}px`,
        opacity: alpha,
        transform: `translate3d(0, ${yShift.toFixed(2)}px, 0)`,
      }}
      data-ui-id="l2-subtitle-cue"
    >
      <div
        className="max-w-[860px] text-center px-7 py-3.5 font-semibold tracking-tight leading-snug"
        style={{
          fontSize: '42px',
          fontFamily: tokens.fontDisplay,
          color: tokens.isDark ? '#FFFFFF' : '#1D1D1F',
          background: tokens.isDark
            ? 'rgba(15, 18, 26, 0.72)'
            : 'rgba(255, 255, 255, 0.88)',
          border: `1px solid ${tokens.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}`,
          borderRadius: `${Math.min(20, Math.max(10, tokens.radius))}px`,
          backdropFilter: 'blur(18px) saturate(160%)',
          boxShadow: tokens.isDark
            ? '0 10px 30px rgba(0,0,0,0.45)'
            : '0 8px 26px rgba(0,0,0,0.08)',
          whiteSpace: 'pre-line',
        }}
      >
        {activeCue.text}
      </div>
    </div>
  );
}

export interface SafeZoneOverlayProps {
  visible: boolean;
}

/**
 * L2 Douyin 9:16 Safe-Zone Guide.
 * Automatically hidden whenever `isExporting === true` so it NEVER bleeds into rendered MP4 frames.
 */
export function SafeZoneOverlay({ visible }: SafeZoneOverlayProps) {
  const { isExporting, width, height } = useSceneClock();
  if (!visible || isExporting) return null;

  const isPortrait = height > width;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-50 select-none"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif' }}
    >
      {/* Top Status / Notch Exclusion (160px on 1920h) */}
      <div
        className="absolute top-0 inset-x-0 border-b border-dashed border-[#FF3B30]/75 bg-[#FF3B30]/10 flex items-end justify-center pb-3"
        style={{ height: isPortrait ? '160px' : '90px' }}
      >
        <span className="px-3 py-1 rounded-full bg-[#FF3B30] text-white text-[22px] font-semibold tracking-wide">
          顶部状态栏 / 导航遮挡区
        </span>
      </div>

      {/* Right Douyin Interaction Rail (Avatar / Like / Comment / Share) */}
      {isPortrait && (
        <div
          className="absolute right-0 border-l border-dashed border-[#FF3B30]/75 bg-[#FF3B30]/10 flex flex-col items-center justify-center gap-6"
          style={{ top: '860px', bottom: '360px', width: '160px' }}
        >
          <div className="w-20 h-20 rounded-full border-2 border-[#FF3B30]/70 bg-white/25" />
          <div className="w-16 h-16 rounded-2xl border-2 border-[#FF3B30]/60 bg-white/20" />
          <div className="w-16 h-16 rounded-2xl border-2 border-[#FF3B30]/60 bg-white/20" />
          <div className="w-16 h-16 rounded-2xl border-2 border-[#FF3B30]/60 bg-white/20" />
          <span className="text-[20px] font-semibold text-[#FF3B30] bg-white/85 px-2.5 py-0.5 rounded-md">
            互动区
          </span>
        </div>
      )}

      {/* Bottom Douyin Caption / Music Ticker Exclusion (340px on 1920h) */}
      <div
        className="absolute bottom-0 inset-x-0 border-t border-dashed border-[#FF3B30]/75 bg-[#FF3B30]/10 flex items-start justify-between px-10 pt-5"
        style={{ height: isPortrait ? '340px' : '120px' }}
      >
        <span className="px-3.5 py-1.5 rounded-full bg-[#FF3B30] text-white text-[22px] font-semibold">
          底部标题 / 字幕 / 进度条遮挡区
        </span>
        <span className="px-3 py-1.5 rounded-full bg-white/90 text-[#1D1D1F] text-[20px] font-mono font-medium">
          安全区仅预览可见 · 导出自动隐藏
        </span>
      </div>

      {/* Center Safe Content Box */}
      <div
        className="absolute border-2 border-[#0071E3]/65 rounded-[28px]"
        style={
          isPortrait
            ? { top: '180px', left: '64px', right: '176px', bottom: '360px' }
            : { top: '100px', left: '96px', right: '96px', bottom: '130px' }
        }
      >
        <div className="absolute top-3 left-4 px-3 py-1 rounded-full bg-[#0071E3] text-white text-[20px] font-semibold">
          抖音核心安全区 (Safe Zone)
        </div>
      </div>
    </div>
  );
}
