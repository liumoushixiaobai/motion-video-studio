import React from 'react';
import { useSceneClock } from '@core/clock';
import { ErodedVermilionSeal, PhysicalBrushFilters, clamp, easeOutExpo, lerp } from '@kit/primitives';
import { easeOutBack } from './promoUtils';

/**
 * Act 07 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure-Code 1:1 3A Epic Game Live HUD Modules (ZERO raw screenshots!):
 * 1. Black Myth: Wukong — Ink-Gold Triple Bars (HP/MP/Stamina) + Glowing Circular Spell Wheel (`定 / 聚 / 铜`)
 * 2. Elden Ring — Ultra-Thin Crimson Boss HP Bar Depleting Live + Gold `60FPS MASTERED` Banner + 4-Slot D-Pad
 * 3. Zelda: Tears of the Kingdom — Pulsing Red Heart Containers + Green Stamina Wheel + Zonai Emerald Concentric Ring
 */
export const PromoAct7EpicGames: React.FC = () => {
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const headerP = easeOutExpo(clamp(localT / 0.42, 0, 1));
  const r1 = easeOutBack(clamp((localT - 0.08) / 0.52, 0, 1), 1.15);
  const r2 = easeOutBack(clamp((localT - 0.42) / 0.52, 0, 1), 1.15);
  const r3 = easeOutBack(clamp((localT - 0.78) / 0.52, 0, 1), 1.15);

  const wukongFill = easeOutExpo(clamp((localT - 0.25) / 1.3, 0, 1));
  const bossHpPct = lerp(96, 18, easeOutExpo(clamp((localT - 0.7) / 2.2, 0, 1)));
  const bossLagPct = lerp(96, 28, easeOutExpo(clamp((localT - 1.05) / 2.4, 0, 1)));
  const staminaPct = 55 + 40 * Math.abs(Math.sin(globalT * 1.8));

  return (
    <div
      data-ui-id="promo-act7-epic-games"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 28%, #1A1B20 0%, #090A0D 100%)',
        padding: '118px 52px 248px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Songti SC', 'SF Pro Display', Georgia, serif",
      }}
    >
      <PhysicalBrushFilters />

      {/* Header */}
      <div
        style={{
          marginBottom: 26,
          opacity: headerP,
          transform: `translate3d(0, ${lerp(-28, 0, headerP).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            fontFamily: "'SF Mono', ui-monospace, monospace",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.18em',
            color: '#E8C56E',
          }}
        >
          3A EPIC HUDS · 100% LIVE CODE MOTION
        </div>
        <div style={{ marginTop: 8, fontSize: 54, fontWeight: 900, color: '#FAF6EB', lineHeight: 1.15 }}>
          黑神话 · 艾尔登法环 · 塞尔达 实时 HUD
        </div>
      </div>

      {/* 3 Stacked Pure-Code 1:1 Game HUD Modules flying in from ±640px */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* 1. BLACK MYTH: WUKONG 1:1 COMBAT HUD */}
        <div
          data-ui-id="act7-hud-wukong"
          style={{
            flex: 1,
            background: 'linear-gradient(135deg, #16130F 0%, #0D0C0A 60%, #1F180D 100%)',
            border: '2.5px solid rgba(212, 175, 55, 0.78)',
            padding: '28px 34px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
            transform: `translate3d(${lerp(-650, 0, clamp(r1, 0, 1.05)).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ErodedVermilionSeal char="定" size={50} />
              <div>
                <div style={{ fontSize: 36, fontWeight: 900, color: '#F3D27A', letterSpacing: '0.1em' }}>
                  黑神话：悟空 · 战斗三槽 HUD
                </div>
                <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 16, color: '#A89B82', marginTop: 2 }}>
                  INK-GOLD TRIPLE BARS × SPELL WHEEL
                </div>
              </div>
            </div>
            {/* 3 Circular Gold-Rim Spell Icons */}
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { char: '定', active: true },
                { char: '聚', active: false },
                { char: '铜', active: false },
              ].map((sp) => (
                <div
                  key={sp.char}
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: '50%',
                    border: `2.5px solid ${sp.active ? '#F6D87B' : 'rgba(212,175,55,0.45)'}`,
                    backgroundColor: sp.active ? 'rgba(212,175,55,0.22)' : 'rgba(20,18,15,0.8)',
                    boxShadow: sp.active ? `0 0 ${Math.round(16 + beatPulse * 14)}px rgba(243,210,122,0.75)` : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    fontWeight: 900,
                    color: sp.active ? '#FFF7D6' : '#C4B69C',
                  }}
                >
                  {sp.char}
                </div>
              ))}
            </div>
          </div>

          {/* Authentic Slender Triple Bars: HP (white-gold), Mana (jade-blue), Stamina (amber) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { name: '生命 HP', pct: 88 * wukongFill, bg: 'linear-gradient(90deg, #E7DFCE 0%, #FFFFFF 100%)', h: 16 },
              { name: '法力 MP', pct: 74 * wukongFill, bg: 'linear-gradient(90deg, #1E6B8A 0%, #56C2E6 100%)', h: 12 },
              { name: '气力 ST', pct: 94 * wukongFill, bg: 'linear-gradient(90deg, #B8862B 0%, #F3D27A 100%)', h: 10 },
            ].map((bar) => (
              <div key={bar.name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: 96, fontSize: 18, fontWeight: 700, color: '#C4B69C' }}>{bar.name}</span>
                <div style={{ flex: 1, height: bar.h, backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(212,175,55,0.55)', padding: 1 }}>
                  <div style={{ width: `${bar.pct.toFixed(1)}%`, height: '100%', background: bar.bg }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. ELDEN RING 1:1 BOSS BAR & GOLDEN BANNER HUD */}
        <div
          data-ui-id="act7-hud-elden"
          style={{
            flex: 1,
            background: 'linear-gradient(180deg, #151711 0%, #0C0D0A 100%)',
            border: '2px solid rgba(232, 197, 110, 0.65)',
            padding: '28px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
            transform: `translate3d(${lerp(650, 0, clamp(r2, 0, 1.05)).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 34, fontWeight: 800, color: '#E8C56E', letterSpacing: '0.16em' }}>
                ELDEN RING · BOSS 血条动效
              </div>
              <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 16, color: '#9CA38F', marginTop: 4 }}>
                SOULSLIKE DAMAGE-LAG BAR × GOLDEN GRACE BANNER
              </div>
            </div>
            {/* Classic 4-Slot Cross D-Pad Mini Icon */}
            <div style={{ display: 'grid', gridTemplateColumns: '28px 28px 28px', gridTemplateRows: '28px 28px', gap: 4 }}>
              <div />
              <div style={{ border: '1.5px solid #C8B480', backgroundColor: '#1E2118' }} />
              <div />
              <div style={{ border: '1.5px solid #C8B480', backgroundColor: '#1E2118' }} />
              <div style={{ border: '1.5px solid #E8C56E', backgroundColor: '#3B2F18' }} />
              <div style={{ border: '1.5px solid #C8B480', backgroundColor: '#1E2118' }} />
            </div>
          </div>

          {/* Iconic Gold Banner Bar (`VIDEO RENDERED`) */}
          <div
            style={{
              padding: '12px 0',
              textAlign: 'center',
              background: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 20%, rgba(0,0,0,0.85) 80%, rgba(0,0,0,0) 100%)',
              borderTop: '1px solid rgba(232,197,110,0.35)',
              borderBottom: '1px solid rgba(232,197,110,0.35)',
              fontSize: 42,
              fontWeight: 700,
              letterSpacing: '0.26em',
              color: '#F3D686',
              textShadow: '0 0 24px rgba(232, 197, 110, 0.65)',
            }}
          >
            60FPS MASTERED
          </div>

          {/* Authentic Ultra-Thin Soulslike Crimson Boss Bar with Yellow Damage Lag */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 22, color: '#ECE4D0', letterSpacing: '0.08em' }}>
                低效手动剪辑 · 繁琐关键帧之王
              </span>
              <span style={{ fontFamily: "'SF Mono', monospace", fontSize: 20, color: '#E8C56E' }}>
                -{Math.round((96 - bossHpPct) * 142)} HP
              </span>
            </div>
            <div style={{ height: 14, backgroundColor: '#241816', border: '1.5px solid #B69B66', position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${bossLagPct.toFixed(1)}%`, backgroundColor: '#D9A74A' }} />
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${bossHpPct.toFixed(1)}%`, backgroundColor: '#991B1B' }} />
            </div>
          </div>
        </div>

        {/* 3. ZELDA: TEARS OF THE KINGDOM 1:1 ZONAI EMERALD HUD */}
        <div
          data-ui-id="act7-hud-zelda"
          style={{
            flex: 1,
            background: 'linear-gradient(135deg, #0D1E21 0%, #102B2C 60%, #091719 100%)',
            border: '2.5px solid #2DD4BF',
            padding: '28px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 28,
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
            transform: `translate3d(${lerp(-650, 0, clamp(r3, 0, 1.05)).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 17, fontWeight: 800, color: '#5EEAD4', letterSpacing: '0.16em' }}>
              ZELDA TOTK · ZONAI EMERALD HUD
            </div>
            <div style={{ marginTop: 8, fontSize: 38, fontWeight: 900, color: '#F0FDFA' }}>
              塞尔达 · 红心槽 × 佐纳乌翠金轮
            </div>
            {/* Authentic Iconic Red Heart Row */}
            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
              {Array.from({ length: 10 }, (_, i) => {
                const active = i < 9;
                const pulse = i === 8 ? 1 + beatPulse * 0.16 : 1;
                return (
                  <span
                    key={i}
                    style={{
                      fontSize: 34,
                      color: active ? '#F43F5E' : 'rgba(255,255,255,0.2)',
                      textShadow: active ? '0 0 12px rgba(244,63,94,0.7)' : 'none',
                      transform: `scale(${pulse.toFixed(3)})`,
                      display: 'inline-block',
                    }}
                  >
                    ♥
                  </span>
                );
              })}
            </div>
          </div>

          {/* Authentic Glowing Green Stamina Wheel + Zonai Concentric Ring */}
          <div style={{ position: 'relative', width: 170, height: 170, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="170" height="170" viewBox="0 0 170 170">
              <circle cx="85" cy="85" r="74" fill="none" stroke="rgba(45,212,191,0.28)" strokeWidth="6" strokeDasharray="10 6" transform={`rotate(${(globalT * 28).toFixed(1)} 85 85)`} />
              <circle cx="85" cy="85" r="54" fill="none" stroke="rgba(34,197,94,0.22)" strokeWidth="18" />
              <circle
                cx="85"
                cy="85"
                r="54"
                fill="none"
                stroke="#22C55E"
                strokeWidth="18"
                strokeDasharray={`${(339 * (staminaPct / 100)).toFixed(1)} 339`}
                transform="rotate(-90 85 85)"
              />
            </svg>
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 26, fontWeight: 900, color: '#5EEAD4' }}>
                究极手
              </div>
              <div style={{ fontSize: 15, color: '#CCFBF1', fontWeight: 700 }}>30 积木</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoAct7EpicGames;
