import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import {
  BorderBeam,
  CounterNum,
  GlassCard,
  MotionCue,
  StageShell,
  clamp,
  easeOutExpo,
  hexToRgba,
  isHardEdgeStyle,
  springEval,
} from '../primitives';

/**
 * 20. `mock-chat-stream`
 * Sleek iMessage / WeChat glass conversation with deterministic typing indicator & popping bubbles.
 */
export interface ChatMessage {
  sender: 'them' | 'me';
  text: string;
  time?: string;
}

export interface MockChatStreamProps {
  contactName?: string;
  statusText?: string;
  messages?: ChatMessage[];
}

export const MockChatStream: React.FC<MockChatStreamProps> = ({
  contactName = '效率搭档 · Alex',
  statusText = '在线 · 极简模式',
  messages = [
    { sender: 'them', text: '你最近怎么做到每天 4 点就收工的？', time: '14:02' },
    { sender: 'me', text: '把手机通知全关了，改用 90 分钟深度心流窗。', time: '14:03' },
    { sender: 'them', text: '不怕漏掉老板的紧急消息吗？', time: '14:03' },
    { sender: 'me', text: '只开 3 人白名单，98% 所谓“急事”其实都能等。', time: '14:04' },
  ],
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeMsgs = Array.isArray(messages) ? messages : [];

  return (
    <StageShell uiId="scene-mock-chat-stream" eyebrow="CHAT MOCKUP" badge="MESSAGES">
      <MotionCue enter="spring-pop" at={0.04} dur={0.42} uiId="chat-window">
        <GlassCard elevated beam padding={0}>
          {/* Header */}
          <div
            data-ui-id="chat-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '24px 32px',
              borderBottom: `1px solid ${tokens.border}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: hardEdge ? 0 : 999,
                  background: tokens.accent,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                {contactName.slice(0, 1)}
              </div>
              <div>
                <div style={{ fontSize: 30, fontWeight: 800, color: tokens.fg }}>{contactName}</div>
                <div style={{ fontSize: 22, color: '#34C759', fontWeight: 600 }}>● {statusText}</div>
              </div>
            </div>
          </div>

          {/* Bubbles */}
          <div
            data-ui-id="chat-bubbles"
            style={{
              padding: isLandscape ? '28px 36px' : '34px 32px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {safeMsgs.map((msg, i) => {
              const at = 0.16 + i * 0.34;
              const isMe = msg.sender === 'me';
              return (
                <MotionCue
                  key={i}
                  enter="spring-pop"
                  at={at}
                  dur={0.36}
                  uiId={`chat-bubble-${i + 1}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '82%',
                      padding: '20px 26px',
                      borderRadius: hardEdge
                        ? 0
                        : isMe
                          ? '26px 26px 6px 26px'
                          : '26px 26px 26px 6px',
                      background: isMe
                        ? tokens.accent
                        : tokens.isDark
                          ? 'rgba(255,255,255,0.1)'
                          : '#EFEFF4',
                      color: isMe ? '#FFFFFF' : tokens.fg,
                      fontSize: 30,
                      fontWeight: 600,
                      lineHeight: 1.42,
                    }}
                  >
                    {msg.text}
                  </div>
                  {msg.time && (
                    <span style={{ fontSize: 20, color: tokens.muted, marginTop: 6, fontFamily: tokens.fontMono }}>
                      {msg.time}
                    </span>
                  )}
                </MotionCue>
              );
            })}

            {/* Deterministic typing dots near end */}
            {localT > 0.16 + safeMsgs.length * 0.34 && (
              <div style={{ display: 'flex', gap: 8, padding: '14px 20px', alignSelf: 'flex-start', borderRadius: 999, background: tokens.surfaceElevated }}>
                {[0, 1, 2].map((d) => {
                  const bounce = Math.sin(localT * 8 - d * 1.1) * 5;
                  return (
                    <span
                      key={d}
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 999,
                        background: tokens.muted,
                        transform: `translateY(${bounce.toFixed(1)}px)`,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 21. `mock-phone-app`
 * Titanium iPhone Pro bezel displaying interactive focus switches flipping deterministically on beat!
 */
export interface PhoneToggleItem {
  title: string;
  desc: string;
  flipAt?: number;
}

export interface MockPhoneAppProps {
  appName?: string;
  statusHeadline?: string;
  toggles?: PhoneToggleItem[];
  calloutText?: string;
}

export const MockPhoneApp: React.FC<MockPhoneAppProps> = ({
  appName = 'Deep Flow OS',
  statusHeadline = '极简专注控制台',
  toggles = [
    { title: '静默群聊红点', desc: '屏蔽非白名单横幅', flipAt: 0.45 },
    { title: '灰度降噪界面', desc: '减少高饱和多巴胺刺激', flipAt: 0.9 },
    { title: '90 分钟心流锁', desc: '锁定单任务专注窗', flipAt: 1.35 },
  ],
  calloutText = '3 项开关一键开启，即刻清场',
}) => {
  const { localT, beatPulse, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeToggles = Array.isArray(toggles) ? toggles : [];

  const phoneW = isLandscape ? 460 : 620;

  return (
    <StageShell uiId="scene-mock-phone-app" eyebrow="DEVICE MOCKUP" badge="iOS 26">
      <div
        style={{
          display: 'flex',
          flexDirection: isLandscape ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
        }}
      >
        <MotionCue enter="spring-pop" at={0.05} dur={0.5} uiId="phone-frame">
          <div
            style={{
              position: 'relative',
              width: phoneW,
              borderRadius: hardEdge ? 0 : 64,
              padding: 18,
              background: tokens.isDark
                ? 'linear-gradient(145deg, #3A4050 0%, #161922 50%, #2C313E 100%)'
                : 'linear-gradient(145deg, #E5E7EB 0%, #B8BEC9 50%, #F3F4F6 100%)',
              boxShadow: tokens.isDark
                ? '0 36px 80px rgba(0,0,0,0.65)'
                : '0 34px 74px rgba(15,23,42,0.18)',
            }}
          >
            {!hardEdge && <BorderBeam speed={0.4} radius={64} borderWidth={3} />}
            {/* Inner Screen */}
            <div
              style={{
                borderRadius: hardEdge ? 0 : 48,
                background: tokens.isDark ? '#0B0E17' : '#F5F5F7',
                padding: '28px 28px 36px',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              {/* Dynamic Island notch */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
                <div
                  style={{
                    width: 156,
                    height: 36,
                    borderRadius: 999,
                    background: '#09090B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                  }}
                >
                  <span style={{ width: 12, height: 12, borderRadius: 999, background: '#34C759' }} />
                  <span style={{ fontSize: 16, color: '#FFFFFF', fontFamily: tokens.fontMono, fontWeight: 700 }}>
                    FLOW
                  </span>
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: tokens.accent, fontFamily: tokens.fontMono }}>
                  {appName}
                </div>
                <div style={{ fontSize: 38, fontWeight: 900, color: tokens.fg, marginTop: 4 }}>
                  {statusHeadline}
                </div>
              </div>

              {/* Interactive Toggles */}
              {safeToggles.map((item, i) => {
                const flipAt = item.flipAt ?? 0.4 + i * 0.42;
                const onProg = easeOutExpo(clamp((localT - flipAt) / 0.24, 0, 1));
                const isOn = onProg > 0.5;
                return (
                  <div
                    key={i}
                    data-ui-id={`phone-toggle-${i + 1}`}
                    style={{
                      padding: '22px 24px',
                      borderRadius: hardEdge ? 0 : 24,
                      background: tokens.surfaceElevated,
                      border: `1px solid ${isOn ? hexToRgba(tokens.accent, 0.35) : tokens.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: tokens.fg }}>{item.title}</div>
                      <div style={{ fontSize: 21, color: tokens.muted, marginTop: 4 }}>{item.desc}</div>
                    </div>
                    {/* iOS Toggle Switch */}
                    <div
                      style={{
                        width: 82,
                        height: 46,
                        borderRadius: hardEdge ? 0 : 999,
                        padding: 4,
                        background: isOn
                          ? '#34C759'
                          : tokens.isDark
                            ? 'rgba(255,255,255,0.16)'
                            : '#D1D5DB',
                        display: 'flex',
                        alignItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: hardEdge ? 0 : 999,
                          background: '#FFFFFF',
                          boxShadow: '0 3px 8px rgba(0,0,0,0.2)',
                          transform: `translateX(${(onProg * 36).toFixed(1)}px)`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </MotionCue>

        {calloutText && (
          <MotionCue enter="slide-up" at={1.25} dur={0.38} uiId="phone-callout">
            <div
              style={{
                padding: '18px 30px',
                borderRadius: hardEdge ? 0 : 999,
                background: tokens.accent,
                color: '#FFFFFF',
                fontSize: 28,
                fontWeight: 800,
                transform: `scale(${(1 + beatPulse * 0.04).toFixed(4)})`,
                boxShadow: `0 16px 34px ${hexToRgba(tokens.accent, 0.35)}`,
              }}
            >
              ✦ {calloutText}
            </div>
          </MotionCue>
        )}
      </div>
    </StageShell>
  );
};

/**
 * 22. `mock-os-windows`
 * Overlapping macOS / Classic Pixel OS cascading windows with crisp title bars & lifted shadow.
 */
export interface OsWindowSpec {
  title: string;
  tag: string;
  heading: string;
  body: string;
}

export interface MockOsWindowsProps {
  eyebrow?: string;
  windows?: OsWindowSpec[];
}

export const MockOsWindows: React.FC<MockOsWindowsProps> = ({
  eyebrow = 'DESKTOP WORKFLOW',
  windows = [
    { title: '01 · Copy.md', tag: 'STEP 1', heading: '写清核心冲突与金句', body: '系统自动识别数据指标、对比反差与高潮节点' },
    { title: '02 · StyleKit.json', tag: 'STEP 2', heading: '一键锁死全片配色与音效', body: '主视觉 70% 极简银白 + 高潮 30% 暗夜极光' },
    { title: '03 · Studio.app', tag: 'STEP 3', heading: '实时预览 · 画布点选即改', body: '拖拽分镜拍数，下游镜头与音效自动吸拍顺移' },
  ],
}) => {
  const { localT, width, height } = useSceneClock();
  const tokens = useStyleTokens();
  const isLandscape = width > height;
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeWins = Array.isArray(windows) ? windows : [];

  return (
    <StageShell uiId="scene-mock-os-windows" eyebrow={eyebrow} badge="MULTI-WINDOW">
      <div
        data-ui-id="os-windows-stack"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: isLandscape ? 16 : 24,
        }}
      >
        {safeWins.map((win, i) => {
          const at = 0.08 + i * 0.34;
          const sp = springEval(localT - at, { stiffness: 280, damping: 20 });
          const vis = clamp((localT - at) / 0.12, 0, 1);
          const offsetX = isLandscape ? i * 44 : i * 18;
          const isFront = i === safeWins.length - 1;
          return (
            <div
              key={i}
              data-ui-id={`os-window-${i + 1}`}
              style={{
                opacity: vis,
                marginLeft: offsetX,
                marginRight: Math.max(0, (safeWins.length - 1 - i) * 18),
                transform: `translate3d(0, ${((1 - sp) * 48).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * sp).toFixed(4)})`,
              }}
            >
              <GlassCard elevated={isFront} beam={isFront} padding={0}>
                {/* OS Title Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 24px',
                    borderBottom: `1px solid ${tokens.border}`,
                    background: tokens.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.035)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ width: 14, height: 14, borderRadius: hardEdge ? 0 : 999, background: '#FF5F56' }} />
                    <span style={{ width: 14, height: 14, borderRadius: hardEdge ? 0 : 999, background: '#FFBD2E' }} />
                    <span style={{ width: 14, height: 14, borderRadius: hardEdge ? 0 : 999, background: '#27C93F' }} />
                  </div>
                  <span style={{ fontSize: 22, fontFamily: tokens.fontMono, fontWeight: 700, color: tokens.muted }}>
                    {win.title}
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      fontFamily: tokens.fontMono,
                      fontWeight: 800,
                      color: tokens.accent,
                    }}
                  >
                    {win.tag}
                  </span>
                </div>
                <div style={{ padding: '26px 30px' }}>
                  <div style={{ fontSize: 34, fontWeight: 900, color: tokens.fg }}>{win.heading}</div>
                  <div style={{ fontSize: 25, color: tokens.muted, marginTop: 8, lineHeight: 1.45 }}>
                    {win.body}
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

/**
 * 23. `mock-search-reveal`
 * Raycast / Apple Spotlight search bar typing character-by-character → expanding instant hit panel!
 */
export interface SearchResultRow {
  title: string;
  meta: string;
  badge: string;
}

export interface MockSearchRevealProps {
  eyebrow?: string;
  query?: string;
  results?: SearchResultRow[];
}

export const MockSearchReveal: React.FC<MockSearchRevealProps> = ({
  eyebrow = 'SPOTLIGHT SEARCH',
  query = '如何快速找回深度专注力？',
  results = [
    { title: '深度心流 90 分钟协议', meta: '推荐方案 · 经 30 天实测效率提升 3.2×', badge: 'BEST' },
    { title: 'iOS 免打扰白名单模板', meta: '自动过滤 98% 非紧急红点与营销推送', badge: 'UI' },
    { title: '120 BPM 纯器乐节拍清单', meta: '零歌词无干扰，稳定前额叶专注状态', badge: 'BGM' },
  ],
}) => {
  const { localT } = useSceneClock();
  const tokens = useStyleTokens();
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeResults = Array.isArray(results) ? results : [];

  const typeProg = clamp((localT - 0.12) / 0.78, 0, 1);
  const visibleQuery = query.slice(0, Math.floor(typeProg * query.length));
  const cursorOn = Math.floor(localT * 3.5) % 2 === 0;
  const panelProg = easeOutExpo(clamp((localT - 0.92) / 0.36, 0, 1));

  return (
    <StageShell uiId="scene-mock-search-reveal" eyebrow={eyebrow} badge="⌘ SPACE">
      {/* Search Input Bar */}
      <MotionCue enter="spring-pop" at={0.04} dur={0.38} uiId="search-input-bar">
        <GlassCard elevated beam padding="26px 32px">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={tokens.accent} strokeWidth="2.6" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 700, color: tokens.fg }}>
              {visibleQuery}
              <span
                style={{
                  display: 'inline-block',
                  width: 4,
                  height: 38,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                  background: cursorOn ? tokens.accent : 'transparent',
                }}
              />
            </div>
            <span
              style={{
                padding: '8px 16px',
                borderRadius: hardEdge ? 0 : 10,
                background: tokens.accentSoft,
                color: tokens.accent,
                fontFamily: tokens.fontMono,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              ↵
            </span>
          </div>
        </GlassCard>
      </MotionCue>

      {/* Dropdown Result Panel */}
      <div
        data-ui-id="search-results-panel"
        style={{
          opacity: panelProg,
          transform: `translate3d(0, ${((1 - panelProg) * 32).toFixed(1)}px, 0) scale(${(0.96 + 0.04 * panelProg).toFixed(4)})`,
        }}
      >
        <GlassCard elevated padding="18px">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {safeResults.map((res, i) => {
              const isTop = i === 0;
              return (
                <div
                  key={i}
                  data-ui-id={`search-result-${i + 1}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 18,
                    padding: '22px 26px',
                    borderRadius: hardEdge ? 0 : 16,
                    background: isTop ? tokens.accentSoft : 'transparent',
                    border: isTop ? `1.5px solid ${hexToRgba(tokens.accent, 0.35)}` : '1.5px solid transparent',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: isTop ? tokens.accent : tokens.fg }}>
                      {res.title}
                    </div>
                    <div style={{ fontSize: 23, color: tokens.muted, marginTop: 4 }}>{res.meta}</div>
                  </div>
                  <span
                    style={{
                      padding: '8px 16px',
                      borderRadius: hardEdge ? 0 : 999,
                      background: isTop ? tokens.accent : tokens.surface,
                      color: isTop ? '#FFFFFF' : tokens.muted,
                      fontSize: 20,
                      fontWeight: 800,
                      fontFamily: tokens.fontMono,
                      flexShrink: 0,
                    }}
                  >
                    {res.badge}
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </StageShell>
  );
};

/**
 * 24. `mock-danmu-comments`
 * Multi-lane floating danmu tracks + pinned featured comment card with live rising like counter!
 */
export interface MockDanmuCommentsProps {
  eyebrow?: string;
  danmuLines?: string[];
  featuredUser?: string;
  featuredComment?: string;
  likesFrom?: number;
  likesTo?: number;
}

export const MockDanmuComments: React.FC<MockDanmuCommentsProps> = ({
  eyebrow = 'COMMUNITY ECHO',
  danmuLines = [
    '太真实了，刚打开电脑就被弹窗带偏',
    '苹果这个银白质感绝了！！',
    '已经开启 90 分钟免打扰，效率直接翻倍',
    '这就是我每天晚上焦虑的根本原因...',
    '收藏了，明天上班第一件事照着设置',
    '23 分钟切换税直接给我看醒了',
  ],
  featuredUser = '@林深见鹿 · 热评第一',
  featuredComment = '照着关掉非白名单推送才三天，晚上 9 点第一次感觉大脑是清爽的，不再被掏空！',
  likesFrom = 1280,
  likesTo = 18940,
}) => {
  const { localT, beatPulse } = useSceneClock();
  const tokens = useStyleTokens();
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);
  const safeDanmu = Array.isArray(danmuLines) ? danmuLines : [];

  return (
    <StageShell uiId="scene-mock-danmu-comments" eyebrow={eyebrow} badge="LIVE COMMENTS">
      {/* Multi-lane scrolling danmu tracks */}
      <div
        data-ui-id="danmu-tracks"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          overflow: 'hidden',
          padding: '8px 0',
        }}
      >
        {[0, 1, 2].map((lane) => {
          const laneItems = safeDanmu.filter((_, idx) => idx % 3 === lane);
          const speed = 150 + lane * 45;
          const shift = -((localT * speed + lane * 140) % 720);
          return (
            <div
              key={lane}
              style={{
                display: 'flex',
                gap: 20,
                whiteSpace: 'nowrap',
                transform: `translate3d(${shift.toFixed(1)}px, 0, 0)`,
              }}
            >
              {[...laneItems, ...laneItems, ...laneItems].map((txt, j) => (
                <span
                  key={j}
                  style={{
                    padding: '14px 26px',
                    borderRadius: hardEdge ? 0 : 999,
                    background: tokens.surfaceElevated,
                    border: `1px solid ${tokens.border}`,
                    fontSize: 28,
                    fontWeight: 700,
                    color: j % 2 === 0 ? tokens.fg : tokens.muted,
                  }}
                >
                  {txt}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {/* Pinned Top Comment Card */}
      <MotionCue enter="spring-pop" at={0.28} dur={0.46} uiId="danmu-featured-card">
        <GlassCard elevated beam accentTint padding="38px 38px">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: hardEdge ? 0 : 999,
                  background: tokens.accent,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                热
              </div>
              <span style={{ fontSize: 28, fontWeight: 800, color: tokens.fg }}>{featuredUser}</span>
            </div>
            <div
              data-ui-id="danmu-like-counter"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: hardEdge ? 0 : 999,
                background: 'rgba(255,59,48,0.14)',
                color: '#FF3B30',
                fontSize: 28,
                fontWeight: 900,
                transform: `scale(${(1 + beatPulse * 0.06).toFixed(4)})`,
              }}
            >
              <span>♥</span>
              <CounterNum from={likesFrom} to={likesTo} at={0.35} dur={1.2} />
            </div>
          </div>

          <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.48, color: tokens.fg }}>
            “{featuredComment}”
          </div>
        </GlassCard>
      </MotionCue>
    </StageShell>
  );
};

/**
 * 25. `mock-dynamic-island`
 * Signature iPhone Dynamic Island morphing smoothly from compact pill → full rich Live Activity card!
 */
export interface MockDynamicIslandProps {
  compactLabel?: string;
  expandedTitle?: string;
  expandedSubtitle?: string;
  timerText?: string;
  caption?: string;
}

export const MockDynamicIsland: React.FC<MockDynamicIslandProps> = ({
  compactLabel = '心流模式',
  expandedTitle = '深度心流 · 已锁定',
  expandedSubtitle = '已自动屏蔽 240 条通知 · 纯器乐节拍中',
  timerText = '89:59',
  caption = '一眼可见的状态反馈，无需解锁分神',
}) => {
  const { localT, beatPulse } = useSceneClock();
  const tokens = useStyleTokens();
  const hardEdge = isHardEdgeStyle(tokens.uiStyleId, tokens.radius);

  const expandProg = clamp(springEval(localT - 0.38, { stiffness: 220, damping: 18 }), 0, 1.06);
  const w = 320 + clamp(expandProg, 0, 1) * 560;
  const h = 92 + clamp(expandProg, 0, 1) * 210;
  const detailOpacity = clamp((localT - 0.56) / 0.25, 0, 1);

  return (
    <StageShell uiId="scene-mock-dynamic-island" eyebrow="LIVE ACTIVITY" badge="DYNAMIC ISLAND">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        {/* Morphing Dynamic Island Container */}
        <div
          data-ui-id="dynamic-island-pill"
          style={{
            width: Math.min(890, w),
            height: h,
            borderRadius: hardEdge ? 0 : Math.max(42, 54 - clamp(expandProg, 0, 1) * 12),
            background: '#0A0B0F',
            color: '#FFFFFF',
            border: `2px solid rgba(255,255,255,0.14)`,
            boxShadow: `0 30px 72px rgba(0,0,0,0.42), 0 0 ${Math.round(32 + beatPulse * 24)}px ${hexToRgba(tokens.accent, 0.34)}`,
            padding: '24px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {!hardEdge && <BorderBeam speed={0.5} radius={44} borderWidth={2.5} />}

          {/* Top Row (always visible) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  background: `linear-gradient(135deg, ${tokens.accent}, #38BDF8)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 900,
                }}
              >
                ✦
              </span>
              <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.01em' }}>
                {detailOpacity > 0.5 ? expandedTitle : compactLabel}
              </span>
            </div>

            {/* Live Waveform Bars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 34 }}>
              {[0, 1, 2, 3, 4].map((b) => {
                const bh = 10 + (Math.sin(localT * 9 + b * 1.4) * 0.5 + 0.5) * (20 + beatPulse * 14);
                return (
                  <span
                    key={b}
                    style={{
                      width: 6,
                      height: bh,
                      borderRadius: 999,
                      background: b % 2 === 0 ? tokens.accent : '#34C759',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Expanded Body */}
          {detailOpacity > 0.02 && (
            <div
              data-ui-id="dynamic-island-body"
              style={{
                opacity: detailOpacity,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 20,
                marginTop: 18,
              }}
            >
              <div style={{ fontSize: 25, color: '#94A3B8', lineHeight: 1.4, maxWidth: 520 }}>
                {expandedSubtitle}
              </div>
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 900,
                  fontFamily: tokens.fontMono,
                  color: '#34C759',
                  lineHeight: 1,
                }}
              >
                {timerText}
              </div>
            </div>
          )}
        </div>

        {caption && (
          <MotionCue enter="fade-blur" at={0.78} dur={0.42} uiId="dynamic-island-caption">
            <GlassCard padding="22px 34px">
              <div style={{ fontSize: 30, fontWeight: 700, color: tokens.muted, textAlign: 'center' }}>
                {caption}
              </div>
            </GlassCard>
          </MotionCue>
        )}
      </div>
    </StageShell>
  );
};
