import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeInOutCubic, easeOutExpo, lerp } from '@kit/primitives';

/**
 * Act 08 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure-Code Opposing Twin-Column Vertical Conveyors of 6 Iconic 1:1 Game UIs (ZERO raw screenshots!):
 * - Left Column (rockets UPWARD): Balatro CRT `270 × 60` Multiplier + Pixel Cards · Hollow Knight Soul Orb & Masks · Cuphead 1930s Card
 * - Right Column (rockets DOWNWARD): Cyberpunk 2077 Breach Matrix · Octopath HD-2D Walnut BP Plaque · Hades Underworld Crimson Boon HUD
 */
export const PromoAct8IndieCyberGames: React.FC = () => {
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const p = easeInOutCubic(progress);
  const headP = easeOutExpo(clamp(localT / 0.4, 0, 1));
  const leftY = lerp(40, -490, p);
  const rightY = lerp(-490, 40, p);

  const balatroMult = 60 + Math.floor(Math.abs(Math.sin(globalT * 2.5)) * 12);
  const balatroScore = (270 * balatroMult).toLocaleString();
  const hexCells = ['BD', '55', 'E9', '1C', '7A', 'BD', '1C', '55', 'E9', '7A', '55', 'BD'];
  const activeHex = Math.floor(globalT * 5) % hexCells.length;
  const bpLit = (Math.floor(globalT * 2.2) % 4) + 1;

  return (
    <div
      data-ui-id="promo-act8-indie-cyber"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#0A0B0F',
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
      }}
    >
      {/* Opposing Twin Vertical Conveyor Columns */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          right: 44,
          top: 286,
          bottom: 224,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
        }}
      >
        {/* LEFT COLUMN (FLIES UPWARD!) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, transform: `translate3d(0, ${leftY.toFixed(2)}px, 0)` }}>
          {/* 1. BALATRO 1:1 CRT MULTIPLIER & PIXEL POKER CARDS */}
          <div
            style={{
              height: 550,
              flexShrink: 0,
              background: 'radial-gradient(circle at 50% 45%, #236B53 0%, #103227 100%)',
              border: '5px solid #F59E0B',
              borderRadius: 16,
              padding: '24px 22px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* CRT scanline overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 5px)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ backgroundColor: '#D97706', color: '#FFF', padding: '8px 14px', borderRadius: 8, textAlign: 'center', fontSize: 24, fontWeight: 900, border: '3px solid #FEF3C7' }}>
                小丑牌 BALATRO · 1:1
              </div>
              <div style={{ marginTop: 18, backgroundColor: '#1E252B', borderRadius: 12, padding: '16px 14px', border: '3px solid #475569', textAlign: 'center' }}>
                <div style={{ fontSize: 18, color: '#CBD5E1', fontWeight: 700 }}>ROYAL FLUSH · Lv.9</div>
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <span style={{ backgroundColor: '#0093FF', color: '#FFF', padding: '10px 18px', borderRadius: 10, fontSize: 36, fontWeight: 900 }}>270</span>
                  <span style={{ color: '#FE4C40', fontSize: 34, fontWeight: 900 }}>×</span>
                  <span style={{ backgroundColor: '#FE4C40', color: '#FFF', padding: '10px 18px', borderRadius: 10, fontSize: 36, fontWeight: 900, transform: `scale(${(1 + beatPulse * 0.1).toFixed(3)})` }}>
                    {balatroMult}
                  </span>
                </div>
                <div style={{ marginTop: 12, fontFamily: "'SF Mono', monospace", fontSize: 30, fontWeight: 900, color: '#FACC15' }}>
                  = {balatroScore}
                </div>
              </div>
            </div>
            {/* 3 Animated Floating Pixel Playing Cards */}
            <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center', gap: 12 }}>
              {[
                { r: 'A', s: '♠', col: '#111827', rot: -6 },
                { r: 'K', s: '♥', col: '#DC2626', rot: 2 },
                { r: 'J', s: '♦', col: '#D97706', rot: 7 },
              ].map((card, i) => (
                <div
                  key={card.r}
                  style={{
                    width: 112,
                    height: 148,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 10,
                    border: '4px solid #1E293B',
                    boxShadow: '0 10px 0 rgba(0,0,0,0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: card.col,
                    transform: `rotate(${card.rot}deg) translateY(${Math.round(Math.sin(globalT * 4 + i) * 6)}px)`,
                  }}
                >
                  <div style={{ fontSize: 36, fontWeight: 900, lineHeight: 1 }}>{card.r}</div>
                  <div style={{ fontSize: 44, lineHeight: 1 }}>{card.s}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. HOLLOW KNIGHT 1:1 SOUL ORB & WHITE MASKS HUD */}
          <div
            style={{
              height: 510,
              flexShrink: 0,
              background: 'radial-gradient(circle at 30% 30%, #1E2B45 0%, #0A0F1D 100%)',
              border: '3px solid #60A5FA',
              borderRadius: 16,
              padding: '28px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 17, fontWeight: 800, color: '#93C5FD', letterSpacing: '0.12em' }}>
                HOLLOW KNIGHT · 1:1 SOUL HUD
              </div>
              <div style={{ marginTop: 8, fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>空洞骑士 · 灵魂球与面具</div>
            </div>
            {/* Authentic Top-Left Glass Soul Orb + 5 White Mask Vessels */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 116,
                  height: 116,
                  borderRadius: '50%',
                  border: '5px solid #E2E8F0',
                  backgroundColor: '#0F172A',
                  position: 'relative',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 0 26px rgba(147, 197, 253, 0.5)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${Math.round(62 + 16 * Math.sin(globalT * 3))}%`,
                    background: 'linear-gradient(180deg, #FFFFFF 0%, #93C5FD 100%)',
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[0, 1, 2, 3, 4].map((m) => (
                    <div
                      key={m}
                      style={{
                        width: 36,
                        height: 46,
                        borderRadius: '50% 50% 42% 42%',
                        backgroundColor: m < 4 ? '#F8FAFC' : 'rgba(255,255,255,0.16)',
                        border: '2.5px solid #94A3B8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                      }}
                    >
                      {m < 4 && (
                        <>
                          <span style={{ width: 6, height: 10, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                          <span style={{ width: 6, height: 10, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 28, fontWeight: 900, color: '#E2E8F0' }}>
                  ◎ 3,400 GEO
                </div>
              </div>
            </div>
            <div style={{ fontSize: 20, color: '#94A3B8', borderTop: '1px solid rgba(148,163,184,0.25)', paddingTop: 14 }}>
              灵魂液面实时随节拍起伏 · 纯 SVG/CSS 手绘质感
            </div>
          </div>

          {/* 3. CUPHEAD 1930s RUBBER-HOSE TITLE CARD */}
          <div
            style={{
              height: 420,
              flexShrink: 0,
              backgroundColor: '#C5F0D4',
              border: '6px solid #1F242D',
              borderRadius: 12,
              padding: '28px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              color: '#1F242D',
            }}
          >
            <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 18, fontWeight: 900, letterSpacing: '0.16em' }}>
              1930s CARTOON CARD
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, fontWeight: 900, fontStyle: 'italic', lineHeight: 1.1 }}>CUPHEAD</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 900 }}>茶杯头 · 复古手绘标题卡</div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 800, borderTop: '3px solid #1F242D', paddingTop: 12 }}>
              A BRAWL IS SURELY BREWING!
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (FLIES DOWNWARD!) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, transform: `translate3d(0, ${rightY.toFixed(2)}px, 0)` }}>
          {/* 1. OCTOPATH TRAVELER HD-2D 1:1 WALNUT GOLD BP PLAQUE */}
          <div
            style={{
              height: 500,
              flexShrink: 0,
              backgroundColor: '#1E150D',
              border: '5px solid #C8A464',
              boxShadow: 'inset 0 0 0 3px #4D3822',
              padding: '26px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontFamily: "'Songti SC', Georgia, serif",
            }}
          >
            <div>
              <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 17, color: '#C8A464', letterSpacing: '0.14em' }}>
                OCTOPATH HD-2D · 1:1 RPG HUD
              </div>
              <div style={{ marginTop: 8, fontSize: 34, fontWeight: 900, color: '#F6E7C8' }}>
                歧路旅人 · 胡桃木鎏金铭牌
              </div>
            </div>
            {/* Authentic Glowing Orange BP Boost Diamonds */}
            <div style={{ padding: '18px 16px', backgroundColor: 'rgba(12, 8, 5, 0.72)', border: '2px solid #8A6B3E' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: '#F6E7C8' }}>BOOST BP</span>
                <div style={{ display: 'flex', gap: 12 }}>
                  {[1, 2, 3, 4].map((d) => (
                    <div
                      key={d}
                      style={{
                        width: 26,
                        height: 26,
                        transform: 'rotate(45deg)',
                        backgroundColor: d <= bpLit ? '#F59E0B' : '#2D2218',
                        border: '2px solid #FDE68A',
                        boxShadow: d <= bpLit ? '0 0 16px rgba(245, 158, 11, 0.9)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', fontFamily: "'SF Mono', monospace", fontSize: 20, color: '#86EFAC' }}>
                <span>HP 3,840 / 3,840</span>
                <span style={{ color: '#60A5FA' }}>SP 210</span>
              </div>
              <div style={{ marginTop: 8, height: 10, backgroundColor: '#2E2216', border: '1px solid #8A6B3E' }}>
                <div style={{ width: '92%', height: '100%', backgroundColor: '#22C55E' }} />
              </div>
            </div>
            <div style={{ fontSize: 20, color: '#C8A464' }}>BP 增幅菱形豆按节拍逐颗充能点亮</div>
          </div>

          {/* 2. CYBERPUNK 2077 1:1 NIGHT CITY BREACH MATRIX HUD */}
          <div
            style={{
              height: 550,
              flexShrink: 0,
              backgroundColor: '#0E0D14',
              border: '4px solid #FCEE0A',
              clipPath: 'polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 24px 100%, 0 calc(100% - 24px))',
              padding: '24px 22px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontFamily: "'SF Mono', ui-monospace, monospace",
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ backgroundColor: '#FCEE0A', color: '#0A0A0C', padding: '5px 12px', fontSize: 17, fontWeight: 900 }}>
                  BREACH_PROTOCOL
                </span>
                <span style={{ color: '#00F0FF', fontSize: 18, fontWeight: 800 }}>RAM 16/16</span>
              </div>
              <div style={{ marginTop: 12, fontSize: 30, fontWeight: 900, color: '#FF003C', fontFamily: "'PingFang SC', sans-serif" }}>
                赛博朋克 2077 · 夜之城矩阵
              </div>
            </div>

            {/* Live Scanning 4x3 Hex Breach Matrix */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {hexCells.map((hex, i) => {
                const hit = i === activeHex || i === (activeHex + 5) % hexCells.length;
                return (
                  <div
                    key={i}
                    style={{
                      padding: '16px 0',
                      textAlign: 'center',
                      fontSize: 24,
                      fontWeight: 900,
                      backgroundColor: hit ? '#FCEE0A' : 'rgba(255, 0, 60, 0.14)',
                      color: hit ? '#0A0A0C' : '#00F0FF',
                      border: `2px solid ${hit ? '#FFFFFF' : 'rgba(252,238,10,0.4)'}`,
                    }}
                  >
                    {hex}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} style={{ flex: 1, height: 14, backgroundColor: i < 10 ? '#00F0FF' : 'rgba(0,240,255,0.2)' }} />
              ))}
            </div>
          </div>

          {/* 3. HADES 1:1 UNDERWORLD CRIMSON HP & BOON HUD */}
          <div
            style={{
              height: 430,
              flexShrink: 0,
              background: 'linear-gradient(135deg, #1F0B10 0%, #0F090C 100%)',
              border: '3.5px solid #EF4444',
              padding: '26px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 17, fontWeight: 800, color: '#F59E0B', letterSpacing: '0.14em' }}>
              HADES · UNDERWORLD BOONS
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: '#FFFFFF' }}>黑帝斯 · 猩红血条与神明祝福</div>
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
              {['⚡', '🔥', '⚔'].map((ic, i) => (
                <div
                  key={ic}
                  style={{
                    width: 64,
                    height: 64,
                    transform: 'rotate(45deg)',
                    border: '3px solid #F59E0B',
                    backgroundColor: i === 1 ? '#DC2626' : '#26141A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ transform: 'rotate(-45deg)', fontSize: 30 }}>{ic}</span>
                </div>
              ))}
            </div>
            <div style={{ height: 22, backgroundColor: '#2A1216', border: '2px solid #F59E0B', padding: 2 }}>
              <div style={{ width: '78%', height: '100%', background: 'linear-gradient(90deg, #DC2626 0%, #EF4444 100%)' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Top/Bottom Feather Gradients */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 340, background: 'linear-gradient(180deg, #0A0B0F 65%, rgba(10,11,15,0) 100%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: 'linear-gradient(0deg, #0A0B0F 55%, rgba(10,11,15,0) 100%)', pointerEvents: 'none' }} />

      {/* Top Header */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '116px 52px 0',
          opacity: headP,
          transform: `translate3d(0, ${lerp(-24, 0, headP).toFixed(2)}px, 0)`,
        }}
      >
        <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 20, fontWeight: 800, letterSpacing: '0.16em', color: '#FCEE0A' }}>
          100% PURE CODE 1:1 GAME HUDS · 双轨反向传送带
        </div>
        <div style={{ marginTop: 8, fontSize: 52, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>
          6 大神作 1:1 实时代码 HUD 动效
        </div>
      </div>
    </div>
  );
};

export default PromoAct8IndieCyberGames;
