import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  PHYSICAL_FILTER_IDS,
  PhysicalBrushFilters,
  clamp,
  easeInOutCubic,
  easeOutExpo,
  lerp,
} from '@kit/primitives';
import { drawImpastoSwirlStrokes } from './promoUtils';

/**
 * Act 05 (6 beats · 3.60s @ 100 BPM — Koto "HEY!" Chant Ignition!)
 * 100% Pure-Code Western Modern Masters Motion & Live UI Gallery Track (ZERO raw images!):
 * - L0: Procedural Van Gogh 3D Impasto Swirling Night-Sky Flow Field Canvas!
 * - L1: Huge horizontal sweeping gallery track (`1,900px`) of 3 LIVE CODE-RENDERED MASTER UI CARDS:
 *   1. Van Gogh Impasto Concentric Radial Gauge UI
 *   2. Klimt Gold-Leaf Geometric Mosaic Quote UI
 *   3. Kandinsky Kinetic Bauhaus Vector Symphony UI
 */
export const PromoAct5OilMasters: React.FC = () => {
  const oilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const headerP = easeOutExpo(clamp(localT / 0.42, 0, 1));
  const trackShiftX = lerp(90, -890, easeInOutCubic(progress));
  const gaugePct = Math.round(lerp(42, 98, easeOutExpo(clamp(localT / 1.4, 0, 1))));

  useLayoutEffect(() => {
    const canvas = oilCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep starry ultramarine-indigo underpainting
    const bg = ctx.createRadialGradient(width * 0.72, height * 0.25, 40, width * 0.5, height * 0.5, height * 0.8);
    bg.addColorStop(0, '#1D3E78');
    bg.addColorStop(0.45, '#0F224D');
    bg.addColorStop(1, '#070F26');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Dense 3D impasto brushstrokes spiraling continuously
    drawImpastoSwirlStrokes(ctx, width, height, globalT, 1.35);
    drawImpastoSwirlStrokes(ctx, width, height, globalT + 2.5, 0.9);
  }, [width, height, globalT]);

  return (
    <div
      data-ui-id="promo-act5-oil-masters"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#070F26',
        fontFamily: "'SF Pro Display', 'PingFang SC', Georgia, serif",
      }}
    >
      <PhysicalBrushFilters />
      <canvas ref={oilCanvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />

      {/* Top Header */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '142px 64px 0',
          opacity: headerP,
          transform: `translate3d(0, ${lerp(-32, 0, headerP).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '10px 22px',
            backgroundColor: '#F4D35E',
            color: '#0D1B3E',
            fontFamily: "'SF Mono', ui-monospace, monospace",
            fontSize: 21,
            fontWeight: 900,
            letterSpacing: '0.12em',
            filter: `url(#${PHYSICAL_FILTER_IDS.oilImpasto})`,
          }}
        >
          IMPASTO × GOLD LEAF × ABSTRACT · 纯代码艺术 UI
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 64,
            fontWeight: 900,
            color: '#FFFBEB',
            lineHeight: 1.15,
            textShadow: '0 6px 28px rgba(4, 10, 28, 0.78)',
          }}
        >
          厚涂旋涡 · 金箔镶嵌 · 抽象交响
        </div>
      </div>

      {/* Massive Horizontal Sweeping Pure-Code Master UI Gallery Track */}
      <div
        data-ui-id="act5-gallery-track"
        style={{
          position: 'absolute',
          left: 0,
          bottom: 270,
          zIndex: 3,
          display: 'flex',
          alignItems: 'stretch',
          gap: 36,
          paddingLeft: 64,
          transform: `translate3d(${trackShiftX.toFixed(2)}px, 0, 0)`,
        }}
      >
        {/* CARD 1: Van Gogh Impasto Concentric Star-Halo Radial Gauge UI */}
        <div
          style={{
            width: 590,
            height: 760,
            flexShrink: 0,
            backgroundColor: 'rgba(13, 27, 62, 0.94)',
            border: '6px solid #F4D35E',
            padding: '34px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 28px 66px rgba(0, 0, 0, 0.55)',
            filter: `url(#${PHYSICAL_FILTER_IDS.oilImpasto})`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 20, fontWeight: 800, color: '#F4D35E', letterSpacing: '0.14em' }}>
            VAN GOGH · IMPASTO GAUGE UI
          </div>
          {/* Live SVG Concentric Brushwork Star Halo Gauge */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: 390 }}>
            <svg width="360" height="360" viewBox="0 0 360 360">
              <circle cx="180" cy="180" r="148" fill="none" stroke="#1E3A8A" strokeWidth="18" strokeDasharray="24 10" transform={`rotate(${(globalT * 25).toFixed(1)} 180 180)`} />
              <circle cx="180" cy="180" r="120" fill="none" stroke="#60A5FA" strokeWidth="14" strokeDasharray="18 12" transform={`rotate(${(-globalT * 36).toFixed(1)} 180 180)`} />
              <circle
                cx="180"
                cy="180"
                r="92"
                fill="none"
                stroke="#F4D35E"
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray={`${(578 * (gaugePct / 100)).toFixed(1)} 578`}
                transform="rotate(-90 180 180)"
              />
            </svg>
            <div style={{ position: 'absolute', textAlign: 'center', color: '#FFFBEB' }}>
              <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1 }}>{gaugePct}%</div>
              <div style={{ fontSize: 22, color: '#FDE68A', fontWeight: 700, marginTop: 6 }}>笔触能量值</div>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 38, fontWeight: 900, color: '#FFFBEB' }}>梵高 · 星月夜厚涂仪表盘</div>
            <div style={{ marginTop: 8, fontSize: 22, color: '#BFDBFE' }}>3D 立体油画高光滤镜 + 涡旋同心圆动效</div>
          </div>
        </div>

        {/* CARD 2: Klimt Vienna Gold-Leaf Geometric Mosaic UI */}
        <div
          style={{
            width: 590,
            height: 760,
            flexShrink: 0,
            backgroundColor: '#17130C',
            border: '6px solid #E5B94C',
            padding: '34px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 28px 66px rgba(0, 0, 0, 0.55)',
            transform: `rotate(-1.2deg) scale(${(1 + beatPulse * 0.015).toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 20, fontWeight: 800, color: '#F7D57E', letterSpacing: '0.14em' }}>
            KLIMT · GOLD-LEAF MOSAIC UI
          </div>
          {/* Procedural Gold-Leaf Geometric Mosaic Tile Wall */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, height: 380 }}>
            {Array.from({ length: 24 }, (_, i) => {
              const isGold = i % 3 !== 0;
              const shimmer = 0.72 + 0.28 * Math.sin(globalT * 4 + i * 0.9);
              return (
                <div
                  key={i}
                  style={{
                    background: isGold
                      ? `linear-gradient(135deg, #F6D87B 0%, #C7922E 100%)`
                      : i % 2 === 0
                        ? '#2A2318'
                        : '#9E3A2F',
                    border: '2px solid #F7D57E',
                    borderRadius: i % 5 === 0 ? '50%' : 3,
                    opacity: shimmer,
                  }}
                />
              );
            })}
          </div>
          <div>
            <div style={{ fontSize: 38, fontWeight: 900, color: '#FFFBEB' }}>克里姆特 · 维也纳金箔卡</div>
            <div style={{ marginTop: 8, fontSize: 22, color: '#E5C77B' }}>程序化鎏金马赛克矩阵 × 复古几何边框</div>
          </div>
        </div>

        {/* CARD 3: Kandinsky Bauhaus Abstract Symphony Vector UI */}
        <div
          style={{
            width: 590,
            height: 760,
            flexShrink: 0,
            backgroundColor: '#F7F4EC',
            border: '6px solid #18181B',
            padding: '34px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 28px 66px rgba(0, 0, 0, 0.5)',
            transform: 'rotate(1.2deg)',
          }}
        >
          <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 20, fontWeight: 800, color: '#DC2626', letterSpacing: '0.14em' }}>
            KANDINSKY · GEOMETRIC SYMPHONY
          </div>
          {/* Live Kinetic Abstract Composition SVG */}
          <svg width="510" height="390" viewBox="0 0 510 390" style={{ display: 'block' }}>
            <circle cx="110" cy="110" r={62 + beatPulse * 10} fill="#18181B" />
            <circle cx="110" cy="110" r="32" fill="#5B4B8A" />
            <circle cx="170" cy="155" r="28" fill="#DC2626" />
            <polygon points="240,320 340,55 430,320" fill="none" stroke="#18181B" strokeWidth="6" />
            <line x1="30" y1="290" x2="480" y2="95" stroke="#18181B" strokeWidth="8" />
            <line x1="60" y1="340" x2="460" y2="210" stroke="#DC2626" strokeWidth="5" />
            <circle cx={380 + Math.sin(globalT * 3) * 14} cy="120" r="36" fill="#F2C12E" stroke="#18181B" strokeWidth="5" />
            <rect x="290" y="230" width="76" height="76" fill="#1D4ED8" stroke="#18181B" strokeWidth="5" transform={`rotate(${(globalT * 20).toFixed(1)} 328 268)`} />
          </svg>
          <div>
            <div style={{ fontSize: 38, fontWeight: 900, color: '#18181B' }}>康定斯基 · 抽象交响动效</div>
            <div style={{ marginTop: 8, fontSize: 22, color: '#52525B' }}>点线面随节拍律动 × 包豪斯非对称构成</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoAct5OilMasters;
