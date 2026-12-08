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

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export interface TransitionLayerProps {
  type: TransitionType;
  progress: number; // 0 -> 1 across transition window; 1 means fully settled
  incoming: React.ReactNode;
  outgoing?: React.ReactNode;
}

/**
 * 100% deterministic cross-scene transition compositor driven strictly by `progress`.
 * Supports 16 cinematic large-displacement & optical transitions:
 * cut, flash-cut, zoom-punch, zoom-through, whip-pan-up, whip-pan-down, whip-pan-left,
 * whip-pan-right, diagonal-slash, split-curtain-v, split-curtain-h, spin-whip,
 * perspective-flip, shutter-blinds, fade-blur, iris-wipe.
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
    const showIncoming = p >= 0.38;
    const flashOpacity =
      p < 0.4
        ? easeOutCubic(p / 0.4) * 0.96
        : (1 - easeOutCubic((p - 0.4) / 0.6)) * 0.96;
    const inScale = 1 + (1 - easeOutCubic(Math.max(0, (p - 0.35) / 0.65))) * 0.06;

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
    const outScale = 1 + e * 0.32;
    const outOpacity = clamp01(1 - p * 1.65);
    const inScale = 1.24 - easeOutCubic(p) * 0.24;
    const inOpacity = clamp01((p - 0.1) / 0.52);
    const blurPx = Math.sin(p * Math.PI) * 6;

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

  if (type === 'zoom-through') {
    // Deep spatial camera portal fly-through (giant forward Z displacement!)
    const e = easeInOutQuart(p);
    const outScale = 1 + e * 1.85;
    const outOpacity = clamp01(1 - Math.pow(p, 1.35) * 1.45);
    const inScale = 0.42 + easeOutExpo(p) * 0.58;
    const inOpacity = clamp01((p - 0.08) / 0.48);
    const blurPx = Math.sin(p * Math.PI) * 9;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0A0B0F]">
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${inScale.toFixed(4)})`,
            opacity: inOpacity,
            filter: blurPx > 0.3 ? `blur(${(blurPx * 0.55).toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
        {outOpacity > 0.005 && (
          <div
            className="absolute inset-0"
            style={{
              transform: `scale(${outScale.toFixed(4)})`,
              opacity: outOpacity,
              filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
            }}
          >
            {outgoing}
          </div>
        )}
      </div>
    );
  }

  if (type === 'whip-pan-up' || type === 'whip-pan-down') {
    const dir = type === 'whip-pan-up' ? -1 : 1;
    const e = easeInOutQuart(p);
    const outY = dir * e * 104;
    const inY = -dir * (1 - e) * 104;
    const stretchY = 1 + Math.sin(p * Math.PI) * 0.09;
    const motionBlur = Math.sin(p * Math.PI) * 10;

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(0, ${outY.toFixed(3)}%, 0) scaleY(${stretchY.toFixed(4)})`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(0, ${inY.toFixed(3)}%, 0) scaleY(${stretchY.toFixed(4)})`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'whip-pan-left' || type === 'whip-pan-right') {
    const dir = type === 'whip-pan-left' ? -1 : 1;
    const e = easeInOutQuart(p);
    const outX = dir * e * 104;
    const inX = -dir * (1 - e) * 104;
    const stretchX = 1 + Math.sin(p * Math.PI) * 0.1;
    const motionBlur = Math.sin(p * Math.PI) * 10;

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${outX.toFixed(3)}%, 0, 0) scaleX(${stretchX.toFixed(4)})`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${inX.toFixed(3)}%, 0, 0) scaleX(${stretchX.toFixed(4)})`,
            filter: motionBlur > 0.3 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'diagonal-slash') {
    // High-impact Katana / Persona 5 diagonal razor sweep with opposing parallax displacement
    const e = easeInOutQuart(p);
    const edgeTop = -25 + e * 155; // %
    const edgeBot = -55 + e * 155; // %
    const outShift = -e * 18;
    const inShift = (1 - e) * 22;
    const bladeAlpha = Math.sin(p * Math.PI) * 0.92;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0A0A0C]">
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${outShift.toFixed(2)}%, ${(outShift * 0.35).toFixed(2)}%, 0) scale(${(1 + e * 0.08).toFixed(4)})`,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            clipPath: `polygon(-10% 0%, ${edgeTop.toFixed(2)}% 0%, ${edgeBot.toFixed(2)}% 100%, -10% 100%)`,
            transform: `translate3d(${inShift.toFixed(2)}%, ${(-inShift * 0.25).toFixed(2)}%, 0) scale(${(1.08 - e * 0.08).toFixed(4)})`,
          }}
        >
          {incoming}
        </div>
        {/* Glowing razor diagonal blade edge */}
        {bladeAlpha > 0.05 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              clipPath: `polygon(${(edgeTop - 2.4).toFixed(2)}% 0%, ${(edgeTop + 1.2).toFixed(2)}% 0%, ${(edgeBot + 1.2).toFixed(2)}% 100%, ${(edgeBot - 2.4).toFixed(2)}% 100%)`,
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FDE047 50%, #FFFFFF 100%)',
              opacity: bladeAlpha,
            }}
          />
        )}
      </div>
    );
  }

  if (type === 'split-curtain-v') {
    // Outgoing splits cleanly down vertical midline and rockets apart left/right (±55%)
    const e = easeInOutQuart(p);
    const splitPct = e * 56;
    const inScale = 0.84 + easeOutCubic(p) * 0.16;
    const blurPx = Math.sin(p * Math.PI) * 6;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0D0F14]">
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${inScale.toFixed(4)})`,
            opacity: clamp01(0.35 + e * 0.65),
          }}
        >
          {incoming}
        </div>
        {/* Left flying door */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'inset(0 50% 0 0)',
            transform: `translate3d(${(-splitPct).toFixed(2)}%, 0, 0)`,
            filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        {/* Right flying door */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'inset(0 0 0 50%)',
            transform: `translate3d(${splitPct.toFixed(2)}%, 0, 0)`,
            filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
      </div>
    );
  }

  if (type === 'split-curtain-h') {
    // Outgoing splits across horizontal equator and blasts up/down (±55%)
    const e = easeInOutQuart(p);
    const splitPct = e * 56;
    const inScale = 0.85 + easeOutCubic(p) * 0.15;
    const blurPx = Math.sin(p * Math.PI) * 6;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0D0F14]">
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${inScale.toFixed(4)})`,
            opacity: clamp01(0.35 + e * 0.65),
          }}
        >
          {incoming}
        </div>
        {/* Upper flying jaw */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'inset(0 0 50% 0)',
            transform: `translate3d(0, ${(-splitPct).toFixed(2)}%, 0)`,
            filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
        {/* Lower flying jaw */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: 'inset(50% 0 0 0)',
            transform: `translate3d(0, ${splitPct.toFixed(2)}%, 0)`,
            filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          }}
        >
          {outgoing}
        </div>
      </div>
    );
  }

  if (type === 'spin-whip') {
    // High-velocity rotational camera whip with large diagonal swing
    const e = easeInOutQuart(p);
    const outRot = -e * 28;
    const outScale = 1 + e * 0.42;
    const outX = -e * 32;
    const outOpacity = clamp01(1 - p * 1.9);

    const inRot = (1 - e) * 26;
    const inScale = 1.34 - easeOutCubic(p) * 0.34;
    const inX = (1 - e) * 30;
    const inOpacity = clamp01((p - 0.14) / 0.42);
    const blurPx = Math.sin(p * Math.PI) * 11;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0B0C10]">
        {outOpacity > 0.005 && (
          <div
            className="absolute inset-0"
            style={{
              transform: `translate3d(${outX.toFixed(2)}%, 0, 0) rotate(${outRot.toFixed(2)}deg) scale(${outScale.toFixed(4)})`,
              opacity: outOpacity,
              filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
            }}
          >
            {outgoing}
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${inX.toFixed(2)}%, 0, 0) rotate(${inRot.toFixed(2)}deg) scale(${inScale.toFixed(4)})`,
            opacity: inOpacity,
            filter: blurPx > 0.3 ? `blur(${(blurPx * 0.75).toFixed(2)}px)` : undefined,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'perspective-flip') {
    // 3D monumental slab swivel in perspective space
    const e = easeInOutQuart(p);
    const showIn = e >= 0.5;
    const angle = showIn ? (1 - (e - 0.5) * 2) * 88 : -e * 2 * 88;
    const depthScale = 1 - Math.sin(e * Math.PI) * 0.16;

    return (
      <div
        className="relative w-full h-full overflow-hidden bg-[#101217]"
        style={{ perspective: '1800px' }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${depthScale.toFixed(4)}) rotateY(${angle.toFixed(2)}deg)`,
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
        >
          {showIn ? incoming : outgoing}
        </div>
      </div>
    );
  }

  if (type === 'shutter-blinds') {
    // 5-strip architectural kinetic louver displacement sweep (alternating ±100% Y)
    const strips = 5;
    return (
      <div className="relative w-full h-full overflow-hidden">
        <div className="absolute inset-0">{outgoing}</div>
        {Array.from({ length: strips }, (_, idx) => {
          const leftPct = (idx * 100) / strips;
          const rightPct = 100 - ((idx + 1) * 100) / strips;
          const stagger = idx * 0.08;
          const localP = clamp01((p - stagger) / (1 - stagger * 0.75));
          const e = easeOutExpo(localP);
          const dir = idx % 2 === 0 ? -1 : 1;
          const shiftY = dir * (1 - e) * 105;

          return (
            <div
              key={idx}
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${rightPct.toFixed(2)}% 0 ${leftPct.toFixed(2)}%)`,
                transform: `translate3d(0, ${shiftY.toFixed(2)}%, 0)`,
              }}
            >
              {incoming}
            </div>
          );
        })}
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
            transform: `scale(${(1 + e * 0.04).toFixed(4)})`,
          }}
        >
          {outgoing}
        </div>
        <div
          className="absolute inset-0"
          style={{
            opacity: e,
            filter: inBlur > 0.2 ? `blur(${inBlur.toFixed(2)}px)` : undefined,
            transform: `scale(${(1.04 - e * 0.04).toFixed(4)})`,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  if (type === 'iris-wipe') {
    const e = easeInOutQuart(p);
    const radiusPct = (e * 130).toFixed(2);
    const inScale = 1.12 - e * 0.12;
    return (
      <div className="relative w-full h-full overflow-hidden">
        <div className="absolute inset-0">{outgoing}</div>
        <div
          className="absolute inset-0"
          style={{
            clipPath: `circle(${radiusPct}% at 50% 50%)`,
            transform: `scale(${inScale.toFixed(4)})`,
          }}
        >
          {incoming}
        </div>
      </div>
    );
  }

  return <div className="relative w-full h-full overflow-hidden">{incoming}</div>;
}
