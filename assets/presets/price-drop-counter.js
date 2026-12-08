/**
 * Preset: 价格跳水 / 数字翻滚暴击 (price-drop-counter)
 * 双轨兼容: HTML/Canvas 确定性逐帧 + Remotion
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  label: '实际到手价',
  fromValue: 648,
  toValue: 99,
  prefix: '¥',
  badge: '-84.7%',
  accent: '#10B981',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  // 原价 + 红线划掉
  const pStrike = easeOutExpo((t - 0.35) / 0.35);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(64 * s)}px ui-monospace, monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  const oldTxt = `${cfg.prefix}${cfg.fromValue}`;
  ctx.fillText(oldTxt, w / 2, h * 0.39);
  const ow = ctx.measureText(oldTxt).width;
  if (pStrike > 0) {
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 8 * s;
    ctx.beginPath();
    ctx.moveTo(w / 2 - ow * 0.56, h * 0.39 + 12 * s);
    ctx.lineTo(w / 2 - ow * 0.56 + ow * 1.12 * pStrike, h * 0.39 - 24 * s);
    ctx.stroke();
  }
  ctx.restore();

  // 现价翻滚计数
  const pCount = easeOutExpo((t - 0.55) / 1.0);
  const current = Math.round(cfg.fromValue + (cfg.toValue - cfg.fromValue) * pCount);
  const pPop = easeOutBack((t - 0.55) / 0.45);
  ctx.save();
  ctx.translate(w / 2, h * 0.53);
  ctx.scale(0.85 + 0.15 * pPop, 0.85 + 0.15 * pPop);
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(140 * s)}px ui-monospace, monospace`;
  ctx.fillStyle = cfg.accent;
  ctx.fillText(`${cfg.prefix}${current}`, 0, 0);
  ctx.restore();

  // 跌幅徽章弹出
  const pBadge = easeOutBack((t - 1.25) / 0.35);
  if (t > 1.25) {
    ctx.save();
    ctx.translate(w / 2, h * 0.64);
    ctx.scale(pBadge, pBadge);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.roundRect(-130 * s, -32 * s, 260 * s, 64 * s, 32 * s);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(36 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.badge, 0, 0);
    ctx.restore();
  }
}

export const remotionSnippet = `import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const PriceDropCounter = ({ fromValue = 648, toValue = 99, prefix = '¥', badge = '-84.7%' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const val = Math.round(interpolate(frame, [16, 48], [fromValue, toValue], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const badgeScale = spring({ frame: frame - 38, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', background: '#090D16', fontFamily: 'monospace' }}>
      <div style={{ fontSize: 58, color: '#94A3B8', textDecoration: 'line-through', textDecorationColor: '#EF4444' }}>{prefix}{fromValue}</div>
      <div style={{ fontSize: 136, fontWeight: 900, color: '#10B981' }}>{prefix}{val}</div>
      <div style={{ transform: \`scale(\${badgeScale})\`, background: '#EF4444', color: '#fff', padding: '10px 28px', borderRadius: 999, fontSize: 34, fontWeight: 800 }}>{badge}</div>
    </AbsoluteFill>
  );
};`;
