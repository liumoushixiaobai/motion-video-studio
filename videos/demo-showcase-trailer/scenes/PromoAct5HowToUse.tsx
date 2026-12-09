import React from 'react';
import { useSceneClock } from '@core/clock';
import { clamp, easeOutCubic, easeOutExpo, lerp } from '@kit/primitives';
import { easeOutBack } from './promoUtils';

const STEPS = [
  {
    num: '01',
    tag: 'PICK RECIPE',
    title: '面板点菜 · 自由混搭全库配方',
    desc: '打开交互式素材库，随心勾选「视觉皮肤 + 动效 + 节奏 + 音效」，一键复制给 AI',
    accent: '#0071E3',
    cmd: 'npm run panel',
  },
  {
    num: '02',
    tag: 'STORYBOARD',
    title: '自动生成轻量分镜 storyboard.json',
    desc: '复用 30 套确定性 UI 积木 + 1,699 开源组件，零复制脚手架，按需定制高潮镜',
    accent: '#5856D6',
    cmd: 'videos/<slug>/storyboard.json',
  },
  {
    num: '03',
    tag: 'BEAT SYNC',
    title: '丢入任意 BGM · 自动踩拍与混音',
    desc: 'FFmpeg 分析任意 MP3/WAV 的 BPM 与高潮 Drop 点，镜头与 320 个 CC0 音效自动对齐',
    accent: '#D97706',
    cmd: 'vstudio analyze-audio bgm.mp3',
  },
  {
    num: '04',
    tag: 'AI PIN & 60FPS',
    title: 'AI Pin 点选精修 → 60fps 直出',
    desc: 'Studio 里哪里不满意直接点选打 Pin 让 AI 局部微调，拼图验收后 4 路 Chrome 无损导出',
    accent: '#16A34A',
    cmd: 'npm run studio / render',
  },
];

/**
 * Act 05 (15.50s - 20.00s · 9 beats @ 120 BPM)
 * Crystal-Clear 4-Step Product Walkthrough ("How To Use Motion Video Studio")
 * Hybrid Apple Silver-White Step Cards + Linear Dark Live Quickstart Terminal.
 */
export const PromoAct5HowToUse: React.FC = () => {
  const { localT, width, height } = useSceneClock();

  const headerP = easeOutExpo(clamp(localT / 0.45, 0, 1));
  const termP = easeOutBack(clamp((localT - 2.35) / 0.52, 0, 1), 1.2);
  const cursorBlink = Math.floor(localT * 3) % 2 === 0 ? 1 : 0.15;

  const cmdFull = 'git clone github.com/liumoushixiaobai/motion-video-studio && npm run setup && npm run studio';
  const typedLen = Math.floor(cmdFull.length * easeOutCubic(clamp((localT - 2.55) / 1.45, 0, 1)));
  const typedText = cmdFull.slice(0, typedLen);

  return (
    <div
      data-ui-id="promo-act5-how-to-use"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #F7F8FA 0%, #ECEEF3 100%)',
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
        color: '#1D1D1F',
        padding: '132px 60px 260px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Header */}
      <div
        data-ui-id="act5-header"
        style={{
          opacity: headerP,
          transform: `translate3d(0, ${lerp(-22, 0, headerP).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: '#1D1D1F',
            color: '#FFFFFF',
            fontFamily: "'SF Mono', ui-monospace, monospace",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.12em',
          }}
        >
          HOW IT WORKS · 4 步上手整片流水线
        </div>
        <div style={{ marginTop: 18, fontSize: 60, fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.15 }}>
          这个项目怎么用？
        </div>
        <div style={{ marginTop: 8, fontSize: 28, fontWeight: 500, color: '#6E6E73' }}>
          你只管挑风格与节奏，剩下的工程、踩拍与 60fps 渲染全交给引擎
        </div>
      </div>

      {/* 4 Staggered Workflow Step Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 28 }}>
        {STEPS.map((st, idx) => {
          const dt = localT - (0.3 + idx * 0.45);
          const pop = easeOutBack(clamp(dt / 0.48, 0, 1), 1.15);
          const alpha = clamp(dt / 0.22, 0, 1);
          const activeGlow = localT >= 0.3 + idx * 0.45 && localT < 0.3 + (idx + 1) * 0.55;

          return (
            <div
              key={st.num}
              data-ui-id={`act5-step-${st.num}`}
              style={{
                borderRadius: 24,
                backgroundColor: '#FFFFFF',
                border: activeGlow
                  ? `2.5px solid ${st.accent}`
                  : '1.5px solid rgba(0, 0, 0, 0.08)',
                padding: '26px 30px',
                boxShadow: activeGlow
                  ? `0 20px 44px rgba(0, 113, 227, 0.14)`
                  : '0 10px 28px rgba(15, 23, 42, 0.05)',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: alpha,
                transform: `translate3d(${lerp(36, 0, clamp(pop, 0, 1.08)).toFixed(2)}px, 0, 0) scale(${lerp(
                  0.96,
                  1,
                  clamp(pop, 0, 1.05)
                ).toFixed(4)})`,
              }}
            >
              {/* Number Badge */}
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 20,
                  backgroundColor: st.accent,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: "'SF Mono', ui-monospace, monospace",
                  fontSize: 34,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {st.num}
              </div>

              {/* Copy */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ fontSize: 32, fontWeight: 800, color: '#1D1D1F' }}>{st.title}</span>
                  <span
                    style={{
                      fontFamily: "'SF Mono', ui-monospace, monospace",
                      fontSize: 16,
                      fontWeight: 700,
                      color: st.accent,
                      backgroundColor: `${st.accent}14`,
                      padding: '5px 12px',
                      borderRadius: 8,
                      flexShrink: 0,
                    }}
                  >
                    {st.cmd}
                  </span>
                </div>
                <div style={{ marginTop: 8, fontSize: 22, color: '#52525B', lineHeight: 1.42 }}>
                  {st.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Linear Dark Quickstart Terminal Card */}
      <div
        data-ui-id="act5-terminal"
        style={{
          marginTop: 26,
          borderRadius: 22,
          backgroundColor: '#111318',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          padding: '24px 30px',
          boxShadow: '0 24px 56px rgba(15, 23, 42, 0.22)',
          opacity: clamp(termP, 0, 1),
          transform: `translate3d(0, ${lerp(32, 0, clamp(termP, 0, 1.08)).toFixed(2)}px, 0)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FF5F56' }} />
          <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FFBD2E' }} />
          <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#27C93F' }} />
          <span
            style={{
              marginLeft: 10,
              fontFamily: "'SF Mono', ui-monospace, monospace",
              fontSize: 17,
              color: '#94A3B8',
            }}
          >
            QUICKSTART · 30 秒本地跑通
          </span>
        </div>
        <div
          style={{
            fontFamily: "'SF Mono', 'JetBrains Mono', ui-monospace, monospace",
            fontSize: 21,
            lineHeight: 1.55,
            color: '#E2E8F0',
            wordBreak: 'break-all',
            minHeight: 68,
          }}
        >
          <span style={{ color: '#38BDF8', fontWeight: 700 }}>$ </span>
          <span>{typedText}</span>
          <span
            style={{
              display: 'inline-block',
              width: 11,
              height: 24,
              backgroundColor: '#38BDF8',
              verticalAlign: 'middle',
              marginLeft: 4,
              opacity: cursorBlink,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default PromoAct5HowToUse;
