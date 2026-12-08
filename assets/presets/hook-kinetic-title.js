/**
 * Preset: 3秒黄金钩子·弹射大字 (hook-kinetic-title)
 * 双轨兼容: HTML/Canvas 确定性逐帧 + Remotion (spring + interpolate)
 * 适用画幅: 9:16 竖屏 (1080x1920) / 16:9 横屏 (1920x1080)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  kicker: '别再被坑了',
  headline: '真相居然这么离谱',
  highlight: '离谱',
  accent: '#FF3B5C',
  duration: 2.4,
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  // 1. 顶部小标弹性入场 (0.0s - 0.35s)
  const pKicker = easeOutBack(t / 0.35);
  ctx.save();
  ctx.globalAlpha = clamp(t / 0.2);
  ctx.translate(w / 2, h * 0.41 - (1 - pKicker) * 40 * s);
  ctx.font = `700 ${Math.round(38 * s)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.accent;
  ctx.fillText(cfg.kicker, 0, 0);
  ctx.restore();

  // 2. 主标题大字弹射缩放 + 荧光底条横扫 (0.2s - 0.7s)
  const pHead = easeOutBack((t - 0.18) / 0.42);
  const pBar = easeOutExpo((t - 0.48) / 0.35);
  const impact = t > 0.5 && t < 0.72 ? Math.sin((t - 0.5) * 45) * (1 - (t - 0.5) / 0.22) * 8 * s : 0;

  ctx.save();
  ctx.translate(w / 2 + impact, h * 0.5);
  ctx.scale(0.6 + 0.4 * pHead, 0.6 + 0.4 * pHead);
  ctx.globalAlpha = clamp((t - 0.15) / 0.2);

  const fontSize = Math.round(92 * s);
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(cfg.headline);
  const barW = (metrics.width + 44 * s) * pBar;
  const barH = fontSize * 0.42;
  ctx.fillStyle = cfg.accent;
  ctx.globalAlpha *= 0.88;
  ctx.fillRect(-metrics.width / 2 - 22 * s, fontSize * 0.14, barW, barH);

  ctx.globalAlpha = clamp((t - 0.15) / 0.2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(cfg.headline, 0, 0);
  ctx.restore();
}

export const remotionSnippet = `import { AbsoluteFill, spring, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const HookKineticTitle = ({ kicker = '别再被坑了', headline = '真相居然这么离谱', accent = '#FF3B5C' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 180 } });
  const barWidth = interpolate(frame, [14, 26], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', background: '#0B0F1A' }}>
      <div style={{ color: accent, fontSize: 38, fontWeight: 700, marginBottom: 18 }}>{kicker}</div>
      <div style={{ position: 'relative', transform: \`scale(\${scale})\` }}>
        <div style={{ position: 'absolute', left: -16, bottom: 6, height: '38%', width: \`\${barWidth}%\`, background: accent, borderRadius: 8 }} />
        <h1 style={{ position: 'relative', color: '#fff', fontSize: 92, fontWeight: 900, margin: 0 }}>{headline}</h1>
      </div>
    </AbsoluteFill>
  );
};`;
