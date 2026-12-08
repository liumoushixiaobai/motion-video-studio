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
  impactShake,
  isHardEdgeStyle,
  springEval,
} from '../primitives';

/**
 * 26. `fx-slam-stamp`
 * Dramatic verdict card onto which a giant angled seal slams down with deterministic impact shake & shockwave!
 */
export interface FxSlamStampProps {
  eyebrow?: string;
  statement?: string;
  subStatement?: string;
  stampText?: string;
  stampColor?: string;
}

export const FxSlamStamp: React.FC<FxSlamStampProps> = ({
  eyebrow = 'VERDICT',
  statement = '真正毁掉专注力的，从来不是手机本身',
  subStatement = '而是毫无边界的实时打断机制',
  stampText = '核心真相',
  stampColor = '#FF3B30',
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;

  const slamAt = 0.42;
  const slamP = clamp((localT - slamAt) / 0.22, 0, 1);
  const slamEased = easeOutExpo(slamP);
  const stampScale = localT < slamAt ? 3.2 : 3.2 - 2.2 * slamEased;
  const stampOpacity = localT < slamAt ? 0 : clamp(slamP * 3.5, 0, 1);
  const shake = impactShake(localT, slamAt + 0.08, 0.34, 18);
  const ringP = clamp((localT - (slamAt + 0.06)) / 0.55, 0, 1);

  return (
    <StageShell uiId="scene-fx-slam-stamp" eyebrow={eyebrow} badge="STAMP IMPACT">
      <div
        style={{
          position: 'relative',
          transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0) rotate(${shake.rot.toFixed(2)}deg)`,
        }}
      >
        <MotionCue enter="slide-up" at={0.04} dur={0.34} uiId="stamp-base-card">
          <GlassCard elevated padding={isLandscape ? '54px 60px' : '68px 48px'}>
            <div style={{ fontSize: isLandscape ? 54 : 62, fontWeight: 900, lineHeight: 1.28, color: tokens.fg }}>
              {statement}
            </div>
            <div style={{ marginTop: 24, fontSize: 32, fontWeight: 600, color: tokens.muted, lineHeight: 1.45 }}>
              {subStatement}
            </div>
          </GlassCard>
        </MotionCue>

        {/* Shockwave Ring */}
        {ringP > 0 && ringP < 1 && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 320,
              height: 320,
              borderRadius: 999,
              border: `6px solid ${stampColor}`,
              opacity: (1 - ringP) * 0.75,
              transform: `translate(-50%, -50%) scale(${(0.7 + ringP * 2.4).toFixed(3)})`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Slammed Stamp Seal */}
        <div
          data-ui-id="stamp-seal"
          style={{
            position: 'absolute',
            right: isLandscape ? 48 : 24,
            bottom: isLandscape ? -26 : -44,
            opacity: stampOpacity,
            transform: `rotate(-11deg) scale(${stampScale.toFixed(4)})`,
            padding: '18px 40px',
            border: `8px solid ${stampColor}`,
            borderRadius: tokens.radius === 0 ? 0 : 18,
            background: hexToRgba(stampColor, 0.14),
            backdropFilter: 'blur(8px)',
            color: stampColor,
            fontSize: 58,
            fontWeight: 900,
            letterSpacing: '0.08em',
            boxShadow: `0 16px 40px ${hexToRgba(stampColor, 0.32)}`,
            zIndex: 8,
          }}
        >
          {stampText}
        </div>
      </div>
    </StageShell>
  );
};

/**
 * 27. `fx-hp-boss-bar`
 * Gamified Boss / Brain Energy HP bar HUD draining or refilling with floating damage/boost numbers!
 */
export interface FxHpBossBarProps {
  eyebrow?: string;
  bossName?: string;
  fromHp?: number;
  toHp?: number;
  maxHp?: number;
  hitText?: string;
  statusTag?: string;
}

export const FxHpBossBar: React.FC<FxHpBossBarProps> = ({
  eyebrow = 'ENERGY HUD',
  bossName = '今日大脑前额叶专注电量',
  fromHp = 100,
  toHp = 18,
  maxHp = 100,
  hitText = '-82% 弹窗暴击损耗',
  statusTag = 'WARNING · 亟待重启',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);

  const dropAt = 0.28;
  const p = easeOutExpo(clamp((localT - dropAt) / 0.85, 0, 1));
  const curHp = fromHp + (toHp - fromHp) * p;
  const ghostP = easeOutExpo(clamp((localT - (dropAt + 0.18)) / 0.95, 0, 1));
  const ghostHp = fromHp + (toHp - fromHp) * ghostP;

  const isHeal = toHp > fromHp;
  const barColor = isHeal ? '#34C759' : curHp < 35 ? '#FF3B30' : '#FF9500';
  const shake = !isHeal ? impactShake(localT, dropAt + 0.04, 0.3, 12) : { x: 0, y: 0, rot: 0 };

  const floatY = -clamp((localT - dropAt) / 0.9, 0, 1) * 46;
  const floatOpacity = clamp((localT - dropAt) / 0.14, 0, 1);

  return (
    <StageShell uiId="scene-fx-hp-boss-bar" eyebrow={eyebrow} badge="BOSS HUD">
      <div
        style={{
          transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0)`,
        }}
      >
        <MotionCue enter="spring-pop" at={0.04} dur={0.4} uiId="hp-hud-card">
          <GlassCard elevated beam padding="44px 42px">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: isLandscape ? 38 : 42, fontWeight: 900, color: tokens.fg }}>
                {bossName}
              </div>
              <span
                style={{
                  padding: '8px 18px',
                  borderRadius: hardEdge ? 0 : 999,
                  background: hexToRgba(barColor, 0.16),
                  color: barColor,
                  fontSize: 22,
                  fontWeight: 800,
                  fontFamily: tokens.fontMono,
                }}
              >
                {statusTag}
              </span>
            </div>

            {/* HP Value Readout */}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
              <div
                style={{
                  fontSize: 82,
                  fontWeight: 900,
                  color: barColor,
                  lineHeight: 1,
                  transform: `scale(${(1 + beatPulse * 0.03).toFixed(4)})`,
                }}
              >
                <CounterNum from={fromHp} to={toHp} at={dropAt} dur={0.85} suffix={` / ${maxHp}`} />
              </div>

              {/* Floating Hit/Boost Popup */}
              <div
                data-ui-id="hp-hit-popup"
                style={{
                  opacity: floatOpacity,
                  transform: `translateY(${floatY.toFixed(1)}px)`,
                  fontSize: 34,
                  fontWeight: 900,
                  color: barColor,
                  fontFamily: tokens.fontMono,
                }}
              >
                {hitText}
              </div>
            </div>

            {/* Segmented / Smooth Bar */}
            <div
              data-ui-id="hp-bar-track"
              style={{
                position: 'relative',
                height: 44,
                width: '100%',
                borderRadius: hardEdge ? 0 : 16,
                background: tokens.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.09)',
                border: hardEdge ? `3px solid ${tokens.border}` : `1px solid ${tokens.border}`,
                overflow: 'hidden',
              }}
            >
              {/* Lagging White/Yellow Damage Trail */}
              {!isHeal && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${clamp((ghostHp / maxHp) * 100, 0, 100).toFixed(2)}%`,
                    background: 'rgba(250, 204, 21, 0.55)',
                  }}
                />
              )}
              {/* Actual HP Fill */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${clamp((curHp / maxHp) * 100, 0, 100).toFixed(2)}%`,
                  background: isHeal
                    ? 'linear-gradient(90deg, #34C759, #38BDF8)'
                    : `linear-gradient(90deg, ${barColor}, #FF6B6B)`,
                  boxShadow: `0 0 24px ${hexToRgba(barColor, 0.55)}`,
                }}
              />
            </div>
          </GlassCard>
        </MotionCue>
      </div>
    </StageShell>
  );
};

/**
 * 28. `fx-highlighter-quote`
 * Close-up editorial text stage where 2 key phrases get swept sequentially by vivid highlighter strokes!
 */
export interface FxHighlighterQuoteProps {
  eyebrow?: string;
  leadText?: string;
  highlight1?: string;
  middleText?: string;
  highlight2?: string;
  tailText?: string;
  source?: string;
}

export const FxHighlighterQuote: React.FC<FxHighlighterQuoteProps> = ({
  eyebrow = 'HIGHLIGHTER NOTE',
  leadText = '顶级创作者的秘密从来不是更长的工作时间，而是保护好每天最初的',
  highlight1 = '90 分钟黄金专注窗',
  middleText = '，把注意力从被动回应变成',
  highlight2 = '主动创造的复利机器',
  tailText = '。',
  source = '摘录 · 《极简心流重启指南》',
}) => {
  const { width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;

  return (
    <StageShell uiId="scene-fx-highlighter-quote" eyebrow={eyebrow} badge="KEY INSIGHT">
      <MotionCue enter="fade-blur" at={0.04} dur={0.44} uiId="highlighter-card">
        <GlassCard elevated padding={isLandscape ? '48px 56px' : '56px 46px'}>
          <div
            data-ui-id="highlighter-paragraph"
            style={{
              fontSize: isLandscape ? 46 : 52,
              fontWeight: 800,
              lineHeight: 1.56,
              letterSpacing: '-0.015em',
              color: tokens.fg,
            }}
          >
            <span style={{ opacity: 0.72 }}>{leadText}</span>
            <HighlightMarker at={0.28} dur={0.45} uiId="highlighter-stroke-1">
              <span style={{ color: tokens.fg }}>{highlight1}</span>
            </HighlightMarker>
            <span style={{ opacity: 0.72 }}>{middleText}</span>
            <HighlightMarker
              at={0.86}
              dur={0.48}
              color={tokens.isDark ? 'rgba(52,199,89,0.34)' : 'rgba(52,199,89,0.24)'}
              uiId="highlighter-stroke-2"
            >
              <span style={{ color: tokens.fg }}>{highlight2}</span>
            </HighlightMarker>
            <span style={{ opacity: 0.72 }}>{tailText}</span>
          </div>

          {source && (
            <MotionCue enter="slide-up" at={1.25} dur={0.35} uiId="highlighter-source">
              <div
                style={{
                  marginTop: 34,
                  fontSize: 26,
                  fontWeight: 700,
                  color: tokens.muted,
                  fontFamily: tokens.fontMono,
                }}
              >
                — {source}
              </div>
            </MotionCue>
          )}
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 29. `outro-cta-card`
 * High-converting Apple-grade end card with brand emblem, headline & sequential Like/Save/Follow pills!
 */
export interface OutroCtaCardProps {
  brandMark?: string;
  headline?: string;
  subtitle?: string;
  actions?: string[];
  loopPrompt?: string;
}

export const OutroCtaCard: React.FC<OutroCtaCardProps> = ({
  brandMark = 'FLOW',
  headline = '从今晚开始，把注意力还给自己',
  subtitle = '点赞收藏这期极简协议，下次走神时随时回看',
  actions = ['♥ 点赞', '★ 收藏', '＋ 关注'],
  loopPrompt = '评论区打「心流」，领取同款免打扰配置清单',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeActions = Array.isArray(actions) ? actions : [];

  return (
    <StageShell uiId="scene-outro-cta-card" eyebrow="OUTRO · CTA" badge="FOLLOW">
      <MotionCue enter="spring-pop" at={0.04} dur={0.48} uiId="outro-main-card">
        <GlassCard elevated beam accentTint padding={isLandscape ? '48px 56px' : '58px 42px'}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 26 }}>
            {/* Brand Squircle */}
            <div
              data-ui-id="outro-emblem"
              style={{
                width: 112,
                height: 112,
                borderRadius: hardEdge ? 0 : 32,
                background: `linear-gradient(145deg, ${tokens.accent}, #38BDF8)`,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                fontWeight: 900,
                fontFamily: tokens.fontMono,
                transform: `scale(${(1 + beatPulse * 0.05).toFixed(4)})`,
                boxShadow: `0 20px 42px ${hexToRgba(tokens.accent, 0.42)}`,
              }}
            >
              {brandMark}
            </div>

            <div
              data-ui-id="outro-headline"
              style={{
                fontSize: isLandscape ? 54 : 64,
                fontWeight: 900,
                lineHeight: 1.18,
                letterSpacing: '-0.03em',
                color: tokens.fg,
              }}
            >
              {headline}
            </div>

            <div style={{ fontSize: 30, color: tokens.muted, lineHeight: 1.45, maxWidth: 740 }}>
              {subtitle}
            </div>

            {/* Sequential Lighting Action Pills */}
            <div
              data-ui-id="outro-actions"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 18,
                marginTop: 8,
              }}
            >
              {safeActions.map((act, i) => {
                const litAt = 0.42 + i * 0.22;
                const lit = localT >= litAt;
                const pop = springEval(localT - litAt, { stiffness: 360, damping: 16 });
                return (
                  <div
                    key={i}
                    data-ui-id={`outro-action-${i + 1}`}
                    style={{
                      padding: '18px 34px',
                      borderRadius: hardEdge ? 0 : 999,
                      background: lit ? tokens.accent : tokens.surface,
                      color: lit ? '#FFFFFF' : tokens.fg,
                      border: `2px solid ${lit ? tokens.accent : tokens.border}`,
                      fontSize: 30,
                      fontWeight: 900,
                      transform: `scale(${(lit ? 0.92 + 0.08 * pop : 0.94).toFixed(4)})`,
                      boxShadow: lit ? `0 14px 32px ${hexToRgba(tokens.accent, 0.36)}` : 'none',
                    }}
                  >
                    {act}
                  </div>
                );
              })}
            </div>

            {loopPrompt && (
              <MotionCue enter="fade-blur" at={1.1} dur={0.38} uiId="outro-loop-prompt">
                <div
                  style={{
                    marginTop: 8,
                    padding: '14px 28px',
                    borderRadius: hardEdge ? 0 : 14,
                    background: tokens.surfaceElevated,
                    border: `1px solid ${tokens.border}`,
                    fontSize: 25,
                    fontWeight: 700,
                    color: tokens.muted,
                  }}
                >
                  💬 {loopPrompt}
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
 * 30. `outro-recap-checklist`
 * Rapid visual summary checklist where takeaway rows snap in and get ticked off on beat!
 */
export interface OutroRecapChecklistProps {
  eyebrow?: string;
  title?: string;
  items?: string[];
  footerNote?: string;
}

export const OutroRecapChecklist: React.FC<OutroRecapChecklistProps> = ({
  eyebrow = 'RECAP CHECKLIST',
  title = '极简心流 4 条行动清单',
  items = [
    '关闭非核心 App 的锁屏横幅与红点',
    '每天锁定至少 1 段 90 分钟深度专注窗',
    '单屏单任务，清空桌面多余窗口与噪音',
    '结束冲刺后集中 15 分钟统一回复消息',
  ],
  footerNote = '截图保存 · 明天早上 9 点直接执行',
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <StageShell uiId="scene-outro-recap-checklist" eyebrow={eyebrow} badge="TAKEAWAY">
      <MotionCue enter="slide-up" at={0.02} dur={0.36} uiId="recap-title">
        <div style={{ fontSize: isLandscape ? 50 : 58, fontWeight: 900, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </MotionCue>

      <div data-ui-id="recap-list" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {safeItems.map((text, i) => {
          const enterAt = 0.1 + i * 0.18;
          const checkAt = enterAt + 0.22;
          const checked = localT >= checkAt;
          const checkPop = springEval(localT - checkAt, { stiffness: 360, damping: 18 });
          return (
            <MotionCue key={i} enter="slide-up" at={enterAt} dur={0.34} uiId={`recap-row-${i + 1}`}>
              <GlassCard elevated={checked} padding="24px 30px">
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: hardEdge ? 0 : 16,
                      background: checked ? '#34C759' : tokens.surface,
                      border: `2.5px solid ${checked ? '#34C759' : tokens.border}`,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 30,
                      fontWeight: 900,
                      flexShrink: 0,
                      transform: `scale(${(checked ? 0.8 + 0.2 * checkPop : 1).toFixed(4)})`,
                    }}
                  >
                    {checked ? '✓' : ''}
                  </div>
                  <div style={{ fontSize: 31, fontWeight: 800, color: tokens.fg, lineHeight: 1.38 }}>
                    {text}
                  </div>
                </div>
              </GlassCard>
            </MotionCue>
          );
        })}
      </div>

      {footerNote && (
        <MotionCue enter="fade-blur" at={1.1} dur={0.36} uiId="recap-footer">
          <div
            style={{
              textAlign: 'center',
              fontSize: 28,
              fontWeight: 800,
              color: tokens.accent,
              fontFamily: tokens.fontMono,
            }}
          >
            ✦ {footerNote}
          </div>
        </MotionCue>
      )}
    </StageShell>
  );
};
