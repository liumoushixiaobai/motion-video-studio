/**
 * Preset: Riser 快闪蓄力 → 大 Drop 闪白冲拳炸场 (riser-strobe-drop-reveal)
 * 源自《王者万象棋》60s 卡点版 0:26.25–0:33.75「💎 钻石狂潮」高爽感段落：
 *  1) 0.00 ~ 1.88s (4拍)  : 3D角色/短句逐拍硬切蓄力 (0.025s 零残影硬切)
 *  2) 1.88 ~ 3.52s (3.5拍): 单双字逐拍暴击放大 (到底 / 靠什么 / 锁死 / 通胀？！)
 *  3) 3.52 ~ 3.75s (0.5拍): 核心图腾(巨钻)在军鼓滚奏尾声 1.25x->1.0x 急推聚能 + 上升 Whoosh
 *  4) 3.75s (大 Drop 零点): 径向屏幕闪白 (opacity 0.72 指数衰减) + 镜头冲拳缩放 (1.042x)
 *                          + 舞台灯阵由静默悬浮瞬间全开脉冲 + 长虹玻璃金框主卡与3D角色炸场！
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eOut = p => 1 - Math.pow(1 - clamp(p), 3);
const eBack = p => {
  const x = clamp(p), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const defaultParams = {
  bpm: 128,
  strobeWords: ['升卡会熄火', '道具撑不住', '竞猜有风险', '那到底靠谁'],
  punchWords: ['到底', '靠什么', '锁死', '通胀？！'],
  totem: '💎',
  kicker: 'THE LIFELINE · 经济生命线',
  heroTitle: '钻石狂潮',
  subtitle: '带钻进场 · 快速构筑 · 赢走对手钻石',
  badges: ['⚡ 系统零产出', '🔥 纯高频抽水'],
  goldColor: '#F6DA8B',
};

export function renderCanvas(ctx, w, h, t, params = {}) {
  const cfg = { ...defaultParams, ...params };
  const B = 60 / cfg.bpm; // 0.46875s @ 128BPM
  const totalCycle = 12 * B; // 8拍蓄力 + 4拍Drop展示 = 5.625s
  const lt = t % totalCycle;
  const s = Math.min(w, h) / 1080;

  ctx.clearRect(0, 0, w, h);

  // 背景：蓄力期压暗聚拢，8*B Drop 瞬间舞台灯阵与地平线光晕全开脉冲！
  const isDrop = lt >= 8 * B;
  const kickEnv = isDrop ? Math.exp(-(((lt - 8 * B) % B) / B) * 5.5) : 0;
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#0d1333');
  bgGrad.addColorStop(0.6, isDrop ? '#3b4584' : '#1b224a');
  bgGrad.addColorStop(1, '#0b1029');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  if (isDrop) {
    const glow = ctx.createRadialGradient(w / 2, h * 0.58, 30 * s, w / 2, h * 0.58, (520 + kickEnv * 140) * s);
    glow.addColorStop(0, `rgba(246,218,139,${(0.32 + kickEnv * 0.18).toFixed(3)})`);
    glow.addColorStop(0.5, `rgba(130,240,215,${(0.14 + kickEnv * 0.08).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.save();
  // Drop 镜头冲拳缩放
  const dropDt = lt - 8 * B;
  const punch = dropDt >= 0 && dropDt < 0.35 ? Math.exp(-dropDt * 14) : 0;
  ctx.translate(w / 2, h / 2);
  if (punch > 0.002) ctx.scale(1 + 0.052 * punch, 1 + 0.052 * punch);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (lt < 4 * B) {
    // 阶段 1: 4连短句硬切
    const idx = Math.min(3, Math.floor(lt / B));
    const p = eOut((lt - idx * B) / (0.22 * B));
    const sc = 1.18 - 0.18 * p;
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(30,42,92,0.82)';
    ctx.strokeStyle = idx === 2 ? '#FF7088' : idx === 3 ? '#F6DA8B' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4 * s;
    const bw = 680 * s, bh = 180 * s;
    ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 28 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${106 * s}px "PingFang SC", sans-serif`;
    ctx.fillText(cfg.strobeWords[idx], 0, 0);
  } else if (lt < 7.5 * B) {
    // 阶段 2: 单双字加速暴击 (4, 5, 6, 7拍)
    const cuts = [4 * B, 5 * B, 6 * B, 7 * B, 7.5 * B];
    let idx = 0;
    for (let i = 0; i < 4; i++) if (lt >= cuts[i]) idx = i;
    const p = clamp((lt - cuts[idx]) / 0.08);
    const sc = 0.55 + 0.45 * eBack(p);
    ctx.scale(sc, sc);
    const colors = ['#FFFFFF', '#F6DA8B', '#FF7088', '#A6F6DD'];
    ctx.fillStyle = colors[idx];
    ctx.font = `900 ${(165 + idx * 12) * s}px "PingFang SC", sans-serif`;
    ctx.fillText(cfg.punchWords[idx], 0, 0);
  } else if (lt < 8 * B) {
    // 阶段 3: 半拍巨钻急推聚能 (7.5B ~ 8.0B)
    const p = eOut((lt - 7.5 * B) / (0.5 * B));
    const sc = 1.45 - 0.45 * p;
    ctx.scale(sc, sc);
    ctx.font = `${240 * s}px sans-serif`;
    ctx.fillText(cfg.totem, 0, 0);
  } else {
    // 阶段 4: 8.0B 大 Drop 长虹玻璃金框主卡炸场！
    const p = eOut((lt - 8 * B) / 0.22);
    const sc = 1.22 - 0.22 * p;
    ctx.scale(sc, sc);
    const cw = 880 * s, ch = 440 * s;
    ctx.fillStyle = 'rgba(32, 44, 96, 0.86)';
    ctx.strokeStyle = cfg.goldColor;
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 32 * s); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#DCE6FF';
    ctx.font = `800 ${28 * s}px sans-serif`;
    ctx.fillText(cfg.kicker, 0, -130 * s);

    ctx.fillStyle = cfg.goldColor;
    ctx.font = `900 ${124 * s}px "PingFang SC", sans-serif`;
    ctx.fillText(`${cfg.totem} ${cfg.heroTitle}`, 0, -15 * s);

    ctx.fillStyle = '#E5EDFF';
    ctx.font = `700 ${36 * s}px "PingFang SC", sans-serif`;
    ctx.fillText(cfg.subtitle, 0, 95 * s);
  }
  ctx.restore();

  // Drop 零点径向屏幕闪白冲击层 (screen flash)
  const flashBts = [7.5 * B, 8 * B];
  let flashAlpha = 0;
  for (const fb of flashBts) {
    const d = lt - fb;
    if (d >= 0 && d < 0.30) {
      const pk = fb === 8 * B ? 0.72 : 0.42;
      flashAlpha = Math.max(flashAlpha, Math.exp(-d * 14) * pk);
    }
  }
  if (flashAlpha > 0.005) {
    const fg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
    fg.addColorStop(0, `rgba(255,255,255,${flashAlpha.toFixed(3)})`);
    fg.addColorStop(0.6, `rgba(160,210,255,${(flashAlpha * 0.4).toFixed(3)})`);
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);
  }
}
