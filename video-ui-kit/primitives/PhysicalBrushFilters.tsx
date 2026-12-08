import React from 'react';
import type { UiArchetype } from './archetype';

export const PHYSICAL_FILTER_IDS = {
  inkBleed: 'vs-filter-ink-bleed',
  dryFeibai: 'vs-filter-dry-feibai',
  watercolorEdge: 'vs-filter-watercolor-edge',
  oilImpasto: 'vs-filter-oil-impasto',
  woodcutEtch: 'vs-filter-woodcut-etch',
} as const;

export type PhysicalFilterId =
  (typeof PHYSICAL_FILTER_IDS)[keyof typeof PHYSICAL_FILTER_IDS];

/**
 * Determine the matching physical media SVG filter for a given `uiArchetype` & `microMotif`.
 * Returns `null` for sleek digital/Apple/Linear/tech UIs so they stay razor-sharp and unfiltered.
 */
export function resolvePhysicalFilterId(
  archetype: UiArchetype,
  microMotif = ''
): PhysicalFilterId | null {
  const m = microMotif.toLowerCase();

  if (
    m.includes('lilies') ||
    m.includes('watercolor') ||
    m.includes('mineral') ||
    m.includes('splash')
  ) {
    return PHYSICAL_FILTER_IDS.watercolorEdge;
  }

  switch (archetype) {
    case 'ink-scroll':
      return m.includes('feibai') || m.includes('galloping') || m.includes('dry')
        ? PHYSICAL_FILTER_IDS.dryFeibai
        : PHYSICAL_FILTER_IDS.inkBleed;
    case 'ukiyo-cartouche':
    case 'risograph-zine':
    case 'cuphead-vintage-card':
      return PHYSICAL_FILTER_IDS.woodcutEtch;
    case 'oil-impasto-frame':
      return PHYSICAL_FILTER_IDS.oilImpasto;
    case 'basquiat-neo-brutal':
      return PHYSICAL_FILTER_IDS.dryFeibai;
    case 'rothko-colorfield':
      return m.includes('watercolor') ? PHYSICAL_FILTER_IDS.watercolorEdge : null;
    default:
      return null;
  }
}

/**
 * Deterministic, zero-dependency SVG Physical Media `<filter>` definitions.
 * Mounted inside `StageShell` so any DOM card border, brush stroke, seal, or calligraphy
 * element can reference `filter: url(#vs-filter-...)` with 100% frame-exact reproducibility.
 *
 * Included filters:
 *  - `#vs-filter-ink-bleed`: 生宣洇墨毛边 (Xuan-paper capillary fingered ink diffusion)
 *  - `#vs-filter-dry-feibai`: 枯笔飞白断墨 (split-tip dry-brush streaks & fiber breaks)
 *  - `#vs-filter-watercolor-edge`: 水彩水渍积边 (wet-edge pigment pooling backrun)
 *  - `#vs-filter-oil-impasto`: 油画厚涂高光 (3D impasto ridge specular lighting & canvas weave)
 *  - `#vs-filter-woodcut-etch`: 木刻/铜版手雕边缘 (chiseled carved blockprint roughness)
 */
export const PhysicalBrushFilters: React.FC = () => {
  return (
    <svg
      id="vs-physical-brush-filters"
      aria-hidden="true"
      width="0"
      height="0"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        {/* 1. Raw Xuan-Paper Ink Bleed (生宣洇墨毛边) */}
        <filter
          id={PHYSICAL_FILTER_IDS.inkBleed}
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.032 0.048"
            numOctaves="4"
            seed="17"
            result="paperNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="paperNoise"
            scale="4.6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="inkCore"
          />
          <feGaussianBlur in="inkCore" stdDeviation="1.35" result="bleedBlur" />
          <feColorMatrix
            in="bleedBlur"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.42 0"
            result="softHalo"
          />
          <feMerge>
            <feMergeNode in="softHalo" />
            <feMergeNode in="inkCore" />
          </feMerge>
        </filter>

        {/* 2. Split-Tip Dry-Brush Feibai (枯笔飞白断墨) */}
        <filter
          id={PHYSICAL_FILTER_IDS.dryFeibai}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.016 0.24"
            numOctaves="3"
            seed="42"
            result="bristleNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="bristleNoise"
            scale="5.4"
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
          {/* Threshold alpha channel of directional bristle streaks to carve dry paper gaps */}
          <feColorMatrix
            in="bristleNoise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3.2 -0.62"
            result="feibaiMask"
          />
          <feComposite
            in="displaced"
            in2="feibaiMask"
            operator="in"
            result="erodedStroke"
          />
          <feMerge>
            <feMergeNode in="erodedStroke" />
            <feMergeNode in="displaced" />
          </feMerge>
        </filter>

        {/* 3. Wet-Edge Watercolor Pigment Pooling (水彩水渍积边) */}
        <filter
          id={PHYSICAL_FILTER_IDS.watercolorEdge}
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.022 0.026"
            numOctaves="4"
            seed="29"
            result="waterNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="waterNoise"
            scale="5.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="wetShape"
          />
          <feMorphology
            in="wetShape"
            operator="erode"
            radius="2.4"
            result="innerPool"
          />
          <feComposite
            in="wetShape"
            in2="innerPool"
            operator="out"
            result="outerRim"
          />
          <feGaussianBlur in="outerRim" stdDeviation="0.9" result="softRim" />
          <feColorMatrix
            in="softRim"
            type="matrix"
            values="0.72 0 0 0 0  0 0.72 0 0 0  0 0 0.72 0 0  0 0 0 0.85 0"
            result="darkPigmentRim"
          />
          <feGaussianBlur in="wetShape" stdDeviation="0.6" result="dilutedBody" />
          <feMerge>
            <feMergeNode in="dilutedBody" />
            <feMergeNode in="darkPigmentRim" />
          </feMerge>
        </filter>

        {/* 4. 3D Oil Impasto Ridge Specular Bump (油画厚涂高光与画布纹) */}
        <filter
          id={PHYSICAL_FILTER_IDS.oilImpasto}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.038 0.13"
            numOctaves="4"
            seed="63"
            result="impastoTex"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="impastoTex"
            scale="3.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="paintedEdge"
          />
          <feSpecularLighting
            in="impastoTex"
            surfaceScale="3.4"
            specularConstant="0.72"
            specularExponent="22"
            lightingColor="#FFF9EB"
            result="ridgeSpec"
          >
            <feDistantLight azimuth="225" elevation="52" />
          </feSpecularLighting>
          <feComposite
            in="ridgeSpec"
            in2="paintedEdge"
            operator="in"
            result="clippedSpec"
          />
          <feColorMatrix
            in="clippedSpec"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.34 0"
            result="softSpec"
          />
          <feComposite
            in="paintedEdge"
            in2="softSpec"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.65"
            k4="0"
          />
        </filter>

        {/* 5. Hand-Carved Woodblock / Copperplate Etch (木刻/铜版手雕刀痕) */}
        <filter
          id={PHYSICAL_FILTER_IDS.woodcutEtch}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="turbulence"
            baseFrequency="0.068 0.042"
            numOctaves="3"
            seed="91"
            result="gougeNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="gougeNoise"
            scale="3.8"
            xChannelSelector="R"
            yChannelSelector="G"
            result="carved"
          />
          <feComponentTransfer in="carved">
            <feFuncA type="linear" slope="1.28" intercept="-0.12" />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
  );
};

export interface PhysicalMediaFrameProps {
  archetype: UiArchetype;
  microMotif?: string;
  strokeColor: string;
  accentColor: string;
  isDark?: boolean;
}

/**
 * Multi-bristle SVG brush / woodblock / impasto / hand-sketched card perimeter frame
 * backed by `#vs-filter-*` physical SVG filters. Replaces sterile rectangular CSS borders
 * for organic painting & printmaking archetypes while leaving Apple/Linear UIs untouched.
 */
export const PhysicalMediaFrame: React.FC<PhysicalMediaFrameProps> = ({
  archetype,
  microMotif = '',
  strokeColor,
  accentColor,
  isDark = false,
}) => {
  const filterId = resolvePhysicalFilterId(archetype, microMotif);
  if (!filterId) return null;

  if (archetype === 'ink-scroll') {
    return (
      <>
        {/* Subtle Xuan-paper wet-edge perimeter wash (水墨晕染底边) */}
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
            filter: `url(#${PHYSICAL_FILTER_IDS.watercolorEdge})`,
            opacity: isDark ? 0.34 : 0.22,
          }}
        >
          <rect
            x="1.5"
            y="1.5"
            width="97"
            height="97"
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Multi-bristle split-tip dry-brush feibai calligraphic frame (枯笔飞白主笔框) */}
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
            filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})`,
          }}
        >
          {/* Primary bold brush edges with organic hand-brushed curvature */}
          <path
            d="M 1.2 1.8 Q 34 0.8 68 1.6 T 98.8 1.4"
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.86"
          />
          <path
            d="M 98.6 1.4 Q 99.3 36 98.4 70 T 98.9 98.6"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.76"
          />
          <path
            d="M 98.8 98.4 Q 62 99.4 30 98.3 T 1.4 98.8"
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.88"
          />
          <path
            d="M 1.5 98.5 Q 0.7 64 1.7 32 T 1.2 1.8"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.7"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.78"
          />
          {/* Parallel split-tip dry-brush feibai hairlines (飞白分叉细毛) */}
          <path
            d="M 4 3.4 Q 46 2.8 94 3.6"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.15"
            strokeDasharray="18 5 9 4 24 6"
            vectorEffect="non-scaling-stroke"
            opacity="0.48"
          />
          <path
            d="M 6 96.6 Q 52 97.3 95 96.4"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.2"
            strokeDasharray="22 6 8 5 16 4"
            vectorEffect="non-scaling-stroke"
            opacity="0.5"
          />
          <path
            d="M 3.4 6 Q 2.9 50 3.6 93"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.05"
            strokeDasharray="14 6 19 4"
            vectorEffect="non-scaling-stroke"
            opacity="0.4"
          />
          <path
            d="M 96.6 7 Q 97.2 52 96.4 92"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.05"
            strokeDasharray="16 5 12 6"
            vectorEffect="non-scaling-stroke"
            opacity="0.4"
          />
        </svg>
      </>
    );
  }

  if (archetype === 'ukiyo-cartouche') {
    return (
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
          filter: `url(#${PHYSICAL_FILTER_IDS.woodcutEtch})`,
        }}
      >
        <rect
          x="1.2"
          y="1.2"
          width="97.6"
          height="97.6"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.4"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="3.6"
          y="3.6"
          width="92.8"
          height="92.8"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.35"
          vectorEffect="non-scaling-stroke"
          opacity="0.72"
        />
      </svg>
    );
  }

  if (archetype === 'oil-impasto-frame') {
    return (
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
          filter: `url(#${PHYSICAL_FILTER_IDS.oilImpasto})`,
        }}
      >
        {/* Dark impasto paint underside shadow */}
        <rect
          x="1.6"
          y="1.8"
          width="96.8"
          height="96.8"
          fill="none"
          stroke="rgba(12,10,8,0.48)"
          strokeWidth="6.5"
          vectorEffect="non-scaling-stroke"
        />
        {/* Thick impasto painted rim */}
        <rect
          x="1.2"
          y="1.2"
          width="97.6"
          height="97.6"
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.8"
          vectorEffect="non-scaling-stroke"
        />
        {/* Inner palette-knife accent ridge highlight */}
        <rect
          x="3.2"
          y="3.2"
          width="93.6"
          height="93.6"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.8"
          strokeDasharray="28 6 18 4"
          vectorEffect="non-scaling-stroke"
          opacity="0.72"
        />
      </svg>
    );
  }

  // `risograph-zine` / `basquiat-neo-brutal` / `cuphead-vintage-card`: Rough.js-style double-pass etched hand-drawn ink outline
  return (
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
        filter: `url(#${filterId})`,
      }}
    >
      <path
        d="M 1.2 1.5 L 98.9 1.1 L 98.5 98.7 L 1.4 98.4 Z"
        fill="none"
        stroke={strokeColor}
        strokeWidth="3.4"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M 2.1 2.4 L 98.1 2.0 L 97.9 97.8 L 2.2 97.6 Z"
        fill="none"
        stroke={accentColor}
        strokeWidth="1.4"
        strokeDasharray="20 6 12 4"
        vectorEffect="non-scaling-stroke"
        opacity="0.58"
      />
    </svg>
  );
};

export interface ErodedVermilionSealProps {
  char?: string;
  size?: number;
  style?: React.CSSProperties;
}

/**
 * Hand-carved jagged stone vermilion seal (`朱砂印`) with micro stone-chip edge cutouts,
 * Xuan-paper speckle voids, and `#vs-filter-woodcut-etch` filter (NEVER a sterile red square!).
 */
export const ErodedVermilionSeal: React.FC<ErodedVermilionSealProps> = ({
  char = '印',
  size = 34,
  style,
}) => {
  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        filter: `url(#${PHYSICAL_FILTER_IDS.woodcutEtch})`,
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Jagged hand-carved stone stamp silhouette */}
        <path
          d="M 3 4 L 14 2.8 L 16 4.2 L 32.5 3.2 L 33.4 17 L 31.8 19 L 33 32.8 L 21 33.5 L 18 32 L 3.4 33.2 L 2.6 21 L 4 18 Z"
          fill="#C23626"
        />
        {/* Inner stone relief line */}
        <rect
          x="5.5"
          y="5.5"
          width="25"
          height="25"
          fill="none"
          stroke="#F8EFE2"
          strokeWidth="1.2"
          strokeDasharray="11 2 8 1.5"
          opacity="0.82"
        />
        {/* Tiny paper grain speckle voids where cinnabar ink skipped stone */}
        <circle cx="9" cy="8" r="0.9" fill="#F4EFE4" opacity="0.7" />
        <circle cx="28" cy="11" r="1.1" fill="#F4EFE4" opacity="0.6" />
        <circle cx="11" cy="28" r="0.85" fill="#F4EFE4" opacity="0.65" />
        <circle cx="26" cy="27" r="1.0" fill="#F4EFE4" opacity="0.55" />
      </svg>
      <span
        style={{
          position: 'relative',
          zIndex: 1,
          color: '#FDF7EE',
          fontSize: Math.round(size * 0.52),
          fontWeight: 900,
          lineHeight: 1,
          fontFamily: "'Songti SC', 'Kaiti SC', Georgia, serif",
          transform: 'rotate(-2deg)',
        }}
      >
        {char}
      </span>
    </div>
  );
};

