/**
 * Preset: 128 BPM 鼓点镜头呼吸脉冲 (beat-pulse-camera)
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = p => 1 - Math.pow(1 - clamp(p), 3);
const easeOutExpo = p => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const easeOutBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  bpm: 128,
  punchScale: 0.06,
  accent: '#A855F7',
  label: '128 BPM LOCK',
};

export function getBeatEnvelope(t, bpm = 128) {
  const beatDur = 60 / bpm;
  const phase = (t % beatDur) / beatDur;
  return Math.exp(-phase * 7.5);
}

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  const env = getBeatEnvelope(t, cfg.bpm);
  const scale = 1 + cfg.punchScale * env;
  ctx.clearRect(0, 0, w, h);

  // 四周边缘能量呼吸框
  ctx.save();
  ctx.strokeStyle = cfg.accent;
  ctx.globalAlpha = 0.25 + env * 0.75;
  ctx.lineWidth = (10 + env * 22) * s;
  ctx.strokeRect(24 * s, 24 * s, w - 48 * s, h - 48 * s);
  ctx.restore();

  // 中央卡点视觉块
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(168,85,247,0.18)';
  ctx.strokeStyle = cfg.accent;
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.roundRect(-240 * s, -90 * s, 480 * s, 180 * s, 28 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(52 * s)}px ui-monospace, monospace`;
  ctx.fillText(cfg.label, 0, 0);
  ctx.restore();
}

export const remotionSnippet = `// const beatPhase = ((frame / fps) % (60 / bpm)) / (60 / bpm); const scale = 1 + 0.055 * Math.exp(-beatPhase * 7.5);`;
