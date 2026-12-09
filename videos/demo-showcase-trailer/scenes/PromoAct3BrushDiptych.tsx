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

/**
 * Act 03 (8 beats · 4.80s @ 100 BPM)
 * 100% Pure-Code Dual Physical Media UI Diptych (ZERO raw images!):
 * - Top Half: Hongren Dry-Brush *Zhedaicun* (`枯笔折带皴`) live faceted stone danmaku plaques + live dry-brush stroke!
 * - Bottom Half: Hokusai Ukiyo-e Woodblock Wave (`浮世绘木刻`) procedural Prussian-blue wave arcs + carved woodblock UI cards!
 */
export const PromoAct3BrushDiptych: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const slideP = easeOutExpo(clamp(localT / 0.55, 0, 1));
  const badgePop = easeOutBack(clamp((localT - 0.3) / 0.48, 0, 1), 1.4);
  const danmu = (i: number) => easeOutBack(clamp((localT - (0.2 + i * 0.24)) / 0.42, 0, 1), 1.5);
  const ukiyoCard = easeOutBack(clamp((localT - 0.42) / 0.5, 0, 1), 1.25);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // TOP HALF: Antique Xuan Paper + Angular Zhedaicun Cliff Geometry Lines
    ctx.fillStyle = '#EAE6DC';
    ctx.fillRect(0, 0, width, 952);
    ctx.strokeStyle = 'rgba(130, 120, 100, 0.045)';
    ctx.lineWidth = 1;
    for (let y = 10; y < 952; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const rev = easeOutExpo(clamp(localT / 0.9, 0, 1));
    // Live animated Hongren angular geometric cliff-facet dry-brush strokes
    drawDryBrushPath(
      ctx,
      [
        { x: 56, y: 240 },
        { x: 340, y: 234 },
        { x: 368, y: 420 },
        { x: 740, y: 414 },
        { x: 765, y: 690 },
        { x: 1020, y: 684 },
      ],
      { color: '#1A1C1E', width: 4.5, dryness: 0.62, bristles: 8, alpha: 0.28, seed: 801, reveal: rev }
    );
    drawDryBrushPath(
      ctx,
      [
        { x: 70, y: 840 },
        { x: 420, y: 836 },
        { x: 444, y: 740 },
        { x: 960, y: 736 },
      ],
      { color: '#263743', width: 3.4, dryness: 0.64, bristles: 6, alpha: 0.35, seed: 802, reveal: rev }
    );

    // BOTTOM HALF: Procedural Hokusai Prussian-Blue Woodblock Wave Pattern (`浮世绘浪潮动效`)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 952, width, height - 952);
    ctx.clip();

    const ukiBg = ctx.createLinearGradient(0, 952, 0, height);
    ukiBg.addColorStop(0, '#F1E6CC');
    ukiBg.addColorStop(0.5, '#E4D4B0');
    ukiBg.addColorStop(1, '#153A60');
    ctx.fillStyle = ukiBg;
    ctx.fillRect(0, 952, width, height - 952);

    // Rising concentric Prussian-blue woodblock wave swells moving across X
    const waveShift = progress * 220;
    const waveColors = ['#102D4F', '#1B4B7A', '#2B679B'];
    for (let w = 0; w < 3; w++) {
      const baseY = 1230 + w * 135;
      ctx.fillStyle = waveColors[w];
      ctx.beginPath();
      ctx.moveTo(-40, height + 20);
      for (let x = -40; x <= width + 40; x += 20) {
        const ang = (x + waveShift * (1 + w * 0.35)) * 0.011 + w * 1.6;
        const crest = Math.sin(ang) * (58 - w * 10) + Math.cos(ang * 2.1) * 24;
        ctx.lineTo(x, baseY + crest);
      }
      ctx.lineTo(width + 40, height + 20);
      ctx.closePath();
      ctx.fill();

      // White woodblock foam lip + crisp indigo carve outline
      ctx.strokeStyle = '#FAF3E1';
      ctx.lineWidth = 7 - w;
      ctx.beginPath();
      for (let x = -40; x <= width + 40; x += 20) {
        const ang = (x + waveShift * (1 + w * 0.35)) * 0.011 + w * 1.6;
        const crest = Math.sin(ang) * (58 - w * 10) + Math.cos(ang * 2.1) * 24;
        if (x === -40) ctx.moveTo(x, baseY + crest);
        else ctx.lineTo(x, baseY + crest);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Bold dry-brush equator divider stroke
    drawDryBrushPath(
      ctx,
      [
        { x: 12, y: 952 },
        { x: width - 12, y: 952 },
      ],
      { color: '#181A1C', width: 8, dryness: 0.56, bristles: 8, alpha: 0.96, seed: 815, reveal: rev }
    );
  }, [width, height, globalT, localT, progress]);

  const stoneDanmaku = [
    { text: '「6~8 束多毛分叉枯笔飞白引擎」', tag: '飞白', x: 64, y: 318, rot: -1.6, dark: false },
    { text: '「纯代码方折石牌 × 弹幕高频爆发」', tag: '折带', x: 256, y: 454, rot: 1.8, dark: true },
    { text: '「75% 宣纸留白 · 绝不多添一滴水」', tag: '留白', x: 92, y: 608, rot: -1.2, dark: false },
  ];

  return (
    <div
      data-ui-id="promo-act3-brush-diptych"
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

      {/* TOP HALF: Live Hongren Dry-Brush Stone Danmaku UI */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transform: `translate3d(${lerp(-180, 0, slideP).toFixed(2)}px, 0, 0)`,
        }}
      >
        <div>
          <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 19, fontWeight: 800, color: '#9E3A2F', letterSpacing: '0.14em' }}>
            HONGREN · ZHEDAICUN DRY-BRUSH UI
          </div>
          <div style={{ marginTop: 8, fontSize: 52, fontWeight: 900, color: '#1A1C1E' }}>
            弘仁枯笔折带皴 · 石牌弹幕动效
          </div>
        </div>
        <ErodedVermilionSeal char="渐" size={62} />
      </div>

      {stoneDanmaku.map((d, i) => {
        const p = danmu(i);
        return (
          <div
            key={d.text}
            style={{
              position: 'absolute',
              left: d.x,
              top: d.y,
              padding: '22px 30px',
              backgroundColor: d.dark ? '#1E2C36' : 'rgba(250, 248, 242, 0.96)',
              color: d.dark ? '#FAF7F0' : '#1A1C1E',
              border: '3px solid #1A1C1E',
              boxShadow: '8px 10px 0 rgba(26, 28, 30, 0.14)',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              opacity: clamp(p, 0, 1),
              transform: `rotate(${d.rot}deg) scale(${clamp(p, 0.2, 1.06).toFixed(4)})`,
              filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
            }}
          >
            <span style={{ fontSize: 31, fontWeight: 900 }}>{d.text}</span>
            <span
              style={{
                padding: '5px 14px',
                border: `2px solid ${d.dark ? '#E2DAC8' : '#9E3A2F'}`,
                color: d.dark ? '#FAF7F0' : '#9E3A2F',
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              {d.tag}
            </span>
          </div>
        );
      })}

      {/* BOTTOM HALF: Live Ukiyo-e Woodblock Carved UI Panel */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 1050,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          transform: `translate3d(${lerp(240, 0, clamp(ukiyoCard, 0, 1.05)).toFixed(2)}px, 0, 0)`,
          opacity: clamp(ukiyoCard, 0, 1),
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(249, 242, 224, 0.96)',
            border: '4px solid #123154',
            boxShadow: '10px 10px 0 #123154',
            padding: '32px 38px',
            filter: `url(#${PHYSICAL_FILTER_IDS.woodcutEtch})`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'SF Mono', monospace", fontSize: 20, fontWeight: 800, color: '#B83B2A', letterSpacing: '0.14em' }}>
              UKIYO-E · WOODCUT ETCH UI
            </span>
            <span style={{ padding: '4px 14px', backgroundColor: '#123154', color: '#FAF3E1', fontSize: 18, fontWeight: 800 }}>
              普鲁士蓝套印
            </span>
          </div>
          <div style={{ marginTop: 12, fontSize: 50, fontWeight: 900, color: '#102945' }}>
            浮世绘木刻刀痕 · 实时浪潮 UI 卡片
          </div>
          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {[
              { k: '木刻手雕边', v: '#woodcut' },
              { k: '干笔飞白线', v: '#dry-feibai' },
              { k: '水彩积边晕', v: '#watercolor' },
            ].map((b) => (
              <div
                key={b.k}
                style={{
                  padding: '14px 16px',
                  backgroundColor: '#123154',
                  color: '#FAF3E1',
                  textAlign: 'center',
                  transform: `scale(${(1 + beatPulse * 0.015).toFixed(4)})`,
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900 }}>{b.k}</div>
                <div style={{ marginTop: 4, fontFamily: "'SF Mono', monospace", fontSize: 15, color: '#93C5FD' }}>
                  {b.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Center Slamming Engine Manifesto Pill */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 952,
          transform: `translate(-50%, -50%) scale(${clamp(badgePop, 0.5, 1.12).toFixed(4)})`,
          opacity: clamp(badgePop, 0, 1),
          padding: '16px 38px',
          backgroundColor: '#1A1C1E',
          color: '#FAF7F0',
          border: '2.5px solid #FAF7F0',
          fontSize: 27,
          fontWeight: 900,
          letterSpacing: '0.1em',
          whiteSpace: 'nowrap',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.42)',
          zIndex: 6,
        }}
      >
        5 种 SVG 物理媒介滤镜 × 8 套开源笔触引擎实装
      </div>
    </div>
  );
};

export default PromoAct3BrushDiptych;
