import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutCubic, easeOutExpo, lerp } from '@kit/primitives';
import { easeOutBack } from './promoUtils';

/**
 * Act 14 (6 beats · 3.60s @ 100 BPM)
 * 100% Pure-Code Apple Liquid Glass GitHub Open-Source Finale (ZERO raw images!).
 * Soft ambient floating multi-era pure-code UI color shards drift behind frosted silver glass.
 */
export const PromoAct7Outro: React.FC = () => {
  const bgRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, beatPulse, width, height } = useSceneClock();

  const cardP = easeOutBack(clamp(localT / 0.56, 0, 1), 1.25);
  const titleP = easeOutExpo(clamp((localT - 0.16) / 0.52, 0, 1));
  const repoP = easeOutBack(clamp((localT - 0.48) / 0.52, 0, 1), 1.3);
  const pillsP = easeOutCubic(clamp((localT - 0.85) / 0.5, 0, 1));

  useLayoutEffect(() => {
    const canvas = bgRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#FAFAFC');
    grad.addColorStop(0.5, '#F2F4F8');
    grad.addColorStop(1, '#E6EAF2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Ambient floating color orbs representing all eras (Azurlite, Vermilion, Cobalt, Cyber Yellow, Apple Blue)
    const orbs = [
      { x: 0.18, y: 0.2, r: 360, c: 'rgba(27, 94, 99, 0.13)' },
      { x: 0.82, y: 0.24, r: 340, c: 'rgba(214, 40, 40, 0.11)' },
      { x: 0.22, y: 0.78, r: 380, c: 'rgba(0, 113, 227, 0.13)' },
      { x: 0.8, y: 0.76, r: 360, c: 'rgba(244, 211, 94, 0.16)' },
    ];
    orbs.forEach((o, i) => {
      const ox = width * o.x + Math.sin(globalT * 0.7 + i * 1.4) * 36;
      const oy = height * o.y + Math.cos(globalT * 0.6 + i * 1.2) * 32;
      const g = ctx.createRadialGradient(ox, oy, 10, ox, oy, o.r * (1 + beatPulse * 0.08));
      g.addColorStop(0, o.c);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });

    // Subtle Apple precision dot grid
    ctx.fillStyle = 'rgba(29, 29, 31, 0.07)';
    for (let x = 28; x < width; x += 44) {
      for (let y = 28; y < height; y += 44) {
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [width, height, globalT, beatPulse]);

  return (
    <div
      data-ui-id="promo-act7-outro"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#F5F5F7',
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
        color: '#1D1D1F',
      }}
    >
      <canvas ref={bgRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />

      {/* Main Centered Open-Source Identity Card */}
      <div
        data-ui-id="outro-main-card"
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: '170px 64px 270px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: '#1D1D1F',
            color: '#FFFFFF',
            fontFamily: "'SF Mono', ui-monospace, monospace",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.14em',
            opacity: clamp(cardP, 0, 1),
            transform: `scale(${clamp(cardP, 0.85, 1.06).toFixed(4)})`,
          }}
        >
          <span>MIT OPEN SOURCE · NOW ON GITHUB</span>
        </div>

        <div
          style={{
            marginTop: 42,
            opacity: titleP,
            transform: `translate3d(0, ${lerp(30, 0, titleP).toFixed(2)}px, 0)`,
          }}
        >
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
              background: 'linear-gradient(100deg, #1D1D1F 0%, #0071E3 55%, #5856D6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Motion Video Studio
          </div>
          <div style={{ marginTop: 24, fontSize: 34, fontWeight: 600, color: '#424245', lineHeight: 1.45 }}>
            100% 纯代码驱动的 270 种美学 UI 与动效
            <br />
            16 种大位移转场 × 60fps 并行直出
          </div>
        </div>

        {/* GitHub Repo Card */}
        <div
          data-ui-id="outro-github-card"
          style={{
            marginTop: 56,
            width: '100%',
            borderRadius: 28,
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            border: '2px solid rgba(0, 0, 0, 0.09)',
            boxShadow: '0 26px 64px rgba(15, 23, 42, 0.12)',
            padding: '38px 40px',
            boxSizing: 'border-box',
            opacity: clamp(repoP, 0, 1),
            transform: `scale(${clamp(repoP, 0.85, 1.05).toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', color: '#0071E3' }}>
            GITHUB REPOSITORY
          </div>
          <div style={{ marginTop: 14, fontFamily: "'SF Mono', 'JetBrains Mono', ui-monospace, monospace", fontSize: 30, fontWeight: 800, color: '#1D1D1F', letterSpacing: '-0.01em' }}>
            github.com/liumoushixiaobai/motion-video-studio
          </div>
          <div style={{ marginTop: 24, padding: '18px 24px', borderRadius: 14, backgroundColor: '#111318', color: '#E2E8F0', fontFamily: "'SF Mono', ui-monospace, monospace", fontSize: 22, textAlign: 'left' }}>
            <span style={{ color: '#38BDF8' }}>$ </span>
            npm run setup &amp;&amp; npm run studio
          </div>
        </div>

        {/* Bottom 3 Pills */}
        <div
          style={{
            marginTop: 46,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            opacity: pillsP,
            transform: `translate3d(0, ${lerp(22, 0, pillsP).toFixed(2)}px, 0)`,
          }}
        >
          {[
            { label: '★ Star 开源仓库', bg: '#0071E3', fg: '#FFFFFF' },
            { label: '🎨 270 纯代码 UI', bg: '#FFFFFF', fg: '#1D1D1F' },
            { label: '⚡ 16 种大位移转场', bg: '#FFFFFF', fg: '#1D1D1F' },
          ].map((p) => (
            <div
              key={p.label}
              style={{
                padding: '16px 26px',
                borderRadius: 999,
                backgroundColor: p.bg,
                color: p.fg,
                border: p.bg === '#FFFFFF' ? '1.5px solid rgba(0,0,0,0.1)' : 'none',
                fontSize: 24,
                fontWeight: 700,
                boxShadow: '0 10px 26px rgba(15, 23, 42, 0.08)',
              }}
            >
              {p.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromoAct7Outro;
