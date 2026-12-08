import React from 'react';
import styleKitsRaw from '@assets/style-kits.json';
import uiStylesRaw from '@assets/ui-styles.json';
import { DEFAULT_STYLE_TOKENS, StyleTokensProvider } from './clock';
import type {
  ResolvedStyleTokens,
  StyleKit,
  ThemeRole,
  UiStyleItem,
} from './types';

export const BUNDLED_STYLE_KITS: StyleKit[] = (styleKitsRaw as { items?: StyleKit[] }).items ?? [];
export const BUNDLED_UI_STYLES: UiStyleItem[] = (uiStylesRaw as { items?: UiStyleItem[] }).items ?? [];

function hexToRgba(color: string, alpha: number): string {
  if (!color) return `rgba(0, 113, 227, ${alpha})`;
  const trimmed = color.trim();
  if (trimmed.startsWith('rgba(') || trimmed.startsWith('rgb(')) {
    const nums = trimmed.match(/[\d.]+/g);
    if (nums && nums.length >= 3) {
      return `rgba(${nums[0]}, ${nums[1]}, ${nums[2]}, ${alpha})`;
    }
  }
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
    }
  }
  return `rgba(0, 113, 227, ${alpha})`;
}

export function findStyleKit(
  styleKitId: string | undefined,
  kits: StyleKit[] = BUNDLED_STYLE_KITS
): StyleKit | undefined {
  if (!kits.length) return undefined;
  return kits.find((k) => k.id === styleKitId) ?? kits[0];
}

export function findUiStyle(
  uiStyleId: string | undefined,
  styles: UiStyleItem[] = BUNDLED_UI_STYLES
): UiStyleItem | undefined {
  if (!styles.length) return undefined;
  return styles.find((s) => s.id === uiStyleId) ?? styles[0];
}

export function inferUiArchetype(uiStyle: UiStyleItem | undefined): string {
  if (!uiStyle) return 'apple-bento-glass';
  if (uiStyle.uiArchetype) return uiStyle.uiArchetype;
  const p = String(uiStyle.tokens?.pattern || '').toLowerCase();
  const v = String(uiStyle.cardVariant || '').toLowerCase();
  const id = String(uiStyle.id || '').toLowerCase();

  if (p === 'persona-slash' || id.includes('persona') || id.includes('valorant') || id.includes('zzz') || id.includes('akira')) return 'persona-jagged-ui';
  if (p === 'cyber-hud' || id.includes('cyberpunk') || id.includes('arknights') || id.includes('nier')) return 'cyber-chamfer-hud';
  if (p === 'ukiyo-wave' || id.includes('hokusai') || id.includes('hiroshige')) return 'ukiyo-cartouche';
  if (p === 'ink-wash' || p === 'porcelain') return 'ink-scroll';
  if (p === 'oil-swirl') return 'oil-impasto-frame';
  if (p === 'gold-foil' || p === 'lacquer-pearl' || p === 'stained-glass') return 'klimt-mosaic-frame';
  if (id.includes('mucha') || id.includes('art-nouveau')) return 'mucha-arch-poster';
  if (p === 'mondrian-grid') return 'mondrian-grid-ui';
  if (p === 'bauhaus-geo') return 'bauhaus-poster';
  if (p === 'pop-dots' || p === 'cel-comic') return 'pop-comic-panel';
  if (v.includes('brutal') || p === 'brutal-concrete') return 'basquiat-neo-brutal';
  if (p === 'zen-horizon') return 'rothko-colorfield';
  if (p === 'anime-sky' || p === 'film-grain') return 'anime-cinema-hud';
  if (p === 'chrome-liquid' || p === 'vapor-grid') return 'chrome-y2k-capsule';
  if (p === 'pixel-grid' || v.includes('pixel-arcade') || id.includes('octopath')) return 'octopath-rpg-plaque';
  if (p === 'art-deco') return 'art-deco-ziggurat';
  if (p === 'risograph' || p === 'cyanotype' || p === 'woodcut') return 'risograph-zine';
  if (p === 'dot-matrix') return 'nothing-dotmatrix';
  if (p === 'origami') return 'monument-iso-card';
  if (v.includes('pixel-mac') || id.includes('win95') || id.includes('macos-classic')) return 'retro-os-window';
  if (id.includes('bloomberg')) return 'bloomberg-terminal';
  if (p === 'aurora' || id.includes('linear')) return 'linear-command-palette';
  if (p === 'editorial-lines' || p === 'paper-grain' || p === 'hairline-grid') return 'editorial-magazine';
  return 'apple-bento-glass';
}

export function extractDirectUiStyleId(styleKitId: string | undefined): string | null {
  if (!styleKitId) return null;
  if (styleKitId.startsWith('style:')) return styleKitId.slice('style:'.length);
  if (styleKitId.startsWith('ui-')) return styleKitId;
  return null;
}

export function resolveStyleTokens(params: {
  styleKitId?: string;
  role?: ThemeRole;
  uiStyleIdOverride?: string;
  styleKits?: StyleKit[];
  uiStyles?: UiStyleItem[];
}): ResolvedStyleTokens {
  const role: ThemeRole = params.role ?? 'primary';
  const kits = params.styleKits?.length ? params.styleKits : BUNDLED_STYLE_KITS;
  const styles = params.uiStyles?.length ? params.uiStyles : BUNDLED_UI_STYLES;

  let targetUiStyleId = params.uiStyleIdOverride;

  if (!targetUiStyleId) {
    const directId = extractDirectUiStyleId(params.styleKitId);
    if (directId && styles.some((s) => s.id === directId)) {
      targetUiStyleId = directId;
    } else {
      const kit = findStyleKit(params.styleKitId, kits);
      if (kit) {
        const exactRole = kit.roles.find((r) => r.role === role);
        const fallbackRole =
          exactRole ??
          kit.roles.find((r) => r.role === 'primary') ??
          kit.roles[0];
        targetUiStyleId = fallbackRole?.uiStyleId;
      }
    }
  }

  const uiStyle = findUiStyle(targetUiStyleId, styles);
  if (!uiStyle || !uiStyle.tokens) {
    return { ...DEFAULT_STYLE_TOKENS, role };
  }

  const t = uiStyle.tokens;
  const isDark = t.mode === 'dark';
  const radiusNum = typeof t.radius === 'number' ? t.radius : parseFloat(String(t.radius)) || 16;
  const uiArchetype = inferUiArchetype(uiStyle);

  return {
    role,
    uiStyleId: uiStyle.id,
    isDark,
    bg: t.bg || (isDark ? '#0B0D12' : '#F5F5F7'),
    surface: t.surface || (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.82)'),
    surfaceElevated: t.surfaceSolid || (isDark ? '#161922' : '#FFFFFF'),
    fg: t.text || (isDark ? '#F8FAFC' : '#1D1D1F'),
    muted: t.textMuted || (isDark ? '#94A3B8' : '#6E6E73'),
    accent: t.accent || '#0071E3',
    accentSoft: hexToRgba(t.accent || '#0071E3', isDark ? 0.2 : 0.12),
    border: t.border || (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'),
    radius: radiusNum,
    shadow: t.shadow || (isDark ? '0 18px 42px rgba(0,0,0,0.45)' : '0 18px 42px rgba(15,23,42,0.08)'),
    fontDisplay:
      t.fontHeading ||
      "'SF Pro Display', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif",
    fontMono: t.fontMono || "'SF Mono', ui-monospace, SFMono-Regular, monospace",
    uiArchetype,
    designSpec: uiStyle.designSpec,
    pattern: t.pattern,
    accent2: t.accent2,
    borderWidth: t.borderWidth,
    shadowOffset: t.shadowOffset,
  };
}

export function tokensToCssVars(tokens: ResolvedStyleTokens): React.CSSProperties {
  return {
    ['--vs-bg' as string]: tokens.bg,
    ['--vs-surface' as string]: tokens.surface,
    ['--vs-surface-elevated' as string]: tokens.surfaceElevated,
    ['--vs-fg' as string]: tokens.fg,
    ['--vs-muted' as string]: tokens.muted,
    ['--vs-accent' as string]: tokens.accent,
    ['--vs-accent-soft' as string]: tokens.accentSoft,
    ['--vs-accent2' as string]: tokens.accent2 || tokens.accent,
    ['--vs-border' as string]: tokens.border,
    ['--vs-border-width' as string]: `${tokens.borderWidth ?? 1}px`,
    ['--vs-radius' as string]: `${tokens.radius}px`,
    ['--vs-shadow' as string]: tokens.shadow,
    ['--vs-font-display' as string]: tokens.fontDisplay,
    ['--vs-font-mono' as string]: tokens.fontMono,
    ['--vs-archetype' as string]: tokens.uiArchetype || 'apple-bento-glass',
    ['--vs-micro-motif' as string]: tokens.designSpec?.microMotif || '',
    backgroundColor: tokens.bg,
    color: tokens.fg,
    fontFamily: tokens.fontDisplay,
  };
}

export interface SceneThemeSurfaceProps {
  tokens: ResolvedStyleTokens;
  transparent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function SceneThemeSurface({
  tokens,
  transparent = false,
  className = '',
  children,
}: SceneThemeSurfaceProps) {
  const vars = tokensToCssVars(tokens);
  if (transparent) {
    vars.backgroundColor = 'transparent';
  }
  return (
    <StyleTokensProvider value={tokens}>
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={vars}
        data-theme-role={tokens.role}
        data-ui-style={tokens.uiStyleId}
        data-ui-archetype={tokens.uiArchetype || 'apple-bento-glass'}
        data-micro-motif={tokens.designSpec?.microMotif || ''}
        data-dark={tokens.isDark ? 'true' : 'false'}
      >
        {children}
      </div>
    </StyleTokensProvider>
  );
}
