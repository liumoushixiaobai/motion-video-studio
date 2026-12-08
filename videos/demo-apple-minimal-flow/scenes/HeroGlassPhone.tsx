import React, { useLayoutEffect, useRef } from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import {
  BorderBeam,
  CounterNum,
  GlassCard,
  MotionCue,
  clamp,
  easeOutExpo,
  hexToRgba,
  seededRandom,
  springEval,
} from '@kit/primitives';

export interface HeroGlassPhoneProps {
  eyebrow?: string;
  headline?: string;
  subline?: string;
  focusFrom?: number;
  focusTo?: number;
  timerDisplay?: string;
  blockedCount?: number;
}

/**
 * Custom Flagship Dual-Layer L0 + L1 Climax Scene (`custom:./scenes/HeroGlassPhone.tsx`)
 * - L0: 60fps synchronous Canvas 2D titanium refractive halo, orbital prism rings,
 *       48-band beat-reactive harmonic spectrum arc, and luminous dust motes.
 * - L1: Ultra-crisp React + Tailwind Apple Liquid Glass iPhone Pro centerpiece
 *       with Dynamic Island morphing, deterministic toggle switch activation,
 *       rolling CounterNum focus index, and orbiting glass telemetry satellite cards.
 *
 * Adapts automatically to BOTH Dark Aurora (`accent`) and Apple Silver-White (`primary`)!
 */
export const HeroGlassPhone: React.FC<HeroGlassPhoneProps> = ({
  eyebrow = 'DEEP FLOW OS · ACTIVATED',
  headline = '一键重启深度心流',
  subline = '屏蔽 240 次后台噪音 · 拿回 90 分钟完整专注',
  focusFrom = 24,
  focusTo = 98,
  timerDisplay = '89:59',
  blockedCount = 240,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { globalT, localT, beatPhase, beatPulse, energy, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;

  // Synchronous L0 Canvas paint for zero-lag deterministic 60fps capture
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = tokens.isDark;
    const accent = tokens.accent || '#6366F1';
    const cyan = '#38BDF8';
    const mint = '#34C759';
    const cx = width * 0.5;
    const cy = height * (isLandscape ? 0.5 : 0.45);
    const minDim = Math.min(width, height);

    // 1. Deep obsidian or Apple pearl-silver stage fill
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, height) * 0.85);
    if (isDark) {
      bgGrad.addColorStop(0, '#131A33');
      bgGrad.addColorStop(0.45, '#090D18');
      bgGrad.addColorStop(1, '#04060B');
    } else {
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(0.5, '#F2F4F8');
      bgGrad.addColorStop(1, '#E2E6F0');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Refractive liquid halo bloom behind the phone
    const activateBoost = easeOutExpo(clamp((localT - 0.45) / 0.65, 0, 1));
    const haloR = minDim * (0.42 + activateBoost * 0.14 + beatPulse * 0.06);
    const halo = ctx.createRadialGradient(cx, cy, haloR * 0.08, cx, cy, haloR);
    halo.addColorStop(0, hexToRgba(cyan, isDark ? 0.34 : 0.2));
    halo.addColorStop(0.45, hexToRgba(accent, isDark ? 0.24 : 0.14));
    halo.addColorStop(0.78, hexToRgba(mint, (isDark ? 0.12 : 0.06) * activateBoost));
    halo.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Sweeping titanium volumetric light rays
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(localT * 0.18);
    for (let r = 0; r < 6; r++) {
      const angle = (r / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      const rayGrad = ctx.createLinearGradient(0, 0, minDim * 0.68, 0);
      rayGrad.addColorStop(0, hexToRgba(r % 2 === 0 ? accent : cyan, isDark ? 0.14 : 0.09));
      rayGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(minDim * 0.68, -76);
      ctx.lineTo(minDim * 0.68, 76);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 4. 3D-tilted orbital titanium glass rings
    const drawOrbitalRing = (
      rx: number,
      ry: number,
      tiltRad: number,
      rotPhase: number,
      strokeColor: string,
      lineW: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltRad);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Traveling luminous comet bead on the ring
      const bx = Math.cos(rotPhase) * rx;
      const by = Math.sin(rotPhase) * ry;
      const beadGrad = ctx.createRadialGradient(bx, by, 0, bx, by, 26 + beatPulse * 12);
      beadGrad.addColorStop(0, '#FFFFFF');
      beadGrad.addColorStop(0.35, hexToRgba(cyan, 0.85));
      beadGrad.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = beadGrad;
      ctx.beginPath();
      ctx.arc(bx, by, 26 + beatPulse * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const rBase = minDim * 0.42;
    drawOrbitalRing(
      rBase * (1 + beatPulse * 0.03),
      rBase * 0.34,
      -0.36 + Math.sin(localT * 0.5) * 0.06,
      localT * 1.45,
      hexToRgba(accent, isDark ? 0.55 : 0.35),
      2.5
    );
    drawOrbitalRing(
      rBase * 1.12,
      rBase * 0.28,
      0.42 + Math.cos(localT * 0.45) * 0.05,
      -localT * 1.15 + 2.1,
      hexToRgba(cyan, isDark ? 0.42 : 0.26),
      2
    );

    // 5. 48-band precision circular harmonic spectrum arc
    const bands = 48;
    const specR = minDim * 0.36 + beatPulse * 10;
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < bands; i++) {
      const theta = (i / bands) * Math.PI * 2 + localT * 0.22;
      const wave =
        Math.sin(localT * 5.2 + i * 0.45) * 0.5 +
        0.5 +
        Math.cos(localT * 7.8 - i * 0.6 + beatPhase * Math.PI * 2) * 0.25;
      const len = (10 + wave * 42 * (0.65 + activateBoost * 0.55 + beatPulse * 0.65 + energy * 0.2));
      const x1 = Math.cos(theta) * specR;
      const y1 = Math.sin(theta) * specR;
      const x2 = Math.cos(theta) * (specR + len);
      const y2 = Math.sin(theta) * (specR + len);
      ctx.strokeStyle =
        i % 3 === 0
          ? hexToRgba(mint, isDark ? 0.62 : 0.4)
          : hexToRgba(cyan, isDark ? 0.52 : 0.34);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Expanding shockwave ring right when Deep Flow switch flips ON at localT = 0.50s
    const waveT = localT - 0.52;
    if (waveT > 0 && waveT < 1.1) {
      const wp = waveT / 1.1;
      const wr = minDim * (0.14 + easeOutExpo(wp) * 0.66);
      ctx.beginPath();
      ctx.arc(cx, cy, wr, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(mint, (1 - wp) * 0.72);
      ctx.lineWidth = 5 * (1 - wp) + 1;
      ctx.stroke();
    }

    // 7. Seeded floating specular particles
    for (let i = 0; i < 42; i++) {
      const sx = seededRandom(`hero-px-${i}`);
      const sy = seededRandom(`hero-py-${i}`);
      const sp = 0.025 + seededRandom(`hero-ps-${i}`) * 0.05;
      const fy = (sy - globalT * sp) % 1;
      const py = (fy < 0 ? fy + 1 : fy) * height;
      const px = (sx + Math.sin(globalT * 0.9 + i * 1.4) * 0.03) * width;
      const r = 1.6 + seededRandom(`hero-pr-${i}`) * 3.4;
      const alpha = (isDark ? 0.5 : 0.28) * (0.4 + 0.6 * Math.sin(globalT * 2.4 + i));
      ctx.fillStyle = i % 2 === 0 ? hexToRgba(cyan, alpha) : hexToRgba('#FFFFFF', alpha);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [globalT, localT, beatPhase, beatPulse, energy, width, height, tokens, isLandscape]);

  // Deterministic L1 choreography driven purely by localT
  const phoneEnter = springEval(localT - 0.04, { stiffness: 210, damping: 18 });
  const floatY = Math.sin(localT * 2.2) * 10;
  const tiltY = Math.sin(localT * 1.25) * 5.5;
  const switchOnProg = easeOutExpo(clamp((localT - 0.5) / 0.26, 0, 1));
  const isSwitchOn = switchOnProg > 0.5;
  const islandExpand = clamp(springEval(localT - 0.62, { stiffness: 240, damping: 18 }), 0, 1.04);

  return (
    <div
      data-ui-id="custom-hero-glass-phone"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        fontFamily: tokens.fontDisplay,
        color: tokens.fg,
      }}
    >
      {/* L0 Procedural 60fps Canvas Backdrop */}
      <canvas
        ref={canvasRef}
        data-ui-id="hero-l0-titanium-canvas"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* L1 Crisp Apple Liquid Glass UI Layer */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: isLandscape ? 54 : 165,
          paddingBottom: isLandscape ? 54 : 300,
          paddingLeft: 64,
          paddingRight: 64,
          boxSizing: 'border-box',
        }}
      >
        {/* Top Keynote Pill */}
        <MotionCue enter="fade-blur" at={0.02} dur={0.35} uiId="hero-phone-eyebrow">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 26px',
              borderRadius: 999,
              background: tokens.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.86)',
              border: `1px solid ${tokens.border}`,
              backdropFilter: 'blur(20px)',
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.12em',
              fontFamily: tokens.fontMono,
              color: isSwitchOn ? '#34C759' : tokens.accent,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: isSwitchOn ? '#34C759' : tokens.accent,
                boxShadow: `0 0 12px ${isSwitchOn ? '#34C759' : tokens.accent}`,
              }}
            />
            <span>{eyebrow}</span>
          </div>
        </MotionCue>

        {/* Center Floating Titanium Phone + Orbiting Satellite Glass Cards */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            perspective: 1400,
          }}
        >
          {/* Left Satellite Glass Card */}
          <MotionCue
            enter="spring-pop"
            at={0.85}
            dur={0.45}
            uiId="hero-satellite-blocked"
            style={{
              position: 'absolute',
              left: isLandscape ? 60 : -12,
              top: isLandscape ? 50 : 80,
              zIndex: 12,
              transform: `translate3d(0, ${(Math.cos(localT * 2.1) * 9).toFixed(1)}px, 0)`,
            }}
          >
            <GlassCard elevated padding="18px 24px" radius={22}>
              <div style={{ fontSize: 19, fontWeight: 700, color: tokens.muted, fontFamily: tokens.fontMono }}>
                SILENCED
              </div>
              <div style={{ fontSize: 38, fontWeight: 900, color: tokens.fg, marginTop: 2 }}>
                <CounterNum from={0} to={blockedCount} at={0.88} dur={0.9} suffix=" 条" />
              </div>
            </GlassCard>
          </MotionCue>

          {/* Right Satellite Glass Card */}
          <MotionCue
            enter="spring-pop"
            at={1.08}
            dur={0.45}
            uiId="hero-satellite-timer"
            style={{
              position: 'absolute',
              right: isLandscape ? 60 : -12,
              bottom: isLandscape ? 60 : 95,
              zIndex: 12,
              transform: `translate3d(0, ${(Math.sin(localT * 2.3 + 1.2) * 9).toFixed(1)}px, 0)`,
            }}
          >
            <GlassCard elevated padding="18px 24px" radius={22}>
              <div style={{ fontSize: 19, fontWeight: 700, color: '#34C759', fontFamily: tokens.fontMono }}>
                FLOW LOCK
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, fontFamily: tokens.fontMono, color: tokens.fg, marginTop: 2 }}>
                {timerDisplay}
              </div>
            </GlassCard>
          </MotionCue>

          {/* Main Titanium Liquid Glass Phone */}
          <div
            data-ui-id="hero-titanium-phone"
            style={{
              position: 'relative',
              width: isLandscape ? 430 : 540,
              borderRadius: 64,
              padding: 16,
              background: tokens.isDark
                ? 'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(30,36,52,0.92) 48%, rgba(148,163,184,0.34) 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #CFD4DF 50%, #F8FAFC 100%)',
              boxShadow: tokens.isDark
                ? `0 40px 96px rgba(0,0,0,0.72), 0 0 ${Math.round(52 + beatPulse * 30)}px ${hexToRgba(tokens.accent, 0.36)}`
                : '0 36px 84px rgba(15,23,42,0.18), inset 0 2px 0 rgba(255,255,255,0.96)',
              transform: `translate3d(0, ${((1 - phoneEnter) * 110 + floatY).toFixed(1)}px, 0) rotateY(${tiltY.toFixed(2)}deg) scale(${(0.86 + 0.14 * phoneEnter + beatPulse * 0.015).toFixed(4)})`,
            }}
          >
            <BorderBeam speed={0.55} radius={64} borderWidth={3} colorFrom={isSwitchOn ? '#34C759' : tokens.accent} colorTo="#38BDF8" />

            {/* Phone Glass Interior */}
            <div
              style={{
                borderRadius: 50,
                background: tokens.isDark
                  ? 'linear-gradient(180deg, rgba(14,19,34,0.94) 0%, rgba(8,11,20,0.98) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(244,245,249,0.96) 100%)',
                padding: '26px 30px 36px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 24,
              }}
            >
              {/* Expanding Dynamic Island */}
              <div
                data-ui-id="hero-phone-island"
                style={{
                  width: 170 + clamp(islandExpand, 0, 1) * 190,
                  height: 44 + clamp(islandExpand, 0, 1) * 12,
                  borderRadius: 999,
                  background: '#050609',
                  border: '1px solid rgba(255,255,255,0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 18px',
                  color: '#FFFFFF',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 700 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 999, background: isSwitchOn ? '#34C759' : '#FF9500' }} />
                  <span>{isSwitchOn ? '心流已开启' : '待机'}</span>
                </span>
                <span style={{ fontSize: 18, fontFamily: tokens.fontMono, color: '#38BDF8', fontWeight: 800 }}>
                  120 BPM
                </span>
              </div>

              {/* Rolling Focus Purity Number */}
              <div data-ui-id="hero-phone-score" style={{ textAlign: 'center', marginTop: 6 }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: tokens.muted, letterSpacing: '0.08em' }}>
                  DEEP FOCUS INDEX
                </div>
                <div
                  style={{
                    fontSize: isLandscape ? 104 : 124,
                    fontWeight: 900,
                    lineHeight: 1.0,
                    letterSpacing: '-0.04em',
                    marginTop: 6,
                    color: isSwitchOn ? '#34C759' : tokens.fg,
                    textShadow: tokens.isDark && isSwitchOn ? '0 0 36px rgba(52,199,89,0.45)' : 'none',
                  }}
                >
                  <CounterNum from={focusFrom} to={focusTo} at={0.55} dur={1.15} suffix="%" />
                </div>
              </div>

              {/* Master Liquid Glass Toggle Row */}
              <div
                data-ui-id="hero-phone-master-switch"
                style={{
                  width: '100%',
                  padding: '22px 26px',
                  borderRadius: 28,
                  background: tokens.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)',
                  border: `1px solid ${isSwitchOn ? 'rgba(52,199,89,0.45)' : tokens.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: tokens.fg }}>深度心流模式</div>
                  <div style={{ fontSize: 20, color: tokens.muted, marginTop: 2 }}>
                    {isSwitchOn ? '全静音 · 仅保留白名单' : '点击立即隔离干扰'}
                  </div>
                </div>
                <div
                  style={{
                    width: 92,
                    height: 52,
                    borderRadius: 999,
                    padding: 5,
                    background: isSwitchOn ? '#34C759' : 'rgba(148,163,184,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: isSwitchOn ? '0 0 24px rgba(52,199,89,0.55)' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 999,
                      background: '#FFFFFF',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.22)',
                      transform: `translateX(${(switchOnProg * 40).toFixed(1)}px)`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Climax Headline */}
        <MotionCue enter="scale-punch" at={1.35} dur={0.44} uiId="hero-phone-headline">
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: isLandscape ? 64 : 74,
                fontWeight: 900,
                letterSpacing: '-0.035em',
                lineHeight: 1.12,
                color: tokens.fg,
              }}
            >
              {headline}
            </div>
            <div style={{ marginTop: 12, fontSize: 30, fontWeight: 600, color: tokens.muted }}>
              {subline}
            </div>
          </div>
        </MotionCue>
      </div>
    </div>
  );
};

export default HeroGlassPhone;
