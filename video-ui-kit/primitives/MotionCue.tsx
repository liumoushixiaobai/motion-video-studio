import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutCubic, easeOutExpo, springEval } from './math';

export type MotionEnterType =
  | 'slide-up'
  | 'spring-pop'
  | 'scale-punch'
  | 'fade-blur'
  | 'clip-reveal'
  | 'slam';

export interface MotionCueProps {
  enter?: MotionEnterType;
  at?: number;
  dur?: number;
  distance?: number;
  beatBump?: number;
  className?: string;
  style?: React.CSSProperties;
  uiId?: string;
  children?: React.ReactNode;
}

/**
 * Deterministic entrance primitive inspired by magicui / animate-ui / motion-primitives.
 * Strictly computed from `localT` & `beatPulse` of `useSceneClock()`.
 */
export const MotionCue: React.FC<MotionCueProps> = ({
  enter = 'slide-up',
  at = 0,
  dur = 0.45,
  distance = 44,
  beatBump = 0,
  className,
  style,
  uiId,
  children,
}) => {
  const { localT, beatPulse } = useSceneClock();
  const elapsed = localT - at;
  const rawP = dur <= 0 ? (elapsed >= 0 ? 1 : 0) : clamp(elapsed / dur, 0, 1);

  let opacity = 1;
  let translateY = 0;
  let scale = 1;
  let blurPx = 0;
  let clipPath: string | undefined;

  if (elapsed < 0) {
    opacity = 0;
    if (enter === 'slide-up') translateY = distance;
    if (enter === 'spring-pop') scale = 0.72;
    if (enter === 'scale-punch') scale = 1.28;
    if (enter === 'fade-blur') blurPx = 14;
    if (enter === 'slam') scale = 2.35;
    if (enter === 'clip-reveal') clipPath = 'inset(0 100% 0 0)';
  } else {
    switch (enter) {
      case 'slide-up': {
        const e = easeOutExpo(rawP);
        opacity = clamp(rawP * 2.4, 0, 1);
        translateY = (1 - e) * distance;
        break;
      }
      case 'spring-pop': {
        const s = springEval(elapsed, { stiffness: 320, damping: 18 });
        opacity = clamp(elapsed / 0.14, 0, 1);
        scale = 0.72 + 0.28 * s;
        translateY = (1 - clamp(s, 0, 1.15)) * 18;
        break;
      }
      case 'scale-punch': {
        const s = springEval(elapsed, { stiffness: 380, damping: 22 });
        opacity = clamp(elapsed / 0.1, 0, 1);
        scale = 1.28 - 0.28 * s;
        break;
      }
      case 'fade-blur': {
        const e = easeOutCubic(rawP);
        opacity = e;
        blurPx = (1 - e) * 14;
        translateY = (1 - e) * 14;
        break;
      }
      case 'clip-reveal': {
        const e = easeOutExpo(rawP);
        opacity = 1;
        const rightPct = (1 - e) * 100;
        clipPath = `inset(0 ${rightPct.toFixed(2)}% 0 0)`;
        break;
      }
      case 'slam': {
        const e = easeOutExpo(rawP);
        opacity = clamp(rawP * 4.5, 0, 1);
        scale = 2.35 - 1.35 * e;
        blurPx = (1 - e) * 6;
        break;
      }
    }
  }

  const finalScale = scale * (1 + (beatBump ? beatPulse * beatBump : 0));

  const transforms: string[] = [];
  if (Math.abs(translateY) > 0.05) {
    transforms.push(`translate3d(0, ${translateY.toFixed(2)}px, 0)`);
  }
  if (Math.abs(finalScale - 1) > 0.0005) {
    transforms.push(`scale(${finalScale.toFixed(4)})`);
  }

  const composedStyle: React.CSSProperties = {
    ...style,
    opacity,
    transform: transforms.length
      ? `${transforms.join(' ')}${style?.transform ? ` ${style.transform}` : ''}`
      : style?.transform,
    filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : style?.filter,
    clipPath: clipPath ?? style?.clipPath,
    willChange: 'transform, opacity',
  };

  return (
    <div
      className={className}
      style={composedStyle}
      data-ui-id={uiId}
    >
      {children}
    </div>
  );
};
