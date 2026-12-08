/**
 * Preset: 黑白扫入彩色·情绪反转转场 (colorize-wipe-transition)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  label: 'AWAKEN COLOR',
  accent: '#F472B6',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  const wipe = easeOutExpo((t - 0.35) / 1.1);
  const splitX = w * wipe;

  // 黑白基底
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 0, w, h);

  // 彩色扫入区
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#EC4899');
  grad.addColorStop(0.5, '#8B5CF6');
  grad.addColorStop(1, '#06B6D4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 扫描光带
  if (wipe > 0.01 && wipe < 0.99) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(splitX - 4 * s, 0, 8 * s, h);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(74 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.label, w / 2, h / 2);
}

export const remotionSnippet = `// 顶层彩色层加 clipPath: \`inset(0 \${100 - wipePct}% 0 0)\`，底层放 filter: grayscale(1) blur(3px)。`;
