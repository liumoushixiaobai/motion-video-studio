/**
 * Preset: 毛玻璃 KPI 核心指标浮空卡 (floating-kpi-cards)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  accent: '#818CF8',
  cards: [
    { label: '完播率提升', value: '+68%' },
    { label: '单条制作耗时', value: '8 min' },
  ],
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  cfg.cards.forEach((c, i) => {
    const p = easeOutBack((t - i * 0.25) / 0.5);
    if (t < i * 0.25) return;
    const floatY = Math.sin(t * 2.4 + i * 1.5) * 10 * s;
    const cy = h * (0.38 + i * 0.24) + floatY;
    ctx.save();
    ctx.translate(w / 2, cy);
    ctx.scale(p, p);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.roundRect(-w * 0.36, -85 * s, w * 0.72, 170 * s, 28 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.textAlign = 'center';
    ctx.font = `600 ${Math.round(34 * s)}px system-ui, sans-serif`;
    ctx.fillText(c.label, 0, -24 * s);
    ctx.fillStyle = cfg.accent;
    ctx.font = `900 ${Math.round(72 * s)}px ui-monospace, monospace`;
    ctx.fillText(c.value, 0, 50 * s);
    ctx.restore();
  });
}

export const remotionSnippet = `// CSS backdrop-filter: blur(18px) + Math.sin(frame / 15) 轻微悬浮呼吸。`;
