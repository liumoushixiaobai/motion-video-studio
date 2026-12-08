import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

/**
 * L0 Backdrop 4: `pixel-diorama-canvas`
 * HD-2D crisp pixel dusk sky + layered parallax silhouettes + drifting ember particles + volumetric light shafts.
 * Uses nearest-neighbor pixel scaling for authentic Octopath / 16-bit HD-2D atmosphere.
 */
export const PixelDioramaCanvas: React.FC<BackdropProps> = ({
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-pixel-diorama',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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
    const accent = accentOverride || (isDark ? '#FFD43B' : tokens.accent);
    const t = globalT * speed;
    const px = 8; // crisp pixel block size

    const drawPixelRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.floor(x / px) * px,
        Math.floor(y / px) * px,
        Math.ceil(w / px) * px,
        Math.ceil(h / px) * px
      );
    };

    // 1. Stepped twilight sky bands (pixel-art dithering feel)
    const skyColors = isDark
      ? ['#0C1024', '#141B38', '#1F254A', '#312C59', '#4D3664', '#70446B', '#9D5B69', '#C97B63']
      : ['#D8E2F2', '#DCE4F0', '#E3E6EE', '#ECE8E6', '#F4EAE0', '#F8E6D6', '#F9DFC8', '#F7D4B8'];
    const bandH = height / skyColors.length;
    for (let i = 0; i < skyColors.length; i++) {
      const y0 = Math.floor((i * bandH) / px) * px;
      const bh = Math.ceil(bandH / px) * px + px;
      ctx.fillStyle = skyColors[i];
      ctx.fillRect(0, y0, width, bh);

      // Checkerboard pixel dither seam between bands
      if (i < skyColors.length - 1) {
        ctx.fillStyle = skyColors[i + 1];
        const seamY = y0 + bh - px * 2;
        for (let x = 0; x < width; x += px * 2) {
          ctx.fillRect(x, seamY, px, px);
          ctx.fillRect(x + px, seamY - px, px, px);
        }
      }
    }

    // 2. Pixel sun / moon disk with stepped halo
    const sunX = width * 0.72;
    const sunY = height * 0.26;
    const sunR = 72 + beatPulse * 10;
    const haloGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 3.8);
    haloGrad.addColorStop(0, hexToRgba(accent, isDark ? 0.34 : 0.25));
    haloGrad.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pixelated circle for sun/moon
    for (let dy = -sunR; dy <= sunR; dy += px) {
      for (let dx = -sunR; dx <= sunR; dx += px) {
        if (dx * dx + dy * dy <= sunR * sunR) {
          drawPixelRect(sunX + dx, sunY + dy, px, px, isDark ? '#FFE8A3' : '#FFF7E0');
        }
      }
    }

    // 3. Twinkling pixel stars in upper sky (dark mode)
    if (isDark) {
      for (let i = 0; i < 42; i++) {
        const sx = seededRandom(`px-star-x-${i}`) * width;
        const sy = seededRandom(`px-star-y-${i}`) * height * 0.48;
        const tw = 0.35 + 0.65 * Math.sin(t * 2.5 + i * 2.3);
        drawPixelRect(sx, sy, px, px, `rgba(255, 250, 224, ${(tw * 0.78).toFixed(2)})`);
      }
    }

    // 4. Layered pixel mountain silhouettes (far, mid, near)
    const drawMountainLayer = (
      baseY: number,
      amp: number,
      freq: number,
      scroll: number,
      color: string,
      seedPrefix: string
    ) => {
      ctx.fillStyle = color;
      const cols = Math.ceil(width / px) + 1;
      for (let c = 0; c < cols; c++) {
        const worldX = c * 0.045 * freq + t * scroll;
        const ridge =
          Math.sin(worldX) * 0.5 +
          Math.sin(worldX * 2.3 + seededRandom(`${seedPrefix}-1`) * 6) * 0.28 +
          Math.cos(worldX * 4.7) * 0.12;
        const hY = Math.floor((baseY - ridge * amp) / px) * px;
        ctx.fillRect(c * px, hY, px, height - hY);
      }
    };

    drawMountainLayer(height * 0.69, 95, 1.1, 0.06, isDark ? '#231F3F' : '#B7C0D6', 'm1');
    drawMountainLayer(height * 0.77, 78, 1.7, 0.14, isDark ? '#171530' : '#9AA6C4', 'm2');
    drawMountainLayer(height * 0.86, 54, 2.5, 0.26, isDark ? '#0D0C1D' : '#7C88A8', 'm3');

    // 5. HD-2D volumetric diagonal light shafts
    ctx.save();
    ctx.globalCompositeOperation = isDark ? 'screen' : 'overlay';
    for (let s = 0; s < 4; s++) {
      const sway = Math.sin(t * 0.45 + s * 1.6) * 48;
      const topX = width * (0.18 + s * 0.22) + sway;
      const shaftGrad = ctx.createLinearGradient(topX, 0, topX - 240, height * 0.9);
      shaftGrad.addColorStop(0, hexToRgba(accent, 0.16 * intensity));
      shaftGrad.addColorStop(0.65, hexToRgba(accent, 0.05 * intensity));
      shaftGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = shaftGrad;
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(topX + 120, 0);
      ctx.lineTo(topX - 160, height);
      ctx.lineTo(topX - 310, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 6. Drifting warm pixel ember particles
    const embers = 36;
    for (let i = 0; i < embers; i++) {
      const rx = seededRandom(`emb-x-${i}`);
      const ry = seededRandom(`emb-y-${i}`);
      const sp = 0.04 + seededRandom(`emb-s-${i}`) * 0.09;
      const yFrac = (ry - t * sp) % 1;
      const py = (yFrac < 0 ? yFrac + 1 : yFrac) * height;
      const ex = (rx + Math.sin(t * 1.4 + i * 1.9) * 0.04) * width;
      const alpha = (0.45 + 0.55 * Math.sin(t * 3.8 + i)) * intensity;
      const size = i % 3 === 0 ? px * 1.5 : px;
      drawPixelRect(ex, py, size, size, hexToRgba(accent, Math.min(1, alpha + beatPulse * 0.25)));
    }

    // 7. Subtle horizontal CRT scanlines
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.12)' : 'rgba(15,23,42,0.03)';
    for (let y = 0; y < height; y += 6) {
      ctx.fillRect(0, y, width, 2);
    }
  }, [globalT, beatPulse, width, height, tokens, accentOverride, intensity, speed]);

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
        imageRendering: 'pixelated',
        pointerEvents: 'none',
      }}
    />
  );
};
