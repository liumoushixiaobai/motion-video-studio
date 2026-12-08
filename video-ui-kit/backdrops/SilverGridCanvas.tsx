import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

/**
 * L0 Backdrop 2: `silver-grid-canvas`
 * Apple silver-white architectural precision grid with subtle perspective warp,
 * concentric keynote rings, scanning beam, and beat-reactive specular intersection nodes.
 */
export const SilverGridCanvas: React.FC<BackdropProps> = ({
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-silver-grid',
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
    const accent = accentOverride || tokens.accent;
    const t = globalT * speed;

    // 1. Clean studio base
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.36,
      40,
      width * 0.5,
      height * 0.45,
      Math.max(width, height) * 0.85
    );
    if (isDark) {
      bgGrad.addColorStop(0, '#121726');
      bgGrad.addColorStop(0.6, tokens.bg || '#080B12');
      bgGrad.addColorStop(1, '#04060A');
    } else {
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(0.55, tokens.bg || '#F5F5F7');
      bgGrad.addColorStop(1, '#E8EAF0');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Architectural precision grid with slow parallax drift
    const cell = 72;
    const offsetY = (t * 24) % cell;
    const offsetX = Math.sin(t * 0.3) * 12;

    const lineColor = isDark
      ? 'rgba(148, 163, 184, 0.11)'
      : 'rgba(15, 23, 42, 0.055)';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = offsetX % cell; x < width + cell; x += cell) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = offsetY - cell; y < height + cell; y += cell) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // 3. Perspective floor horizon grid in lower 35%
    const horizonY = height * 0.68;
    ctx.save();
    ctx.strokeStyle = isDark
      ? hexToRgba(accent, 0.16)
      : 'rgba(15, 23, 42, 0.075)';
    ctx.lineWidth = 1;
    const vanishX = width * 0.5;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(vanishX + i * 38, horizonY);
      ctx.lineTo(vanishX + i * 240, height + 80);
      ctx.stroke();
    }
    for (let j = 0; j < 8; j++) {
      const prog = ((j / 8) + (t * 0.18) % (1 / 8));
      const p2 = prog * prog;
      const y = horizonY + p2 * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Concentric Apple Keynote precision rings
    const cx = width * 0.5;
    const cy = height * 0.44;
    const ringCount = 4;
    for (let r = 0; r < ringCount; r++) {
      const radius = 160 + r * 145 + beatPulse * (12 + r * 4) * intensity;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = isDark
        ? hexToRgba(accent, 0.14 - r * 0.025)
        : `rgba(15, 23, 42, ${(0.065 - r * 0.012).toFixed(3)})`;
      ctx.lineWidth = r === 0 ? 1.5 : 1;
      ctx.stroke();
    }

    // 5. Sweeping luminous scanner hairline
    const scanY = ((t * 140) % (height + 320)) - 160;
    const scanGrad = ctx.createLinearGradient(0, scanY - 90, 0, scanY + 90);
    scanGrad.addColorStop(0, hexToRgba(accent, 0));
    scanGrad.addColorStop(0.5, hexToRgba(accent, (isDark ? 0.16 : 0.09) * intensity));
    scanGrad.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 90, width, 180);

    // 6. Beat-reactive specular crosshair nodes at deterministic grid intersections
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    for (let i = 0; i < 18; i++) {
      const gx = Math.floor(seededRandom(`sg-x-${i}`) * cols);
      const gy = Math.floor(seededRandom(`sg-y-${i}`) * rows);
      const px = (offsetX % cell) + gx * cell;
      const py = offsetY + gy * cell;
      const blink = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
      const glow = (0.28 + blink * 0.45 + beatPulse * 0.4) * intensity;

      // Specular halo
      const halo = ctx.createRadialGradient(px, py, 0, px, py, 24 + beatPulse * 14);
      halo.addColorStop(0, hexToRgba(accent, Math.min(0.6, glow * 0.55)));
      halo.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, py, 24 + beatPulse * 14, 0, Math.PI * 2);
      ctx.fill();

      // Tiny precision crosshair
      ctx.strokeStyle = hexToRgba(accent, Math.min(0.95, glow));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - 7, py);
      ctx.lineTo(px + 7, py);
      ctx.moveTo(px, py - 7);
      ctx.lineTo(px, py + 7);
      ctx.stroke();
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
        pointerEvents: 'none',
      }}
    />
  );
};
