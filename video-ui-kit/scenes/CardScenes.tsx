import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import {
  CounterNum,
  GlassCard,
  HighlightMarker,
  MotionCue,
  StageShell,
  clamp,
  easeOutExpo,
  hexToRgba,
  isHardEdgeStyle,
  springEval,
} from '../primitives';

/**
 * 6. `ui-bento-metrics`
 * Signature Apple / Swiss Bento Grid with wide hero metric + modular telemetry cards.
 */
export interface BentoCardItem {
  label: string;
  value: number;
  suffix?: string;
  delta?: string;
  note?: string;
  span?: 1 | 2;
}

export interface UiBentoMetricsProps {
  eyebrow?: string;
  title?: string;
  items?: BentoCardItem[];
}

export const UiBentoMetrics: React.FC<UiBentoMetricsProps> = ({
  eyebrow = 'BENTO METRICS',
  title = '心流模式开启后的 4 项关键变化',
  items = [
    { label: '深度专注连续时长', value: 142, suffix: 'min', delta: '+215%', note: '单日进入心流 2.4 次', span: 2 },
    { label: '无效弹窗拦截', value: 240, suffix: '次', delta: '100%', note: '自动折叠非紧急消息', span: 1 },
    { label: '任务切换损耗', value: 12, suffix: '%', delta: '-78%', note: '大幅减少认知残影', span: 1 },
    { label: '晚间精力留存', value: 86, suffix: '分', delta: '+41%', note: '告别下班后的大脑掏空感', span: 2 },
  ],
}) => {
  const { width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <StageShell uiId="scene-ui-bento-metrics" eyebrow={eyebrow} badge="4 MODULES">
      <MotionCue enter="slide-up" at={0.02} dur={0.4} uiId="bento-title">
        <div
          style={{
            fontSize: isLandscape ? 52 : 60,
            fontWeight: 900,
            lineHeight: 1.18,
            letterSpacing: '-0.03em',
            color: tokens.fg,
          }}
        >
          {title}
        </div>
      </MotionCue>

      <div
        data-ui-id="bento-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: isLandscape ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
          gap: 22,
        }}
      >
        {safeItems.map((item, i) => {
          const isHero = i === 0;
          const spanCols = !isLandscape && item.span === 2 ? 'span 2' : 'span 1';
          const isNeg = item.delta?.startsWith('-');
          return (
            <MotionCue
              key={i}
              enter="spring-pop"
              at={0.12 + i * 0.14}
              dur={0.45}
              style={{ gridColumn: spanCols }}
              uiId={`bento-card-${i + 1}`}
            >
              <GlassCard elevated={isHero} beam={isHero} accentTint={isHero} padding="28px 30px">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 24, fontWeight: 700, color: tokens.muted }}>
                    {item.label}
                  </span>
                  {item.delta && (
                    <span
                      style={{
                        padding: '6px 14px',
                        borderRadius: hardEdge ? 0 : 999,
                        background: isNeg
                          ? 'rgba(52,199,89,0.16)'
                          : hexToRgba(tokens.accent, 0.16),
                        color: isNeg ? '#22C55E' : tokens.accent,
                        fontSize: 22,
                        fontWeight: 800,
                        fontFamily: tokens.fontMono,
                      }}
                    >
                      {item.delta}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    fontSize: isHero ? 84 : 68,
                    fontWeight: 900,
                    letterSpacing: '-0.03em',
                    color: isHero ? tokens.accent : tokens.fg,
                    lineHeight: 1.05,
                  }}
                >
                  <CounterNum
                    from={0}
                    to={item.value}
                    at={0.18 + i * 0.14}
                    dur={0.85}
                    suffix={item.suffix || ''}
                  />
                </div>

                {item.note && (
                  <div style={{ marginTop: 12, fontSize: 24, color: tokens.muted, fontWeight: 500 }}>
                    {item.note}
                  </div>
                )}
              </GlassCard>
            </MotionCue>
          );
        })}
      </div>
    </StageShell>
  );
};

/**
 * 7. `ui-compare-vs`
 * High-contrast VS comparison cards with animated central VS medallion & winner highlight.
 */
export interface UiCompareVsProps {
  eyebrow?: string;
  title?: string;
  leftTitle?: string;
  leftBadge?: string;
  leftPoints?: string[];
  rightTitle?: string;
  rightBadge?: string;
  rightPoints?: string[];
}

export const UiCompareVs: React.FC<UiCompareVsProps> = ({
  eyebrow = 'CONTRAST',
  title = '同样 8 小时，差距在哪里？',
  leftTitle = '碎片化响应模式',
  leftBadge = '传统习惯',
  leftPoints = ['通知常开，随时秒回群消息', '任务切换 40+ 次，毫无沉淀', '下班极度疲惫但核心事没做'],
  rightTitle = '苹果极简心流协议',
  rightBadge = '深度心流',
  rightPoints = ['90 分钟免打扰窗 + 批量处理', '单屏单焦点，只保留当前目标', '3 小时完成全天高价值产出'],
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const vsScale = springEval(localT - 0.34, { stiffness: 360, damping: 16 });

  return (
    <StageShell uiId="scene-ui-compare-vs" eyebrow={eyebrow} badge="A vs B">
      <MotionCue enter="slide-up" at={0.02} dur={0.38} uiId="compare-title">
        <div
          style={{
            fontSize: isLandscape ? 52 : 60,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: tokens.fg,
          }}
        >
          {title}
        </div>
      </MotionCue>

      <div
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: isLandscape ? '1fr 1fr' : '1fr',
          gap: isLandscape ? 32 : 28,
        }}
      >
        {/* Left / Before Card */}
        <MotionCue enter="slide-up" at={0.12} dur={0.42} uiId="compare-left-card">
          <GlassCard padding="34px 34px" style={{ opacity: 0.88 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: tokens.fg }}>{leftTitle}</div>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: hardEdge ? 0 : 999,
                  background: 'rgba(255,59,48,0.14)',
                  color: '#FF3B30',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {leftBadge}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {(leftPoints || []).map((pt, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, fontSize: 28, color: tokens.muted }}>
                  <span style={{ color: '#FF3B30', fontWeight: 900, flexShrink: 0 }}>✕</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </MotionCue>

        {/* Floating VS Medallion */}
        <div
          data-ui-id="compare-vs-badge"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${(vsScale * (1 + beatPulse * 0.08)).toFixed(4)})`,
            zIndex: 10,
            width: 88,
            height: 88,
            borderRadius: hardEdge ? 0 : 999,
            background: tokens.fg,
            color: tokens.bg,
            border: `4px solid ${tokens.accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 30,
            fontWeight: 900,
            fontFamily: tokens.fontMono,
            boxShadow: `0 12px 32px ${hexToRgba(tokens.accent, 0.35)}`,
          }}
        >
          VS
        </div>

        {/* Right / Winner Card */}
        <MotionCue enter="spring-pop" at={0.44} dur={0.46} uiId="compare-right-card">
          <GlassCard elevated beam accentTint padding="34px 34px">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: tokens.accent }}>{rightTitle}</div>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: hardEdge ? 0 : 999,
                  background: tokens.accent,
                  color: '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {rightBadge}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {(rightPoints || []).map((pt, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, fontSize: 28, fontWeight: 600, color: tokens.fg }}>
                  <span style={{ color: '#34C759', fontWeight: 900, flexShrink: 0 }}>✓</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </MotionCue>
      </div>
    </StageShell>
  );
};

/**
 * 8. `ui-step-timeline`
 * Vertical kinetic 3-4 step process timeline with animated progress rail & lit nodes.
 */
export interface TimelineStep {
  num?: string;
  title: string;
  desc: string;
  tag?: string;
}

export interface UiStepTimelineProps {
  eyebrow?: string;
  title?: string;
  steps?: TimelineStep[];
}

export const UiStepTimeline: React.FC<UiStepTimelineProps> = ({
  eyebrow = 'PLAYBOOK',
  title = '三步重启大脑极简心流',
  steps = [
    { num: '01', title: '一键隔离通知源', desc: '仅保留 3 位紧急联系人白名单，其余全部静默收纳', tag: '00:10' },
    { num: '02', title: '锁定单一高价值目标', desc: '全屏只展示当前 1 张任务卡，清空桌面与多余标签页', tag: '00:30' },
    { num: '03', title: '90 分钟节拍冲刺', desc: '配合纯器乐 120 BPM 稳定心率，结束后再集中回复消息', tag: '90 MIN' },
  ],
}) => {
  const { localT, duration, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeSteps = Array.isArray(steps) ? steps : [];

  const railFill = easeOutExpo(clamp((localT - 0.15) / Math.max(1.2, duration * 0.65), 0, 1));

  return (
    <StageShell uiId="scene-ui-step-timeline" eyebrow={eyebrow} badge={`${safeSteps.length} STEPS`}>
      <MotionCue enter="slide-up" at={0.02} dur={0.38} uiId="timeline-title">
        <div style={{ fontSize: isLandscape ? 52 : 62, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <div style={{ position: 'relative', paddingLeft: 66, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Background Rail */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 24,
            top: 26,
            bottom: 26,
            width: 6,
            borderRadius: hardEdge ? 0 : 999,
            background: tokens.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
          }}
        />
        {/* Animated Active Rail */}
        <div
          data-ui-id="timeline-rail"
          style={{
            position: 'absolute',
            left: 24,
            top: 26,
            width: 6,
            height: `calc((100% - 52px) * ${railFill.toFixed(4)})`,
            borderRadius: hardEdge ? 0 : 999,
            background: tokens.accent,
            boxShadow: `0 0 18px ${hexToRgba(tokens.accent, 0.55)}`,
          }}
        />

        {safeSteps.map((st, i) => {
          const at = 0.16 + i * 0.28;
          const active = localT >= at;
          return (
            <div key={i} style={{ position: 'relative' }}>
              {/* Lit Node Circle */}
              <div
                data-ui-id={`timeline-node-${i + 1}`}
                style={{
                  position: 'absolute',
                  left: -66,
                  top: 32,
                  width: 54,
                  height: 54,
                  borderRadius: hardEdge ? 0 : 999,
                  background: active ? tokens.accent : tokens.surfaceElevated,
                  color: active ? '#FFFFFF' : tokens.muted,
                  border: `3px solid ${active ? tokens.accent : tokens.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: tokens.fontMono,
                  boxShadow: active ? `0 0 24px ${hexToRgba(tokens.accent, 0.45)}` : 'none',
                }}
              >
                {st.num || `0${i + 1}`}
              </div>

              <MotionCue enter="slide-up" at={at} dur={0.42} uiId={`timeline-card-${i + 1}`}>
                <GlassCard elevated={i === safeSteps.length - 1} padding="26px 32px">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                    <div style={{ fontSize: 34, fontWeight: 800, color: tokens.fg }}>{st.title}</div>
                    {st.tag && (
                      <span
                        style={{
                          padding: '6px 14px',
                          borderRadius: hardEdge ? 0 : 10,
                          background: tokens.accentSoft,
                          color: tokens.accent,
                          fontSize: 22,
                          fontWeight: 700,
                          fontFamily: tokens.fontMono,
                          flexShrink: 0,
                        }}
                      >
                        {st.tag}
                      </span>
                    )}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 26, lineHeight: 1.45, color: tokens.muted }}>
                    {st.desc}
                  </div>
                </GlassCard>
              </MotionCue>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};

/**
 * 9. `ui-spotlight-list`
 * Raycast / Linear command-palette style list where a deterministic spotlight beam
 * steps cleanly from item to item.
 */
export interface SpotlightItem {
  title: string;
  subtitle: string;
  shortcut?: string;
}

export interface UiSpotlightListProps {
  eyebrow?: string;
  title?: string;
  items?: SpotlightItem[];
}

export const UiSpotlightList: React.FC<UiSpotlightListProps> = ({
  eyebrow = 'COMMAND PALETTE',
  title = '高效创作者的 4 个高频捷径',
  items = [
    { title: '开启深度免打扰', subtitle: '自动屏蔽社交红点与横幅推送', shortcut: '⌘ ⇧ F' },
    { title: '一键对齐节奏节拍', subtitle: '按 BPM 自动吸附分镜与转场音效', shortcut: '⌘ B' },
    { title: '画布 AI 精准微调', subtitle: '点选元素直接下发局部修改指令', shortcut: 'M' },
    { title: '60fps 无损母版导出', subtitle: '直出 H.264 成片与剪映分轨包', shortcut: '⌘ E' },
  ],
}) => {
  const { localT, duration, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeItems = Array.isArray(items) && items.length ? items : [];

  const stepDur = Math.max(0.45, (duration - 0.3) / Math.max(1, safeItems.length));
  const activeIdx = Math.min(safeItems.length - 1, Math.max(0, Math.floor((localT - 0.2) / stepDur)));

  return (
    <StageShell uiId="scene-ui-spotlight-list" eyebrow={eyebrow} badge="⌘ K">
      <MotionCue enter="slide-up" at={0.02} dur={0.36} uiId="spotlight-title">
        <div style={{ fontSize: isLandscape ? 50 : 58, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <MotionCue enter="spring-pop" at={0.1} dur={0.44} uiId="spotlight-panel">
        <GlassCard elevated beam padding="20px">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {safeItems.map((item, i) => {
              const isActive = i === activeIdx;
              return (
                <div
                  key={i}
                  data-ui-id={`spotlight-row-${i + 1}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 20,
                    padding: '24px 26px',
                    borderRadius: hardEdge ? 0 : Math.max(10, tokens.radius - 6),
                    background: isActive
                      ? tokens.accentSoft
                      : 'transparent',
                    border: isActive
                      ? `1.5px solid ${hexToRgba(tokens.accent, 0.45)}`
                      : '1.5px solid transparent',
                    transform: isActive ? 'scale(1.015)' : 'scale(1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
                    <div
                      style={{
                        width: 14,
                        height: 44,
                        borderRadius: hardEdge ? 0 : 999,
                        background: isActive ? tokens.accent : hexToRgba(tokens.muted, 0.25),
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 32,
                          fontWeight: 800,
                          color: isActive ? tokens.accent : tokens.fg,
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ fontSize: 24, color: tokens.muted, marginTop: 4 }}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  {item.shortcut && (
                    <span
                      style={{
                        padding: '8px 16px',
                        borderRadius: hardEdge ? 0 : 10,
                        background: isActive ? tokens.accent : tokens.surface,
                        color: isActive ? '#FFFFFF' : tokens.muted,
                        border: `1px solid ${tokens.border}`,
                        fontFamily: tokens.fontMono,
                        fontSize: 22,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {item.shortcut}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 10. `ui-floating-dock`
 * macOS Liquid Glass floating dock with deterministic magnification wave + active feature preview card.
 */
export interface DockAppItem {
  icon: string;
  label: string;
  headline: string;
  metric: string;
  color: string;
}

export interface UiFloatingDockProps {
  eyebrow?: string;
  title?: string;
  apps?: DockAppItem[];
}

export const UiFloatingDock: React.FC<UiFloatingDockProps> = ({
  eyebrow = 'ECOSYSTEM DOCK',
  title = '一套极简工具栈，覆盖全链路',
  apps = [
    { icon: '✦', label: '灵感', headline: '文案智能拆镜', metric: '15秒生成结构', color: '#0071E3' },
    { icon: '◈', label: '风格', headline: '风格色板锁死', metric: '全片零违和感', color: '#6366F1' },
    { icon: '♪', label: '节拍', headline: 'BPM 鼓点吸拍', metric: '误差 < 16ms', color: '#34C759' },
    { icon: '◎', label: '微调', headline: '画布 AI 点选', metric: '指哪改哪不返工', color: '#FF9500' },
    { icon: '▶', label: '母版', headline: '60fps 帧级直出', metric: '无闪帧不掉帧', color: '#FF3B30' },
  ],
}) => {
  const { localT, duration, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeApps = Array.isArray(apps) && apps.length ? apps : [];

  const wavePos = ((localT / Math.max(1.5, duration * 0.85)) * safeApps.length) % safeApps.length;
  const activeIdx = Math.min(safeApps.length - 1, Math.floor(wavePos));
  const activeApp = safeApps[activeIdx] || safeApps[0];

  return (
    <StageShell uiId="scene-ui-floating-dock" eyebrow={eyebrow} badge="MACOS DOCK">
      <MotionCue enter="slide-up" at={0.02} dur={0.38} uiId="dock-title">
        <div style={{ fontSize: isLandscape ? 50 : 58, fontWeight: 900, textAlign: 'center', letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      {/* Active App Preview Showcase */}
      {activeApp && (
        <MotionCue enter="spring-pop" at={0.12} dur={0.44} uiId="dock-preview-card">
          <GlassCard elevated beam padding="44px 40px">
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <div
                style={{
                  width: 116,
                  height: 116,
                  borderRadius: hardEdge ? 0 : 30,
                  background: `linear-gradient(145deg, ${activeApp.color}, ${hexToRgba(activeApp.color, 0.72)})`,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 54,
                  fontWeight: 900,
                  boxShadow: `0 18px 38px ${hexToRgba(activeApp.color, 0.36)}`,
                  flexShrink: 0,
                }}
              >
                {activeApp.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: activeApp.color, fontFamily: tokens.fontMono }}>
                  ACTIVE MODULE · 0{activeIdx + 1}
                </div>
                <div style={{ fontSize: 48, fontWeight: 900, color: tokens.fg, marginTop: 4 }}>
                  {activeApp.headline}
                </div>
                <div style={{ fontSize: 28, fontWeight: 600, color: tokens.muted, marginTop: 8 }}>
                  {activeApp.metric}
                </div>
              </div>
            </div>
          </GlassCard>
        </MotionCue>
      )}

      {/* Floating Dock Bar */}
      <MotionCue enter="slide-up" at={0.22} dur={0.44} uiId="dock-bar">
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
          <GlassCard elevated padding="22px 28px" radius={hardEdge ? 0 : 34}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22 }}>
              {safeApps.map((app, i) => {
                const dist = Math.abs(wavePos - (i + 0.5));
                const mag = 1 + Math.max(0, 1 - dist * 0.85) * 0.32;
                const lift = Math.max(0, 1 - dist * 0.85) * 18;
                const isSel = i === activeIdx;
                return (
                  <div
                    key={i}
                    data-ui-id={`dock-icon-${i + 1}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      transform: `translateY(${(-lift).toFixed(1)}px) scale(${mag.toFixed(3)})`,
                      transformOrigin: 'bottom center',
                    }}
                  >
                    <div
                      style={{
                        width: 84,
                        height: 84,
                        borderRadius: hardEdge ? 0 : 22,
                        background: app.color,
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 38,
                        fontWeight: 900,
                        boxShadow: isSel ? `0 14px 28px ${hexToRgba(app.color, 0.45)}` : 'none',
                      }}
                    >
                      {app.icon}
                    </div>
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        background: isSel ? tokens.fg : 'transparent',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 11. `ui-code-terminal`
 * Sleek macOS / Vercel developer terminal with deterministic typing reveal & status chips.
 */
export interface UiCodeTerminalProps {
  windowTitle?: string;
  command?: string;
  outputLines?: { text: string; tone?: 'muted' | 'accent' | 'success' }[];
  footerBadge?: string;
}

export const UiCodeTerminal: React.FC<UiCodeTerminalProps> = ({
  windowTitle = 'vstudio — 60fps deterministic pipeline',
  command = 'vstudio render ./示例_苹果极简心流重启 --fps 60',
  outputLines = [
    { text: '✓ Style Kit locked: kit-minimal-duo (Apple White + Dark Aurora)', tone: 'muted' },
    { text: '✓ Compiled 8 scenes · 38 beats @ 120 BPM · 19.00s exact', tone: 'muted' },
    { text: '✓ Synced 18 SFX stems + ODESZA BGM @ 48kHz stereo', tone: 'accent' },
    { text: '★ Exported 1,140 crisp frames · 0 dropped · Ready!', tone: 'success' },
  ],
  footerBadge = 'ZERO FLICKER · FRAME EXACT',
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeOut = Array.isArray(outputLines) ? outputLines : [];

  const typedLen = Math.floor(clamp((localT - 0.14) / 0.72, 0, 1) * command.length);
  const visibleCmd = command.slice(0, typedLen);
  const cursorOn = Math.floor(localT * 3.2) % 2 === 0;

  return (
    <StageShell uiId="scene-ui-code-terminal" eyebrow="ENGINE TERMINAL" badge="CLI v4">
      <MotionCue enter="spring-pop" at={0.04} dur={0.44} uiId="terminal-window">
        <GlassCard elevated beam padding={0}>
          {/* Title bar */}
          <div
            data-ui-id="terminal-titlebar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 28px',
              borderBottom: `1px solid ${tokens.border}`,
              background: tokens.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)',
            }}
          >
            <div style={{ display: 'flex', gap: 12 }}>
              <span style={{ width: 16, height: 16, borderRadius: hardEdge ? 0 : 999, background: '#FF5F56' }} />
              <span style={{ width: 16, height: 16, borderRadius: hardEdge ? 0 : 999, background: '#FFBD2E' }} />
              <span style={{ width: 16, height: 16, borderRadius: hardEdge ? 0 : 999, background: '#27C93F' }} />
            </div>
            <span style={{ fontSize: 22, fontFamily: tokens.fontMono, color: tokens.muted, fontWeight: 600 }}>
              {windowTitle}
            </span>
            <span style={{ width: 64 }} />
          </div>

          {/* Terminal Body */}
          <div
            data-ui-id="terminal-body"
            style={{
              padding: isLandscape ? '32px 38px' : '38px 34px',
              fontFamily: tokens.fontMono,
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
            }}
          >
            {/* Prompt + Typed Command */}
            <div style={{ fontSize: isLandscape ? 28 : 30, fontWeight: 700, color: tokens.fg, lineHeight: 1.4 }}>
              <span style={{ color: tokens.accent, marginRight: 14 }}>❯</span>
              <span>{visibleCmd}</span>
              <span
                style={{
                  display: 'inline-block',
                  width: 14,
                  height: 30,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                  background: cursorOn ? tokens.accent : 'transparent',
                }}
              />
            </div>

            {/* Output Lines */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 6 }}>
              {safeOut.map((line, i) => {
                const at = 0.92 + i * 0.24;
                const color =
                  line.tone === 'success'
                    ? '#34C759'
                    : line.tone === 'accent'
                      ? tokens.accent
                      : tokens.muted;
                return (
                  <MotionCue key={i} enter="slide-up" at={at} dur={0.3} distance={18} uiId={`terminal-line-${i + 1}`}>
                    <div style={{ fontSize: 25, lineHeight: 1.45, color, fontWeight: line.tone === 'success' ? 800 : 600 }}>
                      {line.text}
                    </div>
                  </MotionCue>
                );
              })}
            </div>

            {footerBadge && (
              <MotionCue enter="fade-blur" at={1.7} dur={0.35} uiId="terminal-badge">
                <div
                  style={{
                    marginTop: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 20px',
                    borderRadius: hardEdge ? 0 : 999,
                    background: 'rgba(52,199,89,0.14)',
                    color: '#22C55E',
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  <span>●</span>
                  <span>{footerBadge}</span>
                </div>
              </MotionCue>
            )}
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 12. `ui-editorial-quote`
 * Magazine / Editorial print quote stage with oversized quotation mark & sweeping highlight.
 */
export interface UiEditorialQuoteProps {
  issueTag?: string;
  quote?: string;
  highlightPhrase?: string;
  author?: string;
  role?: string;
}

export const UiEditorialQuote: React.FC<UiEditorialQuoteProps> = ({
  issueTag = 'EDITORIAL · ISSUE 04',
  quote = '真正的极简不是减少功能，而是把所有噪音清空，让唯一重要的事拥有全部光亮。',
  highlightPhrase = '让唯一重要的事拥有全部光亮',
  author = '深度心流观察笔记',
  role = 'APPLE DESIGN PHILOSOPHY',
}) => {
  const { width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;

  const hasH = highlightPhrase && quote.includes(highlightPhrase);
  const parts = hasH ? quote.split(highlightPhrase) : [quote];

  return (
    <StageShell uiId="scene-ui-editorial-quote" eyebrow={issueTag} badge="QUOTE">
      <MotionCue enter="fade-blur" at={0.05} dur={0.48} uiId="editorial-quote-card">
        <GlassCard elevated padding={isLandscape ? '48px 56px' : '56px 46px'}>
          <div
            aria-hidden="true"
            style={{
              fontSize: 132,
              lineHeight: 0.65,
              fontFamily: 'Georgia, serif',
              color: hexToRgba(tokens.accent, 0.35),
              marginBottom: 16,
            }}
          >
            “
          </div>

          <div
            data-ui-id="editorial-quote-text"
            style={{
              fontSize: isLandscape ? 48 : 54,
              fontWeight: 800,
              lineHeight: 1.4,
              letterSpacing: '-0.02em',
              color: tokens.fg,
            }}
          >
            {hasH ? (
              <>
                {parts[0]}
                <HighlightMarker at={0.45} dur={0.55} uiId="editorial-highlight">
                  <span>{highlightPhrase}</span>
                </HighlightMarker>
                {parts.slice(1).join(highlightPhrase)}
              </>
            ) : (
              quote
            )}
          </div>

          <div
            style={{
              marginTop: 40,
              paddingTop: 28,
              borderTop: `1.5px solid ${tokens.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 30, fontWeight: 800, color: tokens.fg }}>{author}</div>
              <div style={{ fontSize: 22, color: tokens.muted, fontFamily: tokens.fontMono, marginTop: 4 }}>
                {role}
              </div>
            </div>
            <div
              style={{
                width: 56,
                height: 6,
                background: tokens.accent,
                borderRadius: tokens.radius === 0 ? 0 : 999,
              }}
            />
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 13. `ui-glass-feature-stack`
 * 3D-perspective stacked Apple Liquid Glass cards fanning open deterministically.
 */
export interface GlassFeatureItem {
  num: string;
  title: string;
  desc: string;
  badge: string;
}

export interface UiGlassFeatureStackProps {
  eyebrow?: string;
  title?: string;
  cards?: GlassFeatureItem[];
}

export const UiGlassFeatureStack: React.FC<UiGlassFeatureStackProps> = ({
  eyebrow = 'LIQUID GLASS STACK',
  title = '三大核心模块协同运转',
  cards = [
    { num: '01', title: '极简白银视觉体系', desc: '全屏苹果毛玻璃留白，降低视觉认知噪音', badge: 'PRIMARY' },
    { num: '02', title: '暗夜极光高潮反转', desc: '关键数据与转折镜头切入深邃极光，强抓完播', badge: 'ACCENT' },
    { num: '03', title: '节拍驱动声画一体', desc: '每一张卡片入场与 SFX 音效精确踩准 BPM', badge: '60FPS' },
  ],
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeCards = Array.isArray(cards) ? cards : [];

  return (
    <StageShell uiId="scene-ui-glass-feature-stack" eyebrow={eyebrow} badge="3D STACK">
      <MotionCue enter="slide-up" at={0.02} dur={0.38} uiId="stack-title">
        <div style={{ fontSize: isLandscape ? 50 : 58, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <div
        data-ui-id="glass-stack-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          perspective: 1200,
        }}
      >
        {safeCards.map((card, i) => {
          const at = 0.14 + i * 0.22;
          const sp = springEval(localT - at, { stiffness: 250, damping: 20 });
          const vis = clamp((localT - at) / 0.14, 0, 1);
          const rotX = (1 - clamp(sp, 0, 1)) * 22;
          const ty = (1 - sp) * 70;
          const isLast = i === safeCards.length - 1;
          return (
            <div
              key={i}
              data-ui-id={`glass-stack-card-${i + 1}`}
              style={{
                opacity: vis,
                transform: `translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) scale(${(1 + (isLast ? beatPulse * 0.015 : 0)).toFixed(4)})`,
                transformOrigin: 'center top',
              }}
            >
              <GlassCard elevated={isLast} beam={isLast} accentTint={isLast} padding="30px 34px">
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: hardEdge ? 0 : 20,
                      background: isLast ? tokens.accent : tokens.accentSoft,
                      color: isLast ? '#FFFFFF' : tokens.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 30,
                      fontWeight: 900,
                      fontFamily: tokens.fontMono,
                      flexShrink: 0,
                    }}
                  >
                    {card.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ fontSize: 34, fontWeight: 800, color: tokens.fg }}>{card.title}</div>
                      <span
                        style={{
                          padding: '6px 14px',
                          borderRadius: hardEdge ? 0 : 999,
                          background: tokens.surfaceElevated,
                          border: `1px solid ${tokens.border}`,
                          color: tokens.muted,
                          fontSize: 20,
                          fontWeight: 700,
                          fontFamily: tokens.fontMono,
                        }}
                      >
                        {card.badge}
                      </span>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 26, color: tokens.muted, lineHeight: 1.4 }}>
                      {card.desc}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};
