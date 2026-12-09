import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import { ErodedVermilionSeal, PhysicalBrushFilters, clamp, easeOutCubic, easeOutExpo, lerp } from '@kit/primitives';
import { drawDryBrushPath, easeOutBack } from './promoUtils';

/**
 * Act 01 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure-Code Apple Liquid Glass Opening Hook + 3 Live Code-Rendered Mini UI Specimens
 * (Dry-Brush Zhedaicun UI · Mondrian Structural Grid UI · Persona 5 Jagged HUD) — ZERO raw images!
 */
export const PromoAct1Hook: React.FC = () => {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const badgeP = easeOutExpo(clamp(localT / 0.45, 0, 1));
  const line1P = easeOutExpo(clamp((localT - 0.16) / 0.5, 0, 1));
  const line2P = easeOutExpo(clamp((localT - 0.46) / 0.54, 0, 1));
  const line3P = easeOutExpo(clamp((localT - 0.78) / 0.54, 0, 1));
  const cardL = easeOutBack(clamp((localT - 1.15) / 0.58, 0, 1), 1.3);
  const cardC = easeOutBack(clamp((localT - 1.32) / 0.58, 0, 1), 1.35);
  const cardR = easeOutBack(clamp((localT - 1.48) / 0.58, 0, 1), 1.3);
  const metricsP = easeOutCubic(clamp((localT - 1.85) / 0.52, 0, 1));
  const portalBoost = easeOutExpo(clamp((localT - 3.6) / 1.0, 0, 1));

  useLayoutEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#FAFAFC');
    grad.addColorStop(0.52, '#F3F4F8');
    grad.addColorStop(1, '#E7EBF2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const orb1X = width * 0.22 + Math.sin(globalT * 0.85) * 44;
    const orb1Y = height * 0.22 + Math.cos(globalT * 0.7) * 32;
    const g1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, 460);
    g1.addColorStop(0, `rgba(0, 113, 227, ${(0.12 + beatPulse * 0.05).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(0, 113, 227, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const orb2X = width * 0.82 + Math.cos(globalT * 0.65) * 38;
    const orb2Y = height * 0.74 + Math.sin(globalT * 0.6) * 34;
    const g2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, 480);
    g2.addColorStop(0, 'rgba(94, 92, 230, 0.1)');
    g2.addColorStop(1, 'rgba(94, 92, 230, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(29, 29, 31, 0.075)';
    for (let x = 28; x < width; x += 42) {
      for (let y = 28; y < height; y += 42) {
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tiny subtle dry-brush accent stroke inside top corner
    if (localT > 1.2) {
      drawDryBrushPath(
        ctx,
        [
          { x: 70, y: 128 },
          { x: 260, y: 128 },
        ],
        { color: '#0071E3', width: 2.2, dryness: 0.55, alpha: 0.28, seed: 11, reveal: clamp((localT - 1.2) / 0.8, 0, 1) }
      );
    }
  }, [width, height, globalT, localT, beatPulse]);

  const stats = [
    { val: '270', label: '代码皮肤' },
    { val: '30', label: '视频积木' },
    { val: '16', label: '大位移转场' },
    { val: '60fps', label: '零漂移渲染' },
  ];

  const miniBarH = (idx: number) => 38 + Math.round(32 * Math.abs(Math.sin(globalT * 2.6 + idx * 1.1)));

  return (
    <div
      data-ui-id="promo-act1-hook"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
        color: '#1D1D1F',
      }}
    >
      <PhysicalBrushFilters />
      <canvas
        ref={bgCanvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />

      <div style={{ position: 'relative', zIndex: 2, padding: '160px 64px 0', display: 'flex', flexDirection: 'column' }}>
        {/* Pill Eyebrow */}
        <div
          style={{
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 26px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1.5px solid rgba(0, 0, 0, 0.09)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
            opacity: badgeP,
            transform: `translate3d(${lerp(-60, 0, badgeP).toFixed(2)}px, 0, 0)`,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: '#0071E3',
              boxShadow: '0 0 12px rgba(0, 113, 227, 0.7)',
            }}
          />
          <span style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 22, fontWeight: 700, letterSpacing: '0.1em' }}>
            MOTION VIDEO STUDIO · 100% CODE UI &amp; FX
          </span>
        </div>

        {/* Giant 3-Tier Headline */}
        <div style={{ marginTop: 44 }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
              opacity: line1P,
              transform: `translate3d(0, ${lerp(36, 0, line1P).toFixed(2)}px, 0)`,
            }}
          >
            纯代码生成的
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              marginTop: 10,
              background: 'linear-gradient(100deg, #0071E3 0%, #5856D6 52%, #E11D48 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              opacity: line2P,
              transform: `translate3d(0, ${lerp(42, 0, line2P).toFixed(2)}px, 0)`,
            }}
          >
            270 种美学 UI 与动效
          </div>
          <div
            style={{
              fontSize: 68,
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.16,
              marginTop: 10,
              opacity: line3P,
              transform: `translate3d(0, ${lerp(40, 0, line3P).toFixed(2)}px, 0)`,
            }}
          >
            直接渲染 60fps 电影级成片
          </div>
        </div>

        <div style={{ marginTop: 26, fontSize: 29, fontWeight: 500, color: '#6E6E73', lineHeight: 1.45, opacity: line3P }}>
          不是静态贴图！把古画笔触、现代大师骨架与 1:1 游戏 HUD 全部写进实时动效组件
        </div>

        {/* 3 Live Pure-Code Mini UI Specimens flying in from Left / Bottom / Right */}
        <div
          data-ui-id="act1-live-specimens"
          style={{
            marginTop: 52,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            transform: `scale(${(1 + portalBoost * 0.08).toFixed(4)})`,
          }}
        >
          {/* Specimen 1: Live Dry-Brush Chinese Ink UI Specimen */}
          <div
            style={{
              height: 400,
              borderRadius: 18,
              backgroundColor: '#EAE6DC',
              border: '3px solid #1F2428',
              padding: '22px 20px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 22px 48px rgba(15, 23, 42, 0.12)',
              opacity: clamp(cardL, 0, 1),
              transform: `translate3d(${lerp(-280, 0, clamp(cardL, 0, 1.06)).toFixed(2)}px, 10px, 0)`,
              fontFamily: "'Songti SC', Georgia, serif",
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#9E3A2F', letterSpacing: '0.1em' }}>古画笔触 UI</span>
              <ErodedVermilionSeal char="墨" size={34} />
            </div>
            <div>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#1A1C1E', lineHeight: 1.25 }}>枯笔折带 · 留白石牌</div>
              <div style={{ marginTop: 16, height: 10, backgroundColor: '#D6D0C2', position: 'relative' }}>
                <div style={{ width: `${Math.round(55 + 30 * Math.abs(Math.sin(globalT * 1.4)))}%`, height: '100%', backgroundColor: '#263743' }} />
              </div>
              <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                <span style={{ padding: '4px 10px', border: '1.5px solid #1A1C1E', fontSize: 15, fontWeight: 700 }}>宣纸洇墨</span>
                <span style={{ padding: '4px 10px', backgroundColor: '#263743', color: '#FAF7F0', fontSize: 15, fontWeight: 700 }}>飞白</span>
              </div>
            </div>
            <div style={{ borderTop: '1.5px solid #292C2F', paddingTop: 10, fontSize: 16, color: '#4F5357', fontWeight: 700 }}>
              111 位中外艺术大师
            </div>
          </div>

          {/* Specimen 2: Live Piet Mondrian Architectural Grid UI Specimen */}
          <div
            style={{
              height: 400,
              borderRadius: 4,
              backgroundColor: '#111111',
              border: '6px solid #111111',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: '1.3fr 1fr 0.7fr',
              gap: 6,
              boxShadow: '0 26px 56px rgba(15, 23, 42, 0.16)',
              opacity: clamp(cardC, 0, 1),
              transform: `translate3d(0, ${lerp(280, -14, clamp(cardC, 0, 1.06)).toFixed(2)}px, 0)`,
            }}
          >
            <div style={{ gridColumn: '1 / 3', backgroundColor: '#D62828', padding: 18, color: '#FFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: "'SF Mono', monospace", fontSize: 14, fontWeight: 800 }}>MODERN UI</span>
              <span style={{ fontSize: 28, fontWeight: 900 }}>蒙德里安网格</span>
            </div>
            <div style={{ backgroundColor: '#1449A8', padding: 14, color: '#FFF', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 32, fontWeight: 900 }}>24+</span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>结构原型</span>
            </div>
            <div style={{ backgroundColor: '#F7F5EE', padding: 12, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around' }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: 22, height: miniBarH(i), backgroundColor: i === 1 ? '#D62828' : '#111111' }} />
              ))}
            </div>
            <div style={{ backgroundColor: '#F2C12E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18 }}>DE STIJL</div>
            <div style={{ backgroundColor: '#F7F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 16 }}>TOKENS</div>
          </div>

          {/* Specimen 3: Live Persona 5 1:1 Jagged HUD Specimen */}
          <div
            style={{
              height: 400,
              borderRadius: 12,
              backgroundColor: '#D91926',
              border: '4px solid #0A0A0C',
              padding: '20px 18px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflow: 'hidden',
              position: 'relative',
              boxShadow: '0 22px 48px rgba(15, 23, 42, 0.16)',
              opacity: clamp(cardR, 0, 1),
              transform: `translate3d(${lerp(280, 0, clamp(cardR, 0, 1.06)).toFixed(2)}px, 10px, 0)`,
            }}
          >
            <div style={{ backgroundColor: '#0A0A0C', color: '#FFF', padding: '10px 14px', border: '3px solid #FFF', transform: 'rotate(-5deg)' }}>
              <div style={{ fontSize: 14, color: '#FACC15', fontWeight: 900 }}>1:1 GAME HUD</div>
              <div style={{ fontSize: 28, fontWeight: 900 }}>80 GAMES</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {['△ 战斗指令', '○ 倍率芯片', '× 义体矩阵'].map((item, i) => (
                <div
                  key={item}
                  style={{
                    backgroundColor: i === Math.floor(globalT * 2.5) % 3 ? '#FFFFFF' : '#0A0A0C',
                    color: i === Math.floor(globalT * 2.5) % 3 ? '#0A0A0C' : '#FFFFFF',
                    padding: '8px 12px',
                    fontSize: 18,
                    fontWeight: 900,
                    transform: `rotate(${i % 2 === 0 ? -3 : 2}deg)`,
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
            <div style={{ backgroundColor: '#0A0A0C', color: '#FFF', padding: '8px 12px', fontSize: 15, fontWeight: 800, border: '2px solid #FFF' }}>
              全动态代码 1:1 复刻
            </div>
          </div>
        </div>

        {/* Bottom Metrics Bar */}
        <div
          style={{
            marginTop: 48,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            opacity: metricsP,
            transform: `translate3d(0, ${lerp(28, 0, metricsP).toFixed(2)}px, 0)`,
          }}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              style={{
                borderRadius: 20,
                backgroundColor: 'rgba(255, 255, 255, 0.88)',
                border: '1px solid rgba(0, 0, 0, 0.08)',
                padding: '22px 14px',
                textAlign: 'center',
                boxShadow: '0 10px 26px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em' }}>{s.val}</div>
              <div style={{ marginTop: 6, fontSize: 20, fontWeight: 600, color: '#6E6E73' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromoAct1Hook;
