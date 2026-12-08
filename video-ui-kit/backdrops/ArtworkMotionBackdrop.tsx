import React, { useLayoutEffect, useRef, useState } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { clamp, easeInOutCubic, hexToRgba, lerp, seededRandom } from '../primitives/math';
import type { BackdropProps } from './AuroraMeshCanvas';

export type ArtworkMotionMode = 'pan-scroll' | 'ken-burns' | 'vertical-drift';

export interface ArtworkMotionBackdropProps extends BackdropProps {
  imageUrl?: string;
  stylePreviewRel?: string;
  motion?: ArtworkMotionMode;
  opacity?: number;
  vignette?: number;
  goldDust?: boolean;
  tint?: string;
  direction?: 'rtl' | 'ltr';
}

function resolveArtworkSrc(
  imageUrl?: string,
  stylePreviewRel?: string,
  uiStyleId?: string
): string | null {
  const rawUrl = (imageUrl || '').trim();
  if (rawUrl) {
    if (
      rawUrl.startsWith('http://') ||
      rawUrl.startsWith('https://') ||
      rawUrl.startsWith('data:') ||
      rawUrl.startsWith('blob:') ||
      rawUrl.startsWith('/api/file')
    ) {
      return rawUrl;
    }
    return `/api/file?path=${encodeURIComponent(rawUrl)}`;
  }

  const rawRel = (stylePreviewRel || '').trim();
  if (rawRel) {
    const normalized = rawRel.replace(/^\/+/, '');
    const withDir = normalized.startsWith('style-previews/')
      ? normalized
      : `style-previews/${normalized}`;
    return `/api/file?path=${encodeURIComponent(withDir)}`;
  }

  // Smart default: auto-bind to the active visual skin's real artwork preview when available
  if (uiStyleId) {
    return `/api/file?path=${encodeURIComponent(`style-previews/${uiStyleId}.jpg`)}`;
  }

  return null;
}

/**
 * L0 Backdrop 5: `artwork-scroll-canvas`
 * Museum-grade deterministic high-resolution artwork cinematography backdrop.
 * Renders real local masterpiece paintings / game art / reference stills with:
 *  - `pan-scroll`: Silky horizontal handscroll unrolling (ideal for 《千里江山图》 / 《清明上河图》)
 *  - `ken-burns`: Smooth gallery push-in & diagonal focal drift
 *  - `vertical-drift`: Hanging-scroll vertical reveal (ideal for 《溪山行旅图》 / 《早春图》)
 *  - Atmospheric contrast vignette + deterministic 60fps mineral gold-leaf & ink dust overlay.
 *
 * Pure deterministic function of `useSceneClock()` — zero rAF, zero Math.random().
 */
export const ArtworkMotionBackdrop: React.FC<ArtworkMotionBackdropProps> = ({
  imageUrl,
  stylePreviewRel,
  motion = 'pan-scroll',
  opacity = 0.88,
  vignette = 0.48,
  goldDust = true,
  tint,
  direction = 'rtl',
  accentOverride,
  intensity = 1,
  speed = 1,
  uiId = 'backdrop-artwork-scroll',
}) => {
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, progress, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();

  const src = resolveArtworkSrc(imageUrl, stylePreviewRel, tokens.uiStyleId);
  const [imgMeta, setImgMeta] = useState<{ src: string | null; nw: number; nh: number; failed: boolean }>({
    src: null,
    nw: 1440,
    nh: 810,
    failed: false,
  });

  const activeFailed = imgMeta.src === src && imgMeta.failed;
  const natW = imgMeta.src === src && imgMeta.nw > 0 ? imgMeta.nw : 1440;
  const natH = imgMeta.src === src && imgMeta.nh > 0 ? imgMeta.nh : 810;
  const imgAspect = natW / Math.max(1, natH);

  // Deterministic camera math (zero rAF, zero CSS wall-clock transitions)
  const clampedP = clamp(progress * speed, 0, 1);
  const smoothP = lerp(clampedP, easeInOutCubic(clampedP), 0.38);
  const breathScale = 1 + beatPulse * 0.012 * intensity;

  let drawW = width;
  let drawH = height;
  let tx = 0;
  let ty = 0;
  let scale = breathScale;

  if (motion === 'pan-scroll') {
    // Museum handscroll horizontal pan: fill height generously & pan cleanly across full scroll width
    const minPanMultiplier = 1.48;
    const baseH = height * 1.12;
    const naturalBasedW = baseH * imgAspect;
    drawW = Math.max(naturalBasedW, width * minPanMultiplier);
    drawH = Math.max(baseH, drawW / Math.max(0.4, imgAspect));

    const maxPanX = Math.max(0, drawW - width);
    const panFrac = direction === 'rtl' ? 1 - smoothP : smoothP;
    tx = -panFrac * maxPanX;
    // Center vertically with an ultra-subtle poetic floating drift
    const maxPanY = Math.max(0, drawH - height);
    ty = -maxPanY * 0.5 + Math.sin(localT * 0.35) * Math.min(18, maxPanY * 0.25);
    scale = (1.02 + smoothP * 0.04) * breathScale;
  } else if (motion === 'vertical-drift') {
    // Hanging-scroll vertical glide (top peaks -> misty valley)
    const baseW = width * 1.14;
    const naturalBasedH = baseW / Math.max(0.35, imgAspect);
    drawH = Math.max(naturalBasedH, height * 1.38);
    drawW = Math.max(baseW, drawH * imgAspect);

    const maxPanX = Math.max(0, drawW - width);
    const maxPanY = Math.max(0, drawH - height);
    tx = -maxPanX * 0.5 + Math.sin(localT * 0.28) * Math.min(20, maxPanX * 0.2);
    ty = -smoothP * maxPanY;
    scale = (1.03 + smoothP * 0.04) * breathScale;
  } else {
    // `ken-burns`: Gallery push-in with subtle diagonal focal pan
    const stageAspect = width / Math.max(1, height);
    if (imgAspect > stageAspect) {
      drawH = height * 1.24;
      drawW = drawH * imgAspect;
    } else {
      drawW = width * 1.24;
      drawH = drawW / Math.max(0.35, imgAspect);
    }
    const maxPanX = Math.max(0, drawW - width);
    const maxPanY = Math.max(0, drawH - height);
    tx = -lerp(0.35, 0.65, smoothP) * maxPanX;
    ty = -lerp(0.42, 0.58, smoothP) * maxPanY;
    scale = lerp(1.04, 1.2, smoothP) * breathScale;
  }

  // Deterministic 60fps mineral gold-leaf / atmospheric dust overlay painted synchronously in useLayoutEffect
  useLayoutEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (!goldDust) return;

    const accent = accentOverride || tokens.accent || '#D4AF37';
    const isDark = tokens.isDark;
    const t = globalT * speed;

    // 1. Subtle diagonal museum gallery light shaft
    ctx.save();
    const shaftShift = Math.sin(t * 0.3) * 60;
    const shaftGrad = ctx.createLinearGradient(width * 0.2 + shaftShift, 0, width * 0.72 + shaftShift, height * 0.85);
    shaftGrad.addColorStop(0, hexToRgba('#FDE68A', (isDark ? 0.09 : 0.11) * intensity));
    shaftGrad.addColorStop(0.55, hexToRgba(accent, (isDark ? 0.04 : 0.05) * intensity));
    shaftGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.12 + shaftShift, 0);
    ctx.lineTo(width * 0.44 + shaftShift, 0);
    ctx.lineTo(width * 0.84 + shaftShift, height);
    ctx.lineTo(width * 0.42 + shaftShift, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Drifting mineral gold-leaf & delicate ink motes (seeded Mulberry32 — 100% deterministic)
    const count = 42;
    for (let i = 0; i < count; i++) {
      const sx = seededRandom(`art-dust-x-${i}`);
      const sy = seededRandom(`art-dust-y-${i}`);
      const sr = seededRandom(`art-dust-r-${i}`);
      const sp = 0.014 + seededRandom(`art-dust-s-${i}`) * 0.028;

      const yFrac = (sy - t * sp) % 1;
      const py = (yFrac < 0 ? yFrac + 1 : yFrac) * height;
      const px = (sx + Math.sin(t * 0.55 + i * 1.7) * 0.032) * width;
      const shimmer = 0.35 + 0.65 * Math.sin(t * 2.1 + i * 2.6);
      const alpha = clamp((isDark ? 0.58 : 0.42) * shimmer * intensity + beatPulse * 0.16, 0, 0.92);

      const isLeaf = i % 3 === 0;
      const color = isLeaf ? '#F3D27A' : i % 3 === 1 ? accent : '#FFF8E7';

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 0.45 + i);
      ctx.fillStyle = hexToRgba(color, alpha);
      if (isLeaf) {
        // Tiny rotated mineral gold-leaf diamond flake
        const sz = 2.4 + sr * 4.2;
        ctx.fillRect(-sz * 0.5, -sz * 0.35, sz, sz * 0.7);
      } else {
        const r = 1.4 + sr * 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }, [globalT, beatPulse, width, height, goldDust, tokens, accentOverride, intensity, speed]);

  const veilColor = tint || tokens.bg;
  const veilOpacity = clamp(1 - clamp(opacity, 0.15, 1), 0, 0.85);
  const vigAlpha = clamp(vignette, 0, 0.92);

  return (
    <div
      data-ui-id={uiId}
      data-artwork-motion={motion}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: tokens.bg,
        pointerEvents: 'none',
      }}
    >
      {/* Real High-Res Artwork Layer with Deterministic Museum Camera */}
      {src && !activeFailed ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${drawW.toFixed(1)}px`,
            height: `${drawH.toFixed(1)}px`,
            transformOrigin: 'center center',
            transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
            willChange: 'transform',
          }}
        >
          <img
            src={src}
            alt=""
            decoding="sync"
            onLoad={(e) => {
              const el = e.currentTarget;
              if (el.naturalWidth > 0 && el.naturalHeight > 0) {
                setImgMeta({
                  src,
                  nw: el.naturalWidth,
                  nh: el.naturalHeight,
                  failed: false,
                });
              }
            }}
            onError={() => {
              setImgMeta({ src, nw: 1440, nh: 810, failed: true });
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      ) : (
        /* Graceful fallback ambient wash when no local artwork image is present */
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark
              ? `radial-gradient(circle at 50% 42%, ${hexToRgba(tokens.accent, 0.28)} 0%, ${tokens.bg} 72%)`
              : `radial-gradient(circle at 50% 42%, ${hexToRgba(tokens.accent, 0.16)} 0%, ${tokens.bg} 76%)`,
          }}
        />
      )}

      {/* Subtle Tinted Legibility Veil so L1 typography stays razor-sharp */}
      {veilOpacity > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: hexToRgba(veilColor, veilOpacity),
          }}
        />
      )}

      {/* Museum Atmospheric Edge Vignette & Top/Bottom Readability Feather */}
      {vigAlpha > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark
              ? `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,${(vigAlpha * 0.18).toFixed(3)}) 18%, rgba(0,0,0,${(vigAlpha * 0.82).toFixed(3)}) 100%)`
              : `radial-gradient(ellipse at 50% 46%, rgba(255,255,255,${(vigAlpha * 0.12).toFixed(3)}) 22%, ${hexToRgba(tokens.bg, vigAlpha * 0.72)} 100%)`,
          }}
        />
      )}

      {/* Deterministic 60fps Mineral Gold-Leaf & Dust Particle Layer */}
      <canvas
        ref={dustCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
