import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

/**
 * L0 Backdrop 3: `spectrum-pulse-canvas`
 * 32-band deterministic beat-reactive frequency equalizer ring + mirror floor wave.
 * Zero audio-context jitter: driven deterministically by globalT, beatPhase, beatPulse, energy.
 */
export const SpectrumPulseCanvas: React.FC<BackdropProps> = ({
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-spectrum-pulse',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, beatPhase, beatPulse, energy, width, height } = useSceneClock();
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
    const secondary = isDark ? '#38BDF8' : '#6366F1';
    const t = globalT * speed;
    const bands = 32;

    // 1. Clean base fill
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    if (isDark) {
      bg.addColorStop(0, '#070A12');
      bg.addColorStop(0.55, tokens.bg || '#0B0F1A');
      bg.addColorStop(1, '#05070D');
    } else {
      bg.addColorStop(0, '#F8F9FC');
      bg.addColorStop(0.55, tokens.bg || '#F5F5F7');
      bg.addColorStop(1, '#E6EAF2');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Central ambient bloom synced to beatPulse
    const cx = width * 0.5;
    const cy = height * 0.44;
    const baseR = Math.min(width, height) * 0.24;
    const bloomR = baseR * (2.2 + beatPulse * 0.55);
    const bloom = ctx.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, bloomR);
    bloom.addColorStop(0, hexToRgba(accent, (isDark ? 0.24 : 0.14) * intensity));
    bloom.addColorStop(0.5, hexToRgba(secondary, (isDark ? 0.11 : 0.06) * intensity));
    bloom.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Deterministic 32-band harmonic energies
    const values: number[] = [];
    for (let i = 0; i < bands; i++) {
      const f1 = Math.sin(t * 4.2 + i * 0.55) * 0.5 + 0.5;
      const f2 = Math.cos(t * 7.1 - i * 0.85 + beatPhase * Math.PI * 2) * 0.5 + 0.5;
      const seedBias = 0.4 + seededRandom(`sp-band-${i}`) * 0.6;
      const kickWeight = i < 10 ? 1.25 : i > 22 ? 0.85 : 1.0;
      const v =
        (0.22 + (f1 * 0.48 + f2 * 0.3) * seedBias) *
        (0.75 + beatPulse * 0.85 * kickWeight + energy * 0.25) *
        intensity;
      values.push(Math.min(1.5, v));
    }

    // 4. Radial 32-band frequency ring
    ctx.save();
    ctx.translate(cx, cy);
    const ringRot = t * 0.14;
    for (let i = 0; i < bands; i++) {
      const angle = (i / bands) * Math.PI * 2 + ringRot;
      const amp = values[i];
      const inner = baseR + beatPulse * 10;
      const barLen = 28 + amp * 125;

      const x1 = Math.cos(angle) * inner;
      const y1 = Math.sin(angle) * inner;
      const x2 = Math.cos(angle) * (inner + barLen);
      const y2 = Math.sin(angle) * (inner + barLen);

      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, hexToRgba(accent, isDark ? 0.85 : 0.55));
      g.addColorStop(1, hexToRgba(secondary, isDark ? 0.28 : 0.14));

      ctx.strokeStyle = g;
      ctx.lineWidth = Math.max(6, (Math.PI * 2 * inner) / bands * 0.42);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Subtle inner precision circle
    ctx.beginPath();
    ctx.arc(0, 0, baseR - 14, 0, Math.PI * 2);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 5. Mirror floor equalizer wave at bottom third
    const floorY = height * 0.84;
    const totalW = width * 0.86;
    const startX = (width - totalW) * 0.5;
    const slotW = totalW / bands;

    for (let i = 0; i < bands; i++) {
      const amp = values[i];
      const h = 18 + amp * 135;
      const x = startX + i * slotW + slotW * 0.22;
      const bw = slotW * 0.56;

      // Upper bar
      const upGrad = ctx.createLinearGradient(x, floorY - h, x, floorY);
      upGrad.addColorStop(0, hexToRgba(secondary, isDark ? 0.72 : 0.42));
      upGrad.addColorStop(1, hexToRgba(accent, isDark ? 0.22 : 0.14));
      ctx.fillStyle = upGrad;
      ctx.beginPath();
      ctx.roundRect(x, floorY - h, bw, h, 6);
      ctx.fill();

      // Subtle mirror reflection
      const refGrad = ctx.createLinearGradient(x, floorY + 6, x, floorY + h * 0.45);
      refGrad.addColorStop(0, hexToRgba(accent, isDark ? 0.18 : 0.1));
      refGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = refGrad;
      ctx.fillRect(x, floorY + 6, bw, h * 0.45);
    }
  }, [globalT, beatPhase, beatPulse, energy, width, height, tokens, accentOverride, intensity, speed]);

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
