/**
 * Preset: 镜头推近 + 聚光圈选标注 (spotlight-zoom-callout)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  callout: '核心增长拐点 +340%',
  targetX: 0.62,
  targetY: 0.44,
  zoom: 1.45,
  accent: '#FACC15',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  const pZoom = easeOutCubic(t / 0.8);
  const pBox = easeOutExpo((t - 0.55) / 0.45);
  const scale = 1 + (cfg.zoom - 1) * pZoom;
  const tx = w * cfg.targetX, ty = h * cfg.targetY;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2 - (tx - w / 2) * pZoom * 0.4, -h / 2 - (ty - h / 2) * pZoom * 0.4);

  // 模拟图表底板
  ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.lineWidth = 2 * s;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(w * 0.1, h * (0.2 + i * 0.1)); ctx.lineTo(w * 0.9, h * (0.2 + i * 0.1)); ctx.stroke();
  }
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.68);
  ctx.lineTo(w * 0.38, h * 0.62);
  ctx.lineTo(tx, ty);
  ctx.lineTo(w * 0.85, h * 0.30);
  ctx.stroke();

  // 圈选框
  if (pBox > 0) {
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 6 * s;
    ctx.setLineDash([16 * s, 10 * s]);
    ctx.strokeRect(tx - 70 * s * pBox, ty - 50 * s * pBox, 140 * s * pBox, 100 * s * pBox);
    ctx.setLineDash([]);
  }
  ctx.restore();

  // 标注气泡
  if (t > 0.85) {
    const pb = easeOutBack((t - 0.85) / 0.35);
    ctx.save();
    ctx.translate(w / 2, h * 0.24);
    ctx.scale(pb, pb);
    ctx.fillStyle = cfg.accent;
    ctx.beginPath(); ctx.roundRect(-240 * s, -36 * s, 480 * s, 72 * s, 16 * s); ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 ${Math.round(34 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(cfg.callout, 0, 0);
    ctx.restore();
  }
}

export const remotionSnippet = `// 在 Remotion 外层容器用 transform: scale(zoom) translate(...) 实现确定性聚焦推镜。`;
