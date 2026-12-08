/**
 * Preset: 垂直时间轴节点递进 (timeline-milestone)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  accent: '#60A5FA',
  steps: [
    { tag: 'STEP 01', title: '选定参考与动效预设' },
    { tag: 'STEP 02', title: '注入对话生成分镜代码' },
    { tag: 'STEP 03', title: '逐帧导出 1080×1920 成片' },
  ],
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  const lineX = w * 0.2;
  const startY = h * 0.26, endY = h * 0.74;
  const pLine = easeOutCubic(t / 1.8);
  ctx.strokeStyle = cfg.accent;
  ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(lineX, startY); ctx.lineTo(lineX, startY + (endY - startY) * pLine); ctx.stroke();

  cfg.steps.forEach((st, i) => {
    const delay = i * 0.55;
    const p = easeOutBack((t - delay) / 0.4);
    if (t < delay) return;
    const y = startY + ((endY - startY) / (cfg.steps.length - 1)) * i;
    ctx.fillStyle = cfg.accent;
    ctx.beginPath(); ctx.arc(lineX, y, 16 * s * p, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.globalAlpha = clamp((t - delay) / 0.25);
    ctx.translate(lineX + 48 * s + (1 - p) * 30 * s, y);
    ctx.fillStyle = cfg.accent;
    ctx.font = `800 ${Math.round(28 * s)}px ui-monospace, monospace`;
    ctx.fillText(st.tag, 0, -14 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(42 * s)}px system-ui, sans-serif`;
    ctx.fillText(st.title, 0, 32 * s);
    ctx.restore();
  });
}

export const remotionSnippet = `// 垂直 SVG line strokeDashoffset + 节点 spring 缩放，完美适配 9:16 竖屏。`;
