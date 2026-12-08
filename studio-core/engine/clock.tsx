import React, { createContext, useContext } from 'react';
import type { ResolvedStyleTokens, SceneClockState, UiStyleDesignSpec } from './types';

export type { ResolvedStyleTokens, SceneClockState, UiStyleDesignSpec };

export const DEFAULT_SCENE_CLOCK: SceneClockState = {
  globalT: 0,
  localT: 0,
  duration: 4,
  progress: 0,
  frame: 0,
  localFrame: 0,
  fps: 60,
  bpm: 120,
  beat: 0,
  beatPhase: 0,
  beatPulse: 0,
  energy: 0.5,
  width: 1080,
  height: 1920,
  isExporting: false,
};

export const DEFAULT_STYLE_TOKENS: ResolvedStyleTokens = {
  role: 'primary',
  uiStyleId: 'ui-apple-minimal',
  isDark: false,
  bg: '#F5F5F7',
  surface: 'rgba(255,255,255,0.82)',
  surfaceElevated: '#FFFFFF',
  fg: '#1D1D1F',
  muted: '#6E6E73',
  accent: '#0071E3',
  accentSoft: 'rgba(0,113,227,0.12)',
  border: 'rgba(0,0,0,0.08)',
  radius: 20,
  shadow: '0 18px 42px rgba(15,23,42,0.08)',
  fontDisplay: "'SF Pro Display', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif",
  fontMono: "'SF Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  uiArchetype: 'apple-bento-glass',
  designSpec: {
    containerShape: '20px 液态毛玻璃圆角卡片',
    layoutGrammar: '高留白 2×2 非对称 Bento 网格与顶部焦点',
    ornaments: ['1px 晶体高光描边', '柔和弥散冷灰投影', '灵动岛胶囊标签'],
    typographyRule: 'SF Pro Display 紧凑负字距无衬线排版',
    motionSignature: '平滑阻尼弹簧与微距焦距浮现',
    componentExamples: ['液态玻璃卡片', '灵动岛胶囊', 'Bento 指标格'],
    previewCaption: 'BENTO',
    microMotif: 'apple-island-bento',
    microDetails: [
      '1px 顶部晶体高光内描边与 22px 液态毛玻璃折射',
      '双层柔和冷灰弥散投影（0 1px 3px + 0 18px 42px）',
      '负字距大标题与紧凑等宽数值标签的呼吸留白节奏',
    ],
  },
};

const SceneClockContext = createContext<SceneClockState>(DEFAULT_SCENE_CLOCK);
const StyleTokensContext = createContext<ResolvedStyleTokens>(DEFAULT_STYLE_TOKENS);

export interface SceneClockProviderProps {
  value: SceneClockState;
  children: React.ReactNode;
}

export function SceneClockProvider({ value, children }: SceneClockProviderProps) {
  return <SceneClockContext.Provider value={value}>{children}</SceneClockContext.Provider>;
}

export function useSceneClock(): SceneClockState {
  return useContext(SceneClockContext);
}

export interface StyleTokensProviderProps {
  value: ResolvedStyleTokens;
  children: React.ReactNode;
}

export function StyleTokensProvider({ value, children }: StyleTokensProviderProps) {
  return (
    <StyleTokensContext.Provider value={value}>
      <div
        style={{ display: 'contents' }}
        data-ui-archetype={value.uiArchetype || 'apple-bento-glass'}
        data-ui-style-id={value.uiStyleId}
        data-micro-motif={value.designSpec?.microMotif || ''}
      >
        {children}
      </div>
    </StyleTokensContext.Provider>
  );
}

export function useStyleTokens(): ResolvedStyleTokens {
  return useContext(StyleTokensContext);
}

/**
 * Deterministic CSS @keyframes frame-nailing helper.
 * Pauses CSS animation and pins negative delay to exact scene localT so every rendered
 * frame in headless Chrome matches browser preview down to sub-millisecond precision.
 */
export function getCssFrameDelay(localT: number): React.CSSProperties {
  const safeT = Number.isFinite(localT) ? Math.max(0, localT) : 0;
  return {
    animationPlayState: 'paused',
    animationDelay: `-${safeT.toFixed(4)}s`,
  };
}

/**
 * Compute deterministic SceneClockState for a given global time and active scene slice.
 */
export function computeSceneClockState(params: {
  globalT: number;
  sceneStartSec: number;
  sceneDurationSec: number;
  fps: number;
  bpm: number;
  beatOffsetSec?: number;
  energy?: number;
  width: number;
  height: number;
  isExporting: boolean;
}): SceneClockState {
  const {
    globalT,
    sceneStartSec,
    sceneDurationSec,
    fps,
    bpm,
    beatOffsetSec = 0,
    energy = 0.5,
    width,
    height,
    isExporting,
  } = params;

  const safeDur = Math.max(0.001, sceneDurationSec);
  const clampedGlobalT = Math.max(0, globalT);
  const localT = Math.max(0, Math.min(safeDur, clampedGlobalT - sceneStartSec));
  const progress = Math.max(0, Math.min(1, localT / safeDur));

  const safeBpm = bpm > 0 ? bpm : 120;
  const secPerBeat = 60 / safeBpm;
  const beatRaw = (clampedGlobalT - beatOffsetSec) / secPerBeat;
  const beat = Math.max(0, beatRaw);
  const beatPhase = ((beatRaw % 1) + 1) % 1;
  // Crisp fast-attack exponential decay pulse peaking at 1.0 on every beat hit
  const beatPulse = Math.exp(-beatPhase * 5.2);

  return {
    globalT: clampedGlobalT,
    localT,
    duration: safeDur,
    progress,
    frame: Math.round(clampedGlobalT * fps),
    localFrame: Math.round(localT * fps),
    fps,
    bpm: safeBpm,
    beat,
    beatPhase,
    beatPulse,
    energy: Math.max(0, Math.min(1, energy)),
    width,
    height,
    isExporting,
  };
}
