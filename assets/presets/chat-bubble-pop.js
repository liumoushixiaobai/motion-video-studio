/**
 * Preset: 聊天对话气泡连发弹窗 (chat-bubble-pop)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  leftMsg: '这个动效做一条要多久？',
  rightMsg: '选中模板，AI 2分钟出片！',
  accent: '#22C55E',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  // 左侧消息
  const p1 = easeOutBack((t - 0.15) / 0.35);
  if (t > 0.15) {
    ctx.save();
    ctx.translate(w * 0.12, h * 0.36);
    ctx.scale(p1, p1);
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.roundRect(0, 0, w * 0.62, 110 * s, 24 * s); ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `600 ${Math.round(36 * s)}px system-ui, sans-serif`;
    ctx.fillText(cfg.leftMsg, 32 * s, 68 * s);
    ctx.restore();
  }

  // 右侧回复
  const p2 = easeOutBack((t - 1.05) / 0.35);
  if (t > 1.05) {
    ctx.save();
    ctx.translate(w * 0.88, h * 0.56);
    ctx.scale(p2, p2);
    ctx.fillStyle = cfg.accent;
    ctx.beginPath(); ctx.roundRect(-w * 0.64, 0, w * 0.64, 110 * s, 24 * s); ctx.fill();
    ctx.fillStyle = '#052E16';
    ctx.font = `700 ${Math.round(36 * s)}px system-ui, sans-serif`;
    ctx.fillText(cfg.rightMsg, -w * 0.64 + 32 * s, 68 * s);
    ctx.restore();
  }
}

export const remotionSnippet = `// 可直接结合 vibe-motion/skills 的 wechat-2d-render 输出透明通道气泡视频。`;
