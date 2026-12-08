import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  ErodedVermilionSeal,
  PHYSICAL_FILTER_IDS,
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
  drawFacetedPlaque,
  drawZhedaiPolyline,
  easeOutBackDanmaku,
} from './hongrenBrush';

export interface HongrenOpeningScrollProps {
  colophonTitle?: string;
  colophonSub?: string;
  hookBadge?: string;
  headlineTop?: string;
  headlineMain?: string;
  subtitle?: string;
  sealChar?: string;
}

/**
 * Scene 01 · 寒洁开卷钩子 (0.00s - 4.00s · 8 beats @ 120 BPM)
 * - Full-bleed authentic museum Hongren hanging scroll (`ui-art-hongren-huangshan.jpg`)
 *   with smooth hanging-scroll vertical drift.
 * - Live animated dry-brush *zhedaicun* (`枯笔折带皴`) geometric blueprint overlay tracing
 *   architectural cliff lines + museum margin frame.
 * - Classical upper-left vertical small-script colophon + `ErodedVermilionSeal`.
 * - Crisp lower-mid faceted Xuan-paper hook card (`kit-douyin-burst` 3-second punch grammar
 *   translated natively into Hongren's cold-clean stone aesthetic).
 */
export const HongrenOpeningScroll: React.FC<HongrenOpeningScrollProps> = ({
  colophonTitle = '清 · 渐江弘仁',
  colophonSub = '黄山枯笔折带皴真迹',
  hookBadge = '350 年前的中国极简大师',
  headlineTop = '别再乱堆炫酷特效了',
  headlineMain = '他用几根枯线，画出顶奢高级感',
  subtitle = 'HONGREN · 枯笔折带皴 × 弹幕高频拆解',
  sealChar = '渐',
}) => {
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  // Smooth hanging-scroll vertical camera glide over the real painting
  const camP = easeInOutCubic(clamp(progress, 0, 1));
  const imgScale = lerp(1.06, 1.15, camP) + beatPulse * 0.006;
  const imgTranslateY = lerp(22, -74, camP);

  // Staggered kinetic entrances (purely deterministic on localT)
  const frameReveal = easeOutCubic(clamp(localT / 1.15, 0, 1));
  const traceReveal = easeOutCubic(clamp((localT - 0.15) / 1.55, 0, 1));
  const colophonP = easeOutExpo(clamp((localT - 0.2) / 0.75, 0, 1));
  const cardPopP = easeOutBackDanmaku(clamp((localT - 0.35) / 0.58, 0, 1), 1.25);
  const cardAlpha = clamp((localT - 0.32) / 0.25, 0, 1);
  const badgeReveal = easeOutExpo(clamp((localT - 0.52) / 0.42, 0, 1));
  const title1P = easeOutExpo(clamp((localT - 0.68) / 0.48, 0, 1));
  const title2P = easeOutExpo(clamp((localT - 0.96) / 0.55, 0, 1));
  const subP = easeOutCubic(clamp((localT - 1.38) / 0.5, 0, 1));
  const sealPop = easeOutBackDanmaku(clamp((localT - 1.55) / 0.42, 0, 1), 1.6);

  // Card logical box in 1080x1920 stage (safe zone y=1115..1560)
  const cardX = 68;
  const cardY = 1120;
  const cardW = width - 136; // 944
  const cardH = 428;

  useLayoutEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // 1. Subtle architectural museum frame painted in dry-brush *zhedaicun* around outer edge
    const m = 34;
    drawZhedaiPolyline(
      ctx,
      [
        { x: m, y: m + 76 },
        { x: m, y: m },
        { x: m + 160, y: m },
      ],
      { color: HONGREN_PALETTE.inkDeep, width: 2.3, dryness: 0.62, alpha: 0.72, seed: 101, reveal: frameReveal }
    );
    drawZhedaiPolyline(
      ctx,
      [
        { x: width - m - 160, y: m },
        { x: width - m, y: m },
        { x: width - m, y: m + 140 },
      ],
      { color: HONGREN_PALETTE.inkDeep, width: 2.3, dryness: 0.62, alpha: 0.72, seed: 102, reveal: frameReveal }
    );
    drawZhedaiPolyline(
      ctx,
      [
        { x: m, y: height - m - 140 },
        { x: m, y: height - m },
        { x: m + 170, y: height - m },
      ],
      { color: HONGREN_PALETTE.inkDeep, width: 2.2, dryness: 0.64, alpha: 0.66, seed: 103, reveal: frameReveal }
    );
    drawZhedaiPolyline(
      ctx,
      [
        { x: width - m - 170, y: height - m },
        { x: width - m, y: height - m },
        { x: width - m, y: height - m - 110 },
      ],
      { color: HONGREN_PALETTE.inkDeep, width: 2.2, dryness: 0.64, alpha: 0.66, seed: 104, reveal: frameReveal }
    );

    // 2. Geometric *zhedaicun* analytical overlay tracing the angular rock facets of the real scroll
    drawZhedaiPolyline(
      ctx,
      [
        { x: 350, y: 265 },
        { x: 528, y: 260 },
        { x: 548, y: 452 },
        { x: 742, y: 448 },
        { x: 760, y: 690 },
      ],
      {
        color: HONGREN_PALETTE.slateAccent,
        width: 2.0,
        dryness: 0.68,
        bristles: 5,
        alpha: 0.52,
        seed: 205,
        reveal: traceReveal,
      }
    );
    // Subtle vermilion architectural angle ticks along the geometric cliff trace
    if (traceReveal > 0.55) {
      const tickAlpha = clamp((traceReveal - 0.55) / 0.35, 0, 1) * 0.85;
      drawZhedaiPolyline(
        ctx,
        [
          { x: 514, y: 260 },
          { x: 528, y: 260 },
          { x: 530, y: 276 },
        ],
        { color: HONGREN_PALETTE.vermilion, width: 2.2, dryness: 0.35, alpha: tickAlpha, seed: 208 }
      );
      drawZhedaiPolyline(
        ctx,
        [
          { x: 726, y: 448 },
          { x: 742, y: 448 },
          { x: 744, y: 466 },
        ],
        { color: HONGREN_PALETTE.vermilion, width: 2.2, dryness: 0.35, alpha: tickAlpha, seed: 209 }
      );
      drawDryMossDots(
        ctx,
        [
          { x: 422, y: 256 },
          { x: 446, y: 254 },
          { x: 632, y: 443 },
          { x: 656, y: 441 },
        ],
        { color: HONGREN_PALETTE.inkDeep, alpha: tickAlpha * 0.82, scale: 1.05, seed: 215 }
      );
    }

    // 3. Lower-mid faceted dry-brush Xuan-paper hook plaque (synced transform with DOM card!)
    if (cardAlpha > 0.01) {
      ctx.save();
      const cx = cardX + cardW * 0.5;
      const cy = cardY + cardH * 0.5;
      const dy = lerp(42, 0, clamp(cardPopP, 0, 1.15));
      const sc = lerp(0.94, 1, cardPopP);
      ctx.globalAlpha = cardAlpha;
      ctx.translate(cx, cy + dy);
      ctx.scale(sc, sc);
      ctx.translate(-cx, -cy);

      drawFacetedPlaque(ctx, cardX, cardY, cardW, cardH, {
        fill: 'rgba(247, 244, 236, 0.93)',
        stroke: HONGREN_PALETTE.inkDeep,
        strokeWidth: 3.1,
        chamfer: 16,
        dryness: 0.54,
        seed: 311,
        reveal: clamp((localT - 0.34) / 0.68, 0, 1),
        shadowAlpha: 0.14,
        withEdgeRubs: true,
        withMossDots: true,
        innerAccentRule: HONGREN_PALETTE.inkDry,
      });

      // Horizontal dry-brush rule above footer inside the card
      drawZhedaiPolyline(
        ctx,
        [
          { x: cardX + 46, y: cardY + cardH - 76 },
          { x: cardX + cardW - 46, y: cardY + cardH - 76 },
        ],
        {
          color: HONGREN_PALETTE.inkDry,
          width: 1.6,
          dryness: 0.68,
          alpha: 0.55,
          seed: 325,
          reveal: subP,
          pressCorners: false,
        }
      );

      ctx.restore();
    }

    // 4. Cold-clean drifting snow-ink atmospheric motes
    drawColdAirMotes(ctx, width, height, globalT, 24);
  }, [
    width,
    height,
    globalT,
    localT,
    frameReveal,
    traceReveal,
    cardAlpha,
    cardPopP,
    subP,
    cardX,
    cardY,
    cardW,
    cardH,
  ]);

  const cardDy = lerp(42, 0, clamp(cardPopP, 0, 1.15));
  const cardScale = lerp(0.94, 1, cardPopP);

  return (
    <div
      data-ui-id="hongren-opening-scroll"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: HONGREN_PALETTE.paperBase,
        fontFamily: "'Songti SC', 'Noto Serif SC', Georgia, serif",
      }}
    >
      <PhysicalBrushFilters />

      {/* L0: Authentic High-Res Hongren Hanging Scroll with Museum Vertical Drift */}
      <div
        data-ui-id="opening-artwork-scroll"
        style={{
          position: 'absolute',
          inset: -60,
          transformOrigin: 'center 42%',
          transform: `translate3d(0, ${imgTranslateY.toFixed(2)}px, 0) scale(${imgScale.toFixed(4)})`,
        }}
      >
        <img
          src={HONGREN_ARTWORK_URL}
          alt="弘仁黄山枯笔折带皴真迹"
          decoding="sync"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 38%',
            display: 'block',
            filter: 'contrast(1.04) saturate(0.96)',
          }}
        />
      </div>

      {/* Delicate Xuan-paper top/bottom readability breath (never dims the center painting cliffs!) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(236,232,222,0.52) 0%, rgba(236,232,222,0.06) 24%, rgba(236,232,222,0.04) 56%, rgba(232,227,216,0.68) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* L0.5: Synchronized Physical Dry-Brush *Zhedaicun* Canvas Layer */}
      <canvas
        ref={overlayCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* L1 Top-Right: Classical Vertical Colophon Inscription in open sky (leaves Hongren's real top-left colophon untouched!) */}
      <div
        data-ui-id="opening-vertical-colophon"
        style={{
          position: 'absolute',
          top: 96,
          right: 74,
          display: 'flex',
          flexDirection: 'row-reverse',
          alignItems: 'flex-start',
          gap: 18,
          opacity: colophonP,
          transform: `translate3d(0, ${lerp(-22, 0, colophonP).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            writingMode: 'vertical-rl',
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: '0.26em',
            color: HONGREN_PALETTE.inkDeep,
            lineHeight: 1.2,
            textShadow: '0 1px 14px rgba(244,241,234,0.95)',
          }}
        >
          {colophonTitle}
        </div>
        <div
          style={{
            writingMode: 'vertical-rl',
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '0.22em',
            color: HONGREN_PALETTE.inkDry,
            lineHeight: 1.35,
            paddingTop: 12,
            textShadow: '0 1px 12px rgba(244,241,234,0.95)',
          }}
        >
          {colophonSub}
        </div>
        <div
          style={{
            marginTop: 10,
            transform: `scale(${clamp(sealPop, 0, 1.25).toFixed(3)})`,
            opacity: clamp(sealPop, 0, 1),
          }}
        >
          <ErodedVermilionSeal char={sealChar} size={46} />
        </div>
      </div>

      {/* L1 Top-Center Quiet Plate Index */}
      <div
        data-ui-id="opening-plate-index"
        style={{
          position: 'absolute',
          top: 64,
          left: 310,
          textAlign: 'left',
          opacity: colophonP * 0.85,
          fontFamily: "'SF Mono', 'JetBrains Mono', ui-monospace, monospace",
        }}
      >
        <div
          style={{
            fontSize: 17,
            letterSpacing: '0.18em',
            color: HONGREN_PALETTE.slateAccent,
            fontWeight: 700,
          }}
        >
          PLATE 01 · 1660s · ZHEDAICUN
        </div>
      </div>

      {/* L1 Lower-Mid: Crisp Faceted Hook Plaque (aligned 1:1 with canvas drawFacetedPlaque) */}
      <div
        data-ui-id="opening-hook-card"
        style={{
          position: 'absolute',
          left: cardX,
          top: cardY,
          width: cardW,
          height: cardH,
          padding: '44px 48px 34px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: cardAlpha,
          transform: `translate3d(0, ${cardDy.toFixed(2)}px, 0) scale(${cardScale.toFixed(4)})`,
          transformOrigin: 'center center',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Vermilion Punch Eyebrow (kit-douyin-burst hook energy in Hongren mineral palette) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: badgeReveal,
            transform: `translate3d(${lerp(-24, 0, badgeReveal).toFixed(2)}px, 0, 0)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: HONGREN_PALETTE.vermilion,
              color: '#FAF7F0',
              padding: '8px 20px',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.08em',
              borderRadius: 2,
              filter: `url(#${PHYSICAL_FILTER_IDS.woodcutEtch})`,
            }}
          >
            <span>{hookBadge}</span>
          </div>
          <span
            style={{
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 20,
              fontWeight: 600,
              color: HONGREN_PALETTE.inkDry,
              letterSpacing: '0.12em',
            }}
          >
            ACT 01 / 04
          </span>
        </div>

        {/* Two-Tier Monumental Songti Headline */}
        <div style={{ marginTop: 14 }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: HONGREN_PALETTE.slateAccent,
              letterSpacing: '0.06em',
              lineHeight: 1.25,
              opacity: title1P,
              transform: `translate3d(0, ${lerp(24, 0, title1P).toFixed(2)}px, 0)`,
            }}
          >
            {headlineTop}
          </div>
          <div
            style={{
              fontSize: 53,
              fontWeight: 900,
              color: HONGREN_PALETTE.inkDeep,
              letterSpacing: '0.015em',
              lineHeight: 1.24,
              marginTop: 12,
              whiteSpace: 'nowrap',
              opacity: title2P,
              transform: `translate3d(0, ${lerp(28, 0, title2P).toFixed(2)}px, 0)`,
            }}
          >
            {headlineMain}
          </div>
        </div>

        {/* Footer Technical Colophon */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 16,
            opacity: subP,
            transform: `translate3d(0, ${lerp(12, 0, subP).toFixed(2)}px, 0)`,
          }}
        >
          <span
            style={{
              fontFamily: "'SF Mono', 'PingFang SC', ui-monospace, sans-serif",
              fontSize: 22,
              fontWeight: 600,
              color: HONGREN_PALETTE.inkDry,
              letterSpacing: '0.06em',
            }}
          >
            {subtitle}
          </span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: HONGREN_PALETTE.vermilion,
              letterSpacing: '0.16em',
            }}
          >
            真迹实装 ▸
          </span>
        </div>
      </div>
    </div>
  );
};

export default HongrenOpeningScroll;
