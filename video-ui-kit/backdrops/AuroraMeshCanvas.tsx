import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba, seededRandom } from '../primitives/math';

export interface BackdropProps {
  accentOverride?: string;
  intensity?: number;
  speed?: number;
  uiId?: string;
}

/**
 * L0 Backdrop 1: `aurora-mesh-canvas`
 * Apple-grade soft moving multi-lobe ambient light mesh.
 * Adapts seamlessly to Apple Silver-White pastel luminous mode AND Dark Aurora obsidian mode.
 * Painted synchronously in useLayoutEffect for deterministic 60fps Puppeteer capture.
 */
export const AuroraMeshCanvas: React.FC<BackdropProps> = ({
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-aurora-mesh',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, beatPulse, energy, width, height } = useSceneClock();
  const tokens = useStyleTokens();

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t = globalT * 0.55 * speed;
    const accent = accentOverride || tokens.accent;
    const isDark = tokens.isDark;
    const pulse = beatPulse * 0.16 * intensity;

    // 1. Base gradient wash
    const baseGrad = ctx.createLinearGradient(0, 0, width * 0.65, height);
    if (isDark) {
      baseGrad.addColorStop(0, tokens.bg || '#07090F');
      baseGrad.addColorStop(0.55, '#0C1120');
      baseGrad.addColorStop(1, '#06080E');
    } else {
      baseGrad.addColorStop(0, tokens.bg || '#F5F5F7');
      baseGrad.addColorStop(0.5, '#FBFBFD');
      baseGrad.addColorStop(1, '#ECEEF3');
    }
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Multi-lobe liquid ambient mesh orbs
    const lobes = isDark
      ? [
          { cx: 0.24, cy: 0.22, rx: 0.58, color: accent, a: 0.34, fx: 0.7, fy: 0.5, ph: 0.0 },
          { cx: 0.78, cy: 0.34, rx: 0.54, color: '#38BDF8', a: 0.26, fx: 0.5, fy: 0.8, ph: 1.7 },
          { cx: 0.52, cy: 0.72, rx: 0.62, color: '#818CF8', a: 0.24, fx: 0.6, fy: 0.4, ph: 3.1 },
          { cx: 0.2, cy: 0.82, rx: 0.48, color: '#EC4899', a: 0.14, fx: 0.4, fy: 0.7, ph: 4.5 },
        ]
      : [
          { cx: 0.22, cy: 0.18, rx: 0.62, color: accent, a: 0.14, fx: 0.65, fy: 0.45, ph: 0.0 },
          { cx: 0.82, cy: 0.28, rx: 0.58, color: '#38BDF8', a: 0.13, fx: 0.48, fy: 0.72, ph: 1.8 },
          { cx: 0.46, cy: 0.74, rx: 0.66, color: '#A5B4FC', a: 0.14, fx: 0.52, fy: 0.42, ph: 3.2 },
          { cx: 0.78, cy: 0.82, rx: 0.52, color: '#93C5FD', a: 0.11, fx: 0.38, fy: 0.62, ph: 4.9 },
        ];

    ctx.save();
    ctx.globalCompositeOperation = isDark ? 'screen' : 'source-over';
    const minDim = Math.min(width, height);
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const ox = (l.cx + Math.sin(t * l.fx + l.ph) * 0.14) * width;
      const oy = (l.cy + Math.cos(t * l.fy + l.ph * 1.2) * 0.12) * height;
      const r = minDim * l.rx * (1 + pulse * (i === 0 ? 1.2 : 0.7) + energy * 0.05);
      const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      const alpha = Math.min(0.85, l.a * intensity * (1 + pulse));
      grad.addColorStop(0, hexToRgba(l.color, alpha));
      grad.addColorStop(0.45, hexToRgba(l.color, alpha * 0.42));
      grad.addColorStop(1, hexToRgba(l.color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Soft silk ribbon wave across mid-stage
    ctx.save();
    ctx.globalAlpha = isDark ? 0.18 : 0.14;
    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      const baseY = height * (0.34 + w * 0.16);
      for (let x = 0; x <= width; x += 24) {
        const nx = x / width;
        const y =
          baseY +
          Math.sin(nx * Math.PI * 2.2 + t * (1.1 + w * 0.25) + w * 1.4) * (58 + beatPulse * 24) +
          Math.cos(nx * Math.PI * 4.0 - t * 0.8) * 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w === 1 ? hexToRgba(accent, 0.7) : isDark ? 'rgba(255,255,255,0.45)' : 'rgba(148,163,184,0.55)';
      ctx.lineWidth = w === 1 ? 2.5 : 1.5;
      ctx.stroke();
    }
    ctx.restore();

    // 4. Subtle deterministic specular dust motes
    const moteCount = 34;
    for (let i = 0; i < moteCount; i++) {
      const sx = seededRandom(`aurora-x-${i}`);
      const sy = seededRandom(`aurora-y-${i}`);
      const sr = seededRandom(`aurora-r-${i}`);
      const drift = (sy - globalT * (0.015 + sr * 0.02)) % 1;
      const py = (drift < 0 ? drift + 1 : drift) * height;
      const px = (sx + Math.sin(globalT * 0.7 + i) * 0.025) * width;
      const radius = 1.5 + sr * 3.2 * (1 + beatPulse * 0.35);
      const alpha = (isDark ? 0.28 : 0.22) * (0.4 + 0.6 * Math.sin(globalT * 1.8 + i * 2.1));
      ctx.fillStyle = isDark ? `rgba(255,255,255,${alpha.toFixed(3)})` : hexToRgba(accent, alpha);
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Gentle optical vignette for focus depth
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      minDim * 0.22,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isDark ? 'rgba(0,0,0,0.46)' : 'rgba(15,23,42,0.06)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }, [globalT, beatPulse, energy, width, height, tokens, accentOverride, intensity, speed]);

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
