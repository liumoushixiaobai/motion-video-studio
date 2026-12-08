import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { clamp, hexToRgba, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

export interface OilImpastoBackdropProps extends BackdropProps {
  daubCount?: number;
  swirlStrength?: number;
  palette?: string[];
}

/**
 * Draw a single physical 3D oil impasto brush daub along a gentle arc:
 *  - Dark cast underside paint shadow (physical thickness depth)
 *  - Rich pigment paint body
 *  - 6 individual parallel bristle groove ridges
 *  - Bright top-left specular impasto crest catching gallery light
 */
function drawImpastoDaub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  thick: number,
  angle: number,
  curve: number,
  color: string,
  highlightColor: string,
  shadowColor: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';

  const half = len * 0.5;

  // 1. Cast underside shadow (shifted down-right for real raised oil thickness)
  ctx.strokeStyle = hexToRgba(shadowColor, alpha * 0.42);
  ctx.lineWidth = thick * 1.06;
  ctx.beginPath();
  ctx.moveTo(-half + 3, 4);
  ctx.quadraticCurveTo(3, curve + 4, half + 3, 4);
  ctx.stroke();

  // 2. Main thick pigment daub body
  ctx.strokeStyle = hexToRgba(color, alpha * 0.9);
  ctx.lineWidth = thick;
  ctx.beginPath();
  ctx.moveTo(-half, 0);
  ctx.quadraticCurveTo(0, curve, half, 0);
  ctx.stroke();

  // 3. Parallel bristle grooves carved through wet oil paint
  const grooves = 6;
  for (let g = 0; g < grooves; g++) {
    const u = (g / (grooves - 1)) * 2 - 1;
    const offY = u * thick * 0.36;
    const isLight = g % 2 === 0;
    ctx.strokeStyle = isLight
      ? hexToRgba(highlightColor, alpha * 0.24)
      : hexToRgba(shadowColor, alpha * 0.22);
    ctx.lineWidth = Math.max(1.1, thick * 0.11);
    ctx.beginPath();
    ctx.moveTo(-half * 0.88, offY);
    ctx.quadraticCurveTo(0, curve + offY, half * 0.88, offY);
    ctx.stroke();
  }

  // 4. Crisp top-left impasto specular ridge highlight
  ctx.strokeStyle = hexToRgba(highlightColor, alpha * 0.52);
  ctx.lineWidth = Math.max(1.8, thick * 0.2);
  ctx.beginPath();
  ctx.moveTo(-half * 0.78, -thick * 0.28);
  ctx.quadraticCurveTo(0, curve - thick * 0.28, half * 0.72, -thick * 0.26);
  ctx.stroke();

  ctx.restore();
}

/**
 * L0 Backdrop 7: `oil-impasto-canvas`
 * Procedural directional flow-field oil impasto painting canvas (inspired by p5.brush & dli/paint).
 * Renders woven raw linen canvas grain + 260+ deterministic swirling 3D impasto brush daubs with
 * bristle grooves, underside cast shadows, and lit specular paint ridges reacting smoothly to clock & beat.
 * 100% deterministic via `useSceneClock()` — zero rAF, zero Math.random().
 */
export const OilImpastoBackdrop: React.FC<OilImpastoBackdropProps> = ({
  daubCount = 260,
  swirlStrength = 1,
  palette,
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-oil-impasto',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const linenCacheRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const { globalT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = tokens.isDark;
    const accent = accentOverride || tokens.accent || '#EAB308';
    const baseBg = tokens.bg || (isDark ? '#0F1B33' : '#EFE8D8');
    const t = globalT * speed;

    // 1. Cached Raw Woven Linen Canvas Substrate
    const cacheKey = `${width}x${height}-${baseBg}-${isDark ? 1 : 0}`;
    if (!linenCacheRef.current || linenCacheRef.current.key !== cacheKey) {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (octx) {
        const bgGrad = octx.createRadialGradient(
          width * 0.45,
          height * 0.35,
          40,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.85
        );
        bgGrad.addColorStop(0, baseBg);
        bgGrad.addColorStop(1, isDark ? '#070B16' : '#DDD2BC');
        octx.fillStyle = bgGrad;
        octx.fillRect(0, 0, width, height);

        // Woven linen horizontal + vertical threads
        const threadLight = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.22)';
        const threadDark = isDark ? 'rgba(0,0,0,0.24)' : 'rgba(92,74,52,0.075)';
        const step = 8;
        octx.lineWidth = 1;
        for (let y = 0; y < height; y += step) {
          octx.strokeStyle = y % (step * 2) === 0 ? threadLight : threadDark;
          octx.beginPath();
          octx.moveTo(0, y);
          octx.lineTo(width, y);
          octx.stroke();
        }
        for (let x = 0; x < width; x += step) {
          octx.strokeStyle = x % (step * 2) === 0 ? threadDark : threadLight;
          octx.beginPath();
          octx.moveTo(x, 0);
          octx.lineTo(x, height);
          octx.stroke();
        }
      }
      linenCacheRef.current = { key: cacheKey, canvas: off };
    }

    ctx.drawImage(linenCacheRef.current.canvas, 0, 0);

    // 2. Harmonious oil pigment palette derived dynamically from active skin tokens
    const activePalette =
      Array.isArray(palette) && palette.length > 0
        ? palette
        : isDark
          ? [accent, '#1D4ED8', '#2563EB', '#0F294A', '#F59E0B', '#38BDF8', '#1E3A5F']
          : [accent, '#D9C7A3', '#8BA7B8', '#B89B72', '#E8D8BC', '#6B8CA0', '#C4A882'];

    const highlightColor = isDark ? '#FFF8DC' : '#FFFFFF';
    const shadowColor = isDark ? '#03060E' : '#4A3B2A';

    // 3. Swirling Van Gogh / Monet flow-field centers (breathing subtly with time)
    const vortex1 = { x: width * 0.34, y: height * 0.28 };
    const vortex2 = { x: width * 0.72, y: height * 0.56 };

    const count = clamp(Math.round(daubCount), 80, 420);
    for (let i = 0; i < count; i++) {
      // Stratified seeded distribution so canvas is evenly clothed in lush oil strokes
      const cols = 14;
      const rows = Math.ceil(count / cols);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rx = (col + 0.15 + seededRandom(`oil-x-${i}`) * 0.7) / cols;
      const ry = (row + 0.15 + seededRandom(`oil-y-${i}`) * 0.7) / rows;
      const px = rx * width;
      const py = ry * height;

      // Deterministic flow-field angle combining vortex curl + gentle horizon wave
      const dx1 = px - vortex1.x;
      const dy1 = py - vortex1.y;
      const dist1 = Math.hypot(dx1, dy1) + 120;
      const swirl1 = Math.atan2(dy1, dx1) + Math.PI * 0.48;
      const w1 = Math.exp(-dist1 / (Math.min(width, height) * 0.42)) * swirlStrength;

      const dx2 = px - vortex2.x;
      const dy2 = py - vortex2.y;
      const dist2 = Math.hypot(dx2, dy2) + 140;
      const swirl2 = Math.atan2(dy2, dx2) - Math.PI * 0.52;
      const w2 = Math.exp(-dist2 / (Math.min(width, height) * 0.44)) * swirlStrength;

      const baseFlow =
        Math.sin(rx * Math.PI * 2.4 + t * 0.32) * 0.55 +
        Math.cos(ry * Math.PI * 2.1 - t * 0.24) * 0.35;

      const vx = Math.cos(baseFlow) * 0.8 + Math.cos(swirl1) * w1 * 1.4 + Math.cos(swirl2) * w2 * 1.3;
      const vy = Math.sin(baseFlow) * 0.8 + Math.sin(swirl1) * w1 * 1.4 + Math.sin(swirl2) * w2 * 1.3;
      const angle = Math.atan2(vy, vx) + Math.sin(t * 0.7 + i * 0.9) * 0.08;

      const len = (54 + seededRandom(`oil-l-${i}`) * 72) * (1 + beatPulse * 0.05);
      const thick = (14 + seededRandom(`oil-t-${i}`) * 18) * (1 + beatPulse * 0.04);
      const curve = (seededRandom(`oil-c-${i}`) - 0.5) * 26;

      const palIdx = Math.floor(seededRandom(`oil-p-${i}`) * activePalette.length);
      const color = activePalette[palIdx];
      const daubAlpha = clamp((isDark ? 0.58 : 0.44) * (0.65 + seededRandom(`oil-a-${i}`) * 0.45) * intensity, 0.14, 0.86);

      drawImpastoDaub(
        ctx,
        px,
        py,
        len,
        thick,
        angle,
        curve,
        color,
        highlightColor,
        shadowColor,
        daubAlpha
      );
    }

    // 4. Subtle luminous impasto focal bloom near upper-third vortex (catching moonlight / sunlight)
    const glowR = Math.min(width, height) * (0.36 + beatPulse * 0.05);
    const glow = ctx.createRadialGradient(vortex1.x, vortex1.y, 10, vortex1.x, vortex1.y, glowR);
    glow.addColorStop(0, hexToRgba(accent, (isDark ? 0.24 : 0.16) * intensity));
    glow.addColorStop(0.55, hexToRgba(accent, (isDark ? 0.08 : 0.05) * intensity));
    glow.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(vortex1.x, vortex1.y, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 5. Soft gallery edge vignette so L1 foreground typography stays clean and crisp
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      Math.min(width, height) * 0.24,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isDark ? 'rgba(4,7,16,0.56)' : 'rgba(60,46,28,0.16)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }, [globalT, beatPulse, width, height, tokens, daubCount, swirlStrength, palette, accentOverride, intensity, speed]);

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
