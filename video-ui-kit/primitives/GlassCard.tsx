import React from 'react';
import { useStyleTokens } from '@core/clock';
import { hexToRgba, isHardEdgeStyle } from './math';
import { BorderBeam } from './BorderBeam';
import {
  resolveUiArchetype,
  resolveMicroMotif,
  resolveSurfaceTexture,
  getDesignSpec,
} from './archetype';
import type { UiArchetype } from './archetype';
import { MicroMotifLayer } from './MicroMotifLayer';
import {
  ErodedVermilionSeal,
  PhysicalMediaFrame,
  resolvePhysicalFilterId,
} from './PhysicalBrushFilters';

export interface GlassCardProps {
  uiId?: string;
  elevated?: boolean;
  beam?: boolean;
  beamSpeed?: number;
  padding?: string | number;
  radius?: number;
  accentTint?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const HARD_EDGE_ARCHETYPES = new Set<UiArchetype>([
  'mondrian-grid-ui',
  'bauhaus-poster',
  'basquiat-neo-brutal',
  'pop-comic-panel',
  'persona-jagged-ui',
  'retro-os-window',
  'octopath-rpg-plaque',
  'bloomberg-terminal',
  'cyber-chamfer-hud',
  'ukiyo-cartouche',
  'ink-scroll',
  'art-deco-ziggurat',
  'klimt-mosaic-frame',
  'risograph-zine',
]);

/**
 * Multi-Archetype & Micro-Motif Structural UI Surface Card.
 * Dynamically adapts real DOM container geometry, clip-paths, beveled/filigree borders,
 * tactile surface textures, and skin-specific micro-motifs across all 156 styles.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  uiId,
  elevated = false,
  beam = false,
  beamSpeed = 0.38,
  padding = '28px 32px',
  radius,
  accentTint = false,
  className,
  style,
  children,
}) => {
  const tokens = useStyleTokens();
  const archetype = resolveUiArchetype(tokens);
  const microMotif = resolveMicroMotif(tokens, archetype);
  const surfaceTexture = resolveSurfaceTexture(archetype, microMotif);
  const designSpec = getDesignSpec(tokens);

  const hardEdge =
    isHardEdgeStyle(tokens.uiStyleId, tokens.radius) ||
    HARD_EDGE_ARCHETYPES.has(archetype);

  const isCyber = archetype === 'cyber-chamfer-hud';
  const isZelda = archetype === 'zelda-sheikah-slate';
  const isPersona = archetype === 'persona-jagged-ui';
  const isOctopath = archetype === 'octopath-rpg-plaque';
  const isStardewWood = microMotif.includes('stardew') || microMotif.includes('wood');
  const isMondrian = archetype === 'mondrian-grid-ui';
  const isBauhaus = archetype === 'bauhaus-poster';
  const isUkiyo = archetype === 'ukiyo-cartouche';
  const isInk = archetype === 'ink-scroll';
  const isArtDeco = archetype === 'art-deco-ziggurat';
  const isKlimt = archetype === 'klimt-mosaic-frame';
  const isRetroOs = archetype === 'retro-os-window';
  const isHardware = archetype === 'hardware-knob-panel';
  const isNothing = archetype === 'nothing-dotmatrix';
  const isBrutal = archetype === 'basquiat-neo-brutal';
  const isPop = archetype === 'pop-comic-panel';
  const isSouls = archetype === 'souls-epic-banner';
  const isMucha = archetype === 'mucha-arch-poster';
  const isOil = archetype === 'oil-impasto-frame';
  const isCuphead = archetype === 'cuphead-vintage-card';
  const isChrome = archetype === 'chrome-y2k-capsule';
  const isBloomberg = archetype === 'bloomberg-terminal';
  const isRiso = archetype === 'risograph-zine';
  const isEditorial = archetype === 'editorial-magazine';
  const isLinear = archetype === 'linear-command-palette';
  const isMonument = archetype === 'monument-iso-card';
  const isAnime = archetype === 'anime-cinema-hud';
  const isRothko = archetype === 'rothko-colorfield';

  const hasZeroPad = padding === 0 || padding === '0' || padding === '0px';
  const physicalFilterId = resolvePhysicalFilterId(archetype, microMotif);
  const usePhysicalFrame =
    isInk || isUkiyo || isOil || isRiso || isBrutal;

  // Compute archetype-authentic borderRadius
  let effectiveRadius = radius ?? tokens.radius;
  if (
    isMondrian ||
    isBauhaus ||
    isRetroOs ||
    isCyber ||
    isPersona ||
    isUkiyo ||
    isInk ||
    isArtDeco ||
    isKlimt ||
    (isOctopath && !isStardewWood)
  ) {
    effectiveRadius = 0;
  } else if (isStardewWood) {
    effectiveRadius = 6;
  } else if (isBloomberg) {
    effectiveRadius = 2;
  } else if (isEditorial || isOil || isSouls) {
    effectiveRadius = Math.min(effectiveRadius, 4);
  } else if (isBrutal || isPop || isRiso) {
    effectiveRadius = Math.min(effectiveRadius, 8);
  } else if (isChrome) {
    effectiveRadius = Math.max(effectiveRadius, 28);
  } else if (isHardware || isNothing) {
    effectiveRadius = Math.min(Math.max(effectiveRadius, 10), 16);
  }

  let background: string = elevated ? tokens.surfaceElevated : tokens.surface;
  let edgeBorder: string = `1px solid ${tokens.border}`;
  let topBorder: string | undefined;
  let boxShadow: string = tokens.shadow || '0 14px 36px rgba(15,23,42,0.08)';
  let backdropFilter: string | undefined;
  let clipPath: string | undefined;
  let cardTransform: string | undefined;
  let borderRadiusCss = `${effectiveRadius}px`;

  if (isCyber) {
    background = accentTint
      ? `linear-gradient(135deg, ${hexToRgba(tokens.accent, 0.24)} 0%, ${tokens.surface} 100%)`
      : tokens.surface;
    edgeBorder = `1.5px solid ${hexToRgba(tokens.accent, 0.72)}`;
    boxShadow = `0 0 28px ${hexToRgba(tokens.accent, 0.22)}, inset 0 0 24px ${hexToRgba(tokens.accent, 0.08)}, -2px 0 0 rgba(255,0,76,0.38), 2px 0 0 rgba(0,240,255,0.38)`;
    backdropFilter = 'blur(14px)';
    clipPath =
      'polygon(22px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 22px)';
  } else if (isZelda) {
    background = tokens.isDark
      ? `linear-gradient(160deg, ${hexToRgba(tokens.accent, 0.14)} 0%, ${tokens.surface} 100%)`
      : tokens.surface;
    edgeBorder = `1.5px solid ${hexToRgba(tokens.accent, 0.65)}`;
    boxShadow = `0 0 24px ${hexToRgba(tokens.accent, 0.2)}, inset 0 0 18px ${hexToRgba(tokens.accent, 0.1)}`;
    backdropFilter = 'blur(16px)';
    clipPath =
      'polygon(14px 0%, calc(100% - 14px) 0%, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0% calc(100% - 14px), 0% 14px)';
  } else if (isPersona) {
    background = accentTint ? tokens.accentSoft : elevated ? tokens.surfaceElevated : tokens.surface;
    const inkEdge = tokens.isDark ? '#FFFFFF' : '#09090B';
    edgeBorder = `4px solid ${inkEdge}`;
    boxShadow = `8px 8px 0px ${tokens.isDark ? tokens.accent : '#09090B'}`;
    cardTransform = 'skewX(-4deg)';
  } else if (isStardewWood) {
    background = tokens.surface;
    edgeBorder = '4px solid #5C3317';
    boxShadow =
      '0 14px 30px rgba(45,25,10,0.28), inset 0 0 0 3px #D9A066, inset 0 0 0 5px #8B5A2B';
  } else if (isOctopath) {
    background = tokens.isDark
      ? `linear-gradient(180deg, ${tokens.surfaceElevated} 0%, ${tokens.surface} 100%)`
      : tokens.surface;
    edgeBorder = `2.5px solid ${tokens.accent}`;
    boxShadow = `0 18px 40px rgba(0,0,0,0.45), inset 0 0 0 5px ${tokens.bg}, inset 0 0 0 6.5px ${hexToRgba(tokens.accent, 0.65)}`;
  } else if (isMondrian) {
    background = elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = '4px solid #09090B';
    boxShadow = 'none';
  } else if (isBauhaus) {
    background = accentTint ? tokens.accentSoft : elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = `3px solid ${tokens.isDark ? tokens.border : '#09090B'}`;
    boxShadow = `5px 5px 0px ${tokens.accent}`;
  } else if (isInk) {
    // Organic Xuan-paper substrate — zero sterile CSS border (replaced by multi-bristle dry-brush SVG frame!)
    background = tokens.isDark
      ? `radial-gradient(ellipse at 32% 28%, ${hexToRgba(tokens.surfaceElevated, 0.94)} 0%, ${hexToRgba(tokens.surface, 0.88)} 100%)`
      : `radial-gradient(ellipse at 30% 25%, rgba(251,247,238,0.94) 0%, ${tokens.surface} 100%)`;
    edgeBorder = 'none';
    boxShadow = tokens.isDark
      ? '0 14px 36px rgba(0, 0, 0, 0.42)'
      : '0 12px 30px rgba(42, 34, 24, 0.09)';
  } else if (isUkiyo) {
    background = elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = 'none';
    boxShadow = '0 12px 28px rgba(15, 23, 42, 0.12)';
  } else if (isArtDeco || isKlimt) {
    background = tokens.isDark
      ? `linear-gradient(160deg, ${tokens.surfaceElevated} 0%, ${tokens.surface} 100%)`
      : tokens.surface;
    edgeBorder = `2px solid ${tokens.accent}`;
    boxShadow = `0 18px 42px rgba(0,0,0,0.38), inset 0 0 0 6px ${tokens.bg}, inset 0 0 0 7.5px ${hexToRgba(tokens.accent, 0.72)}`;
  } else if (isRetroOs) {
    background = elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = '2px solid #141414';
    boxShadow =
      'inset 2px 2px 0px rgba(255,255,255,0.92), inset -2px -2px 0px rgba(100,100,100,0.65), 4px 4px 0px #141414';
  } else if (isHardware) {
    background = tokens.isDark
      ? 'linear-gradient(180deg, rgba(36,38,44,0.96) 0%, rgba(24,25,30,0.98) 100%)'
      : 'linear-gradient(180deg, #F6F6F5 0%, #E9E9E7 100%)';
    edgeBorder = `1.5px solid ${tokens.border}`;
    boxShadow = tokens.isDark
      ? '0 16px 36px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.14)'
      : '0 12px 28px rgba(0,0,0,0.08), inset 0 1.5px 0 rgba(255,255,255,0.95)';
  } else if (isNothing) {
    background = tokens.surface;
    edgeBorder = `1.5px solid ${tokens.border}`;
    boxShadow = tokens.isDark
      ? '0 14px 34px rgba(0,0,0,0.5)'
      : '0 10px 26px rgba(0,0,0,0.06)';
  } else if (isBrutal) {
    background = accentTint ? tokens.accentSoft : elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = 'none';
    boxShadow = `6px 6px 0px ${tokens.isDark ? tokens.accent : '#09090B'}`;
  } else if (isPop) {
    background = accentTint ? tokens.accentSoft : elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = `3.5px solid ${tokens.isDark ? tokens.border : '#09090B'}`;
    boxShadow = `6px 6px 0px ${tokens.isDark ? tokens.accent : '#09090B'}`;
  } else if (isSouls) {
    background = `linear-gradient(180deg, ${hexToRgba(tokens.surfaceElevated, 0.9)} 0%, ${hexToRgba(tokens.bg, 0.92)} 100%)`;
    edgeBorder = `1px solid ${hexToRgba(tokens.accent, 0.42)}`;
    boxShadow = `0 22px 54px rgba(0,0,0,0.68), inset 0 1px 0 ${hexToRgba(tokens.accent, 0.55)}, inset 0 -1px 0 ${hexToRgba(tokens.accent, 0.35)}`;
  } else if (isMucha) {
    background = tokens.surface;
    edgeBorder = `2px solid ${tokens.accent}`;
    borderRadiusCss = '34px 34px 12px 12px';
    boxShadow = `0 16px 36px rgba(45,35,20,0.14), inset 0 0 0 5px ${tokens.bg}, inset 0 0 0 6px ${hexToRgba(tokens.accent, 0.5)}`;
  } else if (isOil) {
    background = tokens.surface;
    edgeBorder = 'none';
    boxShadow = `0 22px 48px rgba(0,0,0,0.32), inset 0 0 0 4px ${hexToRgba(tokens.accent, 0.24)}`;
  } else if (isCuphead) {
    background = tokens.surface;
    edgeBorder = `2.5px solid ${tokens.border}`;
    boxShadow = `0 12px 26px rgba(40,30,18,0.18), inset 0 0 0 5px ${tokens.bg}, inset 0 0 0 6.5px ${tokens.border}`;
  } else if (isChrome) {
    background = tokens.isDark
      ? `linear-gradient(150deg, rgba(255,255,255,0.22) 0%, ${tokens.surface} 46%, ${hexToRgba(tokens.accent, 0.24)} 100%)`
      : `linear-gradient(150deg, #FFFFFF 0%, #E5E8F0 52%, ${hexToRgba(tokens.accent, 0.18)} 100%)`;
    edgeBorder = `1.5px solid ${tokens.isDark ? 'rgba(255,255,255,0.36)' : 'rgba(255,255,255,0.95)'}`;
    boxShadow = tokens.isDark
      ? `0 20px 48px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.45), 0 0 24px ${hexToRgba(tokens.accent, 0.2)}`
      : '0 18px 42px rgba(15,23,42,0.12), inset 0 2px 0 rgba(255,255,255,0.98)';
    backdropFilter = 'blur(20px) saturate(180%)';
  } else if (isBloomberg) {
    background = '#0A0B0D';
    edgeBorder = `1px solid ${hexToRgba(tokens.accent, 0.55)}`;
    boxShadow = '0 12px 30px rgba(0,0,0,0.65)';
  } else if (isRiso) {
    background = tokens.surface;
    edgeBorder = 'none';
    boxShadow = `6px 6px 0px ${hexToRgba(tokens.accent, 0.48)}`;
  } else if (isEditorial) {
    background = accentTint ? tokens.accentSoft : tokens.surface;
    edgeBorder = `1px solid ${tokens.border}`;
    topBorder = `3px solid ${tokens.accent}`;
    boxShadow = tokens.shadow || '0 8px 22px rgba(24,24,27,0.06)';
  } else if (isLinear) {
    background = accentTint
      ? `linear-gradient(155deg, ${hexToRgba(tokens.accent, 0.2)} 0%, ${tokens.surface} 100%)`
      : elevated
        ? tokens.surfaceElevated
        : tokens.surface;
    edgeBorder = `1px solid ${tokens.border}`;
    boxShadow = `${tokens.shadow}, inset 0 1px 0 rgba(255,255,255,0.16)`;
    backdropFilter = 'blur(20px) saturate(150%)';
  } else if (isMonument) {
    background = elevated ? tokens.surfaceElevated : tokens.surface;
    edgeBorder = `1px solid ${tokens.border}`;
    boxShadow = `0 18px 36px ${hexToRgba(tokens.accent, 0.16)}, 6px 6px 0px ${hexToRgba(tokens.accent, 0.22)}`;
  } else if (isAnime) {
    background = tokens.isDark ? hexToRgba(tokens.surface, 0.84) : 'rgba(255,255,255,0.82)';
    edgeBorder = `1px solid ${hexToRgba(tokens.accent, 0.35)}`;
    boxShadow = '0 16px 40px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.5)';
    backdropFilter = 'blur(18px) saturate(165%)';
  } else if (isRothko) {
    background = accentTint
      ? `linear-gradient(180deg, ${hexToRgba(tokens.accent, 0.18)} 0%, ${tokens.surface} 100%)`
      : tokens.surface;
    edgeBorder = `1px solid ${hexToRgba(tokens.border, 0.6)}`;
    boxShadow = '0 24px 60px rgba(0,0,0,0.14)';
    backdropFilter = 'blur(16px)';
  } else if (tokens.isDark) {
    background = accentTint
      ? `linear-gradient(155deg, ${hexToRgba(tokens.accent, 0.22)} 0%, ${tokens.surface} 100%)`
      : elevated
        ? tokens.surfaceElevated
        : tokens.surface;
    edgeBorder = `1px solid ${tokens.border}`;
    boxShadow = `${tokens.shadow}, inset 0 1px 0 rgba(255,255,255,0.12)`;
    backdropFilter = 'blur(22px) saturate(160%)';
  } else {
    // Refined Apple Clean Silver-White Liquid Glass (`apple-bento-glass`)
    background = accentTint
      ? `linear-gradient(155deg, ${hexToRgba(tokens.accent, 0.11)} 0%, rgba(255,255,255,0.88) 100%)`
      : elevated
        ? 'rgba(255, 255, 255, 0.94)'
        : 'rgba(255, 255, 255, 0.84)';
    edgeBorder = `1px solid ${tokens.border || 'rgba(15, 23, 42, 0.085)'}`;
    boxShadow = elevated
      ? '0 2px 6px rgba(15,23,42,0.04), 0 18px 46px rgba(15,23,42,0.09), inset 0 1px 0 rgba(255,255,255,0.96)'
      : '0 1px 3px rgba(15,23,42,0.03), 0 12px 32px rgba(15,23,42,0.06), inset 0 1px 0 rgba(255,255,255,0.92)';
    backdropFilter = 'blur(24px) saturate(180%)';
  }

  const combinedTransform = [cardTransform, style?.transform].filter(Boolean).join(' ') || undefined;
  const sealChar = designSpec?.previewCaption?.slice(0, 1) || '印';

  return (
    <div
      data-ui-id={uiId}
      data-card-archetype={archetype}
      data-micro-motif={microMotif}
      data-physical-filter={physicalFilterId ?? undefined}
      className={className}
      style={{
        position: 'relative',
        borderRadius: borderRadiusCss,
        background,
        // Use explicit side borders (never mixing `border` shorthand + `borderTop` longhand)
        borderTop: topBorder ?? edgeBorder,
        borderRight: edgeBorder,
        borderBottom: edgeBorder,
        borderLeft: edgeBorder,
        boxShadow,
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        clipPath,
        padding: isRetroOs && !hasZeroPad ? 0 : padding,
        color: tokens.fg,
        overflow: 'hidden',
        ...style,
        transform: combinedTransform,
      }}
    >
      {/* Tactile Surface Micro-Texture + Skin-Specific Fine Craft Motif */}
      <MicroMotifLayer
        archetype={archetype}
        microMotif={microMotif}
        texture={surfaceTexture}
        tokens={tokens}
        sealChar={sealChar}
        compact={hasZeroPad}
      />

      {/* Organic Physical Brushwork / Woodblock / Oil Impasto / Hand-Sketched SVG Perimeter Frame */}
      {usePhysicalFrame && (
        <PhysicalMediaFrame
          archetype={archetype}
          microMotif={microMotif}
          strokeColor={isBrutal ? (tokens.isDark ? tokens.border : '#09090B') : tokens.border}
          accentColor={tokens.accent}
          isDark={tokens.isDark}
        />
      )}

      {/* Classic Retro OS Pinstripe Titlebar */}
      {isRetroOs && !hasZeroPad && (
        <div
          aria-hidden="true"
          style={{
            height: 30,
            padding: '0 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #141414',
            background:
              'repeating-linear-gradient(0deg, #E4E4E0 0px, #E4E4E0 2px, #B4B4AE 2px, #B4B4AE 4px)',
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              background: '#FBFBF7',
              border: '1.5px solid #141414',
              boxShadow: 'inset 1px 1px 0 #FFFFFF',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              padding: '0 10px',
              background: '#FBFBF7',
              fontSize: 13,
              fontWeight: 800,
              fontFamily: tokens.fontMono,
              color: '#141414',
              letterSpacing: '0.06em',
            }}
          >
            {designSpec?.previewCaption || 'SYSTEM OS'}
          </span>
          <span style={{ width: 14 }} />
        </div>
      )}

      {/* Mondrian De Stijl orthogonal primary accent bar */}
      {isMondrian && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            display: 'flex',
            pointerEvents: 'none',
            borderBottom: '3.5px solid #09090B',
          }}
        >
          <span style={{ flex: 2.2, background: '#E11D48', borderRight: '3.5px solid #09090B' }} />
          <span style={{ flex: 1.1, background: '#FACC15', borderRight: '3.5px solid #09090B' }} />
          <span style={{ flex: 0.9, background: '#2563EB' }} />
        </div>
      )}

      {/* Klimt gold-leaf mosaic top band */}
      {isKlimt && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 7,
            pointerEvents: 'none',
            background: `repeating-linear-gradient(90deg, ${tokens.accent} 0px, ${tokens.accent} 10px, ${hexToRgba(tokens.accent, 0.25)} 10px, ${hexToRgba(tokens.accent, 0.25)} 16px)`,
          }}
        />
      )}

      {/* Cyber Chamfer HUD: 4 corner tactical reticle brackets */}
      {isCyber && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <path d="M 4 24 L 4 8 L 22 2" fill="none" stroke={tokens.accent} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <path d="M 96 76 L 96 92 L 78 98" fill="none" stroke={tokens.accent} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <path d="M 86 2 L 98 2 L 98 14" fill="none" stroke={hexToRgba(tokens.accent, 0.6)} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M 14 98 L 2 98 L 2 86" fill="none" stroke={hexToRgba(tokens.accent, 0.6)} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}

      {/* Octopath / Art Deco / Klimt / Zelda: 4 corner gilded diamond filigree ornaments */}
      {((isOctopath && !isStardewWood) || isArtDeco || isKlimt || isZelda) && (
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
                width: isArtDeco ? 12 : 9,
                height: isArtDeco ? 12 : 9,
                background: tokens.accent,
                transform: 'rotate(45deg)',
                opacity: 0.85,
                boxShadow: `0 0 10px ${hexToRgba(tokens.accent, 0.5)}`,
              }}
            />
          ))}
        </div>
      )}

      {/* Souls Epic Banner: centered tapered gilded diamond crest at top */}
      {isSouls && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 6,
            left: '14%',
            right: '14%',
            height: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg, transparent, ${tokens.accent})` }} />
          <span style={{ width: 8, height: 8, background: tokens.accent, transform: 'rotate(45deg)' }} />
          <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${tokens.accent}, transparent)` }} />
        </div>
      )}

      {/* Ukiyo-e / Ink Scroll: hand-carved jagged stone vermilion seal (`朱砂印`, never a sterile square!) */}
      {(isUkiyo || isInk) && !hasZeroPad && (
        <ErodedVermilionSeal
          char={sealChar}
          size={34}
          style={{
            position: 'absolute',
            top: 14,
            right: 16,
            zIndex: 2,
          }}
        />
      )}

      {/* Persona Jagged UI: top-right dynamic 5-point star crest */}
      {isPersona && !hasZeroPad && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 10,
            right: 14,
            color: tokens.accent,
            fontSize: 22,
            fontWeight: 900,
            lineHeight: 1,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          ★
        </div>
      )}

      {/* Basquiat Neo-Brutal: iconic 3-point hand-drawn crown doodle */}
      {isBrutal && !hasZeroPad && (
        <svg
          aria-hidden="true"
          width="32"
          height="22"
          viewBox="0 0 32 22"
          style={{
            position: 'absolute',
            top: 12,
            right: 16,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <path
            d="M3 19 L5 6 L12 13 L16 3 L20 13 L27 6 L29 19 Z"
            fill="none"
            stroke={tokens.accent}
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
        </svg>
      )}

      {/* Hardware Knob Panel: precision LED dot (only when not Leica/TE which render custom motif) */}
      {isHardware && !microMotif.includes('leica') && !microMotif.includes('te-knob') && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 14,
            right: 16,
            width: 9,
            height: 9,
            borderRadius: 999,
            background: tokens.accent,
            boxShadow: `0 0 8px ${hexToRgba(tokens.accent, 0.8)}`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Chrome Y2K Capsule: 4-point sparkle star ornament */}
      {isChrome && !hasZeroPad && (
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          style={{ position: 'absolute', top: 14, right: 18, pointerEvents: 'none', zIndex: 2 }}
        >
          <path
            d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
            fill={tokens.accent}
            opacity="0.85"
          />
        </svg>
      )}

      {/* Bauhaus Poster: crisp geometric triad corner mark */}
      {isBauhaus && !hasZeroPad && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 14,
            right: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 999, background: tokens.accent }} />
          <span style={{ width: 10, height: 10, background: tokens.fg }} />
        </div>
      )}

      {/* Bloomberg Terminal: razor-sharp top ticker micro-strip */}
      {isBloomberg && !hasZeroPad && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: tokens.accent,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Risograph Zine: translucent masking-tape tab at top-center */}
      {isRiso && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -4,
            left: '50%',
            width: 84,
            height: 16,
            transform: 'translateX(-50%) rotate(-1.5deg)',
            background: hexToRgba(tokens.accent, 0.32),
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Apple / Linear / Chrome / Anime subtle top specular glass reflection */}
      {!hardEdge && !isEditorial && !isOil && !isCuphead && !isMucha && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            borderRadius: borderRadiusCss,
            background: tokens.isDark
              ? 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, transparent 32%)'
              : 'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, transparent 38%)',
          }}
        />
      )}

      {/* Deterministic BorderBeam (enabled on sleek non-hard-edge cards) */}
      {beam && !hardEdge && (
        <BorderBeam speed={beamSpeed} radius={effectiveRadius} />
      )}

      {/* Content slot */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          padding: isRetroOs && !hasZeroPad ? padding : undefined,
          transform: isPersona ? 'skewX(2.5deg)' : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
