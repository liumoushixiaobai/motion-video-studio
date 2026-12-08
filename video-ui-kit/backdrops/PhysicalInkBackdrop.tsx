import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { clamp, hexToRgba, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

export interface PhysicalInkBackdropProps extends BackdropProps {
  paperTone?: 'xuan' | 'aged-silk' | 'night-ink';
  mistDensity?: number;
  inkColor?: string;
}

/**
 * Draw a genuine multi-hair split-tip Chinese ink brushstroke along a polyline.
 * Simulates 16-20 individual wolf/goat bristles with pressure taper, dry-brush feibai
 * gaps (枯笔飞白), and feathered raw Xuan-paper ink-bleed edge halo (生宣洇墨).
 */
function drawMultiBristlePath(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  baseWidth: number,
  inkColor: string,
  opts: {
    bristles?: number;
    dryness?: number;
    bleed?: number;
    alpha?: number;
    seedPrefix: string;
  }
) {
  if (pts.length < 2) return;
  const bristles = opts.bristles ?? 18;
  const dryness = clamp(opts.dryness ?? 0.36, 0, 0.92);
  const bleed = opts.bleed ?? 0.45;
  const alpha = opts.alpha ?? 0.72;

  // 1. Feathered raw-Xuan ink-bleed outer halo
  if (bleed > 0.01) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = hexToRgba(inkColor, alpha * 0.14 * bleed);
    ctx.lineWidth = baseWidth * (1.42 + bleed * 0.38);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Individual parallel split-tip brush hairs with feibai dry gaps
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let b = 0; b < bristles; b++) {
    const u = bristles === 1 ? 0 : (b / (bristles - 1)) * 2 - 1; // -1 .. +1 across brush width
    const hairSeed = seededRandom(`${opts.seedPrefix}-hair-${b}`);
    // Outer bristles go drier faster (authentic split-tip feibai!)
    const edgeDryBoost = Math.abs(u) * 0.45;
    const hairOpacity = alpha * (0.28 + (1 - Math.abs(u) * 0.6) * 0.58) * (0.65 + hairSeed * 0.45);
    const hairWidth = Math.max(0.9, (baseWidth / bristles) * (1.15 + hairSeed * 0.95));

    ctx.strokeStyle = hexToRgba(inkColor, clamp(hairOpacity, 0.04, 0.92));
    ctx.lineWidth = hairWidth;

    let drawing = false;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const t = i / Math.max(1, pts.length - 1);
      // Natural brush pressure: slight entry swell, strong mid-belly, crisp tail taper
      const pressure = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.78 + 0.22;
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const jitter = (seededRandom(`${opts.seedPrefix}-j-${b}-${i}`) - 0.5) * 3.4;
      const off = u * baseWidth * 0.5 * pressure + jitter;
      const px = pts[i].x + nx * off;
      const py = pts[i].y + ny * off;

      // Deterministic dry-brush feibai skip probability increases along tail & outer hairs
      const skipChance = dryness * (0.35 + t * 0.65 + edgeDryBoost);
      const keep = seededRandom(`${opts.seedPrefix}-f-${b}-${i}`) > skipChance;

      if (keep) {
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      } else {
        drawing = false;
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw an organic raw-Xuan ink-wash blot with pale inner pool & darker wet-edge pigment ring.
 */
function drawInkWashPool(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  seedPrefix: string
) {
  ctx.save();
  const lobes = 24;
  ctx.beginPath();
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const n1 = Math.sin(a * 3 + seededRandom(`${seedPrefix}-p1`) * 6.28) * 0.16;
    const n2 = Math.cos(a * 5 + seededRandom(`${seedPrefix}-p2`) * 6.28) * 0.1;
    const n3 = (seededRandom(`${seedPrefix}-l-${i % lobes}`) - 0.5) * 0.12;
    const rScale = 1 + n1 + n2 + n3;
    const px = cx + Math.cos(a) * rx * rScale;
    const py = cy + Math.sin(a) * ry * rScale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.12, cx, cy, Math.max(rx, ry) * 1.15);
  grad.addColorStop(0, hexToRgba(color, alpha * 0.28));
  grad.addColorStop(0.72, hexToRgba(color, alpha * 0.52));
  grad.addColorStop(0.92, hexToRgba(color, alpha * 0.85)); // wet-edge pigment backrun ring
  grad.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

/**
 * L0 Backdrop 6: `physical-ink-canvas`
 * Procedural multi-bristle Xuan-paper Chinese ink-wash landscape (inspired by InkPainting & shan-shui-inf).
 * Features cached Xuan-paper fiber texture, 18-bristle split-tip dry-brush feibai mountain ridges,
 * cunfa (披麻皴 / 斧劈皴) dry-brush rock strokes, wet-edge ink-wash pools, and drifting silk mountain mist.
 * 100% deterministic via `useSceneClock()` — zero rAF, zero Math.random().
 */
export const PhysicalInkBackdrop: React.FC<PhysicalInkBackdropProps> = ({
  paperTone,
  mistDensity = 1,
  inkColor,
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-physical-ink',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paperCacheRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const { globalT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isNight = paperTone === 'night-ink' || (!paperTone && tokens.isDark);
    const isSilk = paperTone === 'aged-silk';
    const baseBg = isNight ? tokens.bg || '#10141C' : isSilk ? '#EFE4CC' : '#F4EFE4';
    const baseBg2 = isNight ? '#192130' : isSilk ? '#E2D2B1' : '#E7DEC9';
    const ink = inkColor || (isNight ? '#CBD5E1' : '#1E2124');
    const mineralAccent = accentOverride || tokens.accent || '#2B6E68';
    const t = globalT * speed;

    // 1. Cached Raw Xuan-Paper Fiber Substrate (260 pulp fibers + warm patina)
    const cacheKey = `${width}x${height}-${baseBg}-${baseBg2}-${isNight ? 1 : 0}`;
    if (!paperCacheRef.current || paperCacheRef.current.key !== cacheKey) {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (octx) {
        const bgGrad = octx.createLinearGradient(0, 0, width * 0.25, height);
        bgGrad.addColorStop(0, baseBg);
        bgGrad.addColorStop(0.55, baseBg2);
        bgGrad.addColorStop(1, baseBg);
        octx.fillStyle = bgGrad;
        octx.fillRect(0, 0, width, height);

        // Layered mulberry / Xuan-paper pulp fibers
        const fiberColor = isNight ? '#E2E8F0' : '#786952';
        for (let i = 0; i < 280; i++) {
          const fx = seededRandom(`xp-x-${i}`) * width;
          const fy = seededRandom(`xp-y-${i}`) * height;
          const flen = 18 + seededRandom(`xp-l-${i}`) * 74;
          const fang = (seededRandom(`xp-a-${i}`) - 0.5) * 0.9 + (i % 5 === 0 ? Math.PI * 0.5 : 0);
          const falpha = (isNight ? 0.035 : 0.065) * (0.4 + seededRandom(`xp-o-${i}`) * 0.8);
          octx.strokeStyle = hexToRgba(fiberColor, falpha);
          octx.lineWidth = 0.7 + seededRandom(`xp-w-${i}`) * 1.1;
          octx.beginPath();
          octx.moveTo(fx, fy);
          octx.quadraticCurveTo(
            fx + Math.cos(fang) * flen * 0.5,
            fy + Math.sin(fang) * flen * 0.5 + (seededRandom(`xp-c-${i}`) - 0.5) * 8,
            fx + Math.cos(fang) * flen,
            fy + Math.sin(fang) * flen
          );
          octx.stroke();
        }

        // Micro mineral paper flecks
        for (let i = 0; i < 160; i++) {
          const mx = seededRandom(`xm-x-${i}`) * width;
          const my = seededRandom(`xm-y-${i}`) * height;
          const mr = 0.8 + seededRandom(`xm-r-${i}`) * 2.1;
          octx.fillStyle = hexToRgba(isNight ? '#94A3B8' : '#574A38', isNight ? 0.06 : 0.09);
          octx.beginPath();
          octx.arc(mx, my, mr, 0, Math.PI * 2);
          octx.fill();
        }

        // Soft vintage scroll patina vignette
        const pat = octx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          Math.min(width, height) * 0.25,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.78
        );
        pat.addColorStop(0, 'rgba(0,0,0,0)');
        pat.addColorStop(1, isNight ? 'rgba(0,0,0,0.42)' : 'rgba(92,74,48,0.14)');
        octx.fillStyle = pat;
        octx.fillRect(0, 0, width, height);
      }
      paperCacheRef.current = { key: cacheKey, canvas: off };
    }

    ctx.drawImage(paperCacheRef.current.canvas, 0, 0);

    // 2. Subtle wet-edge atmospheric ink-wash pools (泼墨远云)
    const washCount = 4;
    for (let w = 0; w < washCount; w++) {
      const wx = width * (0.18 + w * 0.22) + Math.sin(t * 0.18 + w * 1.9) * 44;
      const wy = height * (0.24 + (w % 2) * 0.16) + Math.cos(t * 0.14 + w) * 20;
      const rx = width * (0.22 + seededRandom(`iw-rx-${w}`) * 0.12) * (1 + beatPulse * 0.04);
      const ry = height * (0.065 + seededRandom(`iw-ry-${w}`) * 0.04);
      const tint = w === 1 ? mineralAccent : ink;
      drawInkWashPool(ctx, wx, wy, rx, ry, tint, (isNight ? 0.16 : 0.11) * intensity, `iw-${w}`);
    }

    // 3. Layered Shanshui Mountains (4 receding ink layers: 淡墨远山 -> 青绿中峰 -> 浓墨近岩)
    const layers = [
      { baseY: 0.54, amp: 130, freq: 1.5, parallax: 0.04, inkAlpha: 0.16, strokeW: 34, dry: 0.22, tint: mineralAccent, cunfa: 16 },
      { baseY: 0.64, amp: 118, freq: 2.1, parallax: 0.09, inkAlpha: 0.28, strokeW: 30, dry: 0.34, tint: ink, cunfa: 26 },
      { baseY: 0.75, amp: 102, freq: 2.7, parallax: 0.15, inkAlpha: 0.44, strokeW: 28, dry: 0.44, tint: ink, cunfa: 36 },
      { baseY: 0.87, amp: 78, freq: 3.4, parallax: 0.23, inkAlpha: 0.68, strokeW: 32, dry: 0.54, tint: ink, cunfa: 44 },
    ];

    layers.forEach((layer, li) => {
      const pts: Array<{ x: number; y: number }> = [];
      const steps = 26;
      const shift = t * layer.parallax * 140;

      for (let s = 0; s <= steps; s++) {
        const nx = s / steps;
        const x = -40 + nx * (width + 80);
        const phase = nx * Math.PI * layer.freq + li * 2.1 + shift * 0.004;
        const ridge =
          Math.sin(phase) * 0.52 +
          Math.sin(phase * 2.15 + li * 1.4) * 0.3 +
          Math.cos(phase * 4.3 + li) * 0.14;
        const y = height * layer.baseY - ridge * layer.amp;
        pts.push({ x, y });
      }

      // Soft ink-wash mountain body fading into bottom valley mist
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, height);
      for (const p of pts) ctx.lineTo(p.x, p.y);
      ctx.lineTo(pts[pts.length - 1].x, height);
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(0, height * layer.baseY - layer.amp, 0, height * Math.min(1, layer.baseY + 0.22));
      bodyGrad.addColorStop(0, hexToRgba(layer.tint, layer.inkAlpha * 0.72 * intensity));
      bodyGrad.addColorStop(0.6, hexToRgba(layer.tint, layer.inkAlpha * 0.26 * intensity));
      bodyGrad.addColorStop(1, hexToRgba(baseBg, 0));
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.restore();

      // Multi-bristle calligraphic mountain contour ridge with dry-brush feibai
      drawMultiBristlePath(ctx, pts, layer.strokeW, layer.tint, {
        bristles: 18,
        dryness: layer.dry,
        bleed: 0.55 - li * 0.08,
        alpha: layer.inkAlpha * 0.95 * intensity,
        seedPrefix: `mtn-${li}`,
      });

      // Authentic Cunfa dry-brush rock shading strokes (披麻皴 / 斧劈皴) hugging mountain slopes
      for (let c = 0; c < layer.cunfa; c++) {
        const u = seededRandom(`cf-u-${li}-${c}`);
        const idx = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
        const anchor = pts[idx];
        const dropY = 14 + seededRandom(`cf-dy-${li}-${c}`) * (layer.amp * 0.85);
        const strokeLen = 28 + seededRandom(`cf-len-${li}-${c}`) * 64;
        const slopeDir = seededRandom(`cf-dir-${li}-${c}`) > 0.5 ? 1 : -1;
        const cfPts = [
          { x: anchor.x + (seededRandom(`cf-jx-${li}-${c}`) - 0.5) * 44, y: anchor.y + dropY * 0.4 },
          { x: anchor.x + slopeDir * strokeLen * 0.45, y: anchor.y + dropY * 0.85 },
          { x: anchor.x + slopeDir * strokeLen, y: anchor.y + dropY * 1.25 },
        ];
        drawMultiBristlePath(ctx, cfPts, 6 + seededRandom(`cf-w-${li}-${c}`) * 7, layer.tint, {
          bristles: 7,
          dryness: clamp(layer.dry + 0.24, 0.3, 0.82),
          bleed: 0.22,
          alpha: layer.inkAlpha * 0.65 * intensity,
          seedPrefix: `cf-${li}-${c}`,
        });
      }

      // Drifting horizontal Xuan-paper valley mist ribbon between layers (烟岚留白)
      if (mistDensity > 0.05 && li < layers.length - 1) {
        const mistY = height * (layer.baseY + 0.09) + Math.sin(t * 0.25 + li * 2) * 14;
        const mistH = 120 * mistDensity;
        const mistGrad = ctx.createLinearGradient(0, mistY - mistH * 0.5, 0, mistY + mistH * 0.5);
        mistGrad.addColorStop(0, hexToRgba(baseBg, 0));
        mistGrad.addColorStop(0.5, hexToRgba(baseBg, 0.62 * clamp(mistDensity, 0, 1.3)));
        mistGrad.addColorStop(1, hexToRgba(baseBg, 0));
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, mistY - mistH * 0.5, width, mistH);
      }
    });

    // 4. Expressive dry-brush foreground calligraphic reed / branch sweep (枯笔飞白)
    const sweepPts = [
      { x: -20, y: height * 0.94 },
      { x: width * 0.14, y: height * 0.86 + Math.sin(t * 0.6) * 8 },
      { x: width * 0.29, y: height * 0.82 + Math.cos(t * 0.5) * 10 },
      { x: width * 0.42, y: height * 0.85 },
    ];
    drawMultiBristlePath(ctx, sweepPts, 24, ink, {
      bristles: 16,
      dryness: 0.56,
      bleed: 0.35,
      alpha: 0.52 * intensity,
      seedPrefix: 'fg-sweep',
    });

    // 5. Drifting ink-drop & mineral dust blooms reacting gently to beatPulse
    for (let i = 0; i < 20; i++) {
      const sx = seededRandom(`id-x-${i}`);
      const sy = seededRandom(`id-y-${i}`);
      const sp = 0.012 + seededRandom(`id-s-${i}`) * 0.02;
      const fy = (sy - t * sp) % 1;
      const py = (fy < 0 ? fy + 1 : fy) * height;
      const px = (sx + Math.sin(t * 0.5 + i * 1.6) * 0.025) * width;
      const r = (2 + seededRandom(`id-r-${i}`) * 4.5) * (1 + beatPulse * 0.32);
      const dropColor = i % 4 === 0 ? mineralAccent : ink;
      const dropA = (0.14 + 0.16 * Math.sin(t * 1.9 + i)) * intensity;
      ctx.fillStyle = hexToRgba(dropColor, clamp(dropA, 0.03, 0.42));
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [globalT, beatPulse, width, height, tokens, paperTone, mistDensity, inkColor, accentOverride, intensity, speed]);

  return (
    <canvas
      ref={canvasRef}
      data-ui-id={uiId}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
};
