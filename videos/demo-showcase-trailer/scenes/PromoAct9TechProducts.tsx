import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutExpo, lerp } from '@kit/primitives';
import { easeOutBack } from './promoUtils';

/**
 * Act 11 (4 beats · 2.40s @ 100 BPM)
 * 100% Pure-Code 1:1 Benchmark Hardware & Product UIs (ZERO raw screenshots!):
 * - Top: Teenage Engineering OP-1 Swedish Industrial Synthesizer Panel (4 live spinning color knobs + OLED synth wave + tactile keys!)
 * - Bottom-Left: Nothing OS 1:1 Glowing Glyph LED Matrix & Red Dot-Matrix Clock!
 * - Bottom-Right: Apple / Linear / Vercel Pixel-Exact Code Card!
 */
export const PromoAct9TechProducts: React.FC = () => {
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const headP = easeOutExpo(clamp(localT / 0.36, 0, 1));
  const c1 = easeOutBack(clamp((localT - 0.06) / 0.42, 0, 1), 1.25);
  const c2 = easeOutBack(clamp((localT - 0.2) / 0.42, 0, 1), 1.25);
  const c3 = easeOutBack(clamp((localT - 0.34) / 0.42, 0, 1), 1.25);

  // Procedural live SVG oscilloscope waveform path for OP-1 OLED screen
  const wavePts: string[] = [];
  for (let x = 0; x <= 420; x += 12) {
    const y = 66 + Math.sin(x * 0.045 + globalT * 9) * (24 + beatPulse * 18) * Math.sin((x / 420) * Math.PI);
    wavePts.push(`${x},${y.toFixed(1)}`);
  }

  const knobs = [
    { col: '#3B82F6', label: 'BPM', deg: globalT * 85 },
    { col: '#22C55E', label: 'CUT', deg: -globalT * 65 + 40 },
    { col: '#E5E7EB', label: 'FX', deg: globalT * 110 + 90 },
    { col: '#FF5500', label: 'GAIN', deg: -globalT * 95 + 140 },
  ];

  return (
    <div
      data-ui-id="promo-act9-tech-products"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#E9E9E6',
        padding: '122px 54px 250px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        fontFamily: "'SF Mono', 'PingFang SC', ui-monospace, sans-serif",
        color: '#111111',
      }}
    >
      {/* Header */}
      <div style={{ opacity: headP, transform: `translate3d(0, ${lerp(-24, 0, headP).toFixed(2)}px, 0)` }}>
        <div style={{ display: 'inline-block', padding: '7px 18px', backgroundColor: '#FF5500', color: '#FFFFFF', fontSize: 20, fontWeight: 800, letterSpacing: '0.14em' }}>
          34 BENCHMARK WEBSITES &amp; HARDWARE · 1:1 CODE UI
        </div>
        <div style={{ marginTop: 14, fontFamily: "'SF Pro Display', 'PingFang SC', sans-serif", fontSize: 54, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
          工业级硬件与硅谷产品 1:1 实时代码复刻
        </div>
      </div>

      {/* TOP: Teenage Engineering OP-1 1:1 Interactive Code Synthesizer Panel */}
      <div
        data-ui-id="act9-op1-panel"
        style={{
          height: 530,
          backgroundColor: '#F3F3EF',
          border: '4px solid #1C1C1E',
          borderRadius: 20,
          padding: '28px 32px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 24px 52px rgba(0, 0, 0, 0.12)',
          transform: `translate3d(${lerp(-420, 0, clamp(c1, 0, 1.06)).toFixed(2)}px, 0, 0)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: '0.14em', color: '#111111' }}>
            TEENAGE ENGINEERING · OP-1 FIELD
          </span>
          <span style={{ padding: '5px 14px', backgroundColor: '#FF5500', color: '#FFF', fontSize: 17, fontWeight: 800, borderRadius: 4 }}>
            REC ● 60FPS
          </span>
        </div>

        {/* OLED Screen + 4 Spinning Color-Coded Encoder Knobs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {/* Black OLED Waveform Display */}
          <div
            style={{
              width: 440,
              height: 184,
              backgroundColor: '#0A0B0D',
              borderRadius: 12,
              border: '3px solid #27272A',
              padding: '14px 16px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: '#38BDF8', fontWeight: 700 }}>
              <span>KOTO_SYNC // 100 BPM</span>
              <span style={{ color: '#FF5500' }}>CH-01</span>
            </div>
            <svg width="404" height="124" viewBox="0 0 420 132">
              <line x1="0" y1="66" x2="420" y2="66" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <polyline points={wavePts.join(' ')} fill="none" stroke="#FF5500" strokeWidth="4.5" strokeLinecap="round" />
            </svg>
          </div>

          {/* 4 Iconic Color-Coded Rotating Knobs */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }}>
            {knobs.map((k) => (
              <div key={k.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: '50%',
                    backgroundColor: k.col,
                    border: '3.5px solid #1C1C1E',
                    boxShadow: '0 8px 0 rgba(0,0,0,0.16)',
                    position: 'relative',
                    transform: `rotate(${k.deg.toFixed(1)}deg)`,
                  }}
                >
                  <div style={{ position: 'absolute', left: '50%', top: 8, width: 5, height: 22, backgroundColor: '#111111', transform: 'translateX(-50%)', borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: '#52525B' }}>{k.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Tactile White Mechanical Keyboard Keys */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 8 }}>
          {Array.from({ length: 12 }, (_, i) => {
            const pressed = i === Math.floor(globalT * 6) % 12;
            return (
              <div
                key={i}
                style={{
                  height: 76,
                  borderRadius: 10,
                  backgroundColor: pressed ? '#FF5500' : '#FFFFFF',
                  border: '2.5px solid #1C1C1E',
                  boxShadow: pressed ? 'none' : '0 5px 0 #C7C7C2',
                  transform: pressed ? 'translateY(4px)' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* BOTTOM SPLIT: Nothing OS Glyph LED Matrix (Left) + Apple/Linear/Vercel Card (Right) */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Nothing OS 1:1 Glowing Glyph Backplate + Dot-Matrix Clock */}
        <div
          style={{
            backgroundColor: '#121215',
            borderRadius: 24,
            border: '3px solid #27272A',
            padding: '28px 26px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#FFFFFF',
            transform: `translate3d(0, ${lerp(360, 0, clamp(c2, 0, 1.06)).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 18, fontWeight: 900, letterSpacing: '0.2em', color: '#EF4444' }}>NOTHING OS</span>
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444', boxShadow: '0 0 12px #EF4444' }} />
          </div>
          {/* Live Pulsing Glyph LED Ring */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <svg width="240" height="240" viewBox="0 0 240 240">
              <circle
                cx="120"
                cy="120"
                r="88"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="190 42 140 42"
                opacity={(0.65 + beatPulse * 0.35).toFixed(2)}
                style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.85))' }}
              />
              <circle cx="120" cy="120" r="46" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="4" strokeDasharray="6 6" />
              <text x="120" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="30" fontWeight="900" fontFamily="monospace">
                100 BPM
              </text>
            </svg>
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '0.12em', textAlign: 'center', color: '#E4E4E7' }}>
            GLYPH 灯效 × 红点阵动效
          </div>
        </div>

        {/* Apple / Linear / Vercel 1:1 Code Spec Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 24,
            border: '2px solid rgba(0,0,0,0.09)',
            padding: '30px 28px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 18px 42px rgba(15, 23, 42, 0.08)',
            transform: `translate3d(${lerp(420, 0, clamp(c3, 0, 1.06)).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#0071E3', letterSpacing: '0.12em' }}>
              PIXEL-EXACT REACT CODE
            </div>
            <div style={{ marginTop: 12, fontFamily: "'SF Pro Display', 'PingFang SC', sans-serif", fontSize: 38, fontWeight: 900, lineHeight: 1.2 }}>
              Apple · Linear
              <br />
              Stripe · Vercel
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['React 19 + Tailwind v4 原生实装', '1,699 开源组件离线毫秒检索', '弹簧微交互与硬件旋钮动效'].map((line) => (
              <div key={line} style={{ padding: '14px 16px', borderRadius: 12, backgroundColor: '#F5F5F7', fontSize: 20, fontWeight: 700, color: '#1D1D1F' }}>
                ▸ {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoAct9TechProducts;
