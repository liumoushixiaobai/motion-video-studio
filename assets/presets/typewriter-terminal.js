/**
 * Preset: 极客终端 / AI 提示词打字机 (typewriter-terminal)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  command: 'npx vibe-motion render --9x16',
  output: '✓ Rendered 1080×1920 @ 60fps in 4.2s',
  accent: '#34D399',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  const bx = w * 0.08, by = h * 0.32, bw = w * 0.84, bh = h * 0.36;
  ctx.fillStyle = '#0B1120';
  ctx.strokeStyle = 'rgba(148,163,184,0.28)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 24 * s); ctx.fill(); ctx.stroke();

  ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(bx + (36 + i * 28) * s, by + 34 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  });

  const typed = Math.floor(clamp(t / 1.4) * cfg.command.length);
  const cursor = Math.floor(t * 2.5) % 2 === 0 ? '█' : '';
  ctx.font = `600 ${Math.round(34 * s)}px ui-monospace, monospace`;
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(`$ ${cfg.command.slice(0, typed)}${t < 1.6 ? cursor : ''}`, bx + 34 * s, by + 120 * s);

  if (t > 1.65) {
    ctx.fillStyle = cfg.accent;
    ctx.globalAlpha = clamp((t - 1.65) / 0.25);
    ctx.fillText(cfg.output, bx + 34 * s, by + 188 * s);
    ctx.globalAlpha = 1;
  }
}

export const remotionSnippet = `// 按 frame 截取 command.slice(0, Math.floor(frame / 1.5)) 实现零抖动确定性打字。`;
