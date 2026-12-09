import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  ErodedVermilionSeal,
  PHYSICAL_FILTER_IDS,
  PhysicalBrushFilters,
  clamp,
  easeInOutCubic,
  easeOutExpo,
  lerp,
  seededRandom,
} from '@kit/primitives';
import { drawDryBrushPath, drawGoldDust, easeOutBack } from './promoUtils';

/**
 * Act 02 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure Procedural Mineral Blue-Green Ink Wash (`千里江山青绿山水`) Motion & Museum Scroll UI!
 * Zero raw painting `<img>` — renders real layered antique silk grain, translucent azurite/malachite
 * mineral wash waves, drifting gold leaf, multi-bristle ink-bleed borders, and live Song-scroll KPI UI!
 */
export const PromoAct2SongScrolls: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const colP = easeOutExpo(clamp((localT - 0.1) / 0.55, 0, 1));
  const card1 = easeOutBack(clamp((localT - 0.25) / 0.58, 0, 1), 1.2);
  const card2 = easeOutBack(clamp((localT - 0.65) / 0.58, 0, 1), 1.2);
  const card3 = easeOutBack(clamp((localT - 1.05) / 0.58, 0, 1), 1.2);
  const barGrow = easeOutExpo(clamp((localT - 0.5) / 1.5, 0, 1));

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Antique Song Dynasty woven silk substrate (`古绢暖赭底`)
    const silkGrad = ctx.createLinearGradient(0, 0, width * 0.2, height);
    silkGrad.addColorStop(0, '#DFCFA9');
    silkGrad.addColorStop(0.5, '#D2BE91');
    silkGrad.addColorStop(1, '#BEA675');
    ctx.fillStyle = silkGrad;
    ctx.fillRect(0, 0, width, height);

    // Fine horizontal silk weft fibers
    ctx.strokeStyle = 'rgba(92, 72, 42, 0.05)';
    ctx.lineWidth = 1;
    for (let y = 6; y < height; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Flowing procedural azurite & malachite mineral wash ridges (`石青/石绿罩染气韵`)
    const drift = easeInOutCubic(progress);
    const layers = [
      { baseY: height * 0.58, amp: 130, col1: 'rgba(30, 107, 114, 0.42)', col2: 'rgba(196, 152, 78, 0.06)', shift: -180 * drift, seed: 1 },
      { baseY: height * 0.68, amp: 155, col1: 'rgba(22, 84, 98, 0.58)', col2: 'rgba(42, 128, 108, 0.14)', shift: 240 * drift, seed: 2 },
      { baseY: height * 0.79, amp: 120, col1: 'rgba(20, 62, 68, 0.72)', col2: 'rgba(24, 48, 44, 0.25)', shift: -260 * drift, seed: 3 },
    ];

    for (const ly of layers) {
      ctx.save();
      const grad = ctx.createLinearGradient(0, ly.baseY - ly.amp, 0, height);
      grad.addColorStop(0, ly.col1);
      grad.addColorStop(0.45, ly.col2);
      grad.addColorStop(1, 'rgba(22, 34, 30, 0.72)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-40, height + 20);
      const pts: Array<{ x: number; y: number }> = [];
      for (let x = -40; x <= width + 40; x += 28) {
        const nx = (x + ly.shift) * 0.0042;
        const ridge =
          Math.sin(nx + ly.seed * 2.1) * ly.amp * 0.55 +
          Math.cos(nx * 2.3 + ly.seed) * ly.amp * 0.28 +
          Math.sin(nx * 4.7) * 18;
        const py = ly.baseY - Math.abs(ridge) + Math.sin(globalT * 0.9 + ly.seed) * 8;
        ctx.lineTo(x, py);
        if (x >= 0 && x <= width && x % 56 === 0) pts.push({ x, y: py });
      }
      ctx.lineTo(width + 40, height + 20);
      ctx.closePath();
      ctx.fill();

      // Delicate dry-ink *pimacun* (`披麻皴`) contour stroke along the mineral mountain crest
      drawDryBrushPath(ctx, pts, {
        color: '#19373A',
        width: 2.6,
        dryness: 0.62,
        bristles: 5,
        alpha: 0.55,
        seed: 700 + ly.seed * 41,
      });
      ctx.restore();
    }

    // 3. Soft drifting mineral mist ribbons
    for (let i = 0; i < 6; i++) {
      const mx = ((seededRandom(`mist-x-${i}`) * width + globalT * (24 + i * 7)) % (width + 400)) - 200;
      const my = height * (0.48 + i * 0.08);
      const mg = ctx.createRadialGradient(mx, my, 20, mx, my, 260);
      mg.addColorStop(0, 'rgba(248, 241, 222, 0.24)');
      mg.addColorStop(1, 'rgba(248, 241, 222, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(mx - 260, my - 260, 520, 520);
    }

    // 4. Shimmering mineral gold-leaf particles + outer scroll silk border
    drawGoldDust(ctx, width, height, globalT, '#F6DA84', 46);
    const rev = easeOutExpo(clamp(localT / 0.8, 0, 1));
    drawDryBrushPath(
      ctx,
      [
        { x: 38, y: 38 },
        { x: width - 38, y: 38 },
        { x: width - 38, y: height - 38 },
        { x: 38, y: height - 38 },
        { x: 38, y: 38 },
      ],
      { color: '#2B3E3B', width: 2.8, dryness: 0.52, bristles: 6, alpha: 0.68, seed: 711, reveal: rev }
    );
  }, [width, height, globalT, localT, progress]);

  const metrics = [
    { label: '中国历代名家画风', val: '38', unit: '套', pct: 86, color: '#1B5E63' },
    { label: '日本浮世绘与世界大师', val: '73', unit: '套', pct: 94, color: '#2B7A69' },
    { label: '物理媒介滤镜 & 笔触引擎', val: '8+5', unit: '套', pct: 78, color: '#9E3A2F' },
  ];

  return (
    <div
      data-ui-id="promo-act2-song-ui"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        fontFamily: "'Songti SC', 'Noto Serif SC', Georgia, serif",
      }}
    >
      <PhysicalBrushFilters />
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />

      {/* Top Classical Song Silk Vertical Colophon + Editorial Title */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '124px 68px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          opacity: colP,
          transform: `translate3d(0, ${lerp(-28, 0, colP).toFixed(2)}px, 0)`,
        }}
      >
        <div style={{ maxWidth: 660 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '8px 20px',
              backgroundColor: '#1B5E63',
              color: '#FAF5E6',
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.14em',
              filter: `url(#${PHYSICAL_FILTER_IDS.inkBleed})`,
            }}
          >
            ERA 01 · 青绿水墨物理笔触 UI 实装
          </div>
          <div style={{ marginTop: 22, fontSize: 66, fontWeight: 900, color: '#182422', lineHeight: 1.16 }}>
            把千里江山的青绿气韵
            <br />
            变成会呼吸的数据卡片
          </div>
          <div style={{ marginTop: 14, fontSize: 26, fontWeight: 600, color: '#3F4B47', lineHeight: 1.45 }}>
            宣纸帘纹 × 矿物罩染流场 × 生宣洇墨滤镜 × 残缺朱砂印
          </div>
        </div>

        {/* Right Vertical Song Seal Block */}
        <div style={{ display: 'flex', flexDirection: 'row-reverse', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ writingMode: 'vertical-rl', fontSize: 38, fontWeight: 900, letterSpacing: '0.26em', color: '#1A2D2B' }}>
            青绿山水皮肤
          </div>
          <ErodedVermilionSeal char="宋" size={56} style={{ marginTop: 6 }} />
        </div>
      </div>

      {/* Live Sliding Song-Silk Scroll UI Data Cards (Flying in from Right -> Left!) */}
      <div
        data-ui-id="act2-song-ui-cards"
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: 58,
          padding: '0 68px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {metrics.map((m, idx) => {
          const cp = idx === 0 ? card1 : idx === 1 ? card2 : card3;
          const shiftX = lerp(idx % 2 === 0 ? 480 : -480, 0, clamp(cp, 0, 1.06));
          return (
            <div
              key={m.label}
              style={{
                backgroundColor: 'rgba(249, 244, 231, 0.92)',
                border: '2.5px solid #26413F',
                padding: '30px 36px',
                boxShadow: '0 20px 48px rgba(18, 32, 28, 0.2)',
                opacity: clamp(cp, 0, 1),
                transform: `translate3d(${shiftX.toFixed(2)}px, 0, 0) scale(${(1 + beatPulse * 0.008).toFixed(4)})`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: '#182422' }}>{m.label}</span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontSize: 56, fontWeight: 900, color: m.color, fontVariantNumeric: 'tabular-nums' }}>
                    {m.val}
                  </span>
                  <span style={{ fontSize: 24, fontWeight: 700, color: '#4B5551' }}>{m.unit}</span>
                </div>
              </div>
              {/* Watercolor Ink-Bleed Animated Meter Bar */}
              <div
                style={{
                  marginTop: 18,
                  height: 16,
                  backgroundColor: 'rgba(38, 65, 63, 0.14)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${(m.pct * barGrow).toFixed(2)}%`,
                    height: '100%',
                    backgroundColor: m.color,
                    filter: `url(#${PHYSICAL_FILTER_IDS.watercolorEdge})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Quiet Museum Tag */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          right: 68,
          bottom: 270,
          zIndex: 2,
          padding: '18px 28px',
          backgroundColor: 'rgba(20, 42, 40, 0.88)',
          border: '1.5px solid #DFC583',
          color: '#FAF3DF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 23,
          fontWeight: 700,
          opacity: clamp(card3, 0, 1),
        }}
      >
        <span>纯 Canvas 物理宣纸水墨算法 · 零静态图片拼贴</span>
        <span style={{ color: '#F3D27A', fontFamily: "'SF Mono', monospace" }}>PHYSICAL_INK</span>
      </div>
    </div>
  );
};

export default PromoAct2SongScrolls;
