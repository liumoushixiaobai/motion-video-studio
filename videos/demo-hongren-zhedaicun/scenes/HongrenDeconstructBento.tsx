import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import {
  ErodedVermilionSeal,
  PHYSICAL_FILTER_IDS,
  PhysicalBrushFilters,
  clamp,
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
  drawXuanPaperSubstrate,
  drawZhedaiPolyline,
  easeOutBackDanmaku,
} from './hongrenBrush';

export interface HongrenDeconstructBentoProps {
  eyebrow?: string;
  title?: string;
  voidRatio?: number;
  verdictHeadline?: string;
  verdictSubline?: string;
}

const PALETTE_SWATCHES = [
  { name: '素宣纸', hex: '#EAE6DC', role: '75% 底纸留白', border: '#8D8779' },
  { name: '枯焦墨', hex: '#1A1C1E', role: '16% 折带骨架', border: '#1A1C1E' },
  { name: '冷黛青', hex: '#263743', role: '6% 焦点石碑', border: '#263743' },
  { name: '渐江朱', hex: '#9E3A2F', role: '3% 落款点睛', border: '#9E3A2F' },
];

/**
 * Scene 03 · 350 年前的极简建筑级实装 UI (8.50s - 12.50s · 8 beats @ 120 BPM)
 * Proves that Hongren's cold-clean *zhedaicun* brushwork works as a real, readable,
 * exhibition-grade knowledge breakdown Bento UI (combining `kit-douyin-burst` structural
 * hierarchy with authentic dry-brush multi-bristle stone frames and real macro painting plates).
 */
export const HongrenDeconstructBento: React.FC<HongrenDeconstructBentoProps> = ({
  eyebrow = 'ARCHITECTURAL UI · 03 / 可复用的知识拆解排版',
  title = '弘仁美学的 3 条极简设计铁律',
  voidRatio = 75,
  verdictHeadline = '留白 75% · 枯墨骨架 20% · 朱印重击 5%',
  verdictSubline = '传统山水寒洁气韵 × 现代信息排版效率 · 极简克制的高级感公式',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const headerP = easeOutExpo(clamp(localT / 0.45, 0, 1));
  const c1P = easeOutBackDanmaku(clamp((localT - 0.14) / 0.52, 0, 1), 1.15);
  const c1Alpha = clamp((localT - 0.12) / 0.24, 0, 1);
  const c2P = easeOutBackDanmaku(clamp((localT - 0.56) / 0.52, 0, 1), 1.15);
  const c2Alpha = clamp((localT - 0.54) / 0.24, 0, 1);
  const c3P = easeOutBackDanmaku(clamp((localT - 0.86) / 0.52, 0, 1), 1.15);
  const c3Alpha = clamp((localT - 0.84) / 0.24, 0, 1);
  const c4P = easeOutBackDanmaku(clamp((localT - 1.32) / 0.55, 0, 1), 1.3);
  const c4Alpha = clamp((localT - 1.3) / 0.26, 0, 1);

  const counterFrac = easeOutExpo(clamp((localT - 0.25) / 1.15, 0, 1));
  const displayRatio = Math.round(voidRatio * counterFrac);
  const brushDemoReveal = easeOutCubic(clamp((localT - 0.85) / 1.45, 0, 1));
  const sealPop = easeOutBackDanmaku(clamp((localT - 1.55) / 0.42, 0, 1), 1.65);

  // Exact card layout boxes (1080x1920 safe zone y=126..1460)
  const c1 = { x: 64, y: 314, w: 952, h: 382 };
  const c2 = { x: 64, y: 726, w: 504, h: 478 };
  const c3 = { x: 594, y: 726, w: 422, h: 478 };
  const c4 = { x: 64, y: 1234, w: 952, h: 224 };

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Authentic Xuan paper ground
    drawXuanPaperSubstrate(ctx, width, height);

    // 2. Subtle architectural dry-brush vertical axis line running along the golden split (x=581)
    drawZhedaiPolyline(
      ctx,
      [
        { x: 581, y: 710 },
        { x: 581, y: 1218 },
      ],
      {
        color: HONGREN_PALETTE.inkDry,
        width: 1.4,
        dryness: 0.72,
        alpha: 0.35,
        seed: 901,
        reveal: clamp((localT - 0.5) / 0.8, 0, 1),
        pressCorners: false,
      }
    );

    // 3. Header dry-brush architectural underline
    drawZhedaiPolyline(
      ctx,
      [
        { x: 64, y: 284 },
        { x: width - 64, y: 284 },
      ],
      {
        color: HONGREN_PALETTE.inkDeep,
        width: 2.6,
        dryness: 0.56,
        alpha: 0.86,
        seed: 902,
        reveal: headerP,
      }
    );

    const drawAnimatedCard = (
      box: { x: number; y: number; w: number; h: number },
      popP: number,
      alpha: number,
      strokeReveal: number,
      opts: Parameters<typeof drawFacetedPlaque>[5]
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      const cx = box.x + box.w * 0.5;
      const cy = box.y + box.h * 0.5;
      const dy = lerp(26, 0, clamp(popP, 0, 1.12));
      const sc = lerp(0.95, 1, popP);
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy + dy);
      ctx.scale(sc, sc);
      ctx.translate(-cx, -cy);
      drawFacetedPlaque(ctx, box.x, box.y, box.w, box.h, {
        ...opts,
        reveal: strokeReveal,
      });
      ctx.restore();
    };

    // Card 01: Top Hero Negative-Space Ratio Bento
    drawAnimatedCard(c1, c1P, c1Alpha, clamp((localT - 0.14) / 0.65, 0, 1), {
      fill: 'rgba(250, 248, 242, 0.96)',
      stroke: HONGREN_PALETTE.inkDeep,
      strokeWidth: 2.8,
      chamfer: 14,
      dryness: 0.56,
      seed: 911,
      shadowAlpha: 0.1,
      withEdgeRubs: true,
      withMossDots: true,
    });

    // Live dry-brush charcoal progress bar inside Card 01 (cleanly positioned above footer labels)
    if (c1Alpha > 0.3) {
      ctx.save();
      const dy1 = lerp(26, 0, clamp(c1P, 0, 1.12));
      ctx.globalAlpha = c1Alpha;
      const barX = c1.x + 40;
      const barY = c1.y + 306 + dy1;
      const barW = 472;
      // Full track hairline
      drawZhedaiPolyline(
        ctx,
        [
          { x: barX, y: barY },
          { x: barX + barW, y: barY },
        ],
        {
          color: HONGREN_PALETTE.inkMuted,
          width: 2.2,
          dryness: 0.72,
          alpha: 0.35,
          seed: 915,
          pressCorners: false,
        }
      );
      // Active filled dry-brush bold bar (0 -> 75%)
      const activeEnd = barX + barW * (voidRatio / 100) * counterFrac;
      drawZhedaiPolyline(
        ctx,
        [
          { x: barX, y: barY },
          { x: activeEnd, y: barY },
        ],
        {
          color: HONGREN_PALETTE.slateAccent,
          width: 9.5,
          dryness: 0.44,
          bristles: 8,
          alpha: 0.92,
          seed: 916,
          pressCorners: true,
        }
      );
      ctx.restore();
    }

    // Card 02: Left *Zhedaicun* Physical Brush Anatomy Card
    drawAnimatedCard(c2, c2P, c2Alpha, clamp((localT - 0.56) / 0.65, 0, 1), {
      fill: 'rgba(250, 248, 242, 0.96)',
      stroke: HONGREN_PALETTE.inkCharcoal,
      strokeWidth: 2.6,
      chamfer: 12,
      dryness: 0.58,
      seed: 921,
      shadowAlpha: 0.09,
      withEdgeRubs: true,
      withMossDots: true,
    });

    // Live animated *zhedaicun* geometric cliff-corner brush stroke inside Card 02 bottom area!
    if (c2Alpha > 0.4 && brushDemoReveal > 0.02) {
      ctx.save();
      const dy2 = lerp(26, 0, clamp(c2P, 0, 1.12));
      ctx.globalAlpha = c2Alpha;
      const ox = c2.x + 36;
      const oy = c2.y + 324 + dy2;

      // Primary bold angular folded-ribbon rock stroke (`顿笔 → 横折 → 垂立 → 飞白`)
      drawZhedaiPolyline(
        ctx,
        [
          { x: ox, y: oy + 8 },
          { x: ox + 132, y: oy + 4 },
          { x: ox + 146, y: oy + 44 },
          { x: ox + 290, y: oy + 38 },
          { x: ox + 304, y: oy + 72 },
          { x: ox + 422, y: oy + 68 },
        ],
        {
          color: HONGREN_PALETTE.inkDeep,
          width: 4.8,
          dryness: 0.62,
          bristles: 8,
          alpha: 0.94,
          seed: 926,
          reveal: brushDemoReveal,
          pressCorners: true,
        }
      );

      // Subtle parallel dry-brush folded shading beneath the top rock ledge
      if (brushDemoReveal > 0.35) {
        const subR = clamp((brushDemoReveal - 0.35) / 0.65, 0, 1);
        drawZhedaiPolyline(
          ctx,
          [
            { x: ox + 18, y: oy + 19 },
            { x: ox + 118, y: oy + 16 },
          ],
          {
            color: HONGREN_PALETTE.inkDry,
            width: 2.1,
            dryness: 0.78,
            bristles: 5,
            alpha: 0.56,
            seed: 927,
            reveal: subR,
            pressCorners: false,
          }
        );
        drawZhedaiPolyline(
          ctx,
          [
            { x: ox + 160, y: oy + 52 },
            { x: ox + 272, y: oy + 48 },
          ],
          {
            color: HONGREN_PALETTE.inkDry,
            width: 2.1,
            dryness: 0.78,
            bristles: 5,
            alpha: 0.56,
            seed: 928,
            reveal: subR,
            pressCorners: false,
          }
        );
        // Vermilion angle accent at the sharpest 90° fold
        drawZhedaiPolyline(
          ctx,
          [
            { x: ox + 118, y: oy + 4 },
            { x: ox + 132, y: oy + 4 },
            { x: ox + 136, y: oy + 18 },
          ],
          {
            color: HONGREN_PALETTE.vermilion,
            width: 2.4,
            dryness: 0.3,
            alpha: 0.9 * subR,
            seed: 929,
          }
        );
        drawDryMossDots(
          ctx,
          [
            { x: ox + 52, y: oy - 3 },
            { x: ox + 74, y: oy - 5 },
            { x: ox + 212, y: oy + 31 },
            { x: ox + 234, y: oy + 29 },
          ],
          {
            color: HONGREN_PALETTE.inkDeep,
            alpha: 0.88 * subR,
            scale: 1.15,
            seed: 930,
          }
        );
      }
      ctx.restore();
    }

    // Card 03: Right 4-Tone Cold Mineral Palette Card
    drawAnimatedCard(c3, c3P, c3Alpha, clamp((localT - 0.86) / 0.65, 0, 1), {
      fill: 'rgba(250, 248, 242, 0.96)',
      stroke: HONGREN_PALETTE.inkCharcoal,
      strokeWidth: 2.6,
      chamfer: 12,
      dryness: 0.58,
      seed: 931,
      shadowAlpha: 0.09,
      withEdgeRubs: false,
      withMossDots: true,
    });

    // Card 04: Bottom Cold Slate-Ink Verdict Strip (kit-douyin-burst punch contrast)
    drawAnimatedCard(c4, c4P, c4Alpha, clamp((localT - 1.32) / 0.65, 0, 1), {
      fill: HONGREN_PALETTE.slateDeep,
      stroke: HONGREN_PALETTE.inkDeep,
      strokeWidth: 3.2,
      chamfer: 15,
      dryness: 0.48,
      seed: 941,
      shadowAlpha: 0.18,
      withEdgeRubs: false,
      withMossDots: true,
      innerAccentRule: '#D5CFC2',
    });

    drawColdAirMotes(ctx, width, height, globalT, 18);
  }, [
    width,
    height,
    globalT,
    localT,
    headerP,
    c1P,
    c1Alpha,
    c2P,
    c2Alpha,
    c3P,
    c3Alpha,
    c4P,
    c4Alpha,
    counterFrac,
    brushDemoReveal,
    voidRatio,
    c1,
    c2,
    c3,
    c4,
  ]);

  const cardTransform = (popP: number) =>
    `translate3d(0, ${lerp(26, 0, clamp(popP, 0, 1.12)).toFixed(2)}px, 0) scale(${lerp(0.95, 1, popP).toFixed(4)})`;

  return (
    <div
      data-ui-id="hongren-deconstruct-bento"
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

      {/* Synchronized Xuan Paper + Physical Dry-Brush Bento Canvas */}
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

      {/* L1 Top Header */}
      <div
        data-ui-id="bento-header"
        style={{
          position: 'absolute',
          top: 126,
          left: 64,
          right: 64,
          opacity: headerP,
          transform: `translate3d(0, ${lerp(-18, 0, headerP).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: "'SF Mono', 'JetBrains Mono', ui-monospace, monospace",
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: HONGREN_PALETTE.slateAccent,
          }}
        >
          <span>{eyebrow}</span>
          <span>ACT 03 / 04</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 56,
            fontWeight: 900,
            letterSpacing: '0.03em',
            color: HONGREN_PALETTE.inkDeep,
            lineHeight: 1.18,
          }}
        >
          {title}
        </div>
      </div>

      {/* Card 01 Content: 75% Negative Space + Real Macro Artwork Plate */}
      <div
        data-ui-id="bento-card-negative-space"
        style={{
          position: 'absolute',
          left: c1.x,
          top: c1.y,
          width: c1.w,
          height: c1.h,
          padding: '32px 36px 32px 40px',
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: 32,
          boxSizing: 'border-box',
          opacity: c1Alpha,
          transform: cardTransform(c1P),
          transformOrigin: 'center center',
        }}
      >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div
              style={{
                fontFamily: "'SF Mono', ui-monospace, monospace",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: HONGREN_PALETTE.vermilion,
              }}
            >
              RULE 01 · NEGATIVE SPACE
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 18,
                marginTop: 10,
              }}
            >
              <span
                style={{
                  fontSize: 104,
                  fontWeight: 900,
                  lineHeight: 0.95,
                  color: HONGREN_PALETTE.inkDeep,
                  letterSpacing: '-0.03em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {displayRatio}%
              </span>
              <span
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  color: HONGREN_PALETTE.slateAccent,
                  letterSpacing: '0.04em',
                }}
              >
                素纸留白
              </span>
            </div>
            <p
              style={{
                margin: '16px 0 0',
                fontSize: 25,
                lineHeight: 1.5,
                color: HONGREN_PALETTE.inkDry,
                fontWeight: 500,
              }}
            >
              把绝大多数画面让给空气感与焦点文案，拒绝廉价渐变与塑料特效堆砌
            </p>
          </div>
          {/* Label neatly positioned below the Canvas dry-brush bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: 34,
              marginBottom: -4,
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 17,
              color: HONGREN_PALETTE.inkDry,
            }}
          >
            <span>留白呼吸区 75%</span>
            <span>墨线与印章 25%</span>
          </div>
        </div>

        {/* Right: Authentic Macro Painting Crop showing pale Xuan sky + faceted peak */}
        <div
          style={{
            width: 346,
            flexShrink: 0,
            position: 'relative',
            border: `2px solid ${HONGREN_PALETTE.inkCharcoal}`,
            borderRadius: 2,
            overflow: 'hidden',
            backgroundColor: HONGREN_PALETTE.paperEdge,
          }}
        >
          <img
            src={HONGREN_ARTWORK_URL}
            alt="弘仁黄山留白局部"
            decoding="sync"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '48% 18%',
              transform: `scale(${(1.12 + beatPulse * 0.015).toFixed(4)})`,
              display: 'block',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 12,
              bottom: 12,
              padding: '5px 12px',
              backgroundColor: 'rgba(247, 244, 236, 0.92)',
              border: `1px solid ${HONGREN_PALETTE.inkCharcoal}`,
              fontSize: 17,
              fontWeight: 700,
              color: HONGREN_PALETTE.inkDeep,
              letterSpacing: '0.08em',
            }}
          >
            真迹原图 · 高空留白
          </div>
        </div>
      </div>

      {/* Card 02 Content: Dry-Brush Zhedaicun Macro + Live Stroke Anatomy */}
      <div
        data-ui-id="bento-card-zhedaicun"
        style={{
          position: 'absolute',
          left: c2.x,
          top: c2.y,
          width: c2.w,
          height: c2.h,
          padding: '28px 32px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          opacity: c2Alpha,
          transform: cardTransform(c2P),
          transformOrigin: 'center center',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontFamily: "'SF Mono', ui-monospace, monospace",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: HONGREN_PALETTE.vermilion,
              }}
            >
              RULE 02 · BRUSHWORK
            </span>
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: HONGREN_PALETTE.inkDeep,
              }}
            >
              枯笔折带皴
            </span>
          </div>

          {/* Real Macro Cliff-Ledge Detail */}
          <div
            style={{
              marginTop: 14,
              height: 196,
              position: 'relative',
              border: `1.8px solid ${HONGREN_PALETTE.inkCharcoal}`,
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <img
              src={HONGREN_ARTWORK_URL}
              alt="弘仁枯笔折带皴岩石局部"
              decoding="sync"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '56% 54%',
                transform: 'scale(1.52)',
                display: 'block',
                filter: 'contrast(1.1)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: 10,
                bottom: 10,
                padding: '4px 10px',
                backgroundColor: 'rgba(247, 244, 236, 0.92)',
                border: `1px solid ${HONGREN_PALETTE.inkCharcoal}`,
                fontSize: 16,
                fontWeight: 700,
                color: HONGREN_PALETTE.inkDeep,
              }}
            >
              真迹放大 · 方折石棱
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 20,
              fontWeight: 700,
              color: HONGREN_PALETTE.slateAccent,
              letterSpacing: '0.06em',
            }}
          >
            实时物理笔触演示（非平滑矢量线）
          </div>
        </div>

        {/* Bottom anatomy callout caption sitting neatly under the live Canvas stroke */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: "'SF Mono', 'PingFang SC', ui-monospace, sans-serif",
            fontSize: 17,
            fontWeight: 600,
            color: HONGREN_PALETTE.inkDry,
          }}
        >
          <span>① 顿笔折角</span>
          <span>② 分叉飞白</span>
          <span>③ 干笔点苔</span>
        </div>
      </div>

      {/* Card 03 Content: 4-Tone Cold Mineral Palette */}
      <div
        data-ui-id="bento-card-palette"
        style={{
          position: 'absolute',
          left: c3.x,
          top: c3.y,
          width: c3.w,
          height: c3.h,
          padding: '28px 30px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          opacity: c3Alpha,
          transform: cardTransform(c3P),
          transformOrigin: 'center center',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: HONGREN_PALETTE.vermilion,
            }}
          >
            RULE 03 · PALETTE
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 30,
              fontWeight: 900,
              color: HONGREN_PALETTE.inkDeep,
              letterSpacing: '0.04em',
            }}
          >
            四色冷逸体系
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {PALETTE_SWATCHES.map((sw, idx) => {
            const swReveal = easeOutExpo(clamp((localT - (0.98 + idx * 0.14)) / 0.36, 0, 1));
            return (
              <div
                key={sw.hex}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: swReveal,
                  transform: `translate3d(${lerp(20, 0, swReveal).toFixed(2)}px, 0, 0)`,
                }}
              >
                <div
                  style={{
                    width: 62,
                    height: 62,
                    flexShrink: 0,
                    backgroundColor: sw.hex,
                    border: `2px solid ${sw.border}`,
                    borderRadius: 2,
                    filter: `url(#${PHYSICAL_FILTER_IDS.inkBleed})`,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 800,
                        color: HONGREN_PALETTE.inkDeep,
                      }}
                    >
                      {sw.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "'SF Mono', ui-monospace, monospace",
                        fontSize: 16,
                        fontWeight: 600,
                        color: HONGREN_PALETTE.inkMuted,
                      }}
                    >
                      {sw.hex}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 19,
                      color: HONGREN_PALETTE.inkDry,
                      fontWeight: 500,
                    }}
                  >
                    {sw.role}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 04 Content: Bottom Cold Slate-Ink Verdict Strip */}
      <div
        data-ui-id="bento-card-verdict"
        style={{
          position: 'absolute',
          left: c4.x,
          top: c4.y,
          width: c4.w,
          height: c4.h,
          padding: '32px 42px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 28,
          boxSizing: 'border-box',
          opacity: c4Alpha,
          transform: cardTransform(c4P),
          transformOrigin: 'center center',
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#C7C1B4',
            }}
          >
            KIT-DOUYIN-BURST × HONGREN · 黄金版式公式
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 35,
              fontWeight: 900,
              color: '#FAF7F0',
              letterSpacing: '0.02em',
              lineHeight: 1.24,
              whiteSpace: 'nowrap',
            }}
          >
            {verdictHeadline}
          </div>
          <div
            style={{
              marginTop: 10,
              fontSize: 22,
              color: '#D5D0C3',
              letterSpacing: '0.04em',
            }}
          >
            {verdictSubline}
          </div>
        </div>

        <div
          style={{
            flexShrink: 0,
            transform: `scale(${clamp(sealPop, 0, 1.25).toFixed(3)})`,
            opacity: clamp(sealPop, 0, 1),
          }}
        >
          <ErodedVermilionSeal char="减" size={76} />
        </div>
      </div>
    </div>
  );
};

export default HongrenDeconstructBento;
