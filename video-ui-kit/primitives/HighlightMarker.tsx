import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { clamp, easeOutExpo, hexToRgba } from './math';

export interface HighlightMarkerProps {
  at?: number;
  dur?: number;
  color?: string;
  heightPct?: number;
  rotateDeg?: number;
  uiId?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Deterministic sweeping highlighter marker stroke behind inline text.
 */
export const HighlightMarker: React.FC<HighlightMarkerProps> = ({
  at = 0.25,
  dur = 0.42,
  color,
  heightPct = 46,
  rotateDeg = -0.8,
  uiId,
  className,
  style,
  children,
}) => {
  const { localT } = useSceneClock();
  const tokens = useStyleTokens();

  const raw = dur <= 0 ? (localT >= at ? 1 : 0) : clamp((localT - at) / dur, 0, 1);
  const scaleX = easeOutExpo(raw);

  const markerColor =
    color ??
    (tokens.isDark
      ? hexToRgba(tokens.accent, 0.38)
      : tokens.uiStyleId?.includes('neobrutalism')
        ? '#FACC15'
        : hexToRgba(tokens.accent, 0.2));

  return (
    <span
      data-ui-id={uiId}
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: '0 8px',
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '4%',
          height: `${heightPct}%`,
          background: markerColor,
          borderRadius: tokens.radius === 0 ? '0px' : '6px',
          transformOrigin: 'left center',
          transform: `scaleX(${scaleX.toFixed(4)}) rotate(${rotateDeg}deg)`,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};
