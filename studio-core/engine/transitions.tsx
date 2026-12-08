import React from 'react';
import type { TransitionType } from './types';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export interface TransitionLayerProps {
  type: TransitionType;
  progress: number; // 0 -> 1 across transition window; 1 means fully settled
  incoming: React.ReactNode;
  outgoing?: React.ReactNode;
}

/**
 * 100% deterministic cross-scene transition compositor driven strictly by `progress`.
 * Supports: cut, flash-cut, zoom-punch, whip-pan-up, whip-pan-left, fade-blur, iris-wipe.
 */
export function SceneTransitionComposer({
  type,
  progress,
  incoming,
  outgoing,
}: TransitionLayerProps) {
  const p = clamp01(progress);

  if (!outgoing || type === 'cut' || p >= 0.999) {
    return <div className="relative w-full h-full overflow-hidden">{incoming}</div>;
  }

  if (type === 'flash-cut') {
    // Outgoing visible first 35%, peak luminous white flash around 40%, incoming settles smoothly
    const showIncoming = p >= 0.38;
    const flashOpacity =
      p < 0.4
        ? easeOutCubic(p / 0.4) * 0.95
        : (1 - easeOutCubic((p - 0.4) / 0.6)) * 0.95;
    const inScale = 1 + (1 - easeOutCubic(Math.max(0, (p - 0.35) / 0.65))) * 0.045;

    return (
      <div className="relative w-full h-full overflow-hidden">
        {!showIncoming ? (
          <div className="absolute inset-0">{outgoing}</div>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              transform: `scale(${inScale.toFixed(4)})`,
              transformOrigin: 'center center',
            }}
          >
            {incoming}
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: '#FFFFFF',
            opacity: flashOpacity,
          }}
        />
      </div>
    );
  }

  if (type === 'zoom-punch') {
    const e = easeInOutQuart(p);
    const outScale = 1 + e * 0.24;
    const outOpacity = clamp01(1 - p * 1.65);
    const inScale = 1.18 - easeOutCubic(p) * 0.18;
    const inOpacity = clamp01((p - 0.12) / 0.55);
    const blurPx = Math.sin(p * Math.PI) * 5;

    return (
      <div className="relative w-full h-full overflow-hidden">
        {outOpacity > 0.005 && (
          <div
            className="absolute inset-0"
            style={{
              transform: `scale(${outScale.toFixed(4)})`,
              opacity: outOpacity,
              filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
            }}
          >
            {outgoing}
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${inScale.toFixed(4)})`,
            opacity: inOpacity,
            filter: blurPx > 0.2 ? `blur(${(blurPx * 0.7).toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'whip-pan-up') {
    const e = easeInOutQuart(p);
    const outY = -e * 100;
    const inY = (1 - e) * 100;
    const motionBlur = Math.sin(p * Math.PI) * 8;

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(0, ${outY.toFixed(3)}%, 0)`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(0, ${inY.toFixed(3)}%, 0)`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'whip-pan-left') {
    const e = easeInOutQuart(p);
    const outX = -e * 100;
    const inX = (1 - e) * 100;
    const motionBlur = Math.sin(p * Math.PI) * 8;

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${outX.toFixed(3)}%, 0, 0)`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${inX.toFixed(3)}%, 0, 0)`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'fade-blur') {
    const e = easeOutCubic(p);
    const outBlur = e * 18;
    const inBlur = (1 - e) * 18;

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            opacity: 1 - e,
            filter: outBlur > 0.2 ? `blur(${outBlur.toFixed(2)}px)` : undefined,
            transform: `scale(${(1 + e * 0.03).toFixed(4)})`,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            opacity: e,
            filter: inBlur > 0.2 ? `blur(${inBlur.toFixed(2)}px)` : undefined,
            transform: `scale(${(1.03 - e * 0.03).toFixed(4)})`,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'iris-wipe') {
    const e = easeInOutQuart(p);
    const radiusPct = (e * 125).toFixed(2);
    return (
      <div className="relative w-full h-full overflow-hidden">
        <div className="absolute inset-0">{outgoing}</div>
        <div
          className="absolute inset-0"
          style={{
            clipPath: `circle(${radiusPct}% at 50% 50%)`,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  return <div className="relative w-full h-full overflow-hidden">{incoming}</div>;
}
