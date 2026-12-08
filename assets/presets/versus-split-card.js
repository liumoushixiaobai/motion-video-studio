/**
 * Preset: 双阵营 PK 对比撕裂卡 (versus-split-card)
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
  leftTitle: '传统做法',
  leftValue: '耗时 6 小时',
  rightTitle: 'AI 动效流',
  rightValue: '3 分钟出片',
  leftColor: '#475569',
  rightColor: '#2563EB',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  const vertical = h > w;
  ctx.clearRect(0, 0, w, h);

  const pA = easeOutExpo(t / 0.55);
  const pB = easeOutExpo((t - 0.14) / 0.55);
  const pVS = easeOutBack((t - 0.45) / 0.4);

  if (vertical) {
    ctx.fillStyle = cfg.leftColor;
    ctx.fillRect(-w * (1 - pA), 0, w, h * 0.48);
    ctx.fillStyle = cfg.rightColor;
    ctx.fillRect(w * (1 - pB), h * 0.52, w, h * 0.48);
  } else {
    ctx.fillStyle = cfg.leftColor;
    ctx.fillRect(0, -h * (1 - pA), w * 0.49, h);
    ctx.fillStyle = cfg.rightColor;
    ctx.fillRect(w * 0.51, h * (1 - pB), w * 0.49, h);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(44 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.leftTitle, vertical ? w / 2 : w * 0.25, vertical ? h * 0.22 : h * 0.44);
  ctx.font = `900 ${Math.round(68 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.leftValue, vertical ? w / 2 : w * 0.25, vertical ? h * 0.30 : h * 0.56);

  ctx.font = `700 ${Math.round(44 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.rightTitle, vertical ? w / 2 : w * 0.75, vertical ? h * 0.70 : h * 0.44);
  ctx.font = `900 ${Math.round(68 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.rightValue, vertical ? w / 2 : w * 0.75, vertical ? h * 0.78 : h * 0.56);

  if (t > 0.45) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(pVS, pVS);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, 76 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `900 ${Math.round(58 * s)}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText('VS', 0, 2 * s);
    ctx.restore();
  }
}

export const remotionSnippet = `// 在 Remotion 中用两块 AbsoluteFill + spring 位移，再居中叠放 VS 徽章即可复用。`;
