import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  ErodedVermilionSeal,
  PHYSICAL_FILTER_IDS,
  PhysicalBrushFilters,
  clamp,
  easeOutExpo,
  lerp,
} from '@kit/primitives';
import { drawDryBrushPath, easeOutBack } from './promoUtils';

const COMMANDS = [
  {
    btn: '△',
    label: '270 STYLES',
    sub: '一键切肤 · 女神异闻录 5',
    worldName: 'PERSONA 5 · 红黑锯齿狂潮',
    speaker: 'JOKER · 选项 1 / 4',
    quote: '选项 1 → 秒切「女神异闻录 5」红黑斜切 HUD！',
    detail: '剧烈锯齿切角 × 旋转五角星 × 高对比黑白红剪报动效',
  },
  {
    btn: '○',
    label: '30 UI KIT',
    sub: '物理笔触 · 弘仁折带皴',
    worldName: 'HONGREN · 枯笔宣纸石牌',
    speaker: '渐江弘仁 · 选项 2 / 4',
    quote: '选项 2 → 整屏化为「弘仁折带皴」枯笔宣纸 UI！',
    detail: '宣纸帘纹 × 多毛分叉干笔飞白框 × 宋楷排布 × 残缺朱砂印',
  },
  {
    btn: '×',
    label: '16 WIPES',
    sub: '夜之城 · 赛博朋克 2077',
    worldName: 'CYBERPUNK 2077 · 全息终端',
    speaker: 'NETRUNNER · 选项 3 / 4',
    quote: '选项 3 → 瞬间切入「赛博朋克 2077」电黄终端！',
    detail: '45° 战术切角 × 十六进制扫描线 × 霓虹电黄与义体青蓝高亮',
  },
  {
    btn: '□',
    label: '60FPS MP4',
    sub: '液态玻璃 · 苹果白银极简',
    worldName: 'APPLE LIQUID GLASS · 银白',
    speaker: 'STUDIO OS · 选项 4 / 4',
    quote: '选项 4 → 回归「苹果液态毛玻璃」晶体银白界面！',
    detail: '精准点阵银底 × 20px 柔和圆角 × 晶体高光描边与弹簧微交互',
  },
] as const;

/**
 * Act 06 (6 beats · 3.60s @ 100 BPM)
 * Interactive 4-Option Live UI-World Morphing Command Selector!
 * Every 1.5 beats (0.90s), as the active menu cursor steps down:
 *   Option 0 (△ 270 STYLES) -> Persona 5 Royal jagged red-black comic HUD
 *   Option 1 (○ 30 UI KIT)  -> Hongren antique Xuan-paper dry-brush *zhedaicun* stone plaque UI
 *   Option 2 (× 16 WIPES)   -> Cyberpunk 2077 Night City neon-yellow/red chamfered HUD
 *   Option 3 (□ 60FPS MP4)  -> Apple Liquid Glass silver-white crystal rounded UI
 * Entire background, container geometry, typography, ornaments, and dialogue box morph instantaneously!
 */
export const PromoAct6PersonaSlash: React.FC = () => {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, duration, progress, beatPulse, width, height } = useSceneClock();

  const slotDur = duration / 4; // exact 0.90s = 1.5 beats per option @ 100 BPM
  const rawIdx = Math.floor(localT / slotDur);
  const activeIdx = clamp(rawIdx, 0, 3);
  const slotT = localT - rawIdx * slotDur;
  const switchPop = easeOutBack(clamp(slotT / 0.28, 0, 1), 1.45);
  const switchEase = easeOutExpo(clamp(slotT / 0.24, 0, 1));
  const flashAlpha = activeIdx > 0 ? clamp(1 - slotT / 0.1, 0, 1) * 0.55 : 0;

  const cur = COMMANDS[activeIdx];
  const isP5 = activeIdx === 0;
  const isInk = activeIdx === 1;
  const isCyber = activeIdx === 2;
  const isApple = activeIdx === 3;

  // Dynamic per-world Canvas backdrop (Xuan-paper dry brush / Cyber matrix / Apple dot grid)
  useLayoutEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    if (isInk) {
      // Antique Xuan paper + horizontal laid lines + animated Hongren *zhedaicun* cliff contour strokes!
      ctx.fillStyle = '#EAE6DC';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(130, 120, 100, 0.055)';
      ctx.lineWidth = 1;
      for (let y = 10; y < height; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      const rev = clamp(slotT / 0.42, 0, 1);
      drawDryBrushPath(
        ctx,
        [
          { x: 40, y: 260 },
          { x: 280, y: 254 },
          { x: 310, y: 520 },
          { x: 180, y: 526 },
          { x: 160, y: 1220 },
        ],
        { color: '#1A1C1E', width: 4.4, dryness: 0.62, bristles: 8, alpha: 0.34, seed: 611, reveal: rev }
      );
      drawDryBrushPath(
        ctx,
        [
          { x: 760, y: 150 },
          { x: 1020, y: 146 },
          { x: 1030, y: 420 },
        ],
        { color: '#9E3A2F', width: 2.8, dryness: 0.48, bristles: 5, alpha: 0.48, seed: 612, reveal: rev }
      );
    } else if (isCyber) {
      // Deep Night City background + glowing cyan tactical grid + falling hex columns
      ctx.fillStyle = '#0B0A12';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x += 72) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 72) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      // Subtle yellow-red scan beam sweeping downward
      const scanY = ((slotT * 1400) % height);
      const sg = ctx.createLinearGradient(0, scanY - 90, 0, scanY + 90);
      sg.addColorStop(0, 'rgba(252, 238, 10, 0)');
      sg.addColorStop(0.5, 'rgba(252, 238, 10, 0.16)');
      sg.addColorStop(1, 'rgba(255, 0, 60, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, scanY - 90, width, 180);
    } else if (isApple) {
      // Apple Silver-White + liquid blue ambient orb + precision dot grid
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, '#FAFAFC');
      g.addColorStop(0.5, '#F2F4F8');
      g.addColorStop(1, '#E6EAF2');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      const orb = ctx.createRadialGradient(width * 0.24, height * 0.32, 20, width * 0.24, height * 0.32, 460);
      orb.addColorStop(0, 'rgba(0, 113, 227, 0.15)');
      orb.addColorStop(1, 'rgba(0, 113, 227, 0)');
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(29, 29, 31, 0.08)';
      for (let x = 28; x < width; x += 42) {
        for (let y = 28; y < height; y += 42) {
          ctx.beginPath();
          ctx.arc(x, y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [width, height, isInk, isCyber, isApple, slotT]);

  const stripeShift = lerp(-240, 120, progress);

  return (
    <div
      data-ui-id="promo-act6-multi-style-selector"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: isP5 ? '#D91926' : isInk ? '#EAE6DC' : isCyber ? '#0B0A12' : '#F4F5F8',
        fontFamily: isInk
          ? "'Songti SC', 'Noto Serif SC', Georgia, serif"
          : isCyber
            ? "'SF Mono', 'JetBrains Mono', ui-monospace, sans-serif"
            : isApple
              ? "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif"
              : "'Impact', 'PingFang SC', -apple-system, sans-serif",
      }}
    >
      <PhysicalBrushFilters />

      {/* WORLD-SPECIFIC BACKDROP LAYER */}
      {isP5 ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: -220,
              background:
                'repeating-linear-gradient(-16deg, #0A0A0C 0px, #0A0A0C 84px, #D91926 84px, #D91926 146px)',
              transform: `translate3d(${stripeShift.toFixed(2)}px, ${(stripeShift * 0.25).toFixed(2)}px, 0)`,
            }}
          />
          <svg
            aria-hidden="true"
            width="740"
            height="740"
            viewBox="0 0 200 200"
            style={{
              position: 'absolute',
              left: -130,
              top: 380,
              opacity: 0.92,
              transform: `rotate(${(-14 + slotT * 28).toFixed(2)}deg) scale(${(1 + beatPulse * 0.05).toFixed(4)})`,
            }}
          >
            <polygon
              points="100,8 124,72 192,74 138,116 158,184 100,144 42,184 62,116 8,74 76,72"
              fill="#FFFFFF"
              stroke="#0A0A0C"
              strokeWidth="10"
            />
            <polygon
              points="100,32 117,78 166,80 127,110 141,158 100,129 59,158 73,110 34,80 83,78"
              fill="#0A0A0C"
            />
          </svg>
        </>
      ) : (
        <canvas
          ref={bgCanvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        />
      )}

      {/* World-Specific Left Ambient Ornament (Ink Vertical Colophon / Cyber Hex / Apple Glass Orb) */}
      {isInk && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 430,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            opacity: switchEase,
            transform: `translate3d(${lerp(-40, 0, switchEase).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div style={{ writingMode: 'vertical-rl', fontSize: 44, fontWeight: 900, letterSpacing: '0.28em', color: '#1A1C1E' }}>
            枯笔折带皴
          </div>
          <ErodedVermilionSeal char="渐" size={66} />
        </div>
      )}

      {isCyber && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 430,
            width: 240,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            opacity: switchEase,
            color: '#00F0FF',
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 900, color: '#FF003C', letterSpacing: '0.16em' }}>
            SYS_OVERRIDE
          </div>
          {['BD 55 E9', '1C 7A BD', 'FF 09 55', 'E9 1C 7A'].map((row, r) => (
            <div
              key={row}
              style={{
                padding: '12px 14px',
                backgroundColor: r === Math.floor(globalT * 6) % 4 ? 'rgba(252,238,10,0.22)' : 'rgba(0,240,255,0.08)',
                borderLeft: `4px solid ${r === 1 ? '#FCEE0A' : '#00F0FF'}`,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.16em',
              }}
            >
              {row}
            </div>
          ))}
        </div>
      )}

      {isApple && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 430,
            width: 240,
            padding: '28px 24px',
            borderRadius: 26,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            border: '1.5px solid rgba(0, 0, 0, 0.08)',
            boxShadow: '0 22px 52px rgba(15, 23, 42, 0.08)',
            opacity: switchEase,
            transform: `scale(${lerp(0.9, 1, switchEase).toFixed(4)})`,
          }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, #0071E3, #5856D6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: 26, fontWeight: 900 }}>
            ⌘
          </div>
          <div style={{ marginTop: 18, fontSize: 26, fontWeight: 800, color: '#1D1D1F' }}>Liquid Glass</div>
          <div style={{ marginTop: 8, fontSize: 18, color: '#6E6E73', lineHeight: 1.45 }}>
            实时切换皮肤 Tokens，圆角/字体/阴影自动同步
          </div>
        </div>
      )}

      {/* TOP-LEFT STATUS BADGE (Morphs Geometry & Palette Per Selected Option!) */}
      <div
        data-ui-id="act6-top-badge"
        style={{
          position: 'absolute',
          top: 112,
          left: 56,
          right: 56,
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transform: `scale(${lerp(0.94, 1, switchEase).toFixed(4)})`,
        }}
      >
        <div
          style={
            isP5
              ? {
                  backgroundColor: '#0A0A0C',
                  color: '#FFFFFF',
                  border: '6px solid #FFFFFF',
                  padding: '16px 32px',
                  boxShadow: '12px 12px 0 #0A0A0C',
                  transform: 'rotate(-5deg)',
                  clipPath: 'polygon(0 8%, 97% 0, 100% 92%, 3% 100%)',
                }
              : isInk
                ? {
                    backgroundColor: 'rgba(249, 247, 241, 0.96)',
                    color: '#1A1C1E',
                    border: '3px solid #1A1C1E',
                    padding: '18px 30px',
                    filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
                  }
                : isCyber
                  ? {
                      backgroundColor: '#12101A',
                      color: '#FCEE0A',
                      border: '3.5px solid #FCEE0A',
                      padding: '16px 30px',
                      clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)',
                    }
                  : {
                      backgroundColor: 'rgba(255, 255, 255, 0.92)',
                      color: '#1D1D1F',
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      borderRadius: 24,
                      padding: '18px 30px',
                      boxShadow: '0 14px 34px rgba(15, 23, 42, 0.08)',
                    }
          }
        >
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '0.12em', color: isP5 ? '#FACC15' : isInk ? '#9E3A2F' : isCyber ? '#FF003C' : '#0071E3' }}>
            LIVE SKIN SWITCH · 选项 {activeIdx + 1} / 4
          </div>
          <div style={{ marginTop: 4, fontSize: 38, fontWeight: 900, lineHeight: 1.1 }}>{cur.worldName}</div>
        </div>
      </div>

      {/* RIGHT-ANCHORED 4-OPTION COMMAND MENU — EVERY OPTION RESHAPES ALL 4 CARDS INTO THE ACTIVE WORLD'S UI! */}
      <div
        data-ui-id="act6-p5-commands"
        style={{
          position: 'absolute',
          right: 54,
          top: 396,
          width: 688,
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {COMMANDS.map((cmd, idx) => {
          const isActive = idx === activeIdx;
          const activeKick = isActive ? clamp(switchPop, 0.88, 1.08) : 1;

          // 4 Totally Distinct Authentic Container Styles!
          let cardStyle: React.CSSProperties;
          let iconStyle: React.CSSProperties;
          let arrowColor = '#E60012';

          if (isP5) {
            const rot = idx % 2 === 0 ? -4.2 : 2.6;
            cardStyle = {
              backgroundColor: isActive ? '#FFFFFF' : '#0A0A0C',
              color: isActive ? '#0A0A0C' : '#FFFFFF',
              border: `6px solid ${isActive ? '#0A0A0C' : '#FFFFFF'}`,
              boxShadow: isActive ? '16px 16px 0 #E60012' : '12px 12px 0 #0A0A0C',
              clipPath: 'polygon(2% 6%, 99% 0%, 97% 95%, 0% 100%)',
              transform: `translate3d(${isActive ? -34 : idx * 10}px, 0, 0) rotate(${rot}deg) scale(${(
                isActive ? activeKick + beatPulse * 0.03 : 0.95
              ).toFixed(4)})`,
            };
            iconStyle = {
              backgroundColor: isActive ? '#E60012' : '#FFFFFF',
              color: isActive ? '#FFFFFF' : '#0A0A0C',
              transform: 'rotate(-8deg)',
            };
            arrowColor = '#E60012';
          } else if (isInk) {
            // Hongren Dry-Brush Faceted Stone Plaques
            cardStyle = {
              backgroundColor: isActive ? '#1E2C36' : 'rgba(250, 248, 242, 0.96)',
              color: isActive ? '#FAF7F0' : '#1A1C1E',
              border: `3.5px solid #1A1C1E`,
              borderRadius: 2,
              boxShadow: isActive ? '10px 12px 0 rgba(30, 44, 54, 0.25)' : '6px 8px 0 rgba(26, 28, 30, 0.1)',
              filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
              transform: `translate3d(${isActive ? -26 : 0}px, 0, 0) scale(${(isActive ? activeKick : 0.97).toFixed(4)})`,
            };
            iconStyle = {
              backgroundColor: isActive ? '#9E3A2F' : '#EAE6DC',
              color: isActive ? '#FAF7F0' : '#1A1C1E',
              border: '2px solid #1A1C1E',
              borderRadius: 2,
            };
            arrowColor = '#E8C56E';
          } else if (isCyber) {
            // Cyberpunk 2077 Neon-Yellow / Cyber-Red Chamfered Tactical Strips
            cardStyle = {
              backgroundColor: isActive ? '#FCEE0A' : 'rgba(18, 16, 28, 0.94)',
              color: isActive ? '#0A0A0C' : '#00F0FF',
              border: `3.5px solid ${isActive ? '#FF003C' : 'rgba(0, 240, 255, 0.55)'}`,
              clipPath: 'polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 20px 100%, 0 calc(100% - 20px))',
              boxShadow: isActive ? '0 0 36px rgba(252, 238, 10, 0.42)' : 'none',
              transform: `translate3d(${isActive ? -30 : 0}px, 0, 0) scale(${(isActive ? activeKick : 0.97).toFixed(4)})`,
            };
            iconStyle = {
              backgroundColor: isActive ? '#0A0A0C' : 'rgba(255, 0, 60, 0.2)',
              color: isActive ? '#FCEE0A' : '#FF003C',
              border: `2px solid ${isActive ? '#0A0A0C' : '#FF003C'}`,
            };
            arrowColor = '#FF003C';
          } else {
            // Apple Silver-White Liquid Glass Rounded Cards
            cardStyle = {
              backgroundColor: isActive ? '#0071E3' : 'rgba(255, 255, 255, 0.9)',
              color: isActive ? '#FFFFFF' : '#1D1D1F',
              border: isActive ? '2px solid #0071E3' : '1.5px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 24,
              boxShadow: isActive
                ? '0 22px 48px rgba(0, 113, 227, 0.34)'
                : '0 10px 26px rgba(15, 23, 42, 0.06)',
              transform: `translate3d(${isActive ? -24 : 0}px, 0, 0) scale(${(isActive ? activeKick : 0.98).toFixed(4)})`,
            };
            iconStyle = {
              backgroundColor: isActive ? 'rgba(255,255,255,0.22)' : '#F2F4F8',
              color: isActive ? '#FFFFFF' : '#0071E3',
              borderRadius: 16,
            };
            arrowColor = '#FFFFFF';
          }

          return (
            <div
              key={cmd.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '22px 32px',
                boxSizing: 'border-box',
                ...cardStyle,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 34,
                  fontWeight: 900,
                  flexShrink: 0,
                  ...iconStyle,
                }}
              >
                {cmd.btn}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 42, fontWeight: 900, letterSpacing: '0.02em', lineHeight: 1.08 }}>
                  {cmd.label}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, opacity: isActive ? 0.9 : 0.72, marginTop: 5 }}>
                  {cmd.sub}
                </div>
              </div>
              {isActive && (
                isInk ? (
                  <ErodedVermilionSeal char="印" size={48} />
                ) : (
                  <div style={{ fontSize: 34, fontWeight: 900, color: arrowColor }}>◀</div>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* BOTTOM DIALOGUE / CAPTION BOX (Morphs 100% Into Active Option's UI Architecture!) */}
      <div
        data-ui-id="act6-bottom-dialogue"
        style={{
          position: 'absolute',
          left: 54,
          right: 54,
          bottom: 268,
          zIndex: 6,
          transform: `translate3d(0, ${lerp(24, 0, switchEase).toFixed(2)}px, 0) ${isP5 ? 'rotate(-2deg)' : ''}`,
        }}
      >
        {/* Speaker Tag */}
        <div
          style={
            isP5
              ? {
                  display: 'inline-block',
                  backgroundColor: '#FFFFFF',
                  color: '#0A0A0C',
                  padding: '10px 28px',
                  fontSize: 26,
                  fontWeight: 900,
                  transform: 'rotate(-2deg) translate(24px, 14px)',
                  border: '4px solid #0A0A0C',
                  position: 'relative',
                  zIndex: 2,
                }
              : isInk
                ? {
                    display: 'inline-block',
                    backgroundColor: '#9E3A2F',
                    color: '#FAF7F0',
                    padding: '8px 24px',
                    fontSize: 24,
                    fontWeight: 800,
                    marginBottom: 10,
                    filter: `url(#${PHYSICAL_FILTER_IDS.woodcutEtch})`,
                  }
                : isCyber
                  ? {
                      display: 'inline-block',
                      backgroundColor: '#FF003C',
                      color: '#FFFFFF',
                      padding: '8px 24px',
                      fontSize: 22,
                      fontWeight: 900,
                      letterSpacing: '0.12em',
                      marginBottom: 8,
                    }
                  : {
                      display: 'inline-block',
                      backgroundColor: '#1D1D1F',
                      color: '#FFFFFF',
                      padding: '8px 22px',
                      borderRadius: 999,
                      fontSize: 22,
                      fontWeight: 700,
                      marginBottom: 12,
                    }
          }
        >
          {cur.speaker}
        </div>

        {/* Main Dialogue Plate */}
        <div
          style={
            isP5
              ? {
                  backgroundColor: '#0A0A0C',
                  color: '#FFFFFF',
                  border: '7px solid #FFFFFF',
                  padding: '42px 40px 34px',
                  clipPath: 'polygon(0 6%, 100% 0, 98% 95%, 2% 100%)',
                  boxShadow: '16px 16px 0 #0A0A0C',
                }
              : isInk
                ? {
                    backgroundColor: 'rgba(250, 248, 242, 0.96)',
                    color: '#1A1C1E',
                    border: '3.5px solid #1A1C1E',
                    padding: '34px 40px',
                    boxShadow: '10px 12px 0 rgba(26, 28, 30, 0.14)',
                    filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
                  }
                : isCyber
                  ? {
                      backgroundColor: 'rgba(14, 13, 22, 0.96)',
                      color: '#FCEE0A',
                      border: '3.5px solid #FCEE0A',
                      padding: '34px 40px',
                      clipPath: 'polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 24px 100%, 0 calc(100% - 24px))',
                    }
                  : {
                      backgroundColor: 'rgba(255, 255, 255, 0.94)',
                      color: '#1D1D1F',
                      border: '1.5px solid rgba(0, 0, 0, 0.08)',
                      borderRadius: 26,
                      padding: '34px 40px',
                      boxShadow: '0 22px 54px rgba(15, 23, 42, 0.1)',
                    }
          }
        >
          <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.25 }}>{cur.quote}</div>
          <div style={{ marginTop: 12, fontSize: 24, fontWeight: 600, opacity: 0.82, color: isCyber ? '#00F0FF' : undefined }}>
            {cur.detail}
          </div>
        </div>
      </div>

      {/* Crisp Micro Impact Flash On Each Option-Style Switch */}
      {flashAlpha > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: isCyber ? '#FCEE0A' : '#FFFFFF',
            opacity: flashAlpha,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      )}
    </div>
  );
};

export default PromoAct6PersonaSlash;
