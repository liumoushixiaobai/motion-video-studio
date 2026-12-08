import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { hexToRgba, isHardEdgeStyle } from './math';
import {
  resolveUiArchetype,
  resolveMicroMotif,
  getDesignSpec,
} from './archetype';
import {
  ErodedVermilionSeal,
  PHYSICAL_FILTER_IDS,
  PhysicalBrushFilters,
  resolvePhysicalFilterId,
} from './PhysicalBrushFilters';

export interface StageShellProps {
  uiId?: string;
  eyebrow?: string;
  badge?: string;
  align?: 'center' | 'start';
  maxWidth?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Responsive Douyin 9:16 (1080×1920) & Landscape 16:9 safe-zone layout wrapper.
 * Adapts stage frame ornaments, tactile micro-motifs, and header grammar dynamically
 * to `tokens.uiArchetype` & `tokens.designSpec.microMotif`.
 */
export const StageShell: React.FC<StageShellProps> = ({
  uiId,
  eyebrow,
  badge,
  align = 'center',
  maxWidth,
  className,
  style,
  children,
}) => {
  const { width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const archetype = resolveUiArchetype(tokens);
  const microMotif = resolveMicroMotif(tokens, archetype);
  const designSpec = getDesignSpec(tokens);

  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);

  const isCyber = archetype === 'cyber-chamfer-hud';
  const isPersona = archetype === 'persona-jagged-ui';
  const isOctopath = archetype === 'octopath-rpg-plaque';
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
  const isEditorial = archetype === 'editorial-magazine';
  const isSouls = archetype === 'souls-epic-banner';
  const isBloomberg = archetype === 'bloomberg-terminal';
  const isAnime = archetype === 'anime-cinema-hud';
  const isOil = archetype === 'oil-impasto-frame';
  const isLeica = microMotif.includes('leica') || microMotif.includes('red-dot');
  const isRain = microMotif.includes('rain') || microMotif.includes('bridge');
  const isStardew = microMotif.includes('stardew') || microMotif.includes('wood');
  const physicalFilterId = resolvePhysicalFilterId(archetype, microMotif);

  const padTop = isLandscape ? 72 : 176;
  const padBottom = isLandscape ? 72 : 340;
  const padLeft = isLandscape ? 96 : 72;
  const padRight = isLandscape ? 96 : 72;

  const sharpHeader =
    hardEdge ||
    isCyber ||
    isPersona ||
    isOctopath ||
    isMondrian ||
    isBauhaus ||
    isUkiyo ||
    isInk ||
    isArtDeco ||
    isKlimt ||
    isRetroOs ||
    isBrutal ||
    isPop ||
    isBloomberg;

  const pillRadius = sharpHeader ? 0 : isHardware || isNothing ? 8 : 999;

  return (
    <div
      data-ui-id={uiId}
      data-ui-archetype={archetype}
      data-micro-motif={microMotif}
      data-physical-filter={physicalFilterId ?? undefined}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: align === 'start' ? 'flex-start' : 'center',
        alignItems: 'center',
        paddingTop: padTop,
        paddingBottom: padBottom,
        paddingLeft: padLeft,
        paddingRight: padRight,
        fontFamily: tokens.fontDisplay,
        color: tokens.fg,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Deterministic SVG Physical Media Filter Definitions (ink bleed / dry feibai / watercolor / impasto / woodcut) */}
      <PhysicalBrushFilters />

      {/* Archetype & Micro-Motif Stage Frame Ornaments */}
      {isCyber && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: isLandscape ? 28 : 42,
            pointerEvents: 'none',
          }}
        >
          {[
            { top: 0, left: 0, borderTop: `2.5px solid ${tokens.accent}`, borderLeft: `2.5px solid ${tokens.accent}` },
            { top: 0, right: 0, borderTop: `2.5px solid ${tokens.accent}`, borderRight: `2.5px solid ${tokens.accent}` },
            { bottom: 0, left: 0, borderBottom: `2.5px solid ${tokens.accent}`, borderLeft: `2.5px solid ${tokens.accent}` },
            { bottom: 0, right: 0, borderBottom: `2.5px solid ${tokens.accent}`, borderRight: `2.5px solid ${tokens.accent}` },
          ].map((corner, i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                width: 34,
                height: 34,
                opacity: 0.78,
                ...corner,
              }}
            />
          ))}
        </div>
      )}

      {(isUkiyo || isInk) && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: isLandscape ? 24 : 36,
            width: isLandscape ? 'calc(100% - 48px)' : 'calc(100% - 72px)',
            height: isLandscape ? 'calc(100% - 48px)' : 'calc(100% - 72px)',
            pointerEvents: 'none',
            filter: `url(#${isInk ? PHYSICAL_FILTER_IDS.dryFeibai : PHYSICAL_FILTER_IDS.woodcutEtch})`,
          }}
        >
          <rect
            x="0.8"
            y="0.8"
            width="98.4"
            height="98.4"
            fill="none"
            stroke={hexToRgba(tokens.border, 0.62)}
            strokeWidth="2.4"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="2.2"
            y="2.2"
            width="95.6"
            height="95.6"
            fill="none"
            stroke={hexToRgba(tokens.border, 0.32)}
            strokeWidth="1.1"
            strokeDasharray={isInk ? '24 6 14 5' : undefined}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {isOil && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: isLandscape ? 24 : 36,
            width: isLandscape ? 'calc(100% - 48px)' : 'calc(100% - 72px)',
            height: isLandscape ? 'calc(100% - 48px)' : 'calc(100% - 72px)',
            pointerEvents: 'none',
            filter: `url(#${PHYSICAL_FILTER_IDS.oilImpasto})`,
          }}
        >
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            fill="none"
            stroke={hexToRgba(tokens.accent, 0.45)}
            strokeWidth="3.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {isRain && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.08,
            backgroundImage: `repeating-linear-gradient(-74deg, ${tokens.fg} 0px, ${tokens.fg} 1px, transparent 1px, transparent 22px)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {(isArtDeco || isKlimt || (isOctopath && !isStardew)) && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: isLandscape ? 24 : 36,
            border: `1.5px solid ${hexToRgba(tokens.accent, 0.45)}`,
            boxShadow: `inset 0 0 0 8px transparent, inset 0 0 0 9px ${hexToRgba(tokens.accent, 0.25)}`,
            pointerEvents: 'none',
          }}
        />
      )}

      {isMondrian && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            border: '6px solid #09090B',
            pointerEvents: 'none',
          }}
        />
      )}

      {isAnime && (
        <>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: isLandscape ? 32 : 52,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.42), transparent)',
              pointerEvents: 'none',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: isLandscape ? 32 : 52,
              background: 'linear-gradient(0deg, rgba(0,0,0,0.42), transparent)',
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: maxWidth ?? (isLandscape ? 1360 : 936),
          display: 'flex',
          flexDirection: 'column',
          gap: isLandscape ? 24 : 32,
        }}
      >
        {(eyebrow || badge) && (
          <div
            data-ui-id={uiId ? `${uiId}-header-pill` : 'scene-eyebrow'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              paddingBottom: isEditorial || isSouls || isBloomberg ? 14 : 0,
              borderBottom: isEditorial
                ? `1.5px solid ${tokens.border}`
                : isSouls
                  ? `1px solid ${hexToRgba(tokens.accent, 0.45)}`
                  : isBloomberg
                    ? `1.5px solid ${tokens.accent}`
                    : undefined,
            }}
          >
            {eyebrow ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: isEditorial ? '4px 0' : '10px 20px',
                  borderRadius: pillRadius,
                  background: isEditorial
                    ? 'transparent'
                    : isPersona || isBrutal
                      ? tokens.accent
                      : isRetroOs
                        ? tokens.surfaceElevated
                        : tokens.accentSoft,
                  border: isEditorial
                    ? 'none'
                    : isPersona || isBrutal || isPop || isMondrian || isBauhaus
                      ? `2.5px solid ${tokens.isDark ? '#FFFFFF' : '#09090B'}`
                      : isRetroOs
                        ? '2px solid #141414'
                        : `1px solid ${tokens.border}`,
                  boxShadow:
                    isPersona || isBrutal || isPop
                      ? `4px 4px 0px ${tokens.isDark ? '#000000' : '#09090B'}`
                      : isRetroOs
                        ? 'inset 1.5px 1.5px 0 #FFFFFF, 2px 2px 0 #141414'
                        : undefined,
                  clipPath: isCyber
                    ? 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)'
                    : undefined,
                  transform: isPersona ? 'skewX(-8deg)' : undefined,
                  color: isPersona || isBrutal ? '#FFFFFF' : tokens.accent,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: isSouls ? '0.18em' : '0.06em',
                  textTransform: 'uppercase',
                  fontFamily: tokens.fontMono,
                }}
              >
                {isLeica ? (
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      background: '#E30613',
                      display: 'inline-block',
                      boxShadow: '0 0 6px rgba(227,6,19,0.55)',
                    }}
                  />
                ) : isOctopath || isArtDeco || isSouls ? (
                  <span style={{ fontSize: 18 }}>◆</span>
                ) : isUkiyo || isInk ? (
                  <ErodedVermilionSeal
                    char={designSpec?.previewCaption?.slice(0, 1) || '印'}
                    size={28}
                  />
                ) : (
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: sharpHeader ? 0 : 999,
                      background: isPersona || isBrutal ? '#FFFFFF' : tokens.accent,
                      boxShadow: isHardware || isNothing ? `0 0 8px ${tokens.accent}` : undefined,
                      display: 'inline-block',
                    }}
                  />
                )}
                {eyebrow}
              </span>
            ) : (
              <span />
            )}
            {badge && (
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: isBloomberg ? tokens.accent : tokens.muted,
                  fontFamily: tokens.fontMono,
                  letterSpacing: '0.06em',
                }}
              >
                {isCyber ? `[ ${badge} ]` : badge}
              </span>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
