/**
 * Preset: 弹幕/热评标签高频爆发 (danmaku-burst)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  items: ['太真实了！', '怎么做的求教程', '省了3天工期', '这动效好丝滑', '直接抄作业'],
  accent: '#F59E0B',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);
  const spots = [
    { x: 0.32, y: 0.28, rot: -6, delay: 0.05 },
    { x: 0.68, y: 0.38, rot: 5, delay: 0.22 },
    { x: 0.42, y: 0.50, rot: -3, delay: 0.40 },
    { x: 0.62, y: 0.63, rot: 4, delay: 0.58 },
    { x: 0.38, y: 0.74, rot: -5, delay: 0.76 },
  ];
  cfg.items.slice(0, 5).forEach((text, i) => {
    const sp = spots[i];
    const p = easeOutBack((t - sp.delay) / 0.38);
    if (t < sp.delay) return;
    ctx.save();
    ctx.translate(w * sp.x, h * sp.y);
    ctx.rotate((sp.rot * Math.PI) / 180);
    ctx.scale(p, p);
    ctx.font = `800 ${Math.round(42 * s)}px system-ui, sans-serif`;
    const tw = ctx.measureText(text).width + 64 * s;
    const th = 84 * s;
    ctx.fillStyle = i === 2 ? cfg.accent : 'rgba(30,41,59,0.92)';
    ctx.strokeStyle = i === 2 ? '#FFFFFF' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -th / 2, tw, th, 42 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = i === 2 ? '#0F172A' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  });
}

export const remotionSnippet = `// 使用数组 map + spring({ frame: frame - i * 6, fps }) 实现错峰胶囊爆发。`;
