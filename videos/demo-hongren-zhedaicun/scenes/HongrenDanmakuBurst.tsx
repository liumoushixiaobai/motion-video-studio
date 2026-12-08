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
  drawFacetedPlaque,
  drawHongrenRidgeBlueprint,
  drawXuanPaperSubstrate,
  drawZhedaiPolyline,
  easeOutBackDanmaku,
} from './hongrenBrush';

export interface DanmakuPlaqueItem {
  text: string;
  tag: string;
  subline?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  delay: number;
  highlight?: boolean;
}

export interface HongrenDanmakuBurstProps {
  eyebrow?: string;
  title?: string;
  items?: DanmakuPlaqueItem[];
}

const DEFAULT_DANMAKU_ITEMS: DanmakuPlaqueItem[] = [
  {
    text: '「75% 都是留白，怎么一点都不空？」',
    tag: '留白',
    x: 68,
    y: 356,
    w: 656,
    h: 102,
    rot: -1.6,
    delay: 0.08,
  },
  {
    text: '「这方折石面，简直像建筑蓝图！」',
    tag: '几何',
    x: 344,
    y: 480,
    w: 668,
    h: 102,
    rot: 1.9,
    delay: 0.34,
  },
  {
    text: '「枯笔渴墨 · 绝不多添一滴多余水」',
    tag: '枯笔',
    x: 78,
    y: 604,
    w: 644,
    h: 100,
    rot: -2.0,
    delay: 0.6,
  },
  {
    text: '「350 年前的中国包豪斯大师！」',
    tag: '现代感',
    x: 372,
    y: 726,
    w: 640,
    h: 100,
    rot: 1.5,
    delay: 0.86,
  },
  {
    text: '纯以枯笔中锋折带皴 · 解构黄山几何',
    subline: '方折硬朗如刀切块面 · 寒洁孤高 · 雪霁初晴般的冷逸明净',
    tag: '折带',
    x: 68,
    y: 856,
    w: 944,
    h: 176,
    rot: -0.5,
    delay: 1.2,
    highlight: true,
  },
  {
    text: '「原来高级感从来不是做加法，是做减法」',
    tag: '克制',
    x: 68,
    y: 1066,
    w: 752,
    h: 100,
    rot: 1.6,
    delay: 1.6,
  },
  {
    text: '「连干笔点苔都精准到毫米级」',
    tag: '点苔',
    x: 374,
    y: 1190,
    w: 638,
    h: 100,
    rot: -1.5,
    delay: 1.9,
  },
  {
    text: '「比现代极简海报还要冷峻通透」',
    tag: '冷逸',
    x: 74,
    y: 1314,
    w: 656,
    h: 100,
    rot: 1.4,
    delay: 2.2,
  },
  {
    text: '「拿这套笔触做知识拆解视频太绝了」',
    tag: '实装',
    x: 282,
    y: 1438,
    w: 730,
    h: 104,
    rot: -1.1,
    delay: 2.5,
  },
];

/**
 * Scene 02 · 折带皴弹幕高频爆发 (4.00s - 8.50s · 9 beats @ 120 BPM)
 * Centerpiece fusion of `danmaku-burst` (`easeOutBack`, staggered bursts, micro-angles,
 * central hero focal highlight) and `ui-art-hongren-huangshan` physical brushwork:
 * EVERY danmaku item is a faceted dry-brush Xuan-paper stone plaque with live multi-bristle
 * *zhedaicun* strokes, sparse rock-ledge rubs, and cliff moss dots — ZERO rounded SaaS pills!
 */
export const HongrenDanmakuBurst: React.FC<HongrenDanmakuBurstProps> = ({
  eyebrow = 'DANMAKU BURST · 02 / 弹幕高频共振',
  title = '满屏留白，为何越看越高级？',
  items = DEFAULT_DANMAKU_ITEMS,
}) => {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const plaquesCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();

  const headerP = easeOutExpo(clamp(localT / 0.45, 0, 1));
  const ridgeReveal = easeOutCubic(clamp(localT / 1.4, 0, 1));

  // Count how many danmaku plaques have popped in for the live counter
  const activeCount = items.reduce(
    (acc, item) => acc + (localT >= item.delay + 0.04 ? 1 : 0),
    0
  );

  // Precompute deterministic `danmaku-burst` transforms per item so Canvas & DOM stay pixel-locked!
  const itemStates = items.map((item, idx) => {
    const dt = localT - item.delay;
    if (dt < 0) {
      return { visible: false, scale: 0, alpha: 0, driftY: 0, rotRad: 0, strokeReveal: 0 };
    }
    const popDur = item.highlight ? 0.56 : 0.46;
    const u = clamp(dt / popDur, 0, 1);
    const e = easeOutBackDanmaku(u, item.highlight ? 1.55 : 1.70158);
    const baseScale = item.highlight ? 1.03 + beatPulse * 0.015 : 1.0;
    const scale = Math.max(0.01, e * baseScale);
    const alpha = clamp(u * 3.4, 0, 1);
    const driftY = Math.sin(localT * 2.1 + idx * 1.15) * (item.highlight ? 3.0 : 4.2);
    const rotRad = (item.rot * Math.PI) / 180;
    const strokeReveal = clamp(dt / 0.52, 0, 1);
    return { visible: true, scale, alpha, driftY, rotRad, strokeReveal };
  });

  // L0 Xuan-paper substrate + ridge blueprint contours
  useLayoutEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawXuanPaperSubstrate(ctx, width, height);
    drawHongrenRidgeBlueprint(ctx, width, height, ridgeReveal, { alpha: 0.25, seed: 601 });
  }, [width, height, ridgeReveal]);

  // L1 Physical dry-brush faceted stone plaques canvas (pixel-synced to DOM text!)
  useLayoutEffect(() => {
    const canvas = plaquesCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Header dry-brush architectural underline
    drawZhedaiPolyline(
      ctx,
      [
        { x: 68, y: 294 },
        { x: width - 68, y: 294 },
      ],
      {
        color: HONGREN_PALETTE.inkDeep,
        width: 2.6,
        dryness: 0.58,
        alpha: 0.85,
        seed: 701,
        reveal: headerP,
      }
    );

    // Draw every visible danmaku faceted dry-brush stone plaque
    items.forEach((item, idx) => {
      const st = itemStates[idx];
      if (!st.visible) return;

      const cx = item.x + item.w * 0.5;
      const cy = item.y + item.h * 0.5 + st.driftY;

      ctx.save();
      ctx.globalAlpha = st.alpha;
      ctx.translate(cx, cy);
      ctx.rotate(st.rotRad);
      ctx.scale(st.scale, st.scale);
      ctx.translate(-cx, -cy);

      if (item.highlight) {
        drawFacetedPlaque(ctx, item.x, item.y + st.driftY, item.w, item.h, {
          fill: HONGREN_PALETTE.slateDeep,
          stroke: HONGREN_PALETTE.inkDeep,
          strokeWidth: 3.4,
          chamfer: 16,
          dryness: 0.48,
          seed: 800 + idx * 37,
          reveal: st.strokeReveal,
          shadowAlpha: 0.19,
          withEdgeRubs: false,
          withMossDots: true,
          innerAccentRule: '#D8D2C5',
        });
      } else {
        drawFacetedPlaque(ctx, item.x, item.y + st.driftY, item.w, item.h, {
          fill: 'rgba(250, 248, 242, 0.96)',
          stroke: HONGREN_PALETTE.inkDeep,
          strokeWidth: 3.1,
          chamfer: 13,
          dryness: 0.62,
          seed: 800 + idx * 37,
          reveal: st.strokeReveal,
          shadowAlpha: 0.11,
          withEdgeRubs: true,
          withMossDots: idx % 2 === 0,
        });
      }

      ctx.restore();
    });

    // Subtle drifting cold air snow-ink dust motes
    drawColdAirMotes(ctx, width, height, globalT, 20);
  }, [width, height, globalT, headerP, items, itemStates]);

  const ghostShiftY = lerp(-18, 24, progress);

  return (
    <div
      data-ui-id="hongren-danmaku-burst"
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

      {/* L0: Cached Xuan-Paper Substrate + Dry-Brush Ridge Blueprints */}
      <canvas
        ref={bgCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* L0.3: Delicate Ghosted Real Painting Impression (multiply on Xuan paper — authentic atmosphere!) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: -40,
          opacity: 0.16,
          mixBlendMode: 'multiply',
          transform: `translate3d(0, ${ghostShiftY.toFixed(2)}px, 0) scale(1.06)`,
          pointerEvents: 'none',
          maskImage:
            'radial-gradient(ellipse 84% 72% at 52% 48%, black 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 84% 72% at 52% 48%, black 30%, transparent 100%)',
        }}
      >
        <img
          src={HONGREN_ARTWORK_URL}
          alt=""
          decoding="sync"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 42%',
            display: 'block',
            filter: 'grayscale(0.35) contrast(1.08)',
          }}
        />
      </div>

      {/* L0.8: Synchronized Physical Dry-Brush Faceted Stone Plaques Canvas */}
      <canvas
        ref={plaquesCanvasRef}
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
        data-ui-id="danmaku-header"
        style={{
          position: 'absolute',
          top: 132,
          left: 68,
          right: 68,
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
          <span
            style={{
              color: HONGREN_PALETTE.vermilion,
              fontWeight: 700,
            }}
          >
            {String(activeCount).padStart(2, '0')} / {String(items.length).padStart(2, '0')} 共振
          </span>
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 58,
            fontWeight: 900,
            letterSpacing: '0.03em',
            color: HONGREN_PALETTE.inkDeep,
            lineHeight: 1.18,
          }}
        >
          {title}
        </div>
      </div>

      {/* L1 Staggered Faceted Stone Danmaku Typography Layer (pixel-locked to Canvas plaques) */}
      {items.map((item, idx) => {
        const st = itemStates[idx];
        if (!st.visible) return null;

        return (
          <div
            key={idx}
            data-ui-id={item.highlight ? 'danmaku-hero-plaque' : `danmaku-plaque-${idx + 1}`}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y + st.driftY,
              width: item.w,
              height: item.h,
              opacity: st.alpha,
              transform: `rotate(${item.rot}deg) scale(${st.scale.toFixed(4)})`,
              transformOrigin: 'center center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: item.highlight ? '24px 36px 24px 40px' : '0 28px 0 34px',
              boxSizing: 'border-box',
            }}
          >
            {item.highlight ? (
              <>
                <div style={{ flex: 1, paddingRight: 20 }}>
                  <div
                    style={{
                      fontFamily: "'SF Mono', ui-monospace, monospace",
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: '0.18em',
                      color: '#C7C1B4',
                      marginBottom: 8,
                    }}
                  >
                    CORE TECHNIQUE · 新安画派精髓
                  </div>
                  <div
                    style={{
                      fontSize: 40,
                      fontWeight: 900,
                      color: '#FAF7F0',
                      letterSpacing: '0.03em',
                      lineHeight: 1.22,
                    }}
                  >
                    {item.text}
                  </div>
                  {item.subline && (
                    <div
                      style={{
                        marginTop: 10,
                        fontSize: 22,
                        fontWeight: 500,
                        color: '#D5D0C3',
                        letterSpacing: '0.06em',
                      }}
                    >
                      {item.subline}
                    </div>
                  )}
                </div>
                <div style={{ flexShrink: 0 }}>
                  <ErodedVermilionSeal char={item.tag.slice(0, 1)} size={66} />
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: HONGREN_PALETTE.inkDeep,
                    letterSpacing: '0.02em',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.text}
                </div>
                <div
                  style={{
                    flexShrink: 0,
                    marginLeft: 14,
                    padding: '5px 12px',
                    fontSize: 19,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: idx % 3 === 0 ? HONGREN_PALETTE.vermilion : HONGREN_PALETTE.slateAccent,
                    border: `1.5px solid ${
                      idx % 3 === 0 ? HONGREN_PALETTE.vermilion : HONGREN_PALETTE.slateAccent
                    }`,
                    borderRadius: 2,
                    backgroundColor: 'rgba(244, 241, 234, 0.72)',
                    filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
                  }}
                >
                  {item.tag}
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* L1 Bottom Quiet Exhibition Tag */}
      <div
        data-ui-id="danmaku-footer"
        style={{
          position: 'absolute',
          bottom: 244,
          left: 68,
          right: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: easeOutCubic(clamp((localT - 1.1) / 0.5, 0, 1)),
          fontFamily: "'SF Mono', 'PingFang SC', ui-monospace, sans-serif",
          fontSize: 19,
          color: HONGREN_PALETTE.inkDry,
          letterSpacing: '0.08em',
        }}
      >
        <span>PRESET: DANMAKU-BURST · 物理干笔石牌化改造</span>
        <span>02 / 04</span>
      </div>
    </div>
  );
};

export default HongrenDanmakuBurst;
