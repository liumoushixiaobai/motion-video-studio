import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba } from './math';

export interface BorderBeamProps {
  speed?: number; // rotations per second
  borderWidth?: number;
  radius?: number;
  colorFrom?: string;
  colorTo?: string;
  phaseOffset?: number;
  opacity?: number;
  uiId?: string;
}

/**
 * Deterministic luminous sweeping border beam inspired by `magicui` BorderBeam.
 * Uses conic-gradient mask driven strictly by `localT` (zero CSS wall-clock animation).
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  speed = 0.42,
  borderWidth = 2,
  radius,
  colorFrom,
  colorTo,
  phaseOffset = 0,
  opacity = 0.92,
  uiId,
}) => {
  const { localT, beatPulse } = useSceneClock();
  const tokens = useStyleTokens();

  const c1 = colorFrom ?? tokens.accent;
  const c2 = colorTo ?? (tokens.isDark ? '#38BDF8' : '#5AC8FA');
  const r = radius ?? tokens.radius;

  const angleDeg = ((localT * speed * 360 + phaseOffset) % 360 + 360) % 360;
  const glowOpacity = Math.min(1, opacity + beatPulse * 0.14);

  const maskGradient = `conic-gradient(from ${angleDeg.toFixed(2)}deg at 50% 50%, transparent 0deg, transparent 250deg, ${hexToRgba(c1, 0.35)} 290deg, ${c1} 330deg, ${c2} 352deg, transparent 360deg)`;

  return (
    <div
      data-ui-id={uiId}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: `${r}px`,
        padding: `${borderWidth}px`,
        pointerEvents: 'none',
        opacity: glowOpacity,
        background: maskGradient,
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    />
  );
};
