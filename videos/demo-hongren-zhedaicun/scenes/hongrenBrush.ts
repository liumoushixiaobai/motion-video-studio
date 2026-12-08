import { clamp, hexToRgba, lerp, seededRandom } from '@kit/primitives';

export const HONGREN_ARTWORK_REL = 'style-previews/ui-art-hongren-huangshan.jpg';

export const HONGREN_ARTWORK_URL = `/api/file?path=${encodeURIComponent(HONGREN_ARTWORK_REL)}`;

/**
 * Palette strictly calibrated to the real Hongren hanging scroll
 * (`ui-art-hongren-huangshan.jpg`) and `ui-art-hongren-huangshan` tokens.
 */
export const HONGREN_PALETTE = {
  paperBase: '#EAE6DC',
  paperLight: '#F4F1EA',
  paperCard: '#F9F7F1',
  paperEdge: '#DCD6C8',
  inkDeep: '#1A1C1E',
  inkCharcoal: '#292C2F',
  inkDry: '#4F5357',
  inkMuted: '#6A6E72',
  slateAccent: '#263743',
  slateDeep: '#1E2C36',
  vermilion: '#9E3A2F',
  vermilionBright: '#B84032',
} as const;

/** Exact `danmaku-burst.js` overshoot curve (`s = 1.70158`). */
export function easeOutBackDanmaku(t: number, s = 1.70158): number {
  const x = clamp(t, 0, 1);
  return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
}

/** Deterministic fast hash -> [0, 1) without Math.random(). */
function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

let cachedPaperCanvas: HTMLCanvasElement | null = null;
let cachedPaperKey = '';

/**
 * Generates and caches an authentic antique Xuan-paper substrate (`生宣/半熟宣` cotton-mulberry fiber grain)
 * matched to the warm mineral paper hue of Hongren's real Huangshan scroll.
 * Cached by dimensions so 60fps rendering draws the full textured ground in <0.5ms.
 */
export function drawXuanPaperSubstrate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const key = `${width}x${height}`;
  if (typeof document !== 'undefined') {
    if (!cachedPaperCanvas || cachedPaperKey !== key) {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (octx) {
        paintXuanPaper(octx, width, height);
        cachedPaperCanvas = off;
        cachedPaperKey = key;
      }
    }
    if (cachedPaperCanvas) {
      ctx.drawImage(cachedPaperCanvas, 0, 0);
      return;
    }
  }
  paintXuanPaper(ctx, width, height);
}

function paintXuanPaper(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  // 1. Subtle warm vertical mineral paper gradation (aged scroll patina)
  const bgGrad = ctx.createLinearGradient(0, 0, width * 0.18, height);
  bgGrad.addColorStop(0, '#EFECE4');
  bgGrad.addColorStop(0.45, '#EAE6DC');
  bgGrad.addColorStop(1, '#E2DDD1');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft organic mineral aging clouds (very delicate, never muddy)
  for (let i = 0; i < 16; i++) {
    const cx = seededRandom(`paper-cloud-x-${i}`) * width;
    const cy = seededRandom(`paper-cloud-y-${i}`) * height;
    const rx = (0.18 + seededRandom(`paper-cloud-r-${i}`) * 0.34) * width;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    const warm = i % 2 === 0;
    grad.addColorStop(0, warm ? 'rgba(182, 168, 142, 0.055)' : 'rgba(255, 253, 248, 0.09)');
    grad.addColorStop(1, 'rgba(234, 230, 220, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
  }

  // 3. Laid bamboo-screen horizontal chain lines (宣纸帘纹 — super subtle!)
  ctx.strokeStyle = 'rgba(138, 128, 108, 0.032)';
  ctx.lineWidth = 1;
  for (let y = 8; y < height; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y + (hash01(y) - 0.5) * 0.6);
    ctx.lineTo(width, y + (hash01(y + 99) - 0.5) * 0.6);
    ctx.stroke();
  }

  // 4. Mulberry bark & cotton-rag micro-fibers (桑皮纤维)
  ctx.lineCap = 'round';
  for (let i = 0; i < 620; i++) {
    const x = seededRandom(`fib-x-${i}`) * width;
    const y = seededRandom(`fib-y-${i}`) * height;
    const len = 8 + seededRandom(`fib-l-${i}`) * 34;
    const ang = seededRandom(`fib-a-${i}`) * Math.PI * 2;
    const bright = i % 3 === 0;
    ctx.strokeStyle = bright
      ? `rgba(255, 254, 249, ${(0.12 + seededRandom(`fib-o-${i}`) * 0.16).toFixed(3)})`
      : `rgba(116, 106, 88, ${(0.032 + seededRandom(`fib-o-${i}`) * 0.048).toFixed(3)})`;
    ctx.lineWidth = 0.55 + seededRandom(`fib-w-${i}`) * 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang + 0.25) * len * 0.5,
      y + Math.sin(ang + 0.25) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // 5. Fine natural paper mineral flecks (纸面微尘)
  for (let i = 0; i < 420; i++) {
    const x = seededRandom(`fleck-x-${i}`) * width;
    const y = seededRandom(`fleck-y-${i}`) * height;
    const r = 0.45 + seededRandom(`fleck-r-${i}`) * 1.15;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(84, 76, 64, 0.08)'
        : 'rgba(132, 122, 104, 0.055)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Subtle museum hanging-scroll outer edge patina
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    width * 0.28,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  vig.addColorStop(0, 'rgba(234, 230, 220, 0)');
  vig.addColorStop(1, 'rgba(128, 118, 98, 0.14)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ZhedaiStrokeOptions {
  color?: string;
  width?: number;
  dryness?: number; // 0..1 (higher = more split-tip feibai gaps)
  bristles?: number;
  alpha?: number;
  seed?: number;
  reveal?: number; // 0..1 progressive stroke draw
  pressCorners?: boolean; // authentic 顿笔 ink press at angular vertices
}

/**
 * Draws a single segment with authentic multi-bristle split-tip dry-brush feibai (`枯笔渴墨中锋折带皴`).
 * Each bristle filament independently skips across Xuan-paper valleys while preserving crisp architectural straightness.
 */
function drawDrySegment(
  ctx: CanvasRenderingContext2D,
  p0: Point2D,
  p1: Point2D,
  opts: Required<Omit<ZhedaiStrokeOptions, 'reveal' | 'pressCorners'>>,
  segSeed: number
): void {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;

  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;

  const steps = Math.max(4, Math.ceil(dist / 7));
  const bristles = Math.max(3, opts.bristles);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';

  // Core subtle charcoal dry under-drag (paper tooth friction)
  ctx.strokeStyle = hexToRgba(opts.color, opts.alpha * (0.28 - opts.dryness * 0.1));
  ctx.lineWidth = Math.max(0.8, opts.width * 0.9);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.stroke();

  // Multi-bristle split-tip filaments (分叉干笔毛束)
  for (let b = 0; b < bristles; b++) {
    const frac = bristles === 1 ? 0 : b / (bristles - 1) - 0.5;
    const isCenterBristle = Math.abs(frac) < 0.22;
    const lateralBase = frac * opts.width * 1.05;
    const bristleThick = isCenterBristle
      ? Math.max(0.75, opts.width * 0.36)
      : Math.max(0.45, opts.width * (0.18 + 0.12 * hash01(segSeed + b * 17)));
    const bristleAlpha = opts.alpha * (isCenterBristle ? 0.88 : 0.42 + 0.34 * hash01(segSeed + b * 31));

    ctx.strokeStyle = hexToRgba(opts.color, clamp(bristleAlpha, 0.06, 0.96));
    ctx.lineWidth = bristleThick;

    let drawing = false;
    ctx.beginPath();

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const nVal = hash01(segSeed * 3.17 + b * 73.1 + s * 11.7);
      const grain = hash01(segSeed * 7.3 + s * 5.9 + b * 13.3);

      // Keep entry & exit ends anchored, introduce dry-brush white gaps (`飞白`) across middle
      const endAnchor = u < 0.08 || u > 0.92;
      const threshold = isCenterBristle ? opts.dryness * 0.28 : opts.dryness * 0.62;
      const skip = !endAnchor && nVal < threshold;

      // Subtle crisp hand micro-tremor (architectural — never wavy/sloppy)
      const jitter = (grain - 0.5) * (0.85 + opts.width * 0.26);
      const px = p0.x + dx * u + nx * (lateralBase + jitter);
      const py = p0.y + dy * u + ny * (lateralBase + jitter);

      if (skip) {
        if (drawing) {
          ctx.stroke();
          ctx.beginPath();
          drawing = false;
        }
      } else {
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    if (drawing) ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws an angular multi-point polyline in authentic Hongren dry-brush *zhedaicun* (`枯笔折带皴`),
 * complete with progressive drawing (`reveal: 0..1`) and slight chisel-nib ink presses (`顿笔`) at corners.
 */
export function drawZhedaiPolyline(
  ctx: CanvasRenderingContext2D,
  points: Point2D[],
  options: ZhedaiStrokeOptions = {}
): void {
  if (points.length < 2) return;
  const reveal = clamp(options.reveal ?? 1, 0, 1);
  if (reveal <= 0.001) return;

  const opts = {
    color: options.color ?? HONGREN_PALETTE.inkDeep,
    width: options.width ?? 2.6,
    dryness: clamp(options.dryness ?? 0.58, 0, 0.92),
    bristles: options.bristles ?? 6,
    alpha: clamp(options.alpha ?? 0.9, 0, 1),
    seed: options.seed ?? 11,
  };
  const pressCorners = options.pressCorners !== false;

  // Measure total length for smooth progressive brush reveal
  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const l = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segLengths.push(l);
    totalLen += l;
  }
  if (totalLen <= 0.01) return;

  const targetLen = totalLen * reveal;
  let acc = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const segLen = segLengths[i];
    if (acc >= targetLen) break;

    const p0 = points[i];
    const p1 = points[i + 1];
    const remain = targetLen - acc;
    const segFrac = clamp(remain / Math.max(0.001, segLen), 0, 1);
    const endPt: Point2D =
      segFrac >= 0.999
        ? p1
        : { x: lerp(p0.x, p1.x, segFrac), y: lerp(p0.y, p1.y, segFrac) };

    drawDrySegment(ctx, p0, endPt, opts, opts.seed + i * 197);

    // Authentic brush pause/press (`折笔顿挫`) at sharp vertices
    if (pressCorners) {
      drawCornerPress(ctx, p0, opts.color, opts.width, opts.alpha * 0.72, opts.seed + i * 43);
      if (segFrac >= 0.98) {
        drawCornerPress(ctx, p1, opts.color, opts.width * 0.92, opts.alpha * 0.68, opts.seed + i * 89 + 7);
      }
    }

    acc += segLen;
  }
}

function drawCornerPress(
  ctx: CanvasRenderingContext2D,
  pt: Point2D,
  color: string,
  width: number,
  alpha: number,
  seed: number
): void {
  const rx = width * (0.62 + hash01(seed) * 0.35);
  const ry = width * (0.45 + hash01(seed + 3) * 0.25);
  const rot = (hash01(seed + 9) - 0.5) * 1.1;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(rot);
  ctx.fillStyle = hexToRgba(color, alpha);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Signature Hongren dry-ink cliff moss dots (`干笔点苔`):
 * Sparse, razor-crisp dark charcoal ovals perched along upper horizontal rock ledges.
 */
export function drawDryMossDots(
  ctx: CanvasRenderingContext2D,
  anchors: Point2D[],
  options: { color?: string; alpha?: number; scale?: number; seed?: number; reveal?: number } = {}
): void {
  const reveal = clamp(options.reveal ?? 1, 0, 1);
  if (reveal <= 0.01) return;
  const color = options.color ?? HONGREN_PALETTE.inkDeep;
  const alpha = options.alpha ?? 0.85;
  const scale = options.scale ?? 1;
  const seed = options.seed ?? 31;

  const visibleCount = Math.ceil(anchors.length * reveal);
  ctx.save();
  for (let i = 0; i < visibleCount; i++) {
    const pt = anchors[i];
    const rx = (2.1 + hash01(seed + i * 19) * 2.4) * scale;
    const ry = (1.2 + hash01(seed + i * 29) * 1.2) * scale;
    const rot = (hash01(seed + i * 41) - 0.5) * 0.55;
    const dotAlpha = alpha * (0.72 + hash01(seed + i * 53) * 0.28);

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(rot);
    ctx.fillStyle = hexToRgba(color, dotAlpha);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tiny dry ink whisker next to dot
    ctx.fillStyle = hexToRgba(color, dotAlpha * 0.45);
    ctx.beginPath();
    ctx.ellipse(rx * 0.7, -ry * 0.3, rx * 0.45, ry * 0.42, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Sparse horizontal side-brush *zhedaicun* rock-plane rubs (`侧锋轻擦折带阴影`)
 * along one edge of a geometric slab — keeps 85%+ of the slab pristine bare paper!
 */
export function drawZhedaiEdgeRubs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: { color?: string; alpha?: number; side?: 'left' | 'right' | 'bottom'; seed?: number; reveal?: number } = {}
): void {
  const reveal = clamp(options.reveal ?? 1, 0, 1);
  if (reveal <= 0.01) return;
  const color = options.color ?? HONGREN_PALETTE.inkCharcoal;
  const alpha = options.alpha ?? 0.22;
  const side = options.side ?? 'left';
  const seed = options.seed ?? 77;

  const count = side === 'bottom' ? 6 : Math.max(4, Math.floor(h / 24));
  for (let i = 0; i < count; i++) {
    const frac = (i + 0.5) / count;
    if (frac > reveal) break;
    const len = side === 'bottom' ? w * (0.14 + hash01(seed + i * 17) * 0.22) : 14 + hash01(seed + i * 23) * 28;
    const px =
      side === 'left'
        ? x + 4
        : side === 'right'
          ? x + w - len - 4
          : x + 16 + hash01(seed + i * 31) * (w - len - 32);
    const py =
      side === 'bottom'
        ? y + h - 6 - hash01(seed + i * 13) * 14
        : y + 12 + frac * (h - 24);

    drawZhedaiPolyline(
      ctx,
      [
        { x: px, y: py },
        { x: px + len, y: py + (hash01(seed + i * 7) - 0.5) * 1.4 },
      ],
      {
        color,
        width: 1.6 + hash01(seed + i * 11) * 1.1,
        dryness: 0.78,
        bristles: 4,
        alpha: alpha * (0.65 + hash01(seed + i * 19) * 0.35),
        seed: seed + i * 57,
        pressCorners: false,
      }
    );
  }
}

export interface FacetedPlaqueOptions {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  chamfer?: number; // angular stone bevel cut (px)
  dryness?: number;
  seed?: number;
  reveal?: number;
  shadowAlpha?: number;
  withEdgeRubs?: boolean;
  withMossDots?: boolean;
  innerAccentRule?: string | null;
}

/**
 * Renders Hongren's signature faceted architectural Huangshan stone-slab UI container (`干笔方折多面石块框`).
 * Subtle asymmetric stone chamfers + authentic multi-bristle dry-brush *zhedaicun* outline +
 * sparse horizontal side rubs + tiny cliff moss dots perched along the top ridge.
 */
export function drawFacetedPlaque(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: FacetedPlaqueOptions = {}
): void {
  const reveal = clamp(options.reveal ?? 1, 0, 1);
  if (reveal <= 0.01) return;

  const fill = options.fill ?? HONGREN_PALETTE.paperCard;
  const stroke = options.stroke ?? HONGREN_PALETTE.inkCharcoal;
  const strokeWidth = options.strokeWidth ?? 2.6;
  const ch = options.chamfer ?? 10;
  const seed = options.seed ?? 19;
  const shadowAlpha = options.shadowAlpha ?? 0.09;

  // Asymmetric stone-hewn faceted polygon (top-right & bottom-left subtle crisp granite bevels)
  const cTL = ch * 0.25;
  const cTR = ch;
  const cBR = ch * 0.3;
  const cBL = ch * 0.85;

  const pts: Point2D[] = [
    { x: x + cTL, y },
    { x: x + w - cTR, y },
    { x: x + w, y: y + cTR },
    { x: x + w, y: y + h - cBR },
    { x: x + w - cBR, y: y + h },
    { x: x + cBL, y: y + h },
    { x, y: y + h - cBL },
    { x, y: y + cTL },
  ];

  // 1. Subtle architectural elevation wash (cold ink shadow, never blurry SaaS drop-shadow)
  if (shadowAlpha > 0.001) {
    ctx.save();
    ctx.fillStyle = `rgba(26, 28, 30, ${(shadowAlpha * reveal).toFixed(3)})`;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const sx = p.x + 6;
      const sy = p.y + 8;
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Crisp paper/slate slab fill
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Optional subtle inner dry-brush architectural hairline (for dark hero focal stone slabs)
  if (options.innerAccentRule) {
    const pad = 8;
    drawZhedaiPolyline(
      ctx,
      [
        { x: x + pad, y: y + pad },
        { x: x + w - pad - ch * 0.5, y: y + pad },
        { x: x + w - pad, y: y + pad + ch * 0.5 },
        { x: x + w - pad, y: y + h - pad },
        { x: x + pad + ch * 0.4, y: y + h - pad },
        { x: x + pad, y: y + h - pad - ch * 0.4 },
        { x: x + pad, y: y + pad },
      ],
      {
        color: options.innerAccentRule,
        width: 1.25,
        dryness: 0.65,
        bristles: 4,
        alpha: 0.45 * reveal,
        seed: seed + 301,
        reveal,
        pressCorners: false,
      }
    );
  }

  // 4. Sparse horizontal *zhedaicun* edge shading on left rock plane
  if (options.withEdgeRubs !== false) {
    drawZhedaiEdgeRubs(ctx, x, y, w, h, {
      color: stroke,
      alpha: 0.16,
      side: 'left',
      seed: seed + 51,
      reveal,
    });
  }

  // 5. Primary multi-bristle split-tip dry-brush *zhedaicun* outline
  drawZhedaiPolyline(ctx, [...pts, pts[0]], {
    color: stroke,
    width: strokeWidth,
    dryness: options.dryness ?? 0.56,
    bristles: 6,
    alpha: 0.92,
    seed,
    reveal,
    pressCorners: true,
  });

  // 6. Signature tiny charcoal moss dots perched delicately along the upper cliff ledge
  if (options.withMossDots !== false && reveal > 0.45) {
    const dotAnchors: Point2D[] = [
      { x: x + w * 0.14, y: y - 3 },
      { x: x + w * 0.175, y: y - 5 },
      { x: x + w * 0.82, y: y - 3.5 },
    ];
    drawDryMossDots(ctx, dotAnchors, {
      color: stroke,
      alpha: 0.78,
      scale: 0.92,
      seed: seed + 91,
      reveal: clamp((reveal - 0.45) / 0.55, 0, 1),
    });
  }
}

/**
 * Draws minimalist architectural dry-brush mountain cliff-edge outlines (`黄山方折山棱线`)
 * strictly in Hongren's linear contour grammar — pure negative-space geometry, NEVER solid cartoon mountains.
 */
export function drawHongrenRidgeBlueprint(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  reveal: number,
  options: { alpha?: number; seed?: number } = {}
): void {
  const alpha = options.alpha ?? 0.24;
  const seed = options.seed ?? 501;

  // Upper-right distant geometric peak contour
  drawZhedaiPolyline(
    ctx,
    [
      { x: width * 0.68, y: height * 0.06 },
      { x: width * 0.78, y: height * 0.055 },
      { x: width * 0.82, y: height * 0.14 },
      { x: width * 0.94, y: height * 0.135 },
      { x: width * 1.02, y: height * 0.23 },
    ],
    {
      color: HONGREN_PALETTE.inkCharcoal,
      width: 2.1,
      dryness: 0.68,
      bristles: 5,
      alpha,
      seed,
      reveal,
    }
  );

  // Lower-left angular rock terrace contour
  drawZhedaiPolyline(
    ctx,
    [
      { x: -10, y: height * 0.78 },
      { x: width * 0.14, y: height * 0.775 },
      { x: width * 0.17, y: height * 0.85 },
      { x: width * 0.32, y: height * 0.845 },
      { x: width * 0.35, y: height * 0.94 },
    ],
    {
      color: HONGREN_PALETTE.inkCharcoal,
      width: 2.2,
      dryness: 0.66,
      bristles: 5,
      alpha: alpha * 1.05,
      seed: seed + 77,
      reveal,
    }
  );

  // Crisp moss dots perched on the lower-left cliff ledge
  if (reveal > 0.6) {
    drawDryMossDots(
      ctx,
      [
        { x: width * 0.07, y: height * 0.771 },
        { x: width * 0.095, y: height * 0.768 },
        { x: width * 0.23, y: height * 0.841 },
        { x: width * 0.26, y: height * 0.838 },
        { x: width * 0.74, y: height * 0.051 },
        { x: width * 0.88, y: height * 0.131 },
      ],
      {
        color: HONGREN_PALETTE.inkCharcoal,
        alpha: alpha * 1.8,
        scale: 1.05,
        seed: seed + 131,
        reveal: clamp((reveal - 0.6) / 0.4, 0, 1),
      }
    );
  }
}

/**
 * Draws gentle drifting winter snow-ink atmospheric motes (寒洁雪霁微尘).
 */
export function drawColdAirMotes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  globalT: number,
  count = 26
): void {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = seededRandom(`mote-x-${i}`);
    const sy = seededRandom(`mote-y-${i}`);
    const sp = 0.012 + seededRandom(`mote-sp-${i}`) * 0.022;
    const r = 1.2 + seededRandom(`mote-r-${i}`) * 2.1;

    const yFrac = (sy + globalT * sp) % 1;
    const px = (sx + Math.sin(globalT * 0.45 + i * 1.9) * 0.02) * width;
    const py = yFrac * height;
    const pulse = 0.35 + 0.65 * Math.sin(globalT * 1.6 + i * 2.3);
    const isInk = i % 3 === 0;

    ctx.fillStyle = isInk
      ? `rgba(44, 62, 74, ${(0.14 * pulse).toFixed(3)})`
      : `rgba(255, 253, 248, ${(0.45 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
