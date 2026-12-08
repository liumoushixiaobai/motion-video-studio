/**
 * Preset: 故障 RGB 撕裂闪切转场 (glitch-flash-cut)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  beforeText: '表面风平浪静',
  afterText: '底层彻底变天',
  intensity: 1.0,
  accent: '#06B6D4',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  const cut = 0.55;
  const glitchWindow = Math.abs(t - cut) < 0.2;
  const amt = glitchWindow ? (1 - Math.abs(t - cut) / 0.2) * cfg.intensity : 0;
  const text = t < cut ? cfg.beforeText : cfg.afterText;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(86 * s)}px system-ui, sans-serif`;

  if (amt > 0.05) {
    ctx.fillStyle = '#FF0055';
    ctx.fillText(text, w / 2 - 22 * amt * s, h / 2 - 4 * amt * s);
    ctx.fillStyle = '#00F0FF';
    ctx.fillText(text, w / 2 + 22 * amt * s, h / 2 + 4 * amt * s);
    // 横向故障切片条
    for (let i = 0; i < 6; i++) {
      const y = ((i * 173 + Math.floor(t * 60) * 53) % h);
      ctx.fillStyle = i % 2 ? 'rgba(6,182,212,0.35)' : 'rgba(255,0,85,0.35)';
      ctx.fillRect(0, y, w, (8 + (i % 3) * 10) * s);
    }
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, w / 2, h / 2);

  // 1帧白闪峰值
  if (Math.abs(t - cut) < 0.04) {
    ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - Math.abs(t - cut) / 0.04)})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export const remotionSnippet = `// 在切镜点前后 6 帧叠加 RGB textShadow 偏移 + 1 帧白色 AbsoluteFill 闪屏。`;
