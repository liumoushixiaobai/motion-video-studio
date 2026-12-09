import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutExpo, lerp } from '@kit/primitives';

const RISER_BEATS = [
  { num: '270', label: 'CODE SKINS', sub: '美术史 × 80款游戏 × 工业UI', color: '#38BDF8', bg: '#071324' },
  { num: '16', label: 'TRANSITIONS', sub: '大位移电影级转场全拉满', color: '#F43F5E', bg: '#1D070F' },
  { num: '60 FPS', label: 'ZERO DRIFT', sub: '纯代码确定性逐帧渲染', color: '#FACC15', bg: '#1B1506' },
  { num: 'DROP!', label: 'UNLEASH ALL', sub: '20 种纯代码 UI 极限狂切引爆', color: '#FFFFFF', bg: '#0D0B14' },
];

/**
 * Act 09 (4 beats · 2.40s @ 100 BPM — Locked to CloZee 《Koto》 Solo Shamisen Fill 1:53.74 -> 1:56.14!)
 * 100% Pure-Code High-Voltage Riser with radial kinetic rays & expanding shockwave rings (ZERO raw images!).
 */
export const PromoAct12DropRiser: React.FC = () => {
  const { localT, duration, width, height } = useSceneClock();

  const beatDur = duration / 4; // exact 0.600s per beat @ 100 BPM
  const rawIdx = Math.floor(localT / beatDur);
  const idx = clamp(rawIdx, 0, 3);
  const bT = localT - rawIdx * beatDur;
  const bp = clamp(bT / beatDur, 0, 1);
  const punch = easeOutExpo(clamp(bT / 0.22, 0, 1));

  const item = RISER_BEATS[idx];
  const isFinal = idx === 3;
  const ringSize = lerp(220, 1440, easeOutExpo(bp));
  const scale = isFinal ? lerp(0.75, 1.24, easeOutExpo(bp)) : lerp(1.34, 1.0, punch);

  return (
    <div
      data-ui-id="promo-act12-drop-riser"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: item.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'SF Pro Display', 'Impact', 'PingFang SC', sans-serif",
      }}
    >
      {/* Pure Procedural Kinetic Radial Burst Rays */}
      <svg
        aria-hidden="true"
        width="1400"
        height="1400"
        viewBox="0 0 1000 1000"
        style={{
          position: 'absolute',
          opacity: 0.22,
          transform: `rotate(${(idx * 18 + bp * 25).toFixed(2)}deg) scale(${lerp(0.9, 1.2, bp).toFixed(4)})`,
        }}
      >
        {Array.from({ length: 24 }, (_, i) => {
          const ang = (i * 15 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={500 + Math.cos(ang) * 140}
              y1={500 + Math.sin(ang) * 140}
              x2={500 + Math.cos(ang) * 490}
              y2={500 + Math.sin(ang) * 490}
              stroke={item.color}
              strokeWidth={i % 2 === 0 ? 5 : 2}
            />
          );
        })}
      </svg>

      {/* Expanding Concentric Shockwave Rings */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: ringSize,
          height: ringSize,
          borderRadius: '50%',
          border: `6px solid ${item.color}`,
          opacity: clamp(1 - bp, 0, 1) * 0.8,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: ringSize * 0.66,
          height: ringSize * 0.66,
          borderRadius: '50%',
          border: `3px dashed ${item.color}`,
          opacity: clamp(1 - bp * 0.9, 0, 1) * 0.58,
          transform: `rotate(${(bp * 50).toFixed(2)}deg)`,
        }}
      />

      {/* Giant Centered Typographic Slam */}
      <div style={{ position: 'relative', zIndex: 3, textAlign: 'center', transform: `scale(${scale.toFixed(4)})`, padding: '0 48px' }}>
        <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 28, fontWeight: 900, letterSpacing: '0.26em', color: item.color }}>
          {item.label}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: isFinal ? 186 : 168,
            fontWeight: 900,
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
            color: '#FFFFFF',
            textShadow: `0 0 60px ${item.color}99`,
          }}
        >
          {item.num}
        </div>
        <div
          style={{
            marginTop: 28,
            display: 'inline-block',
            padding: '12px 30px',
            backgroundColor: isFinal ? '#E11D48' : 'rgba(255,255,255,0.1)',
            border: `2px solid ${item.color}`,
            color: '#FFFFFF',
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          {item.sub}
        </div>
      </div>

      {/* Beat Flash Overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: item.color,
          opacity: clamp(1 - bT / 0.08, 0, 1) * 0.3,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default PromoAct12DropRiser;
