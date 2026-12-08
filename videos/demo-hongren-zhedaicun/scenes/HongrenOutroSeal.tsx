import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  ErodedVermilionSeal,
  PhysicalBrushFilters,
  clamp,
  easeInOutCubic,
  easeOutCubic,
  easeOutExpo,
  lerp,
} from '@kit/primitives';
import {
  HONGREN_ARTWORK_URL,
  HONGREN_PALETTE,
  drawColdAirMotes,
  drawDryMossDots,
  drawXuanPaperSubstrate,
  drawZhedaiPolyline,
  easeOutBackDanmaku,
} from './hongrenBrush';

export interface HongrenOutroSealProps {
  manifesto?: string;
  creditLine?: string;
  sealChar?: string;
  footerNote?: string;
}

/**
 * Scene 04 · 删繁就简 · 留白见山 + 渐江落款重砸 (12.50s - 16.00s · 7 beats @ 120 BPM)
 * Full vertical museum gallery hanging-scroll presentation of the authentic Hongren painting,
 * bordered by hand-brushed double dry-brush *zhedaicun* frames, concluding with a beat-locked
 * eroded vermilion stone seal (`渐`) stamp slam at beat 3.0 (`localT = 1.50s`).
 */
export const HongrenOutroSeal: React.FC<HongrenOutroSealProps> = ({
  manifesto = '删繁就简 · 留白见山',
  creditLine = '弘仁（渐江）· 清初新安画派 · 黄山枯笔折带皴',
  sealChar = '渐',
  footerNote = '共享素材库 v4 · 弘仁皮肤 × 弹幕爆发 × 物理笔触引擎 实装',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const frameReveal = easeOutCubic(clamp(localT / 0.95, 0, 1));
  const artReveal = easeOutExpo(clamp(localT / 0.72, 0, 1));
  const textP = easeOutExpo(clamp((localT - 0.42) / 0.72, 0, 1));
  const subP = easeOutCubic(clamp((localT - 0.85) / 0.6, 0, 1));

  // Beat 3.0 (`localT = 1.50s`) vermilion stone seal slam!
  const sealStartSec = 1.48;
  const sealDt = localT - sealStartSec;
  const sealActive = sealDt >= 0;
  const sealNorm = clamp(sealDt / 0.24, 0, 1);
  const sealScale = sealActive ? lerp(2.35, 1.0, easeOutBackDanmaku(sealNorm, 1.35)) : 2.35;
  const sealOpacity = sealActive ? clamp(sealDt / 0.08, 0, 1) : 0;

  // Damped micro-tremor on seal impact (100% deterministic)
  const impactShakeEnv = sealActive ? Math.exp(-Math.max(0, sealDt - 0.14) * 18) * (sealDt > 0.12 ? 1 : 0) : 0;
  const shakeX = Math.sin(sealDt * 85) * 6.5 * impactShakeEnv;
  const shakeY = Math.cos(sealDt * 72) * 5.0 * impactShakeEnv;

  // Calm Ken-Burns pull-back over the real hanging scroll
  const imgScale = lerp(1.13, 1.01, easeInOutCubic(progress)) + beatPulse * 0.005;

  // Gallery hanging-scroll frame geometry
  const frameX = 148;
  const frameY = 128;
  const frameW = 784;
  const frameH = 1020;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Authentic antique Xuan-paper mat
    drawXuanPaperSubstrate(ctx, width, height);

    // 2. Subtle museum silk mounting mat behind the painting
    const matPad = 24;
    ctx.save();
    ctx.fillStyle = 'rgba(218, 212, 198, 0.56)';
    ctx.fillRect(
      frameX - matPad,
      frameY - matPad,
      frameW + matPad * 2,
      frameH + matPad * 2
    );
    ctx.restore();

    // 3. Outer & Inner multi-bristle dry-brush *zhedaicun* museum frame rules
    drawZhedaiPolyline(
      ctx,
      [
        { x: frameX - matPad, y: frameY - matPad },
        { x: frameX + frameW + matPad, y: frameY - matPad },
        { x: frameX + frameW + matPad, y: frameY + frameH + matPad },
        { x: frameX - matPad, y: frameY + frameH + matPad },
        { x: frameX - matPad, y: frameY - matPad },
      ],
      {
        color: HONGREN_PALETTE.inkDry,
        width: 1.8,
        dryness: 0.68,
        bristles: 5,
        alpha: 0.64,
        seed: 1001,
        reveal: frameReveal,
      }
    );

    drawZhedaiPolyline(
      ctx,
      [
        { x: frameX - 4, y: frameY - 4 },
        { x: frameX + frameW + 4, y: frameY - 4 },
        { x: frameX + frameW + 4, y: frameY + frameH + 4 },
        { x: frameX - 4, y: frameY + frameH + 4 },
        { x: frameX - 4, y: frameY - 4 },
      ],
      {
        color: HONGREN_PALETTE.inkDeep,
        width: 2.9,
        dryness: 0.52,
        bristles: 6,
        alpha: 0.9,
        seed: 1005,
        reveal: frameReveal,
      }
    );

    // Sparse delicate cliff moss dots on outer mat corner
    if (frameReveal > 0.6) {
      drawDryMossDots(
        ctx,
        [
          { x: frameX + 46, y: frameY - matPad - 4 },
          { x: frameX + 66, y: frameY - matPad - 6 },
          { x: frameX + frameW - 58, y: frameY - matPad - 4 },
        ],
        {
          color: HONGREN_PALETTE.inkDeep,
          alpha: 0.72,
          scale: 1.0,
          seed: 1012,
          reveal: clamp((frameReveal - 0.6) / 0.4, 0, 1),
        }
      );
    }

    // 4. Lower dry-brush horizontal colophon rule
    drawZhedaiPolyline(
      ctx,
      [
        { x: frameX - matPad, y: 1218 },
        { x: frameX + frameW + matPad, y: 1218 },
      ],
      {
        color: HONGREN_PALETTE.inkDeep,
        width: 2.4,
        dryness: 0.58,
        alpha: 0.82,
        seed: 1020,
        reveal: textP,
      }
    );

    // 5. Subtle cinnabar ink-dust shockwave ring right as the stone seal slams at beat 3.0!
    if (sealActive && sealDt > 0.12 && sealDt < 0.95) {
      const ringP = clamp((sealDt - 0.12) / 0.72, 0, 1);
      const ringAlpha = (1 - ringP) * 0.42;
      const sx = 860;
      const sy = 1326;
      const rad = lerp(52, 118, easeOutExpo(ringP));
      ctx.save();
      ctx.strokeStyle = `rgba(158, 58, 47, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.6 * (1 - ringP * 0.6);
      ctx.setLineDash([14, 7, 8, 6]);
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Gentle drifting cold snow-ink air motes
    drawColdAirMotes(ctx, width, height, globalT, 26);
  }, [
    width,
    height,
    globalT,
    frameReveal,
    textP,
    sealActive,
    sealDt,
    frameX,
    frameY,
    frameW,
    frameH,
  ]);

  return (
    <div
      data-ui-id="hongren-outro-seal"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: HONGREN_PALETTE.paperBase,
        fontFamily: "'Songti SC', 'Noto Serif SC', Georgia, serif",
        transform: `translate3d(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px, 0)`,
      }}
    >
      <PhysicalBrushFilters />

      {/* Synchronized Xuan Paper + Museum Double Dry-Brush Frame Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* L1 Centerpiece: Full Authentic Vertical Hongren Hanging Scroll Plate */}
      <div
        data-ui-id="outro-artwork-frame"
        style={{
          position: 'absolute',
          left: frameX,
          top: frameY,
          width: frameW,
          height: frameH,
          overflow: 'hidden',
          backgroundColor: HONGREN_PALETTE.paperEdge,
          opacity: artReveal,
          boxShadow: '0 20px 54px rgba(28, 26, 22, 0.14)',
        }}
      >
        <img
          src={HONGREN_ARTWORK_URL}
          alt="清·弘仁黄山枯笔折带皴真迹全幅"
          decoding="sync"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 42%',
            transform: `scale(${imgScale.toFixed(4)})`,
            transformOrigin: 'center 42%',
            display: 'block',
            filter: 'contrast(1.03) saturate(0.96)',
          }}
        />
        {/* Quiet top-right museum plate label inside hanging scroll */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            right: 22,
            padding: '5px 13px',
            backgroundColor: 'rgba(247, 244, 236, 0.76)',
            border: '1px solid rgba(41, 44, 47, 0.42)',
            fontFamily: "'SF Mono', ui-monospace, monospace",
            fontSize: 15,
            fontWeight: 700,
            color: HONGREN_PALETTE.inkCharcoal,
            letterSpacing: '0.12em',
          }}
        >
          ORIGINAL · 1660s
        </div>
      </div>

      {/* L1 Lower Manifesto & Eroded Vermilion Seal Slam */}
      <div
        data-ui-id="outro-manifesto-block"
        style={{
          position: 'absolute',
          left: frameX - 24,
          right: frameX - 24,
          top: 1254,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            opacity: textP,
            transform: `translate3d(0, ${lerp(24, 0, textP).toFixed(2)}px, 0)`,
          }}
        >
          <div
            style={{
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: HONGREN_PALETTE.vermilion,
              marginBottom: 10,
            }}
          >
            LESS IS MONUMENTAL · 极简至境
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: HONGREN_PALETTE.inkDeep,
              letterSpacing: '0.08em',
              lineHeight: 1.15,
            }}
          >
            {manifesto}
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 24,
              fontWeight: 600,
              color: HONGREN_PALETTE.inkDry,
              letterSpacing: '0.08em',
              opacity: subP,
            }}
          >
            {creditLine}
          </div>
        </div>

        {/* Beat-3.0 Heavy Eroded Vermilion Stone Seal (`渐`) Slam */}
        <div
          data-ui-id="outro-vermilion-seal"
          style={{
            flexShrink: 0,
            width: 112,
            height: 112,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: sealOpacity,
            transform: `scale(${sealScale.toFixed(4)}) rotate(-4deg)`,
            transformOrigin: 'center center',
          }}
        >
          <ErodedVermilionSeal char={sealChar} size={102} />
        </div>
      </div>

      {/* L1 Quiet Bottom Attribution Line */}
      <div
        data-ui-id="outro-footer"
        style={{
          position: 'absolute',
          left: frameX - 24,
          right: frameX - 24,
          top: 1506,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: subP,
          fontFamily: "'SF Mono', 'PingFang SC', ui-monospace, sans-serif",
          fontSize: 18,
          fontWeight: 500,
          color: HONGREN_PALETTE.inkMuted,
          letterSpacing: '0.06em',
        }}
      >
        <span>{footerNote}</span>
        <span>04 / 04</span>
      </div>
    </div>
  );
};

export default HongrenOutroSeal;
