import type React from 'react';
import catalogJson from './catalog.json';
import {
  AuroraMeshCanvas,
  SilverGridCanvas,
  SpectrumPulseCanvas,
  PixelDioramaCanvas,
  ArtworkMotionBackdrop,
  PhysicalInkBackdrop,
  OilImpastoBackdrop,
} from './backdrops';
import {
  HeroKineticTitle,
  HookQuestionPop,
  HookLockscreenFlood,
  HookAppleTitanium,
  HookWarningTape,
  UiBentoMetrics,
  UiCompareVs,
  UiStepTimeline,
  UiSpotlightList,
  UiFloatingDock,
  UiCodeTerminal,
  UiEditorialQuote,
  UiGlassFeatureStack,
  DataBigCounter,
  DataBarChart,
  DataRadialGauge,
  DataPriceSlash,
  DataKpiBadges,
  DataRankRace,
  MockChatStream,
  MockPhoneApp,
  MockOsWindows,
  MockSearchReveal,
  MockDanmuComments,
  MockDynamicIsland,
  FxSlamStamp,
  FxHpBossBar,
  FxHighlighterQuote,
  OutroCtaCard,
  OutroRecapChecklist,
} from './scenes';

export type SceneCategory = 'hook' | 'card' | 'data' | 'mockup' | 'fx';

export interface SceneFieldSchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'boolean' | 'color' | 'json';
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export interface SceneCatalogEntry {
  type: string;
  name: string;
  category: SceneCategory;
  categoryLabel: string;
  sourceLib: string;
  description: string;
  tags: string[];
  defaultThemeRole: 'primary' | 'accent' | 'secondary';
  defaultBackdrop?: string;
  defaultBeats: number;
  defaultProps: Record<string, any>;
  fields: SceneFieldSchema[];
  component: React.ComponentType<any>;
}

export interface BackdropCatalogEntry {
  id: string;
  name: string;
  description: string;
  tags: string[];
  defaultProps?: Record<string, any>;
  component: React.ComponentType<any>;
}

/**
 * Direct type -> React component map for all 30 deterministic Douyin Video UI scenes.
 */
export const SCENE_MAP: Record<string, React.ComponentType<any>> = {
  // Hook (5)
  'hero-kinetic-title': HeroKineticTitle,
  'hook-question-pop': HookQuestionPop,
  'hook-lockscreen-flood': HookLockscreenFlood,
  'hook-apple-titanium': HookAppleTitanium,
  'hook-warning-tape': HookWarningTape,
  // Card (8)
  'ui-bento-metrics': UiBentoMetrics,
  'ui-compare-vs': UiCompareVs,
  'ui-step-timeline': UiStepTimeline,
  'ui-spotlight-list': UiSpotlightList,
  'ui-floating-dock': UiFloatingDock,
  'ui-code-terminal': UiCodeTerminal,
  'ui-editorial-quote': UiEditorialQuote,
  'ui-glass-feature-stack': UiGlassFeatureStack,
  // Data (6)
  'data-big-counter': DataBigCounter,
  'data-bar-chart': DataBarChart,
  'data-radial-gauge': DataRadialGauge,
  'data-price-slash': DataPriceSlash,
  'data-kpi-badges': DataKpiBadges,
  'data-rank-race': DataRankRace,
  // Mockup (6)
  'mock-chat-stream': MockChatStream,
  'mock-phone-app': MockPhoneApp,
  'mock-os-windows': MockOsWindows,
  'mock-search-reveal': MockSearchReveal,
  'mock-danmu-comments': MockDanmuComments,
  'mock-dynamic-island': MockDynamicIsland,
  // FX & Outro (5)
  'fx-slam-stamp': FxSlamStamp,
  'fx-hp-boss-bar': FxHpBossBar,
  'fx-highlighter-quote': FxHighlighterQuote,
  'outro-cta-card': OutroCtaCard,
  'outro-recap-checklist': OutroRecapChecklist,
};

/**
 * Direct id -> React component map for all 7 L0 60fps deterministic backdrops.
 */
export const BACKDROP_MAP: Record<string, React.ComponentType<any>> = {
  'aurora-mesh-canvas': AuroraMeshCanvas,
  'silver-grid-canvas': SilverGridCanvas,
  'spectrum-pulse-canvas': SpectrumPulseCanvas,
  'pixel-diorama-canvas': PixelDioramaCanvas,
  'artwork-scroll-canvas': ArtworkMotionBackdrop,
  'physical-ink-canvas': PhysicalInkBackdrop,
  'oil-impasto-canvas': OilImpastoBackdrop,
};

/**
 * Full scene catalog combining catalog.json metadata with live React components.
 */
export const SCENE_CATALOG: SceneCatalogEntry[] = (catalogJson.scenes as any[]).map(
  (meta) => ({
    ...meta,
    component: SCENE_MAP[meta.type] ?? HeroKineticTitle,
  })
);

export const SCENE_BY_TYPE: Record<string, SceneCatalogEntry> = Object.fromEntries(
  SCENE_CATALOG.map((entry) => [entry.type, entry])
);

export const BACKDROP_CATALOG: BackdropCatalogEntry[] = (catalogJson.backdrops as any[]).map(
  (meta) => ({
    ...meta,
    component: BACKDROP_MAP[meta.id] ?? AuroraMeshCanvas,
  })
);

export const BACKDROP_BY_ID: Record<string, BackdropCatalogEntry> = Object.fromEntries(
  BACKDROP_CATALOG.map((entry) => [entry.id, entry])
);
