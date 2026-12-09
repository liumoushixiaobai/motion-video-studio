import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import { ErodedVermilionSeal, PHYSICAL_FILTER_IDS, PhysicalBrushFilters, clamp, easeInOutCubic, easeOutExpo, lerp } from '@kit/primitives';
import { drawDryBrushPath, easeOutBack } from './promoUtils';

/**
 * Act 13 (4 beats · 2.40s @ 100 BPM)
 * 100% Pure-Code Live Video Studio AI Pin Precision Editing Demo (ZERO raw images!):
 * Red AI Pin #01 sweeps onto a plain white card, pops a surgical edit note, and morphs the stage
 * live into procedural Xuan paper + animated multi-bristle dry-brush *zhedaicun* strokes & seal!
 */
export const PromoAct11StudioWeaponry: React.FC = () => {
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { localT, progress, width, height } = useSceneClock();

  const frameP = easeOutExpo(clamp(localT / 0.35, 0, 1));
  const pinMoveP = easeInOutCubic(clamp((localT - 0.12) / 0.65, 0, 1));
  const pinSnap = localT >= 0.78;
  const notePop = easeOutBack(clamp((localT - 0.78) / 0.38, 0, 1), 1.45);
  const morphP = easeOutExpo(clamp((localT - 1.2) / 0.52, 0, 1));

  const pinX = lerp(160, 560, pinMoveP);
  const pinY = lerp(260, 680, pinMoveP);
  const ringExpand = pinSnap ? clamp((localT - 0.78) / 0.5, 0, 1) : 0;

  useLayoutEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== 960) canvas.width = 960;
    if (canvas.height !== 1060) canvas.height = 1060;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 960, 1060);
    if (morphP <= 0.02) return;

    ctx.save();
    ctx.globalAlpha = morphP;
    ctx.fillStyle = '#EAE6DC';
    ctx.fillRect(0, 0, 960, 1060);

    // Xuan paper horizontal laid lines
    ctx.strokeStyle = 'rgba(128, 118, 98, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 10; y < 1060; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(960, y);
      ctx.stroke();
    }

    // Live animated Hongren dry-brush geometric ridge lines drawn in real time!
    drawDryBrushPath(
      ctx,
      [
        { x: 40, y: 220 },
        { x: 260, y: 214 },
        { x: 290, y: 380 },
        { x: 690, y: 374 },
        { x: 720, y: 760 },
        { x: 920, y: 754 },
      ],
      { color: '#1A1C1E', width: 4.2, dryness: 0.6, bristles: 8, alpha: 0.45, seed: 941, reveal: morphP }
    );
    drawDryBrushPath(
      ctx,
      [
        { x: 70, y: 880 },
        { x: 420, y: 874 },
        { x: 450, y: 720 },
        { x: 880, y: 716 },
      ],
      { color: '#9E3A2F', width: 2.6, dryness: 0.5, bristles: 5, alpha: 0.5, seed: 942, reveal: morphP }
    );
    ctx.restore();
  }, [morphP]);

  return (
    <div
      data-ui-id="promo-act11-ai-pin"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #F5F6FA 0%, #E7EAF1 100%)',
        padding: '116px 54px 250px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
        color: '#1D1D1F',
      }}
    >
      <PhysicalBrushFilters />

      {/* Header */}
      <div style={{ opacity: frameP, transform: `translate3d(0, ${lerp(-20, 0, frameP).toFixed(2)}px, 0)` }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 20px', borderRadius: 999, backgroundColor: '#FF3B30', color: '#FFFFFF', fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 19, fontWeight: 800, letterSpacing: '0.12em' }}>
          ● STUDIO AI PIN · 画布所见即改
        </div>
        <div style={{ marginTop: 14, fontSize: 54, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
          哪里不满意，直接在画布上点选打 Pin
        </div>
      </div>

      {/* Live Apple Silver-White Studio Window */}
      <div
        style={{
          marginTop: 32,
          flex: 1,
          borderRadius: 28,
          backgroundColor: '#FFFFFF',
          border: '2px solid rgba(0, 0, 0, 0.09)',
          boxShadow: '0 30px 72px rgba(15, 23, 42, 0.14)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          transform: `scale(${lerp(0.92, 1, frameP).toFixed(4)})`,
        }}
      >
        {/* Top Studio Toolbar */}
        <div style={{ height: 68, padding: '0 26px', backgroundColor: '#F5F5F7', borderBottom: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FF5F56' }} />
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FFBD2E' }} />
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#27C93F' }} />
            <span style={{ marginLeft: 12, fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 19, fontWeight: 700 }}>
              Video Studio · localhost:4173
            </span>
          </div>
          <div style={{ padding: '6px 16px', borderRadius: 999, backgroundColor: morphP > 0.5 ? '#16A34A' : '#0071E3', color: '#FFFFFF', fontSize: 17, fontWeight: 700 }}>
            {morphP > 0.5 ? '✓ 物理笔触重构完成' : 'AI Pin 标记模式'}
          </div>
        </div>

        {/* Center Live Morph Stage */}
        <div style={{ flex: 1, position: 'relative', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <canvas ref={stageCanvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />

          {/* Live Morphing UI Card */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: 750,
              padding: '44px 48px',
              borderRadius: morphP > 0.5 ? 3 : 24,
              backgroundColor: morphP > 0.5 ? 'rgba(249, 247, 241, 0.96)' : '#FFFFFF',
              border: morphP > 0.5 ? '4px solid #1A1C1E' : '2px dashed #94A3B8',
              boxShadow: '0 22px 54px rgba(15, 23, 42, 0.16)',
              fontFamily: morphP > 0.5 ? "'Songti SC', Georgia, serif" : 'inherit',
              filter: morphP > 0.5 ? `url(#${PHYSICAL_FILTER_IDS.dryFeibai})` : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: morphP > 0.5 ? '#9E3A2F' : '#64748B', letterSpacing: '0.1em' }}>
                {morphP > 0.5 ? 'HONGREN · 物理枯笔折带皴 UI' : 'BEFORE · 普通默认白卡'}
              </div>
              <div style={{ marginTop: 10, fontSize: 44, fontWeight: 900, color: '#1A1C1E', lineHeight: 1.2 }}>
                {morphP > 0.5 ? '删繁就简 · 留白见山' : '点选画布 · 秒换世界美学'}
              </div>
            </div>
            {morphP > 0.5 && <ErodedVermilionSeal char="渐" size={68} />}
          </div>

          {/* Animated Red AI Pin #01 */}
          <div style={{ position: 'absolute', left: pinX, top: pinY - 220, zIndex: 5, transform: 'translate(-50%, -50%)' }}>
            {pinSnap && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: lerp(46, 150, ringExpand),
                  height: lerp(46, 150, ringExpand),
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  border: '4px solid #FF3B30',
                  opacity: clamp(1 - ringExpand, 0, 1) * 0.85,
                }}
              />
            )}
            <div style={{ width: 58, height: 58, borderRadius: '50%', backgroundColor: '#FF3B30', border: '5px solid #FFFFFF', color: '#FFFFFF', fontFamily: "'SF Mono', monospace", fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(255, 59, 48, 0.5)' }}>
              #01
            </div>
          </div>

          {/* Floating AI Pin Comment Bubble */}
          {pinSnap && (
            <div
              style={{
                position: 'absolute',
                left: 100,
                right: 100,
                bottom: 54,
                zIndex: 6,
                backgroundColor: '#111318',
                color: '#FFFFFF',
                borderRadius: 18,
                padding: '22px 28px',
                boxShadow: '0 22px 54px rgba(0, 0, 0, 0.38)',
                border: '1.5px solid rgba(255,255,255,0.16)',
                opacity: clamp(notePop, 0, 1),
                transform: `translate3d(0, ${lerp(28, 0, clamp(notePop, 0, 1.08)).toFixed(2)}px, 0)`,
              }}
            >
              <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 17, color: '#FF6961', fontWeight: 800 }}>
                PIN #01 · ANCHOR (56%, 50%) · SURGICAL CODE EDIT
              </div>
              <div style={{ marginTop: 8, fontSize: 27, fontWeight: 700 }}>
                「这里实时生成弘仁枯笔折带皴 + 宣纸底纹 + 残缺朱砂印！」
              </div>
            </div>
          )}
        </div>

        {/* Bottom Mini Timeline Strip */}
        <div style={{ height: 82, padding: '0 26px', backgroundColor: '#F5F5F7', borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 12 }}>
          {['01 青绿水墨', '02 蒙德里安', '03 P5 HUD', '04 20连拍', '05 开源收尾'].map((s, i) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 10,
                backgroundColor: i === Math.floor(progress * 4.9) ? '#0071E3' : '#FFFFFF',
                color: i === Math.floor(progress * 4.9) ? '#FFFFFF' : '#1D1D1F',
                border: '1px solid rgba(0,0,0,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromoAct11StudioWeaponry;
