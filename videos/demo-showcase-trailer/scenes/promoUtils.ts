import { clamp, hexToRgba, lerp, seededRandom } from '@kit/primitives';

export function previewUrl(styleId: string): string {
  return `/api/file?path=${encodeURIComponent(`style-previews/${styleId}.jpg`)}`;
}

export const PROMO_ART = {
  wangximeng: previewUrl('ui-art-wangximeng-landscape'),
  qingming: previewUrl('ui-art-zhangzeduan-qingming'),
  hongren: previewUrl('ui-art-hongren-huangshan'),
  hokusai: previewUrl('ui-art-hokusai-wave'),
  mondrian: previewUrl('ui-art-mondrian-grid'),
  vangogh: previewUrl('ui-art-vangogh-starry'),
  mucha: previewUrl('ui-art-mucha-nouveau'),
  klimt: previewUrl('ui-art-klimt-gold'),
  kandinsky: previewUrl('ui-art-kandinsky-symphony'),
  persona5: previewUrl('ui-game-persona5'),
  balatro: previewUrl('ui-game-balatro'),
  octopath: previewUrl('ui-game-octopath-hd2d'),
  wukong: previewUrl('ui-game-blackmyth-wukong'),
  elden: previewUrl('ui-game-elden-ring'),
  zelda: previewUrl('ui-game-zelda-totk'),
  hollow: previewUrl('ui-game-hollow-knight'),
  hades: previewUrl('ui-game-hades'),
  cuphead: previewUrl('ui-game-cuphead'),
  metaphor: previewUrl('ui-game-metaphor'),
  cyberpunk: previewUrl('ui-game-cyberpunk-2077'),
  gris: previewUrl('ui-game-gris'),
  teenage: previewUrl('ui-web-teenage-eng'),
  nothing: previewUrl('ui-web-nothing-os'),
} as const;

export function easeOutBack(t: number, s = 1.6): number {
  const x = clamp(t, 0, 1);
  return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
}

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export interface Pt {
  x: number;
  y: number;
}

/**
 * Deterministic multi-bristle split-tip dry-brush *zhedaicun* stroke (`枯笔飞白折带皴`).
 * Zero Math.random(), zero rAF.
 */
export function drawDryBrushPath(
  ctx: CanvasRenderingContext2D,
  points: Pt[],
  opts: {
    color?: string;
    width?: number;
    dryness?: number;
    bristles?: number;
    alpha?: number;
    seed?: number;
    reveal?: number;
  } = {}
): void {
  if (points.length < 2) return;
  const reveal = clamp(opts.reveal ?? 1, 0, 1);
  if (reveal <= 0.005) return;

  const color = opts.color ?? '#1A1C1E';
  const width = opts.width ?? 2.8;
  const dryness = clamp(opts.dryness ?? 0.58, 0, 0.9);
  const bristles = opts.bristles ?? 6;
  const alpha = opts.alpha ?? 0.9;
  const seed = opts.seed ?? 17;

  let totalLen = 0;
  const lens: number[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const l = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    lens.push(l);
    totalLen += l;
  }
  const targetLen = totalLen * reveal;
  let acc = 0;

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < points.length - 1; i++) {
    if (acc >= targetLen) break;
    const p0 = points[i];
    const p1 = points[i + 1];
    const segLen = lens[i];
    const frac = clamp((targetLen - acc) / Math.max(0.001, segLen), 0, 1);
    const endPt = frac >= 0.999 ? p1 : { x: lerp(p0.x, p1.x, frac), y: lerp(p0.y, p1.y, frac) };
    const dx = endPt.x - p0.x;
    const dy = endPt.y - p0.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) {
      acc += segLen;
      continue;
    }
    const nx = -dy / dist;
    const ny = dx / dist;
    const steps = Math.max(4, Math.ceil(dist / 7));

    for (let b = 0; b < bristles; b++) {
      const f = bristles === 1 ? 0 : b / (bristles - 1) - 0.5;
      const isCore = Math.abs(f) < 0.24;
      const lat = f * width * 1.05;
      ctx.strokeStyle = hexToRgba(color, alpha * (isCore ? 0.88 : 0.52));
      ctx.lineWidth = isCore ? Math.max(0.8, width * 0.38) : Math.max(0.5, width * 0.22);

      let down = false;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const nVal = hash01(seed + i * 197 + b * 67 + s * 13.1);
        const skip = u > 0.08 && u < 0.92 && nVal < (isCore ? dryness * 0.26 : dryness * 0.62);
        const jit = (hash01(seed + s * 9.7 + b * 19.3) - 0.5) * (0.9 + width * 0.25);
        const px = p0.x + dx * u + nx * (lat + jit);
        const py = p0.y + dy * u + ny * (lat + jit);
        if (skip) {
          if (down) {
            ctx.stroke();
            ctx.beginPath();
            down = false;
          }
        } else {
          if (!down) {
            ctx.moveTo(px, py);
            down = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
      }
      if (down) ctx.stroke();
    }
    acc += segLen;
  }
  ctx.restore();
}

/**
 * Deterministic swirling Van Gogh impasto brushstroke arcs (`厚涂油画旋涡笔触`).
 */
export function drawImpastoSwirlStrokes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  globalT: number,
  intensity = 1
): void {
  const palette = ['#F4D35E', '#4F86C6', '#93C5FD', '#E9C46A', '#1E3A8A', '#FDE68A'];
  ctx.save();
  ctx.lineCap = 'round';
  const count = 48;
  for (let i = 0; i < count; i++) {
    const cx = seededRandom(`vg-x-${i}`) * width;
    const cy = seededRandom(`vg-y-${i}`) * height;
    const rad = 28 + seededRandom(`vg-r-${i}`) * 72;
    const startAng = seededRandom(`vg-a-${i}`) * Math.PI * 2 + globalT * (0.35 + (i % 3) * 0.15);
    const arcLen = 0.55 + seededRandom(`vg-l-${i}`) * 0.95;
    const col = palette[i % palette.length];
    const thick = 4.5 + seededRandom(`vg-w-${i}`) * 6.5;

    // Dark impasto underside shadow
    ctx.strokeStyle = `rgba(10, 18, 38, ${(0.28 * intensity).toFixed(3)})`;
    ctx.lineWidth = thick + 2;
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, rad, startAng, startAng + arcLen);
    ctx.stroke();

    // Thick pigment ridge
    ctx.strokeStyle = hexToRgba(col, 0.38 * intensity);
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, startAng, startAng + arcLen);
    ctx.stroke();

    // Specular ridge highlight
    ctx.strokeStyle = `rgba(255, 252, 232, ${(0.24 * intensity).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, thick * 0.28);
    ctx.beginPath();
    ctx.arc(cx - 1, cy - 1, rad - thick * 0.18, startAng + 0.08, startAng + arcLen - 0.08);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Deterministic floating mineral gold-leaf & light dust motes.
 */
export function drawGoldDust(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  globalT: number,
  color = '#F3D27A',
  count = 32
): void {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = seededRandom(`gd-x-${i}`);
    const sy = seededRandom(`gd-y-${i}`);
    const sp = 0.015 + seededRandom(`gd-s-${i}`) * 0.025;
    const sz = 1.6 + seededRandom(`gd-r-${i}`) * 3.4;
    const yFrac = (sy - globalT * sp) % 1;
    const py = (yFrac < 0 ? yFrac + 1 : yFrac) * height;
    const px = (sx + Math.sin(globalT * 0.6 + i * 1.8) * 0.025) * width;
    const pulse = 0.35 + 0.65 * Math.sin(globalT * 2.2 + i * 2.1);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(globalT * 0.4 + i);
    ctx.fillStyle = hexToRgba(color, 0.55 * pulse);
    ctx.fillRect(-sz * 0.5, -sz * 0.32, sz, sz * 0.64);
    ctx.restore();
  }
  ctx.restore();
}
