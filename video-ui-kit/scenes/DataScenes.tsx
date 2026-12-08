import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import {
  CounterNum,
  GlassCard,
  MotionCue,
  StageShell,
  clamp,
  easeOutExpo,
  hexToRgba,
  impactShake,
  isHardEdgeStyle,
  springEval,
} from '../primitives';

/**
 * 14. `data-big-counter`
 * Monumental hero metric stage with rolling CounterNum, animated delta pill & contextual bar.
 */
export interface DataBigCounterProps {
  eyebrow?: string;
  label?: string;
  from?: number;
  to?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delta?: string;
  caption?: string;
}

export const DataBigCounter: React.FC<DataBigCounterProps> = ({
  eyebrow = 'KEY METRIC',
  label = '单日平均被迫打断次数',
  from = 0,
  to = 240,
  decimals = 0,
  prefix = '',
  suffix = '次',
  delta = '+340% 对比十年前',
  caption = '每次被打断后，大脑需要 23 分钟恢复到原本的专注深度',
}) => {
  const { beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);

  return (
    <StageShell uiId="scene-data-big-counter" eyebrow={eyebrow} badge="LIVE TELEMETRY">
      <MotionCue enter="spring-pop" at={0.04} dur={0.46} uiId="big-counter-card">
        <GlassCard elevated beam accentTint padding={isLandscape ? '48px 56px' : '62px 44px'}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 22 }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: tokens.muted }}>
              {label}
            </div>

            <div
              data-ui-id="big-counter-number"
              style={{
                fontSize: isLandscape ? 148 : 172,
                fontWeight: 900,
                lineHeight: 0.98,
                letterSpacing: '-0.04em',
                color: tokens.accent,
                transform: `scale(${(1 + beatPulse * 0.032).toFixed(4)})`,
                textShadow: tokens.isDark ? `0 0 48px ${hexToRgba(tokens.accent, 0.4)}` : 'none',
              }}
            >
              <CounterNum
                from={from}
                to={to}
                decimals={decimals}
                prefix={prefix}
                suffix={suffix}
                at={0.12}
                dur={0.95}
              />
            </div>

            {delta && (
              <MotionCue enter="scale-punch" at={0.55} dur={0.38} uiId="big-counter-delta">
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 26px',
                    borderRadius: hardEdge ? 0 : 999,
                    background: tokens.accent,
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: 800,
                    fontFamily: tokens.fontMono,
                  }}
                >
                  {delta}
                </span>
              </MotionCue>
            )}

            {caption && (
              <MotionCue enter="fade-blur" at={0.72} dur={0.4} uiId="big-counter-caption">
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 30,
                    lineHeight: 1.48,
                    color: tokens.muted,
                    maxWidth: 740,
                    fontWeight: 500,
                  }}
                >
                  {caption}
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
 * 15. `data-bar-chart`
 * Tremor-inspired animated vertical bar chart with elastic staggered growth & winning bar glow.
 */
export interface BarChartItem {
  label: string;
  value: number;
  highlight?: boolean;
}

export interface DataBarChartProps {
  eyebrow?: string;
  title?: string;
  unit?: string;
  bars?: BarChartItem[];
  footnote?: string;
}

export const DataBarChart: React.FC<DataBarChartProps> = ({
  eyebrow = 'TREMOR ANALYTICS',
  title = '开启极简心流前后 · 日均有效产出',
  unit = 'h',
  bars = [
    { label: '全开通知', value: 1.4 },
    { label: '静音模式', value: 2.6 },
    { label: '番茄钟', value: 3.8 },
    { label: '心流协议', value: 6.4, highlight: true },
  ],
  footnote = '数据来源：30 天真实专注追踪样本均值',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeBars = Array.isArray(bars) && bars.length ? bars : [];
  const maxVal = Math.max(1, ...safeBars.map((b) => b.value));
  const chartH = isLandscape ? 320 : 480;

  return (
    <StageShell uiId="scene-data-bar-chart" eyebrow={eyebrow} badge="BENCHMARK">
      <MotionCue enter="slide-up" at={0.02} dur={0.38} uiId="barchart-title">
        <div style={{ fontSize: isLandscape ? 48 : 56, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <MotionCue enter="fade-blur" at={0.08} dur={0.38} uiId="barchart-card">
        <GlassCard elevated padding="40px 36px 32px">
          <div
            data-ui-id="barchart-plot"
            style={{
              position: 'relative',
              height: chartH,
              display: 'grid',
              gridTemplateColumns: `repeat(${safeBars.length}, minmax(0, 1fr))`,
              gap: 28,
              alignItems: 'end',
              paddingTop: 56,
              borderBottom: `2px solid ${tokens.border}`,
            }}
          >
            {/* Horizontal hairline guide lines */}
            {[0.25, 0.5, 0.75, 1].map((g) => (
              <div
                key={g}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: `${g * 100}%`,
                  height: 1,
                  background: tokens.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)',
                  pointerEvents: 'none',
                }}
              />
            ))}

            {safeBars.map((bar, i) => {
              const at = 0.16 + i * 0.14;
              const grow = easeOutExpo(clamp((localT - at) / 0.65, 0, 1));
              const ratio = clamp(bar.value / maxVal, 0.08, 1);
              const hPct = ratio * grow * 100;
              const isWin = Boolean(bar.highlight);

              return (
                <div
                  key={i}
                  data-ui-id={`barchart-bar-${i + 1}`}
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <div
                    style={{
                      marginBottom: 12,
                      fontSize: isWin ? 36 : 28,
                      fontWeight: 900,
                      fontFamily: tokens.fontMono,
                      color: isWin ? tokens.accent : tokens.muted,
                      opacity: clamp((localT - at) / 0.25, 0, 1),
                    }}
                  >
                    {(bar.value * grow).toFixed(bar.value % 1 === 0 ? 0 : 1)}
                    {unit}
                  </div>
                  <div
                    style={{
                      width: '78%',
                      height: `${Math.max(2, hPct).toFixed(2)}%`,
                      borderRadius: hardEdge ? 0 : '18px 18px 4px 4px',
                      background: isWin
                        ? `linear-gradient(180deg, ${tokens.accent} 0%, ${hexToRgba(tokens.accent, 0.55)} 100%)`
                        : tokens.isDark
                          ? 'rgba(148,163,184,0.28)'
                          : 'rgba(15,23,42,0.14)',
                      border: hardEdge ? `2px solid ${tokens.border}` : 'none',
                      boxShadow: isWin
                        ? `0 0 ${Math.round(28 + beatPulse * 18)}px ${hexToRgba(tokens.accent, 0.45)}`
                        : 'none',
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* X Axis Labels */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${safeBars.length}, minmax(0, 1fr))`,
              gap: 28,
              marginTop: 20,
            }}
          >
            {safeBars.map((bar, i) => (
              <div
                key={i}
                style={{
                  textAlign: 'center',
                  fontSize: 26,
                  fontWeight: bar.highlight ? 900 : 600,
                  color: bar.highlight ? tokens.accent : tokens.muted,
                }}
              >
                {bar.label}
              </div>
            ))}
          </div>

          {footnote && (
            <div style={{ marginTop: 24, fontSize: 22, color: tokens.muted, textAlign: 'right' }}>
              {footnote}
            </div>
          )}
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 16. `data-radial-gauge`
 * Apple Fitness-inspired precision concentric circular arc gauge with rolling percentage.
 */
export interface DataRadialGaugeProps {
  eyebrow?: string;
  title?: string;
  percent?: number;
  secondaryPercent?: number;
  centerLabel?: string;
  breakdown?: { label: string; value: string }[];
}

export const DataRadialGauge: React.FC<DataRadialGaugeProps> = ({
  eyebrow = 'FOCUS SCORE',
  title = '当前深度心流纯净度',
  percent = 94,
  secondaryPercent = 78,
  centerLabel = '心流指数',
  breakdown = [
    { label: '零干扰窗口', value: '90 min' },
    { label: '脑力带宽占用', value: '94%' },
    { label: '多巴胺稳定度', value: 'A+' },
  ],
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const safeBreakdown = Array.isArray(breakdown) ? breakdown : [];

  const sweep = easeOutExpo(clamp((localT - 0.14) / 1.05, 0, 1));
  const size = isLandscape ? 360 : 480;
  const cx = size / 2;
  const cy = size / 2;
  const r1 = size * 0.41;
  const r2 = size * 0.31;
  const c1 = 2 * Math.PI * r1;
  const c2 = 2 * Math.PI * r2;
  const p1 = clamp(percent / 100, 0, 1) * sweep;
  const p2 = clamp(secondaryPercent / 100, 0, 1) * sweep;

  return (
    <StageShell uiId="scene-data-radial-gauge" eyebrow={eyebrow} badge="RADIAL RING">
      <MotionCue enter="slide-up" at={0.02} dur={0.36} uiId="gauge-title">
        <div style={{ fontSize: isLandscape ? 48 : 56, fontWeight: 900, textAlign: 'center', letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <MotionCue enter="spring-pop" at={0.08} dur={0.44} uiId="gauge-card">
        <GlassCard elevated beam padding="38px 34px">
          <div style={{ display: 'flex', flexDirection: isLandscape ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
            <div
              data-ui-id="gauge-svg-ring"
              style={{
                position: 'relative',
                width: size,
                height: size,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${(1 + beatPulse * 0.022).toFixed(4)})`,
              }}
            >
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* Outer Track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r1}
                  fill="none"
                  stroke={tokens.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)'}
                  strokeWidth={28}
                />
                {/* Outer Active Arc */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r1}
                  fill="none"
                  stroke={tokens.accent}
                  strokeWidth={28}
                  strokeLinecap="round"
                  strokeDasharray={`${(c1 * p1).toFixed(2)} ${c1.toFixed(2)}`}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
                {/* Inner Track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r2}
                  fill="none"
                  stroke={tokens.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'}
                  strokeWidth={20}
                />
                {/* Inner Active Arc */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r2}
                  fill="none"
                  stroke="#34C759"
                  strokeWidth={20}
                  strokeLinecap="round"
                  strokeDasharray={`${(c2 * p2).toFixed(2)} ${c2.toFixed(2)}`}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontSize: isLandscape ? 78 : 98, fontWeight: 900, color: tokens.fg, lineHeight: 1 }}>
                  <CounterNum from={0} to={percent} at={0.14} dur={1.05} suffix="%" />
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: tokens.muted, marginTop: 8 }}>
                  {centerLabel}
                </div>
              </div>
            </div>

            <div
              data-ui-id="gauge-breakdown"
              style={{
                display: 'grid',
                gridTemplateColumns: isLandscape ? '1fr' : `repeat(${Math.max(1, safeBreakdown.length)}, minmax(0, 1fr))`,
                gap: 16,
                width: '100%',
              }}
            >
              {safeBreakdown.map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: '20px 22px',
                    borderRadius: tokens.radius === 0 ? 0 : 18,
                    background: tokens.surface,
                    border: `1px solid ${tokens.border}`,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 34, fontWeight: 900, fontFamily: tokens.fontMono, color: tokens.accent }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: 22, color: tokens.muted, marginTop: 6, fontWeight: 600 }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 17. `data-price-slash`
 * Viral Douyin price/cost/time slash with animated diagonal crimson strike + micro-shake + reveal!
 */
export interface DataPriceSlashProps {
  eyebrow?: string;
  headline?: string;
  oldLabel?: string;
  oldValue?: string;
  newLabel?: string;
  newValue?: number;
  newPrefix?: string;
  newSuffix?: string;
  savingsBadge?: string;
}

export const DataPriceSlash: React.FC<DataPriceSlashProps> = ({
  eyebrow = 'EFFICIENCY SLASH',
  headline = '组装一条高定 UI 视频需要多久？',
  oldLabel = '传统逐帧手写脚本',
  oldValue = '12 小时',
  newLabel = '极简积木 + Studio 流水线',
  newValue = 15,
  newPrefix = '',
  newSuffix = ' 分钟',
  savingsBadge = '提速 48× · 零重复造轮子',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);

  const slashAt = 0.48;
  const slashProg = easeOutExpo(clamp((localT - slashAt) / 0.24, 0, 1));
  const shake = impactShake(localT, slashAt, 0.28, 16);

  return (
    <StageShell uiId="scene-data-price-slash" eyebrow={eyebrow} badge="SLASH DROP">
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0)`,
        }}
      >
        <MotionCue enter="slide-up" at={0.02} dur={0.35} uiId="slash-headline">
          <div style={{ fontSize: isLandscape ? 50 : 58, fontWeight: 900, textAlign: 'center', letterSpacing: '-0.03em' }}>
            {headline}
          </div>
        </MotionCue>

        {/* Old Bloated Value with Diagonal Crimson Slash */}
        <MotionCue enter="scale-punch" at={0.08} dur={0.35} uiId="slash-old-card">
          <GlassCard padding="34px 40px" style={{ opacity: localT > slashAt + 0.15 ? 0.68 : 1 }}>
            <div style={{ textAlign: 'center', position: 'relative' }}>
              <div style={{ fontSize: 26, fontWeight: 700, color: tokens.muted }}>{oldLabel}</div>
              <div
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  marginTop: 8,
                  fontSize: isLandscape ? 86 : 104,
                  fontWeight: 900,
                  fontFamily: tokens.fontMono,
                  color: tokens.muted,
                }}
              >
                {oldValue}
                {/* Animated crimson diagonal slash */}
                <span
                  data-ui-id="slash-strike-line"
                  style={{
                    position: 'absolute',
                    left: '-8%',
                    right: '-8%',
                    top: '50%',
                    height: 14,
                    borderRadius: 999,
                    background: '#FF3B30',
                    boxShadow: '0 0 22px rgba(255,59,48,0.65)',
                    transformOrigin: 'left center',
                    transform: `translateY(-50%) rotate(-7deg) scaleX(${slashProg.toFixed(4)})`,
                  }}
                />
              </div>
            </div>
          </GlassCard>
        </MotionCue>

        {/* New Jaw-Dropping Reveal */}
        <MotionCue enter="slam" at={0.72} dur={0.38} uiId="slash-new-card">
          <GlassCard elevated beam accentTint padding="44px 40px">
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: tokens.accent }}>{newLabel}</div>
              <div
                style={{
                  fontSize: isLandscape ? 124 : 148,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: tokens.fg,
                  transform: `scale(${(1 + beatPulse * 0.035).toFixed(4)})`,
                }}
              >
                <CounterNum
                  from={Math.max(newValue * 4, 60)}
                  to={newValue}
                  prefix={newPrefix}
                  suffix={newSuffix}
                  at={0.76}
                  dur={0.62}
                />
              </div>
              {savingsBadge && (
                <div
                  data-ui-id="slash-savings-pill"
                  style={{
                    marginTop: 8,
                    padding: '12px 28px',
                    borderRadius: hardEdge ? 0 : 999,
                    background: tokens.accent,
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: 800,
                  }}
                >
                  {savingsBadge}
                </div>
              )}
            </div>
          </GlassCard>
        </MotionCue>
      </div>
    </StageShell>
  );
};

/**
 * 18. `data-kpi-badges`
 * Dense floating KPI capsule cluster with staggered spring pops & central anchor metric.
 */
export interface KpiBadgeItem {
  label: string;
  value: string;
  tone?: 'accent' | 'success' | 'warn';
}

export interface DataKpiBadgesProps {
  eyebrow?: string;
  heroValue?: string;
  heroLabel?: string;
  badges?: KpiBadgeItem[];
}

export const DataKpiBadges: React.FC<DataKpiBadgesProps> = ({
  eyebrow = 'PROOF CLUSTER',
  heroValue = '98.6%',
  heroLabel = '全流程零闪帧稳定输出',
  badges = [
    { label: '复播率', value: '+64%', tone: 'accent' },
    { label: '完播率', value: '51.8%', tone: 'success' },
    { label: '单镜改稿', value: '12 秒', tone: 'warn' },
    { label: '音画误差', value: '0 ms', tone: 'accent' },
    { label: '风格统一', value: '100%', tone: 'success' },
    { label: '导出帧率', value: '60 FPS', tone: 'accent' },
  ],
}) => {
  const { beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeBadges = Array.isArray(badges) ? badges : [];

  const getToneColor = (tone?: string) => {
    if (tone === 'success') return '#34C759';
    if (tone === 'warn') return '#FF9500';
    return tokens.accent;
  };

  return (
    <StageShell uiId="scene-data-kpi-badges" eyebrow={eyebrow} badge="KPI MATRIX">
      <MotionCue enter="scale-punch" at={0.04} dur={0.44} uiId="kpi-hero-anchor">
        <GlassCard elevated beam accentTint padding="44px 40px">
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: isLandscape ? 112 : 136,
                fontWeight: 900,
                fontFamily: tokens.fontMono,
                letterSpacing: '-0.04em',
                color: tokens.accent,
                lineHeight: 1.02,
                transform: `scale(${(1 + beatPulse * 0.03).toFixed(4)})`,
              }}
            >
              {heroValue}
            </div>
            <div style={{ marginTop: 12, fontSize: 34, fontWeight: 800, color: tokens.fg }}>
              {heroLabel}
            </div>
          </div>
        </GlassCard>
      </MotionCue>

      <div
        data-ui-id="kpi-badge-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: isLandscape ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
          gap: 18,
        }}
      >
        {safeBadges.map((b, i) => {
          const c = getToneColor(b.tone);
          const tilt = (i % 2 === 0 ? -1 : 1) * 1.1;
          return (
            <MotionCue key={i} enter="spring-pop" at={0.22 + i * 0.09} dur={0.38} uiId={`kpi-badge-${i + 1}`}>
              <GlassCard padding="24px 26px" style={{ transform: `rotate(${tilt}deg)` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 24, fontWeight: 700, color: tokens.muted }}>{b.label}</span>
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: hardEdge ? 0 : 999,
                      background: c,
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 44,
                    fontWeight: 900,
                    fontFamily: tokens.fontMono,
                    color: c,
                  }}
                >
                  {b.value}
                </div>
              </GlassCard>
            </MotionCue>
          );
        })}
      </div>
    </StageShell>
  );
};

/**
 * 19. `data-rank-race`
 * Dynamic horizontal leaderboard race bars with medal tags & luminous #1 highlight.
 */
export interface RankItem {
  name: string;
  score: number;
  suffix?: string;
}

export interface DataRankRaceProps {
  eyebrow?: string;
  title?: string;
  items?: RankItem[];
}

export const DataRankRace: React.FC<DataRankRaceProps> = ({
  eyebrow = 'LEADERBOARD',
  title = '最耗费心智带宽的 4 大隐形杀手',
  items = [
    { name: '频繁切换社交聊天窗口', score: 94, suffix: '分' },
    { name: '无目的短视频信息流', score: 86, suffix: '分' },
    { name: '同时打开 30+ 浏览器标签', score: 71, suffix: '分' },
    { name: '未分类的桌面与通知红点', score: 58, suffix: '分' },
  ],
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeItems = Array.isArray(items) && items.length ? items : [];
  const maxScore = Math.max(1, ...safeItems.map((x) => x.score));

  return (
    <StageShell uiId="scene-data-rank-race" eyebrow={eyebrow} badge="TOP RANK">
      <MotionCue enter="slide-up" at={0.02} dur={0.36} uiId="rank-title">
        <div style={{ fontSize: isLandscape ? 48 : 56, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <div data-ui-id="rank-bars" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {safeItems.map((item, i) => {
          const at = 0.14 + i * 0.16;
          const grow = easeOutExpo(clamp((localT - at) / 0.72, 0, 1));
          const pct = clamp(item.score / maxScore, 0.12, 1) * grow * 100;
          const isTop = i === 0;

          return (
            <MotionCue key={i} enter="slide-up" at={at - 0.06} dur={0.36} uiId={`rank-row-${i + 1}`}>
              <GlassCard elevated={isTop} beam={isTop} padding="24px 28px">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: hardEdge ? 0 : 14,
                        background: isTop ? tokens.accent : tokens.accentSoft,
                        color: isTop ? '#FFFFFF' : tokens.accent,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 24,
                        fontWeight: 900,
                        fontFamily: tokens.fontMono,
                      }}
                    >
                      #{i + 1}
                    </span>
                    <span style={{ fontSize: 30, fontWeight: 800, color: tokens.fg }}>{item.name}</span>
                  </div>
                  <span
                    style={{
                      fontSize: 34,
                      fontWeight: 900,
                      fontFamily: tokens.fontMono,
                      color: isTop ? tokens.accent : tokens.muted,
                    }}
                  >
                    <CounterNum from={0} to={item.score} at={at} dur={0.72} suffix={item.suffix || ''} />
                  </span>
                </div>

                <div
                  style={{
                    height: 20,
                    width: '100%',
                    borderRadius: hardEdge ? 0 : 999,
                    background: tokens.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.07)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${pct.toFixed(2)}%`,
                      borderRadius: hardEdge ? 0 : 999,
                      background: isTop
                        ? `linear-gradient(90deg, ${tokens.accent}, #38BDF8)`
                        : hexToRgba(tokens.accent, 0.55 - i * 0.08),
                    }}
                  />
                </div>
              </GlassCard>
            </MotionCue>
          );
        })}
      </div>
    </StageShell>
  );
};
