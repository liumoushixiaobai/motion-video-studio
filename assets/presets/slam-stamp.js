/**
 * Preset: 重击盖章·结论定调 (slam-stamp)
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
  text: '彻底实锤',
  subtext: 'VERIFIED · 100%',
  accent: '#EF4444',
  angle: -11,
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const s = Math.min(w, h) / 1080;
  ctx.clearRect(0, 0, w, h);

  const hitT = 0.32;
  const pDrop = clamp(t / hitT);
  const scale = t < hitT ? 2.8 - 1.8 * Math.pow(pDrop, 3) : 1 + Math.sin((t - hitT) * 28) * Math.exp(-(t - hitT) * 10) * 0.06;
  const shakeX = t >= hitT && t < hitT + 0.25 ? Math.sin((t - hitT) * 90) * (1 - (t - hitT) / 0.25) * 16 * s : 0;
  const shakeY = t >= hitT && t < hitT + 0.25 ? Math.cos((t - hitT) * 75) * (1 - (t - hitT) / 0.25) * 12 * s : 0;

  // 冲击波外环
  if (t >= hitT) {
    const rp = clamp((t - hitT) / 0.55);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = cfg.accent;
    ctx.globalAlpha = (1 - rp) * 0.65;
    ctx.lineWidth = (1 - rp) * 12 * s;
    ctx.beginPath();
    ctx.arc(0, 0, (140 + rp * 260) * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 印章主体
  ctx.save();
  ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
  ctx.rotate((cfg.angle * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(t / 0.12);

  const bw = 540 * s, bh = 210 * s;
  ctx.strokeStyle = cfg.accent;
  ctx.lineWidth = 14 * s;
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 4 * s;
  ctx.strokeRect(-bw / 2 + 16 * s, -bh / 2 + 16 * s, bw - 32 * s, bh - 32 * s);

  ctx.fillStyle = cfg.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(98 * s)}px system-ui, sans-serif`;
  ctx.fillText(cfg.text, 0, -14 * s);
  ctx.font = `700 ${Math.round(28 * s)}px ui-monospace, monospace`;
  ctx.fillText(cfg.subtext, 0, 58 * s);
  ctx.restore();
}

export const remotionSnippet = `import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

export const SlamStamp = ({ text = '彻底实锤', accent = '#EF4444' }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 10], [2.6, 1], { extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
  const shake = frame >= 10 && frame <= 18 ? Math.sin(frame * 3.1) * (18 - frame) * 1.5 : 0;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        opacity,
        transform: \`translateX(\${shake}px) rotate(-11deg) scale(\${scale})\`,
        border: \`10px solid \${accent}\`,
        padding: '24px 56px',
        color: accent,
        fontSize: 96,
        fontWeight: 900,
      }}>{text}</div>
    </AbsoluteFill>
  );
};`;
