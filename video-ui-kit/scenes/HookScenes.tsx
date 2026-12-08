import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import {
  BorderBeam,
  GlassCard,
  HighlightMarker,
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
 * 1. `hero-kinetic-title`
 * Kinetic Apple Keynote / Don't Blink hero title with staggered word slams,
 * eyebrow badge, sweeping kinetic underline, and beat-reactive pulse.
 */
export interface HeroKineticTitleProps {
  eyebrow?: string;
  lines?: string[];
  highlightWord?: string;
  subtitle?: string;
  footerTag?: string;
}

export const HeroKineticTitle: React.FC<HeroKineticTitleProps> = ({
  eyebrow = 'DEEP FLOW OS · 2026',
  lines = ['每天 240 次弹窗', '正在偷走你的深度心流'],
  highlightWord = '深度心流',
  subtitle = '不是你不够自律，而是你的注意力被设计成了碎片',
  footerTag = '01 / 注意力重启实验',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeLines = Array.isArray(lines) && lines.length ? lines : ['每天 240 次弹窗', '正在偷走你的深度心流'];
  const barProg = easeOutExpo(clamp((localT - 0.35) / 0.55, 0, 1));

  return (
    <StageShell uiId="scene-hero-kinetic-title" eyebrow={eyebrow} badge={footerTag}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: isLandscape ? 20 : 28 }}>
        <div
          data-ui-id="hero-title-stack"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isLandscape ? 10 : 16,
            transform: `scale(${(1 + beatPulse * 0.018).toFixed(4)})`,
            transformOrigin: 'left center',
          }}
        >
          {safeLines.map((line, idx) => {
            const hasHighlight = highlightWord && line.includes(highlightWord);
            const parts = hasHighlight ? line.split(highlightWord) : [line];
            return (
              <MotionCue
                key={idx}
                enter={idx === safeLines.length - 1 ? 'scale-punch' : 'slide-up'}
                at={0.05 + idx * 0.16}
                dur={0.44}
                distance={56}
                uiId={`hero-line-${idx + 1}`}
              >
                <div
                  style={{
                    fontSize: isLandscape ? 82 : 96,
                    fontWeight: 900,
                    lineHeight: 1.12,
                    letterSpacing: '-0.035em',
                    color: tokens.fg,
                  }}
                >
                  {hasHighlight ? (
                    <>
                      {parts[0]}
                      <span
                        style={{
                          color: tokens.accent,
                          textShadow: tokens.isDark
                            ? `0 0 36px ${hexToRgba(tokens.accent, 0.45)}`
                            : 'none',
                        }}
                      >
                        {highlightWord}
                      </span>
                      {parts.slice(1).join(highlightWord)}
                    </>
                  ) : (
                    line
                  )}
                </div>
              </MotionCue>
            );
          })}
        </div>

        {/* Sweeping precision accent rule */}
        <div
          data-ui-id="hero-accent-bar"
          style={{
            height: hardEdge ? 8 : 6,
            width: `${(barProg * 100).toFixed(2)}%`,
            maxWidth: 420,
            borderRadius: hardEdge ? 0 : 999,
            background: hardEdge
              ? tokens.accent
              : `linear-gradient(90deg, ${tokens.accent}, ${hexToRgba(tokens.accent, 0.18)})`,
          }}
        />

        {subtitle && (
          <MotionCue enter="fade-blur" at={0.42} dur={0.45} uiId="hero-subtitle">
            <GlassCard padding="24px 30px" elevated>
              <div
                style={{
                  fontSize: isLandscape ? 30 : 34,
                  lineHeight: 1.48,
                  fontWeight: 500,
                  color: tokens.muted,
                }}
              >
                {subtitle}
              </div>
            </GlassCard>
          </MotionCue>
        )}
      </div>
    </StageShell>
  );
};

/**
 * 2. `hook-question-pop`
 * Viral 3-second conflict question pop with giant typographic watermark,
 * floating symptom pills, and highlighted punchline card.
 */
export interface HookQuestionPopProps {
  eyebrow?: string;
  question?: string;
  emphasis?: string;
  pills?: string[];
  answerTeaser?: string;
}

export const HookQuestionPop: React.FC<HookQuestionPopProps> = ({
  eyebrow = '灵魂发问',
  question = '为什么越努力看手机，晚上越觉得今天什么都没干？',
  emphasis = '什么都没干',
  pills = ['刷完 2 小时失忆', '刚打开工作就切微信', '深夜报复性熬夜'],
  answerTeaser = '真相藏在大脑「任务切换税」里 →',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safePills = Array.isArray(pills) ? pills : [];

  const qParts = emphasis && question.includes(emphasis) ? question.split(emphasis) : [question];

  return (
    <StageShell uiId="scene-hook-question-pop" eyebrow={eyebrow} badge="HOOK · 3S">
      {/* Giant decorative watermark ? */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: isLandscape ? 90 : 40,
          top: isLandscape ? 40 : 140,
          fontSize: isLandscape ? 420 : 540,
          fontWeight: 900,
          lineHeight: 0.85,
          color: hexToRgba(tokens.accent, tokens.isDark ? 0.11 : 0.08),
          transform: `rotate(${(8 + Math.sin(localT * 1.4) * 3).toFixed(2)}deg) scale(${(1 + beatPulse * 0.04).toFixed(4)})`,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        ?
      </div>

      <MotionCue enter="spring-pop" at={0.04} dur={0.45} uiId="question-main-card">
        <GlassCard elevated beam padding={isLandscape ? '36px 44px' : '44px 40px'}>
          <div
            style={{
              fontSize: isLandscape ? 54 : 62,
              fontWeight: 800,
              lineHeight: 1.26,
              letterSpacing: '-0.025em',
              color: tokens.fg,
            }}
          >
            {emphasis && qParts.length > 1 ? (
              <>
                {qParts[0]}
                <HighlightMarker at={0.38} dur={0.42} uiId="question-highlight">
                  <span style={{ color: tokens.accent }}>{emphasis}</span>
                </HighlightMarker>
                {qParts.slice(1).join(emphasis)}
              </>
            ) : (
              question
            )}
          </div>
        </GlassCard>
      </MotionCue>

      {/* Conflict pills popping sequentially */}
      <div
        data-ui-id="question-pills"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          marginTop: 8,
        }}
      >
        {safePills.map((pill, i) => (
          <MotionCue
            key={i}
            enter="spring-pop"
            at={0.28 + i * 0.14}
            dur={0.36}
            uiId={`question-pill-${i + 1}`}
          >
            <div
              style={{
                padding: '16px 26px',
                borderRadius: hardEdge ? 0 : 999,
                background: tokens.surfaceElevated,
                border: hardEdge ? `2px solid ${tokens.border}` : `1px solid ${tokens.border}`,
                boxShadow: tokens.shadow,
                fontSize: 28,
                fontWeight: 700,
                color: tokens.fg,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: hardEdge ? 0 : 999,
                  background: i === 0 ? '#FF3B30' : i === 1 ? '#FF9500' : tokens.accent,
                }}
              />
              {pill}
            </div>
          </MotionCue>
        ))}
      </div>

      {answerTeaser && (
        <MotionCue enter="slide-up" at={0.78} dur={0.38} uiId="question-teaser">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '16px 28px',
              borderRadius: hardEdge ? 0 : 18,
              background: tokens.accent,
              color: '#FFFFFF',
              fontSize: 28,
              fontWeight: 700,
              boxShadow: `0 12px 30px ${hexToRgba(tokens.accent, 0.34)}`,
            }}
          >
            {answerTeaser}
          </div>
        </MotionCue>
      )}
    </StageShell>
  );
};

/**
 * 3. `hook-lockscreen-flood`
 * iOS Liquid Glass lockscreen clock + rapid deterministic notification avalanche.
 */
export interface LockscreenNotif {
  app: string;
  time: string;
  title: string;
  body: string;
  color?: string;
}

export interface HookLockscreenFloodProps {
  clockTime?: string;
  dateLabel?: string;
  alertCount?: number;
  caption?: string;
  notifications?: LockscreenNotif[];
}

export const HookLockscreenFlood: React.FC<HookLockscreenFloodProps> = ({
  clockTime = '09:41',
  dateLabel = '星期二 · 12月8日',
  alertCount = 240,
  caption = '平均每 3.5 分钟被打断一次',
  notifications = [
    { app: '工作群', time: '刚刚', title: '@所有人 急！方案再改一版', body: '老板刚发了 6 条 59 秒语音...', color: '#34C759' },
    { app: '热点推送', time: '1分钟前', title: '突发！全网热议这件小事', body: '点击查看 10 万+ 实时评论', color: '#FF3B30' },
    { app: '邮件提醒', time: '2分钟前', title: '未读回执 (38)', body: '您有 14 项待审批与抄送事项', color: '#0071E3' },
    { app: '日历', time: '3分钟前', title: '临时对齐会 · 5分钟后开始', body: '会议室 B3 · 参会人 12 位', color: '#FF9500' },
  ],
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeNotifs = Array.isArray(notifications) ? notifications : [];

  const liveCount = Math.round(
    Math.min(alertCount, 12 + easeOutExpo(clamp((localT - 0.15) / 1.4, 0, 1)) * (alertCount - 12))
  );

  return (
    <StageShell uiId="scene-hook-lockscreen-flood" maxWidth={isLandscape ? 1100 : 880}>
      {/* Lockscreen Time Header */}
      <MotionCue enter="fade-blur" at={0} dur={0.35} uiId="lockscreen-clock">
        <div style={{ textAlign: 'center', marginBottom: isLandscape ? 8 : 20 }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 600,
              color: tokens.muted,
              letterSpacing: '0.04em',
            }}
          >
            {dateLabel}
          </div>
          <div
            style={{
              fontSize: isLandscape ? 116 : 152,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              color: tokens.fg,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {clockTime}
          </div>
          <div
            data-ui-id="lockscreen-alert-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              marginTop: 14,
              padding: '10px 24px',
              borderRadius: hardEdge ? 0 : 999,
              background: '#FF3B30',
              color: '#FFFFFF',
              fontSize: 26,
              fontWeight: 800,
              transform: `scale(${(1 + beatPulse * 0.08).toFixed(4)})`,
              boxShadow: '0 10px 26px rgba(255,59,48,0.35)',
            }}
          >
            <span>●</span>
            <span>今日已拦截 {liveCount} 条注意力劫持</span>
          </div>
        </div>
      </MotionCue>

      {/* Stacked Notification Avalanche */}
      <div
        data-ui-id="lockscreen-notifications"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {safeNotifs.map((n, i) => {
          const at = 0.18 + i * 0.22;
          const sp = springEval(localT - at, { stiffness: 340, damping: 20 });
          const vis = clamp((localT - at) / 0.1, 0, 1);
          const tilt = (i % 2 === 0 ? -1 : 1) * (1 - clamp(sp, 0, 1)) * 4;
          return (
            <div
              key={i}
              data-ui-id={`lockscreen-notif-${i + 1}`}
              style={{
                opacity: vis,
                transform: `translate3d(0, ${((1 - sp) * -36).toFixed(2)}px, 0) scale(${(0.9 + 0.1 * sp).toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`,
              }}
            >
              <GlassCard padding="22px 26px" elevated>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: hardEdge ? 0 : 18,
                      background: n.color || tokens.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      fontSize: 28,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {n.app.slice(0, 1)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: 24, fontWeight: 700, color: tokens.muted }}>
                        {n.app}
                      </span>
                      <span style={{ fontSize: 22, color: tokens.muted, fontFamily: tokens.fontMono }}>
                        {n.time}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 800,
                        color: tokens.fg,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {n.title}
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        color: tokens.muted,
                        marginTop: 2,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {n.body}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          );
        })}
      </div>

      {caption && (
        <MotionCue enter="slide-up" at={1.05} dur={0.35} uiId="lockscreen-caption">
          <div
            style={{
              textAlign: 'center',
              fontSize: 28,
              fontWeight: 700,
              color: tokens.muted,
            }}
          >
            {caption}
          </div>
        </MotionCue>
      )}
    </StageShell>
  );
};

/**
 * 4. `hook-apple-titanium`
 * Apple Silicon / Titanium Keynote reveal with specular chrome sweep across metallic typography.
 */
export interface HookAppleTitaniumProps {
  kicker?: string;
  chipLabel?: string;
  headline?: string;
  subline?: string;
  specs?: { label: string; value: string }[];
}

export const HookAppleTitanium: React.FC<HookAppleTitaniumProps> = ({
  kicker = 'INTRODUCING',
  chipLabel = 'FLOW M4',
  headline = '极简心流引擎',
  subline = '把世界静音，只保留真正重要的一件事',
  specs = [
    { label: '深度专注', value: '3.2×' },
    { label: '干扰拦截', value: '99.4%' },
    { label: '重启耗时', value: '3 秒' },
  ],
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeSpecs = Array.isArray(specs) ? specs : [];

  const sheenX = -40 + ((localT * 95) % 180);
  const ringScale = 0.72 + 0.28 * springEval(localT - 0.05, { stiffness: 220, damping: 20 });

  return (
    <StageShell uiId="scene-hook-apple-titanium">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 28 }}>
        {/* Titanium Chip Crest */}
        <div
          data-ui-id="titanium-crest"
          style={{
            position: 'relative',
            width: isLandscape ? 190 : 230,
            height: isLandscape ? 190 : 230,
            borderRadius: hardEdge ? 0 : 52,
            background: tokens.isDark
              ? 'linear-gradient(145deg, #2A2F3D 0%, #0E1118 55%, #1E2433 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #E7E8EE 52%, #D4D7E1 100%)',
            border: `2px solid ${tokens.isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.12)'}`,
            boxShadow: tokens.isDark
              ? `0 24px 60px rgba(0,0,0,0.6), 0 0 50px ${hexToRgba(tokens.accent, 0.26)}`
              : '0 26px 64px rgba(15,23,42,0.12), inset 0 2px 0 rgba(255,255,255,0.95)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${(ringScale * (1 + beatPulse * 0.035)).toFixed(4)})`,
            overflow: 'hidden',
          }}
        >
          {!hardEdge && <BorderBeam speed={0.55} radius={52} borderWidth={3} />}
          {/* Sweeping titanium reflection */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: -40,
              background:
                'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.45) 50%, transparent 65%)',
              transform: `translateX(${sheenX.toFixed(1)}%)`,
              pointerEvents: 'none',
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: tokens.muted,
              fontFamily: tokens.fontMono,
            }}
          >
            {kicker}
          </span>
          <span
            style={{
              fontSize: 42,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: tokens.fg,
              marginTop: 6,
            }}
          >
            {chipLabel}
          </span>
        </div>

        {/* Metallic Gradient Headline */}
        <MotionCue enter="scale-punch" at={0.22} dur={0.48} uiId="titanium-headline">
          <div
            style={{
              fontSize: isLandscape ? 94 : 108,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 1.06,
              background: tokens.isDark
                ? `linear-gradient(135deg, #FFFFFF 15%, #CBD5E1 52%, ${tokens.accent} 100%)`
                : `linear-gradient(135deg, #111827 15%, #4B5563 55%, ${tokens.accent} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {headline}
          </div>
        </MotionCue>

        <MotionCue enter="fade-blur" at={0.44} dur={0.42} uiId="titanium-subline">
          <div
            style={{
              fontSize: 34,
              fontWeight: 500,
              color: tokens.muted,
              maxWidth: 780,
              lineHeight: 1.45,
            }}
          >
            {subline}
          </div>
        </MotionCue>

        {/* Precision Spec Chips */}
        <div
          data-ui-id="titanium-specs"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, safeSpecs.length)}, minmax(0, 1fr))`,
            gap: 20,
            width: '100%',
            marginTop: 12,
          }}
        >
          {safeSpecs.map((spec, i) => (
            <MotionCue key={i} enter="slide-up" at={0.55 + i * 0.12} dur={0.4} uiId={`titanium-spec-${i + 1}`}>
              <GlassCard padding="24px 20px" elevated>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: i === 0 ? tokens.accent : tokens.fg,
                    fontFamily: tokens.fontMono,
                  }}
                >
                  {spec.value}
                </div>
                <div style={{ fontSize: 24, fontWeight: 600, color: tokens.muted, marginTop: 6 }}>
                  {spec.label}
                </div>
              </GlassCard>
            </MotionCue>
          ))}
        </div>
      </div>
    </StageShell>
  );
};

/**
 * 5. `hook-warning-tape`
 * High-impact scrolling hazard caution tape + stamped alert headline card.
 */
export interface HookWarningTapeProps {
  tapeText?: string;
  alertBadge?: string;
  headline?: string;
  detail?: string;
  severityPct?: number;
}

export const HookWarningTape: React.FC<HookWarningTapeProps> = ({
  tapeText = 'ATTENTION ALERT · 停止内耗 · FOCUS BREACH · ',
  alertBadge = '⚠️ 高危警告',
  headline = '别再用“伪勤奋”消耗自己',
  detail = '每次切换窗口，大脑平均需要 23 分钟才能重新进入深度思考',
  severityPct = 92,
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const shake = impactShake(localT, 0.18, 0.3, 12);
  const scrollX = -((localT * 180) % 480);
  const meterFill = easeOutExpo(clamp((localT - 0.32) / 0.7, 0, 1)) * clamp(severityPct, 0, 100);
  const warnYellow = '#FACC15';
  const warnBlack = '#09090B';

  const renderTape = (top: boolean) => (
    <div
      data-ui-id={top ? 'warning-tape-top' : 'warning-tape-bottom'}
      style={{
        position: 'absolute',
        left: -80,
        right: -80,
        top: top ? (isLandscape ? 32 : 120) : undefined,
        bottom: !top ? (isLandscape ? 32 : 240) : undefined,
        height: 66,
        background: `repeating-linear-gradient(-45deg, ${warnYellow} 0px, ${warnYellow} 26px, ${warnBlack} 26px, ${warnBlack} 52px)`,
        transform: `rotate(${top ? -2.2 : 2.2}deg)`,
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        boxShadow: '0 10px 26px rgba(0,0,0,0.22)',
        zIndex: 5,
      }}
    >
      <div
        style={{
          background: warnYellow,
          color: warnBlack,
          fontWeight: 900,
          fontSize: 28,
          letterSpacing: '0.1em',
          whiteSpace: 'nowrap',
          padding: '6px 0',
          fontFamily: tokens.fontMono,
          transform: `translateX(${(top ? scrollX : -scrollX - 240).toFixed(1)}px)`,
        }}
      >
        {tapeText.repeat(6)}
      </div>
    </div>
  );

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {renderTape(true)}
      {renderTape(false)}

      <StageShell uiId="scene-hook-warning-tape">
        <div
          style={{
            transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0) rotate(${shake.rot.toFixed(2)}deg)`,
          }}
        >
          <MotionCue enter="slam" at={0.08} dur={0.34} uiId="warning-main-card">
            <GlassCard elevated padding="48px 44px">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '10px 22px',
                      borderRadius: tokens.radius === 0 ? 0 : 12,
                      background: '#FF3B30',
                      color: '#FFFFFF',
                      fontSize: 28,
                      fontWeight: 900,
                      transform: `scale(${(1 + beatPulse * 0.06).toFixed(4)})`,
                    }}
                  >
                    {alertBadge}
                  </span>
                  <span
                    style={{
                      fontFamily: tokens.fontMono,
                      fontSize: 26,
                      fontWeight: 800,
                      color: '#FF3B30',
                    }}
                  >
                    CRITICAL {Math.round(meterFill)}%
                  </span>
                </div>

                <div
                  data-ui-id="warning-headline"
                  style={{
                    fontSize: isLandscape ? 68 : 78,
                    fontWeight: 900,
                    lineHeight: 1.16,
                    letterSpacing: '-0.03em',
                    color: tokens.fg,
                  }}
                >
                  {headline}
                </div>

                <div
                  style={{
                    fontSize: 32,
                    lineHeight: 1.5,
                    fontWeight: 500,
                    color: tokens.muted,
                  }}
                >
                  {detail}
                </div>

                {/* Danger Meter */}
                <div
                  data-ui-id="warning-meter"
                  style={{
                    height: 22,
                    width: '100%',
                    borderRadius: tokens.radius === 0 ? 0 : 999,
                    background: tokens.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${meterFill.toFixed(1)}%`,
                      background: 'linear-gradient(90deg, #FF9500, #FF3B30)',
                      borderRadius: tokens.radius === 0 ? 0 : 999,
                    }}
                  />
                </div>
              </div>
            </GlassCard>
          </MotionCue>
        </div>
      </StageShell>
    </div>
  );
};
