import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutExpo, lerp } from '@kit/primitives';
import { easeOutBack } from './promoUtils';

/**
 * Act 04 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure-Code Piet Mondrian De Stijl Architectural Grid UI (ZERO raw images!).
 * Every primary-color cell flies in from ±640px off-screen and powers live kinetic data charts & tokens!
 */
export const PromoAct4MondrianGrid: React.FC = () => {
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const frameP = easeOutExpo(clamp(localT / 0.35, 0, 1));
  const cTopL = easeOutBack(clamp((localT - 0.06) / 0.48, 0, 1), 1.15);
  const cRed = easeOutBack(clamp((localT - 0.14) / 0.52, 0, 1), 1.2);
  const cChart = easeOutBack(clamp((localT - 0.28) / 0.52, 0, 1), 1.15);
  const cBlue = easeOutBack(clamp((localT - 0.42) / 0.54, 0, 1), 1.2);
  const cCode = easeOutBack(clamp((localT - 0.56) / 0.54, 0, 1), 1.15);
  const cYel = easeOutBack(clamp((localT - 0.7) / 0.52, 0, 1), 1.3);

  const barGrow = easeOutExpo(clamp((localT - 0.45) / 0.9, 0, 1));
  const bars = [
    { h: 78, col: '#D62828', label: 'A' },
    { h: 52, col: '#111111', label: 'B' },
    { h: 92, col: '#1449A8', label: 'C' },
    { h: 66, col: '#F2C12E', label: 'D' },
  ];

  return (
    <div
      data-ui-id="promo-act4-mondrian"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#F5F3EB',
        padding: '104px 44px 250px',
        boxSizing: 'border-box',
        fontFamily: "'Helvetica Neue', 'PingFang SC', -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          border: '12px solid #111111',
          display: 'grid',
          gridTemplateColumns: '310px 1fr 180px',
          gridTemplateRows: '240px 560px 1fr 220px',
          backgroundColor: '#111111',
          gap: 12,
          boxSizing: 'border-box',
          opacity: frameP,
        }}
      >
        {/* Top-Left White Cell */}
        <div
          style={{
            backgroundColor: '#F7F5EE',
            padding: '28px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translate3d(0, ${lerp(-380, 0, clamp(cTopL, 0, 1.08)).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 20, fontWeight: 800, color: '#111111' }}>
            ERA 02 · DE STIJL
            <br />
            LIVE GRID UI
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#111111' }}>风格即结构</div>
        </div>

        {/* Giant Vivid Red Hero Block rockets in from RIGHT */}
        <div
          style={{
            gridColumn: '2 / 4',
            gridRow: '1 / 3',
            backgroundColor: '#D62828',
            padding: '44px 42px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#FFFFFF',
            transform: `translate3d(${lerp(680, 0, clamp(cRed, 0, 1.06)).toFixed(2)}px, 0, 0) scale(${(
              1 +
              beatPulse * 0.012
            ).toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 22, fontWeight: 700, letterSpacing: '0.14em' }}>
            MONDRIAN · ARCHITECTURE AS UI
          </div>
          <div>
            <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1.06 }}>不是重画名画</div>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.22, marginTop: 18 }}>
              把画派骨架直接重构为现代视频排版
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '4px solid rgba(255,255,255,0.45)',
              paddingTop: 22,
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            <span>非对称黄金黑线</span>
            <span>0px 锐利几何</span>
          </div>
        </div>

        {/* Mid-Left LIVE Kinetic De Stijl Bar Chart Cell (100% Pure Code!) */}
        <div
          style={{
            backgroundColor: '#F7F5EE',
            padding: '26px 22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translate3d(${lerp(-480, 0, clamp(cChart, 0, 1.06)).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div>
            <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 17, fontWeight: 800, color: '#111111' }}>
              LIVE METRICS
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>三原色柱状图</div>
          </div>
          <div style={{ height: 340, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingTop: 16 }}>
            {bars.map((b, i) => {
              const livePct = clamp(b.h * barGrow + Math.sin(globalT * 3.4 + i * 1.3) * 8, 12, 98);
              return (
                <div key={b.label} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '100%',
                      height: `${livePct.toFixed(1)}%`,
                      backgroundColor: b.col,
                      border: '4px solid #111111',
                      boxSizing: 'border-box',
                    }}
                  />
                  <span style={{ marginTop: 8, fontFamily: "'SF Mono', monospace", fontSize: 18, fontWeight: 900 }}>
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lower-Left Cobalt Blue KPI Block */}
        <div
          style={{
            gridRow: '3 / 5',
            backgroundColor: '#1449A8',
            color: '#FFFFFF',
            padding: '32px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translate3d(0, ${lerp(520, 0, clamp(cBlue, 0, 1.06)).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 19, fontWeight: 700 }}>
            UI ARCHETYPES
          </div>
          <div>
            <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 0.95 }}>24+</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 14, lineHeight: 1.32 }}>
              独立结构原型
              <br />
              一键彻底换骨
            </div>
          </div>
        </div>

        {/* Lower-Center Design Tokens Card */}
        <div
          style={{
            gridColumn: '2 / 3',
            gridRow: '3 / 5',
            backgroundColor: '#F7F5EE',
            padding: '30px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#111111',
            transform: `translate3d(0, ${lerp(480, 0, clamp(cCode, 0, 1.06)).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900 }}>实时注入 Design Tokens</div>
          <pre
            style={{
              margin: 0,
              padding: '18px 20px',
              backgroundColor: '#111111',
              color: '#F4F2EA',
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 19,
              lineHeight: 1.55,
            }}
          >
{`{
  "archetype": "mondrian-grid-ui",
  "border": "#111111 (12px)",
  "accent": "#D62828",
  "accent2": "#1449A8",
  "radius": 0
}`}
          </pre>
          <div style={{ fontSize: 21, fontWeight: 700, color: '#444444' }}>
            切肤即重排 · 字体/滤镜/装饰全联动
          </div>
        </div>

        {/* Lower-Right Vertical Label & Canary Yellow Slam */}
        <div
          style={{
            backgroundColor: '#F7F5EE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            fontWeight: 900,
            writingMode: 'vertical-rl',
            letterSpacing: '0.2em',
            transform: `translate3d(${lerp(360, 0, clamp(cYel, 0, 1.08)).toFixed(2)}px, 0, 0)`,
          }}
        >
          新造型主义
        </div>
        <div
          style={{
            backgroundColor: '#F2C12E',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 48,
            fontWeight: 900,
            color: '#111111',
            transform: `translate3d(0, ${lerp(360, 0, clamp(cYel, 0, 1.08)).toFixed(2)}px, 0)`,
          }}
        >
          04
        </div>
      </div>
    </div>
  );
};

export default PromoAct4MondrianGrid;
