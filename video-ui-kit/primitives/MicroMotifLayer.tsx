import React from 'react';
import type { ResolvedStyleTokens } from '@core/clock';
import { hexToRgba } from './math';
import type { SurfaceTextureKind, UiArchetype } from './archetype';

export interface MicroMotifLayerProps {
  archetype: UiArchetype;
  microMotif: string;
  texture: SurfaceTextureKind;
  tokens: ResolvedStyleTokens;
  sealChar: string;
  compact?: boolean;
}

/**
 * Pure deterministic SVG + CSS tactile micro-detail layer.
 * Renders unmistakable skin-specific craft cues (woodblock wave claws, rain streaks,
 * gilded BP diamonds, Leica red dot + aperture ticks, TE rotary knobs, Sheikah runes,
 * Van Gogh starry swirls, Monet lily ripples, Kusama infinity dots, Warhol registration
 * crosshairs, Basquiat graffiti crown, Nothing Glyph arcs, Art Deco sunburst, etc.)
 * plus genuine surface micro-textures (paper grain, canvas weave, brushed metal, dot-matrix, CRT).
 */
export const MicroMotifLayer: React.FC<MicroMotifLayerProps> = ({
  archetype,
  microMotif,
  texture,
  tokens,
  sealChar,
  compact = false,
}) => {
  const m = microMotif.toLowerCase();
  const accent = tokens.accent;
  const fg = tokens.fg;
  const isDark = tokens.isDark;

  const renderSurfaceTexture = () => {
    switch (texture) {
      case 'paper-grain':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: isDark ? 0.06 : 0.08,
              backgroundImage: `radial-gradient(${hexToRgba(fg, 0.55)} 0.8px, transparent 0.9px), radial-gradient(${hexToRgba(accent, 0.35)} 0.7px, transparent 0.8px)`,
              backgroundSize: '18px 18px, 27px 27px',
              backgroundPosition: '0 0, 9px 11px',
            }}
          />
        );
      case 'canvas-weave':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: isDark ? 0.08 : 0.07,
              backgroundImage: `repeating-linear-gradient(0deg, ${hexToRgba(fg, 0.35)} 0px, ${hexToRgba(fg, 0.35)} 1px, transparent 1px, transparent 6px), repeating-linear-gradient(90deg, ${hexToRgba(fg, 0.35)} 0px, ${hexToRgba(fg, 0.35)} 1px, transparent 1px, transparent 6px)`,
            }}
          />
        );
      case 'brushed-metal':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: isDark ? 0.07 : 0.06,
              backgroundImage: `repeating-linear-gradient(90deg, ${hexToRgba(fg, 0.35)} 0px, ${hexToRgba(fg, 0.35)} 1px, transparent 1px, transparent 3px)`,
            }}
          />
        );
      case 'dot-matrix':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: isDark ? 0.16 : 0.12,
              backgroundImage: `radial-gradient(${fg} 1.35px, transparent 1.45px)`,
              backgroundSize: '13px 13px',
            }}
          />
        );
      case 'crt-scanlines':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'repeating-linear-gradient(0deg, transparent 0px, transparent 4px, rgba(255,255,255,0.032) 4px, rgba(255,255,255,0.032) 5px)',
            }}
          />
        );
      case 'wood-plank':
        return (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: 0.12,
              backgroundImage: `repeating-linear-gradient(0deg, ${hexToRgba('#3E2411', 0.45)} 0px, ${hexToRgba('#3E2411', 0.45)} 2px, transparent 2px, transparent 26px)`,
            }}
          />
        );
      default:
        return null;
    }
  };

  const renderSpecificMotif = () => {
    if (compact) return null;

    // 1. Hokusai Great Wave + Mt. Fuji
    if (m.includes('wave') || m.includes('fuji')) {
      return (
        <>
          <svg
            aria-hidden="true"
            width="136"
            height="58"
            viewBox="0 0 136 58"
            style={{ position: 'absolute', right: 12, bottom: 8, opacity: 0.24, pointerEvents: 'none' }}
          >
            {/* Wave curl claws */}
            <path
              d="M8 50 C 26 14, 58 6, 76 24 C 66 22, 56 26, 54 34 C 68 30, 82 36, 92 48"
              fill="none"
              stroke={accent}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="77" cy="18" r="2.6" fill={accent} />
            <circle cx="84" cy="24" r="2.2" fill={accent} />
            {/* Miniature Mt. Fuji */}
            <path d="M96 52 L114 26 L132 52 Z" fill="none" stroke={fg} strokeWidth="2.5" />
            <path d="M108 35 L114 26 L120 35 L116 33 L114 36 L112 33 Z" fill={fg} />
          </svg>
        </>
      );
    }

    // 2. Hiroshige Rain Bridge
    if (m.includes('rain') || m.includes('bridge')) {
      return (
        <>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: 0.14,
              backgroundImage: `repeating-linear-gradient(-74deg, ${hexToRgba(fg, 0.5)} 0px, ${hexToRgba(fg, 0.5)} 1px, transparent 1px, transparent 16px)`,
            }}
          />
          <svg
            aria-hidden="true"
            width="140"
            height="34"
            viewBox="0 0 140 34"
            style={{ position: 'absolute', right: 16, bottom: 6, opacity: 0.26, pointerEvents: 'none' }}
          >
            <path d="M6 28 Q 70 4 134 28" fill="none" stroke={fg} strokeWidth="3" />
            <line x1="34" y1="18" x2="34" y2="32" stroke={fg} strokeWidth="2.5" />
            <line x1="70" y1="14" x2="70" y2="32" stroke={fg} strokeWidth="2.5" />
            <line x1="106" y1="18" x2="106" y2="32" stroke={fg} strokeWidth="2.5" />
          </svg>
        </>
      );
    }

    // 3. Zhang Daqian Mineral Splash Gold
    if (m.includes('mineral') || m.includes('splash')) {
      return (
        <svg
          aria-hidden="true"
          width="150"
          height="74"
          viewBox="0 0 150 74"
          style={{ position: 'absolute', right: 8, top: 6, opacity: 0.35, pointerEvents: 'none' }}
        >
          <ellipse cx="102" cy="30" rx="42" ry="18" fill={hexToRgba(accent, 0.28)} />
          <rect x="66" y="14" width="6" height="6" fill="#D4AF37" transform="rotate(22 66 14)" />
          <rect x="94" y="20" width="8" height="5" fill="#EAB308" transform="rotate(-14 94 20)" />
          <rect x="118" y="12" width="5" height="5" fill="#FDE047" transform="rotate(35 118 12)" />
          <rect x="82" y="34" width="7" height="4" fill="#D4AF37" transform="rotate(12 82 34)" />
          <rect x="128" y="32" width="6" height="6" fill="#CA8A04" transform="rotate(-25 128 32)" />
        </svg>
      );
    }

    // 4. Wang Ximeng Silk Peaks (Blue-Green Mountains)
    if (m.includes('silk') || m.includes('peak')) {
      return (
        <svg
          aria-hidden="true"
          width="180"
          height="46"
          viewBox="0 0 180 46"
          style={{ position: 'absolute', right: 12, bottom: 4, opacity: 0.26, pointerEvents: 'none' }}
        >
          <path d="M4 44 L36 16 L66 36 L104 8 L138 30 L160 18 L178 44 Z" fill={hexToRgba(accent, 0.35)} stroke={accent} strokeWidth="2" />
        </svg>
      );
    }

    // 5. Van Gogh Starry Swirl
    if (m.includes('starry') || m.includes('swirl')) {
      return (
        <svg
          aria-hidden="true"
          width="112"
          height="64"
          viewBox="0 0 112 64"
          style={{ position: 'absolute', right: 14, top: 10, opacity: 0.36, pointerEvents: 'none' }}
        >
          <path
            d="M14 40 C 26 14, 58 14, 62 34 C 65 48, 46 54, 42 42 C 39 34, 48 28, 54 34"
            fill="none"
            stroke={accent}
            strokeWidth="3.2"
            strokeDasharray="10 5"
            strokeLinecap="round"
          />
          <circle cx="88" cy="24" r="10" fill="none" stroke={accent} strokeWidth="2.6" strokeDasharray="5 4" />
          <circle cx="88" cy="24" r="4" fill={accent} />
        </svg>
      );
    }

    // 6. Monet Water Lilies
    if (m.includes('lilies') || m.includes('lily') || m.includes('monet')) {
      return (
        <svg
          aria-hidden="true"
          width="160"
          height="36"
          viewBox="0 0 160 36"
          style={{ position: 'absolute', right: 16, bottom: 8, opacity: 0.3, pointerEvents: 'none' }}
        >
          <ellipse cx="42" cy="24" rx="22" ry="6" fill={hexToRgba(accent, 0.5)} />
          <ellipse cx="102" cy="20" rx="26" ry="7" fill={hexToRgba(accent, 0.38)} />
          <line x1="16" y1="31" x2="146" y2="31" stroke={accent} strokeWidth="1.5" strokeDasharray="12 8" />
          <circle cx="102" cy="17" r="4.5" fill="#F472B6" />
        </svg>
      );
    }

    // 7. Yayoi Kusama Infinity Dots
    if (m.includes('infinity-dot') || m.includes('kusama') || m.includes('polka')) {
      return (
        <svg
          aria-hidden="true"
          width="124"
          height="68"
          viewBox="0 0 124 68"
          style={{ position: 'absolute', right: 8, top: 8, opacity: 0.32, pointerEvents: 'none' }}
        >
          <circle cx="108" cy="14" r="9" fill={accent} />
          <circle cx="86" cy="18" r="6" fill={accent} />
          <circle cx="102" cy="36" r="7" fill={accent} />
          <circle cx="66" cy="12" r="4" fill={accent} />
          <circle cx="80" cy="38" r="4.5" fill={accent} />
          <circle cx="114" cy="54" r="4.5" fill={accent} />
          <circle cx="52" cy="24" r="3" fill={accent} />
        </svg>
      );
    }

    // 8. Andy Warhol Quad Registration Crosshairs
    if (m.includes('warhol') || m.includes('quad')) {
      return (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 10, pointerEvents: 'none', opacity: 0.45 }}>
          {[
            { top: 0, left: 0 },
            { top: 0, right: 0 },
            { bottom: 0, left: 0 },
            { bottom: 0, right: 0 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                ...pos,
                fontSize: 15,
                fontFamily: tokens.fontMono,
                fontWeight: 900,
                color: idx % 2 === 0 ? accent : fg,
                lineHeight: 1,
              }}
            >
              ⊕
            </span>
          ))}
        </div>
      );
    }

    // 9. Lichtenstein Ben-Day Comic Boom
    if (m.includes('benday') || m.includes('boom')) {
      return (
        <>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 120,
              height: 70,
              pointerEvents: 'none',
              opacity: 0.25,
              backgroundImage: `radial-gradient(${accent} 2.4px, transparent 2.6px)`,
              backgroundSize: '9px 9px',
            }}
          />
          <svg
            aria-hidden="true"
            width="36"
            height="36"
            viewBox="0 0 36 36"
            style={{ position: 'absolute', top: 10, right: 12, pointerEvents: 'none', zIndex: 2 }}
          >
            <polygon
              points="18,2 22,12 34,10 25,19 32,30 20,25 14,34 12,22 2,18 12,13"
              fill="#FACC15"
              stroke="#09090B"
              strokeWidth="2.2"
            />
          </svg>
        </>
      );
    }

    // 10. Octopath HD-2D BP Filigree Diamonds
    if (m.includes('octopath') || m.includes('bp') || m.includes('filigree')) {
      return (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 18,
            bottom: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            pointerEvents: 'none',
            opacity: 0.85,
          }}
        >
          {[0, 1, 2, 3].map((d) => (
            <span
              key={d}
              style={{
                width: 9,
                height: 9,
                transform: 'rotate(45deg)',
                background: d < 3 ? accent : 'transparent',
                border: `1.5px solid ${accent}`,
                boxShadow: d < 3 ? `0 0 8px ${hexToRgba(accent, 0.7)}` : 'none',
              }}
            />
          ))}
        </div>
      );
    }

    // 11. Stardew Warm Handcrafted Wood Rivets
    if (m.includes('stardew') || m.includes('wood')) {
      return (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 10, pointerEvents: 'none' }}>
          {[
            { top: 0, left: 0 },
            { top: 0, right: 0 },
            { bottom: 0, left: 0 },
            { bottom: 0, right: 0 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                ...pos,
                width: 8,
                height: 8,
                borderRadius: 999,
                background: '#6B3E1D',
                border: '1.5px solid #D9A066',
              }}
            />
          ))}
        </div>
      );
    }

    // 12. Valorant Tactical Diagonal Slash
    if (m.includes('valorant') || m.includes('slash')) {
      return (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            right: 26,
            width: 14,
            height: 44,
            background: accent,
            transform: 'skewX(-28deg)',
            opacity: 0.85,
            pointerEvents: 'none',
          }}
        />
      );
    }

    // 13. Zelda Sheikah Runes + Hearts
    if (m.includes('sheikah') || m.includes('rune')) {
      return (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 12,
            right: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            color: accent,
            fontSize: 14,
            opacity: 0.8,
            pointerEvents: 'none',
          }}
        >
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              border: `2px solid ${accent}`,
              marginLeft: 4,
              display: 'inline-block',
            }}
          />
        </div>
      );
    }

    // 14. Cyberpunk Glitch RAM Bar + Hazard Micro-Stripes
    if (m.includes('cyber') || m.includes('glitch') || m.includes('ram')) {
      return (
        <>
          {/* Chromatic aberration twin edge glint */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: 24,
              right: 24,
              height: 2,
              background: accent,
              boxShadow: '-3px 0 0 rgba(255,0,76,0.75), 3px 0 0 rgba(0,240,255,0.75)',
              pointerEvents: 'none',
            }}
          />
          {/* Segmented RAM blocks bottom-right */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: 26,
              bottom: 10,
              display: 'flex',
              gap: 4,
              pointerEvents: 'none',
              opacity: 0.72,
            }}
          >
            {[1, 1, 1, 1, 0].map((on, idx) => (
              <span
                key={idx}
                style={{
                  width: 10,
                  height: 6,
                  background: on ? accent : hexToRgba(accent, 0.2),
                }}
              />
            ))}
          </div>
        </>
      );
    }

    // 15. Teenage Engineering OP-1 3 Color-Coded CNC Knobs
    if (m.includes('te-knob') || m.includes('knob') || m.includes('lcd')) {
      const knobColors = ['#3B82F6', '#84CC16', '#F97316'];
      return (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 12,
            right: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            pointerEvents: 'none',
          }}
        >
          {knobColors.map((kc, idx) => (
            <span
              key={idx}
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                background: isDark ? '#27272A' : '#E4E4E7',
                border: `2px solid ${kc}`,
                display: 'inline-flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingTop: 2,
              }}
            >
              <span style={{ width: 2, height: 6, background: kc, borderRadius: 2 }} />
            </span>
          ))}
        </div>
      );
    }

    // 16. Leica Red Dot + Aperture Scale Ticks
    if (m.includes('leica') || m.includes('red-dot')) {
      return (
        <>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 14,
              right: 16,
              width: 16,
              height: 16,
              borderRadius: 999,
              background: '#E30613',
              boxShadow: '0 2px 6px rgba(227,6,19,0.55), inset 0 1px 2px rgba(255,255,255,0.45)',
              pointerEvents: 'none',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: 18,
              bottom: 8,
              fontSize: 12,
              fontFamily: tokens.fontMono,
              letterSpacing: '0.16em',
              color: hexToRgba(fg, 0.42),
              pointerEvents: 'none',
            }}
          >
            f/1.4 · 2 · 2.8 · 4
          </div>
        </>
      );
    }

    // 17. Nothing OS Glyph LED Segmented Arc
    if (m.includes('nothing') || m.includes('glyph')) {
      return (
        <svg
          aria-hidden="true"
          width="48"
          height="48"
          viewBox="0 0 48 48"
          style={{ position: 'absolute', top: 10, right: 12, opacity: 0.72, pointerEvents: 'none' }}
        >
          <path d="M12 14 A 14 14 0 0 1 34 12" fill="none" stroke={fg} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 18 A 14 14 0 0 1 30 36" fill="none" stroke={fg} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="14" cy="34" r="3" fill={accent} />
        </svg>
      );
    }

    // 18. Art Deco Sunburst Fan Rays
    if (m.includes('sunburst') || m.includes('deco')) {
      return (
        <svg
          aria-hidden="true"
          width="110"
          height="42"
          viewBox="0 0 110 42"
          style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', opacity: 0.26, pointerEvents: 'none' }}
        >
          {[-50, -32, -16, 0, 16, 32, 50].map((dx, i) => (
            <line key={i} x1="55" y1="0" x2={55 + dx} y2="40" stroke={accent} strokeWidth="1.4" />
          ))}
        </svg>
      );
    }

    // 19. Mucha Art Nouveau Circular Halo
    if (m.includes('mucha') || m.includes('halo')) {
      return (
        <svg
          aria-hidden="true"
          width="54"
          height="28"
          viewBox="0 0 54 28"
          style={{ position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)', opacity: 0.4, pointerEvents: 'none' }}
        >
          <path d="M7 26 A 20 20 0 0 1 47 26" fill="none" stroke={accent} strokeWidth="2" />
          <path d="M13 26 A 14 14 0 0 1 41 26" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      );
    }

    // 20. Risograph Dual-Ink Misregistered Corner Shapes
    if (m.includes('riso') || m.includes('offset')) {
      return (
        <svg
          aria-hidden="true"
          width="46"
          height="46"
          viewBox="0 0 46 46"
          style={{ position: 'absolute', right: 12, bottom: 10, opacity: 0.45, pointerEvents: 'none' }}
        >
          <circle cx="20" cy="22" r="12" fill="#06B6D4" opacity="0.65" />
          <circle cx="26" cy="26" r="12" fill={accent} opacity="0.65" />
        </svg>
      );
    }

    // 21. Apple Liquid Glass Micro Dynamic Pill Gleam
    if (m.includes('apple') || m.includes('island') || archetype === 'apple-bento-glass') {
      return (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 8,
            left: '50%',
            width: 56,
            height: 4,
            borderRadius: 999,
            transform: 'translateX(-50%)',
            background: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.08)',
            pointerEvents: 'none',
          }}
        />
      );
    }

    // 22. Ink Lotus / Dry-Brush Sweep + Weathered Seal fallback
    if (m.includes('lotus') || m.includes('ink')) {
      return (
        <svg
          aria-hidden="true"
          width="140"
          height="22"
          viewBox="0 0 140 22"
          style={{ position: 'absolute', left: 18, bottom: 8, opacity: 0.2, pointerEvents: 'none' }}
        >
          <path d="M4 14 Q 52 4 136 16" fill="none" stroke={fg} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    }

    // Suppress unused variable warning for sealChar (used by parent Ukiyo/Ink stamp)
    void sealChar;
    return null;
  };

  return (
    <>
      {renderSurfaceTexture()}
      {renderSpecificMotif()}
    </>
  );
};
