/**
 * Preset: 横向榜单动态柱状竞赛 (progress-bar-rank)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  title: '内容完播率对比',
  accent: '#38BDF8',
  rows: [
    { name: 'AI 动效精剪', val: 92, color: '#F59E0B' },
    { name: '图文混剪', val: 64, color: '#38BDF8' },
    { name: '纯口播录屏', val: 38, color: '#64748B' },
  ],
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(48 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.title, w * 0.1, h * 0.28);

  cfg.rows.forEach((row, i) => {
    const p = easeOutExpo((t - i * 0.18) / 1.0);
    const y = h * (0.40 + i * 0.14);
    const maxW = w * 0.68;
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `700 ${Math.round(34 * s)}px system-ui, sans-serif`;
    ctx.fillText(row.name, w * 0.1, y - 16 * s);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(w * 0.1, y, maxW, 44 * s, 12 * s); ctx.fill();

    ctx.fillStyle = row.color;
    ctx.beginPath(); ctx.roundRect(w * 0.1, y, maxW * (row.val / 100) * p, 44 * s, 12 * s); ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(34 * s)}px ui-monospace, monospace`;
    ctx.fillText(`${Math.round(row.val * p)}%`, w * 0.1 + maxW + 20 * s, y + 32 * s);
  });
}

export const remotionSnippet = `// 每行进度条 width 使用 interpolate(frame - i * 6, [0, 30], [0, row.val]) 同步渲染数字。`;
