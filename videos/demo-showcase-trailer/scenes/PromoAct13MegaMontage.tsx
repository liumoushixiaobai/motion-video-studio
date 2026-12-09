import React from 'react';
import { useSceneClock } from '@core/clock';
import { ErodedVermilionSeal, PHYSICAL_FILTER_IDS, PhysicalBrushFilters, clamp, easeOutExpo, lerp } from '@kit/primitives';

interface PureUiSlide {
  era: string;
  name: string;
  sub: string;
  bg: string;
  surface: string;
  fg: string;
  accent: string;
  accent2: string;
  motion: 'left' | 'right' | 'up' | 'down' | 'zoom' | 'tilt';
  kind:
    | 'song-ink'
    | 'p5'
    | 'mondrian'
    | 'wukong'
    | 'hongren'
    | 'vangogh'
    | 'cyberpunk'
    | 'hokusai'
    | 'balatro'
    | 'elden'
    | 'apple'
    | 'zelda'
    | 'nothing'
    | 'hollow'
    | 'klimt'
    | 'hades'
    | 'op1'
    | 'octopath'
    | 'kandinsky'
    | 'linear';
}

const SLIDES: PureUiSlide[] = [
  { era: 'NORTHERN SONG · INK UI', name: '青绿山水 · 长卷数据卡', sub: '宣纸罩染 × 石青进度条', bg: '#D6C49A', surface: '#F8F2E2', fg: '#182422', accent: '#1B5E63', accent2: '#9E3A2F', motion: 'zoom', kind: 'song-ink' },
  { era: 'ATLUS · 1:1 CODE HUD', name: '女神异闻录 5 · 战斗轮', sub: '红黑锯齿斜切指令 UI', bg: '#D91926', surface: '#0A0A0C', fg: '#FFFFFF', accent: '#E60012', accent2: '#FACC15', motion: 'left', kind: 'p5' },
  { era: 'DE STIJL · GRID UI', name: '蒙德里安 · 三原色网格', sub: '12px 黑线建筑排版', bg: '#F5F3EB', surface: '#D62828', fg: '#FFFFFF', accent: '#1449A8', accent2: '#F2C12E', motion: 'up', kind: 'mondrian' },
  { era: 'ACTION EPIC · 1:1 HUD', name: '黑神话：悟空 · 三槽法术', sub: '玄墨鎏金血蓝气槽动效', bg: '#0E0D0B', surface: '#181510', fg: '#FAF5E4', accent: '#D4AF37', accent2: '#56C2E6', motion: 'right', kind: 'wukong' },
  { era: 'XINAN · DRY BRUSH UI', name: '弘仁 · 枯笔折带石牌', sub: '多毛分叉飞白 × 朱砂印', bg: '#EAE6DC', surface: '#F9F7F1', fg: '#1A1C1E', accent: '#263743', accent2: '#9E3A2F', motion: 'down', kind: 'hongren' },
  { era: 'IMPASTO · GAUGE UI', name: '梵高 · 星月夜涡旋仪', sub: '3D 立体油画高光仪表', bg: '#0B1A3E', surface: '#132A60', fg: '#FFFBEB', accent: '#F4D35E', accent2: '#60A5FA', motion: 'tilt', kind: 'vangogh' },
  { era: 'NIGHT CITY · 1:1 HUD', name: '赛博朋克 2077 · 矩阵', sub: '电黄切角 × 十六进制扫描', bg: '#0C0B12', surface: '#161420', fg: '#FCEE0A', accent: '#FCEE0A', accent2: '#00F0FF', motion: 'left', kind: 'cyberpunk' },
  { era: 'UKIYO-E · WOODCUT UI', name: '北斋 · 浮世绘木刻卡', sub: '手雕木刻边 × 普鲁士蓝', bg: '#EDE2C8', surface: '#FAF3E1', fg: '#102945', accent: '#123154', accent2: '#B83B2A', motion: 'zoom', kind: 'hokusai' },
  { era: 'ROGUELIKE · 1:1 HUD', name: '小丑牌 · 270×60 倍率', sub: 'CRT 扫描线扑克计分器', bg: '#134031', surface: '#1E252B', fg: '#FFFFFF', accent: '#0093FF', accent2: '#FE4C40', motion: 'up', kind: 'balatro' },
  { era: 'SOULSLIKE · 1:1 HUD', name: '艾尔登法环 · BOSS 血条', sub: '猩红残影掉血 × 黄金大字', bg: '#0C0E0A', surface: '#171912', fg: '#F3D686', accent: '#E8C56E', accent2: '#991B1B', motion: 'right', kind: 'elden' },
  { era: 'APPLE LIQUID GLASS', name: '苹果白银 · 液态毛玻璃', sub: '20px 晶体折射 KPI 面板', bg: '#F2F4F8', surface: '#FFFFFF', fg: '#1D1D1F', accent: '#0071E3', accent2: '#5856D6', motion: 'down', kind: 'apple' },
  { era: 'ZONAI · 1:1 CODE HUD', name: '塞尔达 · 红心耐力轮', sub: '佐纳乌翠金旋转圆环 UI', bg: '#0A1A1C', surface: '#102B2C', fg: '#F0FDFA', accent: '#2DD4BF', accent2: '#F43F5E', motion: 'zoom', kind: 'zelda' },
  { era: 'GLYPH · DOT MATRIX', name: 'Nothing OS · 呼吸灯阵', sub: '发光 Glyph 环 × 红点阵', bg: '#101012', surface: '#18181B', fg: '#FFFFFF', accent: '#EF4444', accent2: '#FFFFFF', motion: 'left', kind: 'nothing' },
  { era: 'HAND-DRAWN · 1:1 HUD', name: '空洞骑士 · 灵魂球面具', sub: '液面起伏灵魂器 × 白面具', bg: '#0A1020', surface: '#152038', fg: '#F8FAFC', accent: '#93C5FD', accent2: '#FFFFFF', motion: 'tilt', kind: 'hollow' },
  { era: 'VIENNA GOLD MOSAIC', name: '克里姆特 · 鎏金马赛克', sub: '程序化金箔几何拼贴块', bg: '#16120B', surface: '#221B10', fg: '#FFFBEB', accent: '#E5B94C', accent2: '#9E3A2F', motion: 'right', kind: 'klimt' },
  { era: 'UNDERWORLD · 1:1 HUD', name: '黑帝斯 · 猩红神明祝福', sub: '斜切血条 × 菱形祝福徽章', bg: '#180A0E', surface: '#261117', fg: '#FFFFFF', accent: '#EF4444', accent2: '#F59E0B', motion: 'up', kind: 'hades' },
  { era: 'SWEDISH HARDWARE UI', name: 'Teenage Eng · OP-1 旋钮', sub: '四色物理旋钮 × OLED 波形', bg: '#EAEAE6', surface: '#F5F5F1', fg: '#111111', accent: '#FF5500', accent2: '#3B82F6', motion: 'down', kind: 'op1' },
  { era: 'HD-2D RPG · 1:1 HUD', name: '歧路旅人 · 鎏金 BP 豆', sub: '胡桃木雕花 × 4 颗发光菱豆', bg: '#1B130B', surface: '#271C12', fg: '#F6E7C8', accent: '#C8A464', accent2: '#F59E0B', motion: 'left', kind: 'octopath' },
  { era: 'BAUHAUS ABSTRACT UI', name: '康定斯基 · 几何交响', sub: '点线面节拍律动矢量图', bg: '#F7F4EC', surface: '#FFFFFF', fg: '#18181B', accent: '#DC2626', accent2: '#1D4ED8', motion: 'zoom', kind: 'kandinsky' },
  { era: 'SILICON VALLEY DARK', name: 'Linear · 暗夜极光终端', sub: '⌘K 命令面板 × 极光细描边', bg: '#08090D', surface: '#11131A', fg: '#F8FAFC', accent: '#818CF8', accent2: '#38BDF8', motion: 'right', kind: 'linear' },
];

/**
 * Act 10 (10 beats · 6.00s @ 100 BPM — Locked to CloZee 《Koto》 NUCLEAR DROP 1:56.14 -> 2:02.14!)
 * 100% Pure-Code 20-Style Live UI & Motion Rapid-Fire Directional-Whip Montage (ZERO raw images!).
 * Every exact half-beat (0.300s) slams into a completely distinct pure-code UI widget!
 */
export const PromoAct13MegaMontage: React.FC = () => {
  const { localT, duration, width, height } = useSceneClock();

  const slotDur = duration / SLIDES.length; // exact 0.300s = 1/2 beat @ 100 BPM!
  const rawIdx = Math.floor(localT / slotDur);
  const idx = clamp(rawIdx, 0, SLIDES.length - 1);
  const slotT = localT - rawIdx * slotDur;
  const punchP = easeOutExpo(clamp(slotT / 0.19, 0, 1));
  const flashAlpha = clamp(1 - slotT / 0.075, 0, 1) * 0.48;

  const s = SLIDES[idx];

  let tx = 0;
  let ty = 0;
  let rot = 0;
  let stageScale = lerp(1.18, 1.0, punchP);
  if (s.motion === 'left') tx = lerp(-340, 0, punchP);
  else if (s.motion === 'right') tx = lerp(340, 0, punchP);
  else if (s.motion === 'up') ty = lerp(-320, 0, punchP);
  else if (s.motion === 'down') ty = lerp(320, 0, punchP);
  else if (s.motion === 'zoom') stageScale = lerp(1.36, 1.0, punchP);
  else if (s.motion === 'tilt') {
    rot = lerp(-7, 0, punchP);
    stageScale = lerp(1.24, 1.0, punchP);
  }

  // Per-style authentic live pure-code UI micro-widget rendered in the centerpiece!
  const renderLiveWidget = () => {
    switch (s.kind) {
      case 'balatro':
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <span style={{ backgroundColor: '#0093FF', color: '#FFF', padding: '18px 34px', borderRadius: 14, fontSize: 64, fontWeight: 900 }}>270</span>
            <span style={{ color: '#FE4C40', fontSize: 60, fontWeight: 900 }}>×</span>
            <span style={{ backgroundColor: '#FE4C40', color: '#FFF', padding: '18px 34px', borderRadius: 14, fontSize: 64, fontWeight: 900 }}>60</span>
          </div>
        );
      case 'mondrian':
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 0.6fr', gap: 10, backgroundColor: '#111', border: '10px solid #111', height: 180 }}>
            <div style={{ backgroundColor: '#D62828' }} />
            <div style={{ backgroundColor: '#1449A8' }} />
            <div style={{ backgroundColor: '#F2C12E' }} />
          </div>
        );
      case 'cyberpunk':
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, fontFamily: "'SF Mono', monospace" }}>
            {['BD', '55', 'E9', '1C', '7A', 'BD', 'FF', '09'].map((h, i) => (
              <div key={i} style={{ padding: '18px 0', textAlign: 'center', fontSize: 32, fontWeight: 900, backgroundColor: i === 1 || i === 5 ? '#FCEE0A' : 'rgba(0,240,255,0.14)', color: i === 1 || i === 5 ? '#0A0A0C' : '#00F0FF', border: '2px solid #FCEE0A' }}>
                {h}
              </div>
            ))}
          </div>
        );
      case 'p5':
        return (
          <div style={{ display: 'flex', gap: 16, transform: 'rotate(-3deg)' }}>
            {['△ SKINS', '○ KIT 30', '× 60FPS'].map((t, i) => (
              <div key={t} style={{ flex: 1, padding: '22px 16px', backgroundColor: i === 0 ? '#FFF' : '#0A0A0C', color: i === 0 ? '#0A0A0C' : '#FFF', border: '5px solid #FFF', fontSize: 30, fontWeight: 900, textAlign: 'center' }}>
                {t}
              </div>
            ))}
          </div>
        );
      case 'hongren':
      case 'song-ink':
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 28px', border: `3px solid ${s.accent}`, backgroundColor: s.surface, filter: `url(#${PHYSICAL_FILTER_IDS.dryFeibai})` }}>
            <div>
              <div style={{ fontSize: 42, fontWeight: 900, fontFamily: "'Songti SC', serif" }}>枯笔飞白 · 留白见山</div>
              <div style={{ marginTop: 12, height: 12, width: 420, backgroundColor: s.accent }} />
            </div>
            <ErodedVermilionSeal char={s.kind === 'hongren' ? '渐' : '宋'} size={76} />
          </div>
        );
      case 'zelda':
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 48, color: '#F43F5E', letterSpacing: 6 }}>♥♥♥♥♥♥♥♥</div>
            <div style={{ width: 96, height: 96, borderRadius: '50%', border: '12px solid #22C55E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: '#5EEAD4' }}>
              MAX
            </div>
          </div>
        );
      case 'octopath':
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, padding: '24px 0' }}>
            {[0, 1, 2, 3].map((d) => (
              <div key={d} style={{ width: 46, height: 46, transform: 'rotate(45deg)', backgroundColor: '#F59E0B', border: '4px solid #FEF3C7', boxShadow: '0 0 24px rgba(245,158,11,0.9)' }} />
            ))}
          </div>
        );
      case 'op1':
        return (
          <div style={{ display: 'flex', justifyContent: 'space-around', padding: '14px 0' }}>
            {['#3B82F6', '#22C55E', '#E5E7EB', '#FF5500'].map((c, i) => (
              <div key={c} style={{ width: 92, height: 92, borderRadius: '50%', backgroundColor: c, border: '4px solid #111', transform: `rotate(${i * 42}deg)`, position: 'relative' }}>
                <div style={{ position: 'absolute', left: '50%', top: 10, width: 6, height: 26, backgroundColor: '#111', transform: 'translateX(-50%)' }} />
              </div>
            ))}
          </div>
        );
      case 'elden':
      case 'wukong':
      case 'hades':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ height: 22, backgroundColor: 'rgba(255,255,255,0.12)', border: `2px solid ${s.accent}` }}>
              <div style={{ width: '82%', height: '100%', backgroundColor: s.accent2 }} />
            </div>
            <div style={{ height: 14, backgroundColor: 'rgba(255,255,255,0.1)', border: `1.5px solid ${s.accent}` }}>
              <div style={{ width: '64%', height: '100%', backgroundColor: s.accent }} />
            </div>
          </div>
        );
      default:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {['270', '60FPS', '0 DRIFT'].map((v, i) => (
              <div key={v} style={{ padding: '24px 12px', textAlign: 'center', borderRadius: 16, backgroundColor: i === 0 ? s.accent : 'rgba(255,255,255,0.1)', color: i === 0 ? '#FFFFFF' : s.fg, border: `2px solid ${s.accent}`, fontSize: 34, fontWeight: 900 }}>
                {v}
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div
      data-ui-id="promo-act13-mega-montage"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: s.bg,
        color: s.fg,
        fontFamily: "'SF Pro Display', 'PingFang SC', -apple-system, sans-serif",
      }}
    >
      <PhysicalBrushFilters />

      {/* Geometric Background Pattern Unique Per Style */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: -120,
          background:
            idx % 3 === 0
              ? `repeating-linear-gradient(-20deg, ${s.accent}18 0px, ${s.accent}18 42px, transparent 42px, transparent 84px)`
              : idx % 3 === 1
                ? `radial-gradient(circle at 50% 42%, ${s.accent}35 0%, transparent 65%)`
                : `linear-gradient(135deg, ${s.accent}22 0%, transparent 55%, ${s.accent2}24 100%)`,
          transform: `translate3d(${(tx * 0.4).toFixed(1)}px, ${(ty * 0.4).toFixed(1)}px, 0)`,
        }}
      />

      {/* Main Displaced Centerpiece Live UI Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: '126px 60px 260px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${stageScale.toFixed(4)})`,
        }}
      >
        {/* Top Running Index Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ padding: '10px 24px', backgroundColor: s.accent, color: s.accent === '#FCEE0A' || s.accent === '#F4D35E' || s.accent === '#E8C56E' || s.accent === '#E5B94C' || s.accent === '#2DD4BF' ? '#111111' : '#FFFFFF', fontFamily: "'SF Mono', monospace", fontSize: 22, fontWeight: 900, letterSpacing: '0.14em' }}>
            {s.era}
          </div>
          <div style={{ padding: '10px 24px', backgroundColor: 'rgba(0,0,0,0.65)', border: `2.5px solid ${s.accent}`, color: '#FFFFFF', fontFamily: "'SF Mono', monospace", fontSize: 24, fontWeight: 900 }}>
            {String(idx + 1).padStart(2, '0')} / {SLIDES.length}
          </div>
        </div>

        {/* Center Live Pure-Code UI Showcase Block */}
        <div
          style={{
            backgroundColor: s.surface,
            border: `6px solid ${s.accent}`,
            borderRadius: s.kind === 'apple' || s.kind === 'nothing' || s.kind === 'linear' ? 28 : 6,
            padding: '48px 46px',
            boxShadow: '0 34px 80px rgba(0, 0, 0, 0.42)',
            display: 'flex',
            flexDirection: 'column',
            gap: 36,
          }}
        >
          <div>
            <div style={{ fontFamily: "'SF Mono', monospace", fontSize: 21, fontWeight: 800, letterSpacing: '0.16em', color: s.accent }}>
              100% CODE UI &amp; MOTION · NUCLEAR DROP
            </div>
            <div style={{ marginTop: 12, fontSize: 66, fontWeight: 900, lineHeight: 1.12, color: s.fg }}>
              {s.name}
            </div>
            <div style={{ marginTop: 12, fontSize: 32, fontWeight: 600, color: s.fg, opacity: 0.82 }}>
              {s.sub}
            </div>
          </div>

          {/* Authentic Per-Style Live Widget */}
          <div>{renderLiveWidget()}</div>
        </div>

        {/* Bottom 20-Segment Beat Progress Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SLIDES.length}, 1fr)`, gap: 6 }}>
          {SLIDES.map((sl, i) => (
            <div key={sl.name} style={{ height: 12, backgroundColor: i <= idx ? s.accent : 'rgba(128,128,128,0.28)' }} />
          ))}
        </div>
      </div>

      {/* Beat Cut Micro White Impact Flash */}
      {flashAlpha > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(255, 255, 255, ${flashAlpha.toFixed(3)})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

export default PromoAct13MegaMontage;
