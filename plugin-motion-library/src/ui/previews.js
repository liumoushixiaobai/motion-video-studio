// Deterministic 60fps live canvas preview renderers for all Motion Library items
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eOut = (p) => 1 - Math.pow(1 - clamp(p), 3);
const eExpo = (p) => (clamp(p) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
const eBack = (p) => {
  const x = clamp(p);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

let activeUiStyle = null;
let activePreviewTime = 0;

function parseHexRgb(hex) {
  if (typeof hex !== 'string') return null;
  const h = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(h)) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  if (/^#[0-9a-fA-F]{3}$/.test(h)) {
    return [
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
      parseInt(h[3] + h[3], 16),
    ];
  }
  return null;
}

function withAlpha(col, alpha, fallback = 'rgba(0,113,227,0.2)') {
  const rgb = parseHexRgb(col);
  if (rgb) return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp(alpha, 0, 1).toFixed(3)})`;
  if (typeof col === 'string' && col.startsWith('rgb')) return col;
  return fallback;
}

function pickContrastInk(bgHex, fallback = '#FFFFFF') {
  const rgb = parseHexRgb(bgHex);
  if (!rgb) return fallback;
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return lum > 0.62 ? '#111827' : '#FFFFFF';
}

function drawArtPattern(ctx, w, h, u, tk, pat, t) {
  const acc = tk.accent || '#0071E3';
  const acc2 = tk.accent2 || acc;
  const isLight = tk.mode === 'light';
  const ink = tk.text || (isLight ? '#1D1D1F' : '#F8FAFC');

  ctx.save();
  switch (pat) {
    case 'oil-swirl': {
      // Van Gogh / Munch impasto swirling sky eddies & glowing stars
      const eddies = [
        { cx: w * 0.24, cy: h * 0.34, r: 42 * u, dir: 1 },
        { cx: w * 0.72, cy: h * 0.28, r: 36 * u, dir: -1 },
        { cx: w * 0.54, cy: h * 0.76, r: 48 * u, dir: 1 },
      ];
      eddies.forEach((ed, idx) => {
        for (let ring = 0; ring < 4; ring++) {
          const rad = ed.r * (0.34 + ring * 0.22);
          ctx.strokeStyle = ring % 2 === 0 ? withAlpha(acc, 0.55 - ring * 0.08) : withAlpha(acc2, 0.48 - ring * 0.07);
          ctx.lineWidth = (3.4 - ring * 0.45) * u;
          ctx.lineCap = 'round';
          for (let seg = 0; seg < 5; seg++) {
            const a0 = t * 0.35 * ed.dir + idx * 1.1 + seg * ((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.arc(ed.cx, ed.cy, rad, a0, a0 + 0.85);
            ctx.stroke();
          }
        }
      });
      // Luminous impasto stars
      const stars = [[0.18, 0.2, 6], [0.84, 0.19, 8], [0.52, 0.16, 5]];
      for (const [sx, sy, sr] of stars) {
        const pulse = 0.85 + 0.15 * Math.sin(t * 2.2 + sx * 10);
        const sg = ctx.createRadialGradient(w * sx, h * sy, 1, w * sx, h * sy, sr * 2.4 * u * pulse);
        sg.addColorStop(0, withAlpha(acc, 0.92));
        sg.addColorStop(0.45, withAlpha(acc2, 0.35));
        sg.addColorStop(1, withAlpha(acc, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(w * sx, h * sy, sr * 2.4 * u * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ukiyo-wave': {
      // Hokusai / Hiroshige sun disc + layered cresting wave arcs & sea foam
      ctx.fillStyle = withAlpha(acc, 0.78);
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.24, 18 * u, 0, Math.PI * 2);
      ctx.fill();
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        const baseY = h * (0.48 + r * 0.14);
        const waveCol = r % 2 === 0 ? withAlpha(acc2, 0.45 + r * 0.1) : withAlpha(ink, 0.22 + r * 0.08);
        ctx.fillStyle = waveCol;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) {
          const phase = (x / w) * Math.PI * 3.2 + r * 1.15 - t * 0.7 * (1 + r * 0.15);
          const y = baseY + Math.sin(phase) * (9 + r * 2) * u - Math.max(0, Math.cos(phase)) * 6 * u;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.75)' : withAlpha(acc, 0.55);
        ctx.lineWidth = 1.6 * u;
        ctx.stroke();
      }
      break;
    }

    case 'ink-wash': {
      // Qi Baishi / Zhang Daqian / Okami misty sumi-e mountains + vermilion seal stamp
      const hills = [
        { y: 0.46, amp: 22, freq: 1.5, a: 0.16, col: ink },
        { y: 0.60, amp: 18, freq: 2.1, a: 0.24, col: acc2 },
        { y: 0.74, amp: 15, freq: 2.7, a: 0.34, col: ink },
      ];
      hills.forEach((hl, i) => {
        const hg = ctx.createLinearGradient(0, h * (hl.y - 0.15), 0, h);
        hg.addColorStop(0, withAlpha(hl.col, hl.a));
        hg.addColorStop(1, withAlpha(hl.col, 0.02));
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          const nx = x / w;
          const y = h * hl.y - Math.sin(nx * Math.PI * hl.freq + i * 1.4 + t * 0.12) * hl.amp * u - Math.cos(nx * 5.2 + i) * 6 * u;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      });
      // Vermilion seal stamp (朱砂印章)
      const sz = 16 * u;
      ctx.fillStyle = withAlpha(acc, 0.88);
      ctx.fillRect(w - sz - 10 * u, 10 * u, sz, sz);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(w - sz - 8 * u, 12 * u, sz - 4 * u, sz - 4 * u);
      break;
    }

    case 'gold-foil': {
      // Klimt / Dunhuang metallic gold-leaf mosaic tiles & concentric spirals
      const step = Math.max(14, Math.round(16 * u));
      for (let gx = 0; gx < w; gx += step) {
        for (let gy = 0; gy < h; gy += step) {
          const hash = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
          const f = hash - Math.floor(hash);
          if (f > 0.56) {
            const shimmer = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.8 + f * 12));
            ctx.fillStyle = f > 0.82 ? withAlpha(acc, shimmer + 0.18) : withAlpha(acc2, shimmer);
            ctx.fillRect(gx + 1, gy + 1, step - 3, step - 3);
          }
        }
      }
      //Klimt ornamental spirals
      const spirals = [[0.2, 0.26, 16], [0.82, 0.72, 20]];
      ctx.strokeStyle = withAlpha(acc, 0.72);
      ctx.lineWidth = 1.6 * u;
      for (const [sx, sy, sr] of spirals) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.25) {
          const rr = (a / (Math.PI * 5)) * sr * u;
          const px = w * sx + Math.cos(a + t * 0.4) * rr;
          const py = h * sy + Math.sin(a + t * 0.4) * rr;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    }

    case 'mondrian-grid': {
      // Mondrian bold black orthogonal lines + primary color blocks
      const vx1 = w * 0.24, vx2 = w * 0.76;
      const hy1 = h * 0.26, hy2 = h * 0.74;
      ctx.fillStyle = withAlpha(acc, 0.85);
      ctx.fillRect(0, 0, vx1, hy1);
      ctx.fillStyle = withAlpha(acc2, 0.85);
      ctx.fillRect(vx2, hy2, w - vx2, h - hy2);
      ctx.fillStyle = withAlpha('#FACC15', 0.88);
      ctx.fillRect(vx2, 0, w - vx2, hy1 * 0.65);
      ctx.fillStyle = '#111111';
      const lw = Math.max(3, 3.6 * u);
      ctx.fillRect(vx1 - lw / 2, 0, lw, h);
      ctx.fillRect(vx2 - lw / 2, 0, lw, h);
      ctx.fillRect(0, hy1 - lw / 2, w, lw);
      ctx.fillRect(0, hy2 - lw / 2, w, lw);
      break;
    }

    case 'bauhaus-geo': {
      // Bauhaus / Kandinsky crisp geometric circles, triangles & diagonal beams
      ctx.fillStyle = withAlpha(acc, 0.65);
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.28, 28 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = withAlpha(acc2, 0.65);
      ctx.beginPath();
      ctx.moveTo(w * 0.78, h * 0.14);
      ctx.lineTo(w * 0.96, h * 0.64);
      ctx.lineTo(w * 0.62, h * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = withAlpha(ink, 0.55);
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.86);
      ctx.lineTo(w * 0.88, h * 0.16);
      ctx.stroke();
      ctx.fillStyle = withAlpha(ink, 0.22);
      ctx.fillRect(w * 0.12, h * 0.72, 46 * u, 10 * u);
      break;
    }

    case 'art-deco': {
      // Gatsby / BioShock symmetrical golden sunburst fan & stepped corner frames
      ctx.strokeStyle = withAlpha(acc, 0.42);
      ctx.lineWidth = 1.2 * u;
      const cx = w * 0.5, cy = h * 0.96;
      for (let i = -8; i <= 8; i++) {
        const ang = -Math.PI / 2 + i * 0.16;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * w * 1.1, cy + Math.sin(ang) * h * 1.2);
        ctx.stroke();
      }
      // Symmetrical diamond arch
      for (let k = 1; k <= 3; k++) {
        ctx.strokeStyle = withAlpha(k === 1 ? acc : acc2, 0.55 - k * 0.12);
        ctx.lineWidth = 1.4 * u;
        ctx.strokeRect(6 * k * u, 6 * k * u, w - 12 * k * u, h - 12 * k * u);
      }
      break;
    }

    case 'persona-slash': {
      // Persona 5 / Valorant dynamic diagonal high-contrast jagged slash bars
      const shift = Math.sin(t * 2.4) * 5 * u;
      ctx.fillStyle = withAlpha(acc, 0.82);
      ctx.beginPath();
      ctx.moveTo(-10, h * 0.14 + shift);
      ctx.lineTo(w + 10, h * 0.02 - shift);
      ctx.lineTo(w + 10, h * 0.28 - shift);
      ctx.lineTo(-10, h * 0.46 + shift);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isLight ? 'rgba(17,17,17,0.88)' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(-10, h * 0.72);
      ctx.lineTo(w + 10, h * 0.54);
      ctx.lineTo(w + 10, h * 0.66);
      ctx.lineTo(-10, h * 0.86);
      ctx.closePath();
      ctx.fill();

      // Starburst accent
      ctx.strokeStyle = withAlpha(acc2, 0.7);
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.8, 0);
      ctx.lineTo(w * 0.68, h);
      ctx.stroke();
      break;
    }

    case 'cyber-hud': {
      // Cyberpunk 2077 / Death Stranding corner reticles, scanlines & telemetry ruler
      ctx.fillStyle = isLight ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.2);
      // Horizontal sweeping telemetry beam
      const scanY = ((t * 36) % (h + 24)) - 12;
      const sg = ctx.createLinearGradient(0, scanY - 10, 0, scanY + 10);
      sg.addColorStop(0, withAlpha(acc, 0));
      sg.addColorStop(0.5, withAlpha(acc, 0.32));
      sg.addColorStop(1, withAlpha(acc, 0));
      ctx.fillStyle = sg;
      ctx.fillRect(0, scanY - 10, w, 20);
      // Corner brackets & ticks
      const L = 14 * u;
      ctx.strokeStyle = withAlpha(acc, 0.8);
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(8, 8 + L); ctx.lineTo(8, 8); ctx.lineTo(8 + L, 8);
      ctx.moveTo(w - 8 - L, 8); ctx.lineTo(w - 8, 8); ctx.lineTo(w - 8, 8 + L);
      ctx.moveTo(8, h - 8 - L); ctx.lineTo(8, h - 8); ctx.lineTo(8 + L, h - 8);
      ctx.moveTo(w - 8 - L, h - 8); ctx.lineTo(w - 8, h - 8); ctx.lineTo(w - 8, h - 8 - L);
      ctx.stroke();
      break;
    }

    case 'risograph': {
      // Offset dual-ink misregistered geometric prints + halftone grain
      ctx.globalCompositeOperation = isLight ? 'multiply' : 'screen';
      ctx.fillStyle = withAlpha(acc, 0.45);
      ctx.beginPath();
      ctx.arc(w * 0.28, h * 0.34, 34 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = withAlpha(acc2, 0.45);
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.39, 34 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = withAlpha(acc, 0.32);
      ctx.fillRect(w * 0.64, h * 0.56, 48 * u, 30 * u);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = withAlpha(ink, 0.14);
      const step = 7;
      for (let x = 3; x < w; x += step) {
        for (let y = 3; y < h; y += step) {
          if ((x + y) % 14 === 0) ctx.fillRect(x, y, 1.4, 1.4);
        }
      }
      break;
    }

    case 'watercolor': {
      // Monet / Ghibli / Zelda soft translucent pigment blooms
      const blooms = [
        [0.2, 0.26, 56, acc, 0.34],
        [0.78, 0.30, 50, acc2, 0.32],
        [0.48, 0.78, 62, acc, 0.26],
        [0.84, 0.82, 44, acc2, 0.28],
      ];
      for (const [bx, by, br, col, al] of blooms) {
        const drift = Math.sin(t * 0.6 + bx * 8) * 4 * u;
        const g = ctx.createRadialGradient(w * bx + drift, h * by, 2, w * bx + drift, h * by, br * u);
        g.addColorStop(0, withAlpha(col, al));
        g.addColorStop(0.6, withAlpha(col, al * 0.45));
        g.addColorStop(1, withAlpha(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(w * bx + drift, h * by, br * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'anime-sky': {
      // Shinkai / Miyazaki diagonal crepuscular sunbeams + fluffy cumulus clouds
      for (let i = 0; i < 4; i++) {
        const rx = w * (0.12 + i * 0.25);
        const rg = ctx.createLinearGradient(rx, 0, rx + 30 * u, h);
        rg.addColorStop(0, withAlpha('#FFFFFF', isLight ? 0.36 : 0.22));
        rg.addColorStop(0.5, withAlpha(acc, 0.16));
        rg.addColorStop(1, withAlpha('#FFFFFF', 0));
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 18 * u, 0);
        ctx.lineTo(rx + 56 * u, h);
        ctx.lineTo(rx + 28 * u, h);
        ctx.closePath();
        ctx.fill();
      }
      // Cumulus cloud bank
      const cloudY = h * 0.84;
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.78)' : withAlpha(acc2, 0.28);
      for (let c = 0; c < 6; c++) {
        const cx = ((c * w) / 5 + t * 4) % (w + 40) - 20;
        ctx.beginPath();
        ctx.arc(cx, cloudY + (c % 2) * 5 * u, (20 + (c % 3) * 7) * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'vapor-grid': {
      // Vaporwave / Y2K glowing retro sun + perspective vanishing grid
      const horY = h * 0.54;
      const sunG = ctx.createLinearGradient(0, horY - 36 * u, 0, horY);
      sunG.addColorStop(0, withAlpha(acc, 0.92));
      sunG.addColorStop(1, withAlpha(acc2, 0.82));
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(w * 0.5, horY - 6 * u, 26 * u, Math.PI, 0);
      ctx.fill();
      // Perspective horizontal lines
      ctx.strokeStyle = withAlpha(acc2, 0.55);
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 7; i++) {
        const f = Math.pow((i + ((t * 0.9) % 1)) / 7, 1.8);
        const y = horY + f * (h - horY);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Vanishing rays
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 10 * u, horY);
        ctx.lineTo(w * 0.5 + i * 44 * u, h);
        ctx.stroke();
      }
      break;
    }

    case 'brutal-concrete': {
      // Control / Brutalism stark monolithic architectural slabs & alignment crosshairs
      ctx.fillStyle = withAlpha(ink, isLight ? 0.08 : 0.14);
      ctx.fillRect(0, 0, w * 0.38, h * 0.52);
      ctx.fillStyle = withAlpha(acc, 0.24);
      ctx.fillRect(w * 0.72, h * 0.14, w * 0.28, h * 0.72);
      ctx.strokeStyle = withAlpha(ink, 0.28);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.beginPath();
      ctx.moveTo(w * 0.38, 0); ctx.lineTo(w * 0.38, h);
      ctx.moveTo(0, h * 0.52); ctx.lineTo(w, h * 0.52);
      ctx.stroke();
      break;
    }

    case 'chrome-liquid': {
      // Sorayama / Acid Graphics metallic specular chrome blobs
      const cx = w * 0.5 + Math.sin(t * 1.1) * 8 * u;
      const cy = h * 0.48 + Math.cos(t * 0.9) * 5 * u;
      const cg = ctx.createLinearGradient(cx - 48 * u, cy - 36 * u, cx + 48 * u, cy + 36 * u);
      cg.addColorStop(0, '#FFFFFF');
      cg.addColorStop(0.28, withAlpha(acc, 0.85));
      cg.addColorStop(0.52, '#1D1D1F');
      cg.addColorStop(0.74, '#E5E7EB');
      cg.addColorStop(1, withAlpha(acc2, 0.9));
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56 * u, 30 * u, Math.sin(t * 0.5) * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6 * u;
      ctx.stroke();
      break;
    }

    case 'pop-dots': {
      // Kusama / Warhol / Lichtenstein bold rhythmic polka / Ben-Day dots
      const step = Math.max(13, Math.round(15 * u));
      for (let y = step * 0.5; y < h; y += step) {
        const rowOff = (Math.floor(y / step) % 2) * (step * 0.5);
        for (let x = rowOff; x < w; x += step) {
          const wave = 0.72 + 0.28 * Math.sin((x + y) * 0.06 + t * 2);
          ctx.fillStyle = (Math.floor(x / step) + Math.floor(y / step)) % 3 === 0 ? withAlpha(acc, 0.55) : withAlpha(acc2, 0.38);
          ctx.beginPath();
          ctx.arc(x, y, 3.6 * u * wave, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'stained-glass': {
      // Gothic jewel-tone stained glass polygonal facets + dark lead lines
      const cols = 4, rows = 3;
      const cw = w / cols, ch = h / rows;
      const palette = [acc, acc2, '#F59E0B', '#EC4899', '#38BDF8'];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const col = palette[(r * 3 + c) % palette.length];
          ctx.fillStyle = withAlpha(col, 0.34);
          ctx.beginPath();
          ctx.moveTo(c * cw, r * ch);
          ctx.lineTo((c + 1) * cw, r * ch);
          ctx.lineTo((c + 0.5) * cw, (r + 1) * ch);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(15,15,20,0.65)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      break;
    }

    case 'blueprint':
    case 'cyanotype': {
      // Technical Blueprint / Prussian Blue Cyanotype grid + botanical/compass arcs
      const step = Math.max(14, Math.round(16 * u));
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 0.9;
      for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.4 * u;
      if (pat === 'cyanotype') {
        // Botanical fern silhouette
        ctx.beginPath();
        ctx.moveTo(w * 0.16, h * 0.92);
        ctx.quadraticCurveTo(w * 0.35, h * 0.45, w * 0.82, h * 0.14);
        ctx.stroke();
        for (let i = 1; i <= 7; i++) {
          const f = i / 8;
          const bx = w * (0.16 + f * 0.66);
          const by = h * (0.92 - f * 0.78);
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.ellipse(bx - 8 * u, by - 5 * u, 11 * u, 4 * u, -0.5, 0, Math.PI * 2);
          ctx.ellipse(bx + 8 * u, by + 4 * u, 11 * u, 4 * u, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.beginPath();
        ctx.arc(w * 0.75, h * 0.32, 26 * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w * 0.75, h * 0.32, 14 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'cel-comic': {
      // Dynamic comic speed lines radiating from center
      ctx.strokeStyle = withAlpha(acc, 0.38);
      ctx.lineWidth = 1.5 * u;
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2 + t * 0.15;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + Math.cos(ang) * 32 * u, h * 0.5 + Math.sin(ang) * 24 * u);
        ctx.lineTo(w * 0.5 + Math.cos(ang) * w * 0.9, h * 0.5 + Math.sin(ang) * h * 0.9);
        ctx.stroke();
      }
      break;
    }

    case 'dot-matrix': {
      // Nothing OS / Game Boy crisp dotted LED/LCD pixel matrix
      const step = Math.max(8, Math.round(9 * u));
      for (let x = step * 0.5; x < w; x += step) {
        for (let y = step * 0.5; y < h; y += step) {
          const glow = 0.5 + 0.5 * Math.sin(x * 0.08 - t * 2.5 + y * 0.05);
          ctx.fillStyle = glow > 0.76 ? withAlpha(acc, 0.85) : withAlpha(ink, isLight ? 0.14 : 0.20);
          ctx.beginPath();
          ctx.arc(x, y, glow > 0.76 ? 2.1 : 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'porcelain': {
      // Song celadon / Blue-and-white porcelain delicate cobalt lotus rings
      ctx.strokeStyle = withAlpha(acc, 0.42);
      ctx.lineWidth = 1.4 * u;
      const cx = w * 0.8, cy = h * 0.25;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 11 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = withAlpha(acc, 0.28);
      ctx.beginPath();
      ctx.arc(w * 0.15, h * 0.82, 34 * u, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'lacquer-pearl': {
      // Black lacquer with iridescent mother-of-pearl shimmer ribbons
      const shift = Math.sin(t * 1.2) * 14 * u;
      const pg = ctx.createLinearGradient(0, h * 0.1 + shift, w, h * 0.85 - shift);
      pg.addColorStop(0, 'rgba(56,189,248,0)');
      pg.addColorStop(0.28, 'rgba(56,189,248,0.34)');
      pg.addColorStop(0.5, 'rgba(232,121,249,0.32)');
      pg.addColorStop(0.72, 'rgba(52,211,153,0.30)');
      pg.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.22);
      ctx.bezierCurveTo(w * 0.35, h * 0.04, w * 0.65, h * 0.56, w, h * 0.32);
      ctx.lineTo(w, h * 0.64);
      ctx.bezierCurveTo(w * 0.65, h * 0.88, w * 0.35, h * 0.36, 0, h * 0.54);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'origami': {
      // Monument Valley / Origami crisp folded triangular light/shadow facets
      const facets = [
        [[0, 0], [w * 0.52, 0], [w * 0.28, h * 0.52], withAlpha(acc, 0.28)],
        [[w * 0.52, 0], [w, 0], [w * 0.72, h * 0.46], withAlpha(acc2, 0.24)],
        [[w * 0.28, h * 0.52], [w * 0.72, h * 0.46], [w * 0.5, h], withAlpha(acc, 0.18)],
        [[0, h], [w * 0.28, h * 0.52], [w * 0.5, h], withAlpha(ink, 0.10)],
      ];
      for (const [p1, p2, p3, fill] of facets) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = withAlpha('#FFFFFF', 0.32);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      break;
    }

    case 'woodcut': {
      // Bold carved woodblock parallel hatch lines
      ctx.strokeStyle = withAlpha(ink, 0.22);
      ctx.lineWidth = 1.8 * u;
      const step = Math.max(7, Math.round(8 * u));
      for (let i = -h; i < w + h; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - h * 0.45, h);
        ctx.stroke();
      }
      ctx.fillStyle = withAlpha(acc, 0.32);
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
      break;
    }

    case 'film-grain': {
      // Kodak Portra / Wong Kar-wai / Wes Anderson warm halation leak + cinema sprocket bars
      const lg = ctx.createRadialGradient(w * 0.15, h * 0.2, 2, w * 0.15, h * 0.2, w * 0.7);
      lg.addColorStop(0, withAlpha(acc, 0.36));
      lg.addColorStop(0.55, withAlpha(acc2, 0.18));
      lg.addColorStop(1, withAlpha(acc, 0));
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      // Top & bottom subtle cinema framing bars with sprocket ticks
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, w, 6 * u);
      ctx.fillRect(0, h - 6 * u, w, 6 * u);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let x = 8; x < w - 8; x += 16) {
        ctx.fillRect(x, 1.8 * u, 6, 2.4 * u);
        ctx.fillRect(x, h - 4.2 * u, 6, 2.4 * u);
      }
      break;
    }

    case 'zen-horizon': {
      // Hiroshi Sugimoto minimalist razor-sharp sea & sky horizon
      const midY = h * 0.5;
      const sky = ctx.createLinearGradient(0, 0, 0, midY);
      sky.addColorStop(0, tk.bg || '#E5E7EB');
      sky.addColorStop(1, withAlpha(acc, 0.22));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, midY);
      const sea = ctx.createLinearGradient(0, midY, 0, h);
      sea.addColorStop(0, withAlpha(ink, 0.26));
      sea.addColorStop(1, tk.bg2 || '#9CA3AF');
      ctx.fillStyle = sea;
      ctx.fillRect(0, midY, w, h - midY);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(0, midY - 0.8, w, 1.6);
      break;
    }

    case 'editorial-lines':
    case 'paper-grain': {
      ctx.strokeStyle = withAlpha(ink, 0.10);
      ctx.lineWidth = 1;
      const step = Math.max(15, Math.round(16 * u));
      for (let y = step; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(8 * u, y); ctx.lineTo(w - 8 * u, y); ctx.stroke();
      }
      if (pat === 'editorial-lines') {
        ctx.strokeStyle = withAlpha(acc, 0.45);
        ctx.lineWidth = 2 * u;
        ctx.beginPath(); ctx.moveTo(8 * u, 10 * u); ctx.lineTo(w - 8 * u, 10 * u); ctx.stroke();
      }
      break;
    }

    case 'hairline-grid':
    case 'crosshair-grid':
    case 'radar-grid': {
      const step = Math.max(18, Math.round(Math.min(w, h) / 7));
      ctx.strokeStyle = pat === 'radar-grid' ? withAlpha(acc, 0.16) : isLight ? 'rgba(15,23,42,0.065)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      if (pat === 'crosshair-grid') {
        ctx.strokeStyle = withAlpha(ink, 0.25);
        for (let x = step; x < w; x += step * 2) {
          for (let y = step; y < h; y += step * 2) {
            ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke();
          }
        }
      }
      break;
    }

    case 'pixel-grid': {
      const cell = Math.max(10, Math.round(12 * u));
      ctx.strokeStyle = withAlpha(acc2, 0.14);
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);
      break;
    }

    case 'dither-dots':
    case 'brutal-dots': {
      const step = pat === 'dither-dots' ? 6 : Math.max(12, Math.round(14 * u));
      ctx.fillStyle = pat === 'dither-dots' ? 'rgba(20,20,20,0.10)' : 'rgba(9,9,11,0.14)';
      for (let y = 2; y < h; y += step) {
        const off = (Math.floor(y / step) % 2) * (step / 2);
        for (let x = off; x < w; x += step) {
          ctx.fillRect(x, y, pat === 'dither-dots' ? 1.5 : 2.2, pat === 'dither-dots' ? 1.5 : 2.2);
        }
      }
      break;
    }

    case 'diagonal-luxe': {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.3, 4, w * 0.5, h * 0.45, Math.max(w, h) * 0.7);
      g.addColorStop(0, withAlpha(acc, 0.24));
      g.addColorStop(1, withAlpha(acc, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'aurora':
    case 'aurora-dots':
    case 'soft-mesh':
    default: {
      const g1 = ctx.createRadialGradient(w * 0.25, h * 0.22, 4, w * 0.3, h * 0.28, Math.max(w, h) * 0.65);
      g1.addColorStop(0, withAlpha(acc, isLight ? 0.18 : 0.28));
      g1.addColorStop(1, withAlpha(acc, 0));
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.82, h * 0.78, 4, w * 0.8, h * 0.76, Math.max(w, h) * 0.58);
      g2.addColorStop(0, withAlpha(acc2, isLight ? 0.14 : 0.24));
      g2.addColorStop(1, withAlpha(acc2, 0));
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
      break;
    }
  }
  ctx.restore();
}

function drawThemedPanel(ctx, x, y, w, h, u, uiStyle, customBg = null) {
  const tk = uiStyle?.tokens;
  const r = tk ? Math.min((tk.radius ?? 14) * u * 0.55, Math.min(w, h) / 2) : 12 * u;
  const off = tk?.shadowOffset ? tk.shadowOffset * u * 0.65 : 0;
  ctx.save();
  if (off > 0) {
    ctx.fillStyle = tk.mode === 'dark' ? '#05060D' : '#111111';
    roundRect(ctx, x + off, y + off, w, h, r);
    ctx.fill();
  } else if (tk?.mode === 'light') {
    ctx.shadowColor = 'rgba(15,23,42,0.10)';
    ctx.shadowBlur = 16 * u;
    ctx.shadowOffsetY = 5 * u;
  }
  ctx.fillStyle = customBg || tk?.surface || 'rgba(15,23,42,0.82)';
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = tk?.border || 'rgba(148,163,184,0.28)';
  ctx.lineWidth = Math.max(1, (tk?.borderWidth || 1) * u * 0.65);
  ctx.stroke();
  ctx.restore();
}

function drawStageBg(ctx, w, h, tint = '#6366F1') {
  const u = Math.min(w, h) / 200;
  const tk = activeUiStyle?.tokens;
  if (!tk) {
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, w, h);

    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 4, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    g.addColorStop(0, tint + '28');
    g.addColorStop(1, 'rgba(9,13,22,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(148,163,184,0.12)';
    const step = Math.max(18, Math.round(Math.min(w, h) / 10));
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
    return;
  }

  // Themed backdrop driven by active UI Style Design Tokens
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, tk.bg || '#090D16');
  bgGrad.addColorStop(1, tk.bg2 || tk.bg || '#090D16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const pat = tk.pattern || 'soft-mesh';
  drawArtPattern(ctx, w, h, u, tk, pat, activePreviewTime);

  // Signature inner UI stage card so any motion preview feels framed in the chosen UI Style
  const pad = 10 * u;
  const variant = activeUiStyle?.cardVariant;
  if (variant === 'pixel-arcade' || variant === 'pixel-os') {
    drawThemedPanel(ctx, pad, pad, w - pad * 2, h - pad * 2, u, activeUiStyle, tk.surface);
    // Classic pixel titlebar strip
    const barH = 14 * u;
    ctx.fillStyle = variant === 'pixel-os' ? '#141414' : tk.accent;
    ctx.fillRect(pad, pad, w - pad * 2, barH);
    ctx.fillStyle = variant === 'pixel-os' ? '#FBFBF7' : '#111327';
    ctx.font = `900 ${Math.round(7.5 * u)}px ui-monospace, monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(variant === 'pixel-os' ? '■ PIXEL OS 84' : '▶ LV.99 ARCADE', pad + 6 * u, pad + barH / 2 + 0.5);
  } else if (variant === 'brutal-hard') {
    drawThemedPanel(ctx, pad, pad, w - pad * 2, h - pad * 2, u, activeUiStyle, tk.surface);
  } else if (variant === 'glass-light' || variant === 'swiss-grid' || variant === 'paper-editorial') {
    drawThemedPanel(ctx, pad, pad, w - pad * 2, h - pad * 2, u, activeUiStyle, tk.surface);
  } else if (variant === 'hud-bracket') {
    const L = 14 * u;
    ctx.strokeStyle = tk.accent;
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(pad, pad + L); ctx.lineTo(pad, pad); ctx.lineTo(pad + L, pad);
    ctx.moveTo(w - pad - L, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + L);
    ctx.moveTo(pad, h - pad - L); ctx.lineTo(pad, h - pad); ctx.lineTo(pad + L, h - pad);
    ctx.moveTo(w - pad - L, h - pad); ctx.lineTo(w - pad, h - pad); ctx.lineTo(w - pad, h - pad - L);
    ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function renderPreview(ctx, w, h, rawTime, type, params = {}, uiStyle = null) {
  activeUiStyle = uiStyle || null;
  activePreviewTime = rawTime || 0;
  const tk = activeUiStyle?.tokens || null;
  const u = Math.min(w, h) / 200; // responsive unit
  const accent = tk?.accent || params.accent || '#6366F1';
  const textCol = tk?.text || '#FFFFFF';
  const mutedCol = tk?.textMuted || 'rgba(203,213,225,0.6)';
  const headingFont = tk?.fontHeading || 'system-ui, sans-serif';
  const monoFont = tk?.fontMono || 'ui-monospace, monospace';
  const isPixel = activeUiStyle?.cardVariant === 'pixel-arcade' || activeUiStyle?.cardVariant === 'pixel-os';
  const isLight = tk?.mode === 'light';

  switch (type) {
    case 'hook-kinetic-title': {
      const t = rawTime % 2.6;
      const kicker = params.kicker || '别再被坑了';
      const headline = params.headline || '真相太离谱';
      const col = tk?.accent || params.accent || '#FF3B5C';
      drawStageBg(ctx, w, h, col);

      const pk = eBack(t / 0.35);
      ctx.save();
      ctx.globalAlpha = clamp(t / 0.2);
      ctx.translate(w / 2, h * 0.37 - (1 - pk) * 14 * u);
      ctx.font = `700 ${Math.round(12.5 * u)}px ${headingFont}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = col;
      ctx.fillText(kicker, 0, 0);
      ctx.restore();

      const ph = eBack((t - 0.16) / 0.42);
      const pb = eExpo((t - 0.45) / 0.35);
      const shake = t > 0.48 && t < 0.7 ? Math.sin((t - 0.48) * 55) * (1 - (t - 0.48) / 0.22) * 3 * u : 0;

      ctx.save();
      ctx.translate(w / 2 + shake, h * 0.55);
      ctx.scale(0.62 + 0.38 * ph, 0.62 + 0.38 * ph);
      ctx.globalAlpha = clamp((t - 0.14) / 0.2);
      const fs = Math.round(22 * u);
      ctx.font = `900 ${fs}px ${headingFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const mw = ctx.measureText(headline).width;
      const barR = isPixel ? 0 : (tk?.radius ? Math.min(6 * u, tk.radius * 0.3 * u) : 4 * u);
      ctx.fillStyle = col;
      roundRect(ctx, -mw / 2 - 8 * u, fs * 0.08, (mw + 16 * u) * pb, fs * 0.46, barR);
      ctx.fill();
      if (isPixel || activeUiStyle?.cardVariant === 'brutal-hard') {
        ctx.strokeStyle = isLight ? '#111' : '#FFF';
        ctx.lineWidth = 1.6 * u;
        ctx.stroke();
      }
      ctx.fillStyle = isLight && !isPixel ? '#111827' : textCol;
      ctx.fillText(headline, 0, 0);
      ctx.restore();
      return;
    }

    case 'price-drop-counter': {
      const t = rawTime % 2.8;
      const fromV = Number(params.fromValue ?? 648);
      const toV = Number(params.toValue ?? 99);
      const prefix = params.prefix || '¥';
      const badge = params.badge || '-84.7%';
      const col = tk?.accent || params.accent || '#10B981';
      drawStageBg(ctx, w, h, col);

      const ps = eExpo((t - 0.3) / 0.35);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(17 * u)}px ${monoFont}`;
      ctx.fillStyle = mutedCol;
      const oldTxt = `${prefix}${fromV}`;
      ctx.fillText(oldTxt, w / 2, h * 0.35);
      const ow = ctx.measureText(oldTxt).width;
      if (ps > 0) {
        ctx.strokeStyle = tk?.danger || '#EF4444';
        ctx.lineWidth = 2.8 * u;
        ctx.beginPath();
        ctx.moveTo(w / 2 - ow * 0.6, h * 0.35 + 4 * u);
        ctx.lineTo(w / 2 - ow * 0.6 + ow * 1.2 * ps, h * 0.35 - 9 * u);
        ctx.stroke();
      }
      ctx.restore();

      const pc = eExpo((t - 0.5) / 1.0);
      const cur = Math.round(fromV + (toV - fromV) * pc);
      const pp = eBack((t - 0.5) / 0.45);
      ctx.save();
      ctx.translate(w / 2, h * 0.54);
      ctx.scale(0.84 + 0.16 * pp, 0.84 + 0.16 * pp);
      ctx.textAlign = 'center';
      ctx.font = `900 ${Math.round(33 * u)}px ${monoFont}`;
      ctx.fillStyle = col;
      ctx.fillText(`${prefix}${cur}`, 0, 0);
      ctx.restore();

      if (t > 1.25) {
        const pb = eBack((t - 1.25) / 0.35);
        ctx.save();
        ctx.translate(w / 2, h * 0.72);
        ctx.scale(pb, pb);
        const br = isPixel ? 0 : 11 * u;
        ctx.fillStyle = tk?.danger || '#EF4444';
        roundRect(ctx, -38 * u, -11 * u, 76 * u, 22 * u, br);
        ctx.fill();
        if (isPixel || activeUiStyle?.cardVariant === 'brutal-hard') {
          ctx.strokeStyle = isLight ? '#111' : '#FFF';
          ctx.lineWidth = 1.6 * u;
          ctx.stroke();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(11.5 * u)}px ${headingFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, 0.5 * u);
        ctx.restore();
      }
      return;
    }

    case 'slam-stamp': {
      const t = rawTime % 2.1;
      const text = params.text || '彻底实锤';
      const sub = params.subtext || 'VERIFIED · 100%';
      const col = tk?.accent || params.accent || '#EF4444';
      drawStageBg(ctx, w, h, col);

      const hit = 0.32;
      const pDrop = clamp(t / hit);
      const sc = t < hit ? 2.5 - 1.5 * Math.pow(pDrop, 3) : 1 + Math.sin((t - hit) * 28) * Math.exp(-(t - hit) * 10) * 0.06;
      const sx = t >= hit && t < hit + 0.25 ? Math.sin((t - hit) * 90) * (1 - (t - hit) / 0.25) * 6 * u : 0;

      if (t >= hit) {
        const rp = clamp((t - hit) / 0.55);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.strokeStyle = col;
        ctx.globalAlpha = (1 - rp) * 0.7;
        ctx.lineWidth = (1 - rp) * 4 * u;
        ctx.beginPath();
        if (isPixel) {
          const s = (36 + rp * 60) * u;
          ctx.strokeRect(-s, -s * 0.55, s * 2, s * 1.1);
        } else {
          ctx.arc(0, 0, (34 + rp * 70) * u, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(w / 2 + sx, h / 2);
      ctx.rotate((-11 * Math.PI) / 180);
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(t / 0.12);
      const bw = 132 * u, bh = 54 * u;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5 * u;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(-bw / 2 + 5 * u, -bh / 2 + 5 * u, bw - 10 * u, bh - 10 * u);
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(23 * u)}px ${headingFont}`;
      ctx.fillText(text, 0, -4 * u);
      ctx.font = `700 ${Math.round(8.5 * u)}px ${monoFont}`;
      ctx.fillText(sub, 0, 15 * u);
      ctx.restore();
      return;
    }

    case 'versus-split-card': {
      const t = rawTime % 3.0;
      const vertical = h > w;
      const colA = tk ? (isLight ? tk.bg2 : tk.surfaceSolid) : '#334155';
      const colB = tk?.accent || '#2563EB';
      drawStageBg(ctx, w, h, colB);
      const pA = eExpo(t / 0.55);
      const pB = eExpo((t - 0.15) / 0.55);
      const pVS = eBack((t - 0.45) / 0.38);

      if (vertical) {
        ctx.fillStyle = colA;
        ctx.fillRect(-w * (1 - pA), 0, w, h * 0.485);
        ctx.fillStyle = colB;
        ctx.fillRect(w * (1 - pB), h * 0.515, w, h * 0.485);
      } else {
        ctx.fillStyle = colA;
        ctx.fillRect(0, -h * (1 - pA), w * 0.49, h);
        ctx.fillStyle = colB;
        ctx.fillRect(w * 0.51, h * (1 - pB), w * 0.49, h);
      }
      ctx.fillStyle = isLight ? '#111827' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(11.5 * u)}px ${headingFont}`;
      ctx.fillText(params.leftTitle || '传统做法', vertical ? w / 2 : w * 0.25, vertical ? h * 0.22 : h * 0.42);
      ctx.font = `900 ${Math.round(16.5 * u)}px ${headingFont}`;
      ctx.fillText(params.leftValue || '6 小时', vertical ? w / 2 : w * 0.25, vertical ? h * 0.32 : h * 0.57);

      ctx.fillStyle = colB === '#FFFFFF' || colB === '#FFD43B' ? '#111827' : '#FFFFFF';
      ctx.font = `700 ${Math.round(11.5 * u)}px ${headingFont}`;
      ctx.fillText(params.rightTitle || 'AI 动效流', vertical ? w / 2 : w * 0.75, vertical ? h * 0.68 : h * 0.42);
      ctx.font = `900 ${Math.round(16.5 * u)}px ${headingFont}`;
      ctx.fillText(params.rightValue || '3 分钟', vertical ? w / 2 : w * 0.75, vertical ? h * 0.78 : h * 0.57);

      if (t > 0.45) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(pVS, pVS);
        ctx.fillStyle = tk?.accent2 || '#FACC15';
        if (isPixel) {
          ctx.fillRect(-19 * u, -19 * u, 38 * u, 38 * u);
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2.5 * u;
          ctx.strokeRect(-19 * u, -19 * u, 38 * u, 38 * u);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 20 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#0F172A';
        ctx.font = `900 ${Math.round(14 * u)}px ${headingFont}`;
        ctx.textBaseline = 'middle';
        ctx.fillText('VS', 0, 1 * u);
        ctx.restore();
      }
      return;
    }

    case 'danmaku-burst': {
      const t = rawTime % 3.0;
      const col = tk?.accent || params.accent || '#F59E0B';
      drawStageBg(ctx, w, h, col);
      const list = [
        { txt: '太真实了！', x: 0.35, y: 0.26, r: -6, d: 0.05 },
        { txt: '求动效教程', x: 0.65, y: 0.40, r: 5, d: 0.22 },
        { txt: '这转场好丝滑', x: 0.48, y: 0.54, r: -2, d: 0.42, hot: true },
        { txt: '省3天工期', x: 0.62, y: 0.68, r: 4, d: 0.62 },
        { txt: '直接抄作业', x: 0.36, y: 0.80, r: -5, d: 0.80 },
      ];
      list.forEach((it) => {
        if (t < it.d) return;
        const p = eBack((t - it.d) / 0.36);
        ctx.save();
        ctx.translate(w * it.x, h * it.y);
        ctx.rotate((it.r * Math.PI) / 180);
        ctx.scale(p, p);
        ctx.font = `700 ${Math.round(11 * u)}px ${headingFont}`;
        const tw = ctx.measureText(it.txt).width + 20 * u;
        const th = 23 * u;
        const r = isPixel ? 0 : Math.min(12 * u, (tk?.radius ?? 12) * u * 0.7);
        if (tk?.shadowOffset) {
          ctx.fillStyle = isLight ? '#111' : '#05060D';
          roundRect(ctx, -tw / 2 + 3 * u, -th / 2 + 3 * u, tw, th, r);
          ctx.fill();
        }
        ctx.fillStyle = it.hot ? col : (tk?.surfaceSolid || 'rgba(30,41,59,0.95)');
        ctx.strokeStyle = it.hot ? (isLight ? '#111' : '#FFF') : (tk?.border || 'rgba(148,163,184,0.35)');
        ctx.lineWidth = Math.max(1.2, (tk?.borderWidth || 1.2) * 0.7) * u;
        roundRect(ctx, -tw / 2, -th / 2, tw, th, r);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = it.hot ? (col === '#FFD43B' || col === '#FFFFFF' ? '#0F172A' : '#FFFFFF') : textCol;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.txt, 0, 0.5 * u);
        ctx.restore();
      });
      return;
    }

    case 'spotlight-zoom-callout': {
      const t = rawTime % 2.8;
      const col = params.accent || '#FACC15';
      drawStageBg(ctx, w, h, '#38BDF8');
      const pz = eOut(t / 0.85);
      const pb = eExpo((t - 0.55) / 0.45);
      const scale = 1 + 0.42 * pz;
      const tx = w * 0.62, ty = h * 0.48;

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2 - (tx - w / 2) * pz * 0.35, -h / 2 - (ty - h / 2) * pz * 0.35);

      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1 * u;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.12, h * (0.2 + i * 0.14));
        ctx.lineTo(w * 0.88, h * (0.2 + i * 0.14));
        ctx.stroke();
      }
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.72);
      ctx.lineTo(w * 0.38, h * 0.66);
      ctx.lineTo(tx, ty);
      ctx.lineTo(w * 0.86, h * 0.28);
      ctx.stroke();

      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(tx, ty, 4 * u, 0, Math.PI * 2);
      ctx.fill();

      if (pb > 0) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2 * u;
        ctx.setLineDash([5 * u, 3 * u]);
        ctx.strokeRect(tx - 24 * u * pb, ty - 18 * u * pb, 48 * u * pb, 36 * u * pb);
        ctx.setLineDash([]);
      }
      ctx.restore();

      if (t > 0.85) {
        const pTag = eBack((t - 0.85) / 0.35);
        ctx.save();
        ctx.translate(w / 2, h * 0.2);
        ctx.scale(pTag, pTag);
        ctx.fillStyle = col;
        roundRect(ctx, -64 * u, -12 * u, 128 * u, 24 * u, 7 * u);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.font = `800 ${Math.round(10.5 * u)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(params.callout || '增长拐点 +340%', 0, 0.5 * u);
        ctx.restore();
      }
      return;
    }

    case 'glitch-flash-cut': {
      const t = rawTime % 1.8;
      drawStageBg(ctx, w, h, '#06B6D4');
      const cut = 0.85;
      const dist = Math.abs(t - cut);
      const amt = dist < 0.22 ? 1 - dist / 0.22 : 0;
      const txt = t < cut ? (params.beforeText || '表面风平浪静') : (params.afterText || '底层彻底变天');

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(22 * u)}px system-ui, sans-serif`;

      if (amt > 0.05) {
        ctx.fillStyle = '#FF0055';
        ctx.fillText(txt, w / 2 - 8 * amt * u, h / 2 - 2 * amt * u);
        ctx.fillStyle = '#00F0FF';
        ctx.fillText(txt, w / 2 + 8 * amt * u, h / 2 + 2 * amt * u);
        for (let i = 0; i < 5; i++) {
          const y = ((i * 39 + Math.floor(t * 45) * 23) % h);
          ctx.fillStyle = i % 2 ? 'rgba(6,182,212,0.45)' : 'rgba(255,0,85,0.45)';
          ctx.fillRect(0, y, w, (3 + (i % 3) * 3) * u);
        }
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(txt, w / 2, h / 2);

      if (dist < 0.045) {
        ctx.fillStyle = `rgba(255,255,255,${0.88 * (1 - dist / 0.045)})`;
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    case 'beat-pulse-camera': {
      const bpm = Number(params.bpm || 128);
      const col = params.accent || '#A855F7';
      const beatDur = 60 / bpm;
      const phase = (rawTime % beatDur) / beatDur;
      const env = Math.exp(-phase * 7.2);
      drawStageBg(ctx, w, h, col);

      // outer neon frame
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.25 + env * 0.75;
      ctx.lineWidth = (3 + env * 6) * u;
      ctx.strokeRect(8 * u, 8 * u, w - 16 * u, h - 16 * u);
      ctx.globalAlpha = 1;

      // EQ bars
      const bars = 12;
      for (let i = 0; i < bars; i++) {
        const bh = (10 + Math.abs(Math.sin(rawTime * 6 + i * 0.7)) * 22 + env * 26) * u;
        ctx.fillStyle = i % 2 ? col : '#38BDF8';
        ctx.globalAlpha = 0.55;
        ctx.fillRect(w * 0.14 + (i / bars) * (w * 0.72), h * 0.82 - bh, 5 * u, bh);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(w / 2, h * 0.44);
      const sc = 1 + 0.09 * env;
      ctx.scale(sc, sc);
      ctx.fillStyle = col + '26';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2 * u;
      roundRect(ctx, -64 * u, -24 * u, 128 * u, 48 * u, 12 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(14 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(params.label || `${bpm} BPM LOCK`, 0, 0);
      ctx.restore();
      return;
    }

    case 'progress-bar-rank': {
      const t = rawTime % 3.0;
      drawStageBg(ctx, w, h, '#38BDF8');
      const rows = [
        { name: 'AI 动效精剪', v: 92, c: '#F59E0B' },
        { name: '图文混剪', v: 64, c: '#38BDF8' },
        { name: '纯口播录屏', v: 38, c: '#64748B' },
      ];
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `800 ${Math.round(12 * u)}px system-ui, sans-serif`;
      ctx.fillText(params.title || '内容完播率对比', w * 0.1, h * 0.2);

      rows.forEach((r, i) => {
        const p = eExpo((t - i * 0.2) / 1.0);
        const y = h * (0.34 + i * 0.2);
        const mw = w * 0.62;
        ctx.fillStyle = '#94A3B8';
        ctx.font = `600 ${Math.round(10 * u)}px system-ui, sans-serif`;
        ctx.fillText(r.name, w * 0.1, y - 5 * u);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        roundRect(ctx, w * 0.1, y, mw, 13 * u, 4 * u);
        ctx.fill();
        ctx.fillStyle = r.c;
        roundRect(ctx, w * 0.1, y, Math.max(4 * u, mw * (r.v / 100) * p), 13 * u, 4 * u);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(11 * u)}px ui-monospace, monospace`;
        ctx.fillText(`${Math.round(r.v * p)}%`, w * 0.1 + mw + 6 * u, y + 10 * u);
      });
      return;
    }

    case 'chat-bubble-pop': {
      const t = rawTime % 3.2;
      const col = params.accent || '#22C55E';
      drawStageBg(ctx, w, h, col);

      if (t > 0.12) {
        const p1 = eBack((t - 0.12) / 0.35);
        ctx.save();
        ctx.translate(w * 0.1, h * 0.28);
        ctx.scale(p1, p1);
        ctx.fillStyle = '#1E293B';
        roundRect(ctx, 0, 0, w * 0.68, 34 * u, 10 * u);
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.font = `600 ${Math.round(10.5 * u)}px system-ui, sans-serif`;
        ctx.fillText(params.leftMsg || '这动效做一条要多久？', 10 * u, 21 * u);
        ctx.restore();
      }

      if (t > 0.6 && t < 1.1) {
        // typing dots
        for (let i = 0; i < 3; i++) {
          const bounce = Math.sin(t * 12 + i * 1.1) * 2.5 * u;
          ctx.fillStyle = '#94A3B8';
          ctx.beginPath();
          ctx.arc(w * 0.72 + i * 8 * u, h * 0.56 + bounce, 2.5 * u, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (t > 1.1) {
        const p2 = eBack((t - 1.1) / 0.35);
        ctx.save();
        ctx.translate(w * 0.9, h * 0.55);
        ctx.scale(p2, p2);
        ctx.fillStyle = col;
        roundRect(ctx, -w * 0.7, 0, w * 0.7, 34 * u, 10 * u);
        ctx.fill();
        ctx.fillStyle = '#052E16';
        ctx.font = `700 ${Math.round(10.5 * u)}px system-ui, sans-serif`;
        ctx.fillText(params.rightMsg || '选预设，AI 2分钟出片', -w * 0.7 + 10 * u, 21 * u);
        ctx.restore();
      }
      return;
    }

    case 'typewriter-terminal': {
      const t = rawTime % 3.2;
      const col = params.accent || '#34D399';
      drawStageBg(ctx, w, h, col);
      const bx = w * 0.08, by = h * 0.24, bw = w * 0.84, bh = h * 0.52;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = 'rgba(148,163,184,0.3)';
      ctx.lineWidth = 1.4 * u;
      roundRect(ctx, bx, by, bw, bh, 10 * u);
      ctx.fill();
      ctx.stroke();

      ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(bx + (14 + i * 11) * u, by + 13 * u, 3.3 * u, 0, Math.PI * 2);
        ctx.fill();
      });

      const cmd = params.command || 'npx vibe-motion render';
      const typed = Math.floor(clamp(t / 1.4) * cmd.length);
      const cur = Math.floor(t * 2.8) % 2 === 0 ? '█' : '';
      ctx.font = `600 ${Math.round(10 * u)}px ui-monospace, monospace`;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(`$ ${cmd.slice(0, typed)}${t < 1.6 ? cur : ''}`, bx + 11 * u, by + 40 * u);

      if (t > 1.65) {
        ctx.fillStyle = col;
        ctx.globalAlpha = clamp((t - 1.65) / 0.25);
        ctx.fillText(params.output || '✓ Exported 1080×1920 60fps', bx + 11 * u, by + 62 * u);
        ctx.globalAlpha = 1;
      }
      return;
    }

    case 'timeline-milestone': {
      const t = rawTime % 3.2;
      const col = params.accent || '#60A5FA';
      drawStageBg(ctx, w, h, col);
      const lx = w * 0.2;
      const sy = h * 0.2, ey = h * 0.8;
      const pl = eOut(t / 1.7);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5 * u;
      ctx.beginPath();
      ctx.moveTo(lx, sy);
      ctx.lineTo(lx, sy + (ey - sy) * pl);
      ctx.stroke();

      const steps = ['01 选定动效', '02 注入对话', '03 逐帧导出'];
      steps.forEach((st, i) => {
        const d = i * 0.5;
        if (t < d) return;
        const p = eBack((t - d) / 0.38);
        const y = sy + ((ey - sy) / 2) * i;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(lx, y, 5.5 * u * p, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.globalAlpha = clamp((t - d) / 0.25);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.round(12 * u)}px system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillText(st, lx + 16 * u + (1 - p) * 12 * u, y);
        ctx.restore();
      });
      return;
    }

    case 'floating-kpi-cards': {
      const t = rawTime % 3.0;
      const col = params.accent || '#818CF8';
      drawStageBg(ctx, w, h, col);
      const cards = [
        { k: '完播率提升', v: '+68%', y: 0.34 },
        { k: '单条制作耗时', v: '8 min', y: 0.66 },
      ];
      cards.forEach((c, i) => {
        const d = i * 0.25;
        if (t < d) return;
        const p = eBack((t - d) / 0.45);
        const fy = Math.sin(rawTime * 2.5 + i * 1.6) * 4 * u;
        ctx.save();
        ctx.translate(w / 2, h * c.y + fy);
        ctx.scale(p, p);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.2 * u;
        roundRect(ctx, -w * 0.38, -24 * u, w * 0.76, 48 * u, 10 * u);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.round(10 * u)}px system-ui, sans-serif`;
        ctx.fillText(c.k, 0, -6 * u);
        ctx.fillStyle = col;
        ctx.font = `900 ${Math.round(18 * u)}px ui-monospace, monospace`;
        ctx.fillText(c.v, 0, 14 * u);
        ctx.restore();
      });
      return;
    }

    case 'colorize-wipe-transition': {
      const t = rawTime % 2.6;
      const wipe = eExpo((t - 0.3) / 1.1);
      const sx = w * wipe;
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, w, h);

      // mono pattern
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, 48 * u, 0, Math.PI * 2);
      ctx.stroke();

      // color reveal region
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, sx, h);
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#EC4899');
      g.addColorStop(0.5, '#8B5CF6');
      g.addColorStop(1, '#06B6D4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      if (wipe > 0.01 && wipe < 0.99) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 1.5 * u, 0, 3 * u, h);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(18 * u)}px system-ui, sans-serif`;
      ctx.fillText(params.label || 'COLORIZE', w / 2, h / 2);
      return;
    }

    case 'vm-pixel2motion': {
      const t = rawTime % 3.0;
      drawStageBg(ctx, w, h, '#38BDF8');
      const morph = eExpo((t - 0.5) / 1.0);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      if (morph < 0.95) {
        ctx.globalAlpha = 1 - morph;
        ctx.fillStyle = '#94A3B8';
        const px = 9 * u;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (Math.abs(r) + Math.abs(c) <= 2) {
              ctx.fillRect(c * px - px / 2, r * px - px / 2, px - 1.5, px - 1.5);
            }
          }
        }
      }
      ctx.globalAlpha = morph;
      ctx.rotate(morph * Math.PI * 0.25);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3.5 * u;
      roundRect(ctx, -26 * u, -26 * u, 52 * u, 52 * u, 14 * u);
      ctx.stroke();
      ctx.fillStyle = '#A855F7';
      ctx.beginPath();
      ctx.arc(0, 0, 10 * u * morph, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#CBD5E1';
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(10 * u)}px ui-monospace, monospace`;
      ctx.fillText(morph < 0.5 ? 'PNG PIXELS' : 'SVG MOTION', w / 2, h * 0.85);
      return;
    }

    case 'vm-brand-launch': {
      const t = rawTime % 3.0;
      const beat = Math.floor(t / 1.0);
      const localT = t % 1.0;
      const bgCols = ['#6366F1', '#EC4899', '#10B981'];
      const words = ['FAST CUT', 'REAL UI', 'LAUNCH!'];
      drawStageBg(ctx, w, h, bgCols[beat]);
      const p = eBack(localT / 0.35);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(p, p);
      ctx.fillStyle = bgCols[beat];
      roundRect(ctx, -64 * u, -24 * u, 128 * u, 48 * u, 12 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(18 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(words[beat], 0, 0);
      ctx.restore();
      return;
    }

    case 'vm-fisheye': {
      const t = rawTime % 2.8;
      drawStageBg(ctx, w, h, '#FACC15');
      const zoom = 1 + 0.35 * eOut(t / 1.1);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      // curved barrel grid
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 1.2 * u;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-80 * u, i * 18 * u);
        ctx.quadraticCurveTo(0, i * 24 * u, 80 * u, i * 18 * u);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i * 22 * u, -60 * u);
        ctx.quadraticCurveTo(i * 30 * u, 0, i * 22 * u, 60 * u);
        ctx.stroke();
      }
      ctx.restore();
      // vignette
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      if (t > 0.7) {
        const pt = eBack((t - 0.7) / 0.35);
        ctx.save();
        ctx.translate(w * 0.52, h * 0.5);
        ctx.scale(pt, pt);
        ctx.fillStyle = '#FACC15';
        roundRect(ctx, -46 * u, -12 * u, 92 * u, 24 * u, 4 * u);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.font = `900 ${Math.round(10.5 * u)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FISHEYE 推镜', 0, 0.5 * u);
        ctx.restore();
      }
      return;
    }

    case 'vm-perspective': {
      drawStageBg(ctx, w, h, '#F472B6');
      const swayX = Math.sin(rawTime * 1.4) * 18 * u;
      const swayY = Math.cos(rawTime * 1.1) * 8 * u;
      const vx = w / 2 + swayX, vy = h * 0.45 + swayY;
      ctx.strokeStyle = '#F472B6';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4 * u;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(vx + Math.cos(ang) * Math.max(w, h), vy + Math.sin(ang) * Math.max(w, h));
        ctx.stroke();
      }
      for (let r = 1; r <= 4; r++) {
        const d = ((r * 25 + rawTime * 22) % 100) / 100;
        const size = d * Math.min(w, h) * 0.9;
        ctx.strokeRect(vx - size / 2, vy - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      return;
    }

    case 'vm-candlestick': {
      const t = rawTime % 3.2;
      drawStageBg(ctx, w, h, '#10B981');
      const candles = [
        [0.62, 0.50, 1], [0.52, 0.58, 0], [0.56, 0.44, 1], [0.46, 0.49, 0],
        [0.48, 0.34, 1], [0.36, 0.40, 0], [0.39, 0.25, 1], [0.27, 0.20, 1],
      ];
      const shown = clamp(t / 2.2) * candles.length;
      candles.forEach((c, i) => {
        const p = clamp(shown - i);
        if (p <= 0) return;
        const x = w * (0.14 + i * 0.102);
        const y1 = h * c[0], y2 = h * c[1];
        const top = Math.min(y1, y2), bh = Math.max(4 * u, Math.abs(y2 - y1) * p);
        const col = c[2] ? '#10B981' : '#EF4444';
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(x, top - 8 * u * p);
        ctx.lineTo(x, top + bh + 8 * u * p);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(x - 4.5 * u, top, 9 * u, bh);
      });
      return;
    }

    case 'vm-ruler': {
      const t = rawTime % 2.8;
      drawStageBg(ctx, w, h, '#F59E0B');
      const p = eExpo(t / 1.8);
      const val = Math.round(p * 100);
      const offset = p * 90 * u;
      ctx.strokeStyle = 'rgba(226,232,240,0.45)';
      ctx.lineWidth = 1.4 * u;
      for (let i = -20; i <= 30; i++) {
        const x = w / 2 + i * 7 * u - offset;
        const tall = i % 5 === 0 ? 20 * u : 10 * u;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.65);
        ctx.lineTo(x, h * 0.65 - tall);
        ctx.stroke();
      }
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5 * u;
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.42);
      ctx.lineTo(w / 2, h * 0.72);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = `900 ${Math.round(26 * u)}px ui-monospace, monospace`;
      ctx.fillText(`${val}%`, w / 2, h * 0.34);
      return;
    }

    case 'vm-spotlight': {
      drawStageBg(ctx, w, h, '#FACC15');
      const swing = Math.sin(rawTime * 1.9) * 0.55;
      const sx = w / 2, sy = 8 * u;
      const ex = w / 2 + Math.sin(swing) * h * 0.85;
      const grad = ctx.createRadialGradient(ex, h * 0.62, 6 * u, ex, h * 0.62, 58 * u);
      grad.addColorStop(0, 'rgba(250,204,21,0.52)');
      grad.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex - 48 * u, h);
      ctx.lineTo(ex + 48 * u, h);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(22 * u)}px system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillText('SPOTLIGHT', w / 2, h * 0.6);
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, h * 0.6, 38 * u, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('SPOTLIGHT', w / 2, h * 0.6);
      ctx.restore();
      return;
    }

    case 'vm-3d-ticker': {
      drawStageBg(ctx, w, h, '#818CF8');
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.18);
      const cols = [-42, 0, 42];
      const palette = ['#6366F1', '#EC4899', '#06B6D4', '#F59E0B', '#10B981'];
      cols.forEach((cx, ci) => {
        const dir = ci % 2 === 0 ? 1 : -1;
        for (let r = -3; r <= 3; r++) {
          const y = ((r * 34 + rawTime * 28 * dir + 200) % 238) - 119;
          ctx.fillStyle = palette[(ci * 2 + r + 10) % palette.length];
          ctx.globalAlpha = 0.85;
          roundRect(ctx, (cx - 16) * u, y * u, 32 * u, 26 * u, 5 * u);
          ctx.fill();
        }
      });
      ctx.restore();
      ctx.globalAlpha = 1;
      return;
    }

    case 'vm-vinyl': {
      drawStageBg(ctx, w, h, '#A855F7');
      const cx = w / 2, cy = h * 0.48, rad = 48 * u;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rawTime * 2.2);
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.2 * u;
      [0.82, 0.66, 0.52].forEach((k) => {
        ctx.beginPath();
        ctx.arc(0, 0, rad * k, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.fillStyle = '#A855F7';
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090D16';
      ctx.beginPath();
      ctx.arc(0, 0, 5 * u, 0, Math.PI * 2);
      ctx.fill();
      // highlight wedge
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 4 * u;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.72, -0.4, 0.3);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#E2E8F0';
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(10 * u)}px ui-monospace, monospace`;
      ctx.fillText('♪ NOW PLAYING · VINYL', w / 2, h * 0.87);
      return;
    }

    case 'vm-earth': {
      drawStageBg(ctx, w, h, '#0EA5E9');
      const cx = w / 2, cy = h / 2, r = 48 * u;
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * Math.abs(Math.sin(rawTime * 0.7 + i * 0.6)), r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      // glowing flight arc
      const p = (rawTime % 2.0) / 2.0;
      const sx = cx - r * 0.6, sy = cy + r * 0.15;
      const ex = cx + r * 0.65, ey = cy - r * 0.2;
      const cpx = cx, cpy = cy - r * 1.05;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();
      const bx = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * cpx + p * p * ex;
      const by = (1 - p) * (1 - p) * sy + 2 * (1 - p) * p * cpy + p * p * ey;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(bx, by, 4 * u, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    case 'vm-chladni': {
      drawStageBg(ctx, w, h, '#22D3EE');
      const m = 3 + Math.sin(rawTime * 0.8);
      const n = 2 + Math.cos(rawTime * 0.6);
      ctx.fillStyle = '#38BDF8';
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const rad = (24 + 28 * Math.sin(m * a) * Math.cos(n * a + rawTime)) * u;
        const x = w / 2 + Math.cos(a + rawTime * 0.25) * rad;
        const y = h / 2 + Math.sin(a + rawTime * 0.25) * rad;
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(i + rawTime * 2));
        ctx.fillRect(x, y, 2.4 * u, 2.4 * u);
      }
      ctx.globalAlpha = 1;
      return;
    }

    case 'vm-curtain': {
      drawStageBg(ctx, w, h, '#F472B6');
      const strands = 14;
      for (let i = 0; i < strands; i++) {
        const baseX = w * (0.14 + (i / (strands - 1)) * 0.72);
        ctx.strokeStyle = `hsl(${290 + i * 7}, 85%, 68%)`;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        for (let s = 0; s <= 10; s++) {
          const fy = s / 10;
          const wave = Math.sin(rawTime * 2.8 + i * 0.45 - fy * 3.5) * 14 * u * fy;
          const x = baseX + wave;
          const y = h * 0.14 + fy * h * 0.74;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return;
    }

    case 'vm-fish': {
      drawStageBg(ctx, w, h, '#FB923C');
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const tt = rawTime * 2.2 - i * 0.14;
        const x = w / 2 + Math.sin(tt) * 52 * u;
        const y = h / 2 + Math.sin(tt * 2) * 26 * u;
        const rad = Math.max(2 * u, (10 - Math.abs(i - 2.2) * 0.85) * u);
        ctx.fillStyle = i < 4 ? '#FB923C' : '#FDBA74';
        ctx.globalAlpha = 1 - i * 0.05;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    case 'vm-disney': {
      drawStageBg(ctx, w, h, '#A855F7');
      const cycle = rawTime % 1.4;
      const norm = cycle / 1.4;
      const bounce = Math.abs(Math.sin(norm * Math.PI));
      const y = h * 0.78 - bounce * h * 0.48;
      const nearFloor = bounce < 0.15 ? 1 - bounce / 0.15 : 0;
      const sx = 1 + nearFloor * 0.36 - (1 - nearFloor) * 0.12 * bounce;
      const sy = 1 - nearFloor * 0.32 + (1 - nearFloor) * 0.14 * bounce;

      ctx.strokeStyle = 'rgba(148,163,184,0.3)';
      ctx.lineWidth = 1.5 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.82);
      ctx.lineTo(w * 0.85, h * 0.82);
      ctx.stroke();

      ctx.save();
      ctx.translate(w / 2, y);
      ctx.scale(sx, sy);
      ctx.fillStyle = '#A855F7';
      ctx.beginPath();
      ctx.arc(0, 0, 16 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    case 'local-mg-atlas': {
      const styles = [
        { name: 'SWISS GRID', sub: '瑞士网格排版', color: '#EF4444', bg: '#F8FAFC', ink: '#0F172A' },
        { name: 'NEO-BRUTAL', sub: '新粗野高反差', color: '#FACC15', bg: '#111827', ink: '#FFFFFF' },
        { name: 'KINETIC TYPE', sub: '动态大字快闪', color: '#38BDF8', bg: '#0B1120', ink: '#F8FAFC' },
        { name: 'LIQUID GLASS', sub: '流光毛玻璃感', color: '#A855F7', bg: '#130E24', ink: '#F5F3FF' },
        { name: 'BAUHAUS', sub: '包豪斯几何构成', color: '#F97316', bg: '#1C1917', ink: '#FFF7ED' },
      ];
      const seg = 1.1;
      const idx = Math.floor(rawTime / seg) % styles.length;
      const localT = (rawTime % seg) / seg;
      const cur = styles[idx];
      drawStageBg(ctx, w, h, cur.color);

      const enter = eBack(localT / 0.35);
      const cw = w * 0.78;
      const ch = h * 0.56;
      const cx = (w - cw) / 2;
      const cy = h * 0.17;

      // Stacked background shadow cards
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = cur.color;
      roundRect(ctx, cx + 8 * u, cy + 8 * u, cw, ch, 12 * u);
      ctx.fill();
      ctx.restore();

      // Active style card
      ctx.save();
      ctx.translate(w / 2, cy + ch / 2);
      ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
      ctx.fillStyle = cur.bg;
      ctx.strokeStyle = cur.color;
      ctx.lineWidth = 2.2 * u;
      roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 12 * u);
      ctx.fill();
      ctx.stroke();

      // Animated geometric emblem
      const gx = -cw * 0.24;
      const gy = -ch * 0.14;
      ctx.fillStyle = cur.color;
      ctx.beginPath();
      ctx.arc(gx, gy, 15 * u * (0.85 + 0.15 * Math.sin(rawTime * 5)), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cur.ink;
      ctx.lineWidth = 1.8 * u;
      ctx.strokeRect(gx + 8 * u, gy - 12 * u, 22 * u, 22 * u);

      // Style title & subtitle
      ctx.fillStyle = cur.ink;
      ctx.font = `900 ${Math.round(13.5 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(cur.name, -cw * 0.36, ch * 0.14);
      ctx.fillStyle = cur.color;
      ctx.font = `700 ${Math.round(9.5 * u)}px system-ui, sans-serif`;
      ctx.fillText(cur.sub, -cw * 0.36, ch * 0.31);
      ctx.restore();

      // Bottom atlas progress dots
      const dotY = h * 0.84;
      for (let i = 0; i < styles.length; i++) {
        const dx = w / 2 + (i - 2) * 14 * u;
        ctx.fillStyle = i === idx ? cur.color : 'rgba(148,163,184,0.35)';
        ctx.beginPath();
        ctx.arc(dx, dotY, i === idx ? 4 * u : 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(226,232,240,0.72)';
      ctx.font = `700 ${Math.round(9 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`MG ATLAS · 0${idx + 1}/15`, w / 2, h * 0.92);
      return;
    }

    case 'local-skills-mosaic': {
      drawStageBg(ctx, w, h, '#818CF8');
      const pad = 12 * u;
      const gap = 8 * u;
      const cellW = (w - pad * 2 - gap) / 2;
      const cellH = (h - pad * 2 - gap) / 2;
      const cells = [
        { x: pad, y: pad, color: '#38BDF8', label: 'SVG' },
        { x: pad + cellW + gap, y: pad, color: '#A855F7', label: '3D' },
        { x: pad, y: pad + cellH + gap, color: '#10B981', label: 'K-LINE' },
        { x: pad + cellW + gap, y: pad + cellH + gap, color: '#F59E0B', label: 'FISHEYE' },
      ];
      cells.forEach((c, idx) => {
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.strokeStyle = c.color + '88';
        ctx.lineWidth = 1.5 * u;
        roundRect(ctx, c.x, c.y, cellW, cellH, 8 * u);
        ctx.fill();
        ctx.stroke();

        const mx = c.x + cellW / 2;
        const my = c.y + cellH * 0.44;
        if (idx === 0) {
          // Animated SVG stroke polygon
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(rawTime * 1.1);
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 2.2 * u;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const px = Math.cos(a) * 14 * u;
            const py = Math.sin(a) * 14 * u;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else if (idx === 1) {
          // Mini 3D globe rings
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.arc(mx, my, 14 * u, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(mx, my, 14 * u, 6 * u, Math.sin(rawTime) * 0.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(mx, my, 7 * u, 14 * u, rawTime * 0.8, 0, Math.PI * 2);
          ctx.stroke();
        } else if (idx === 2) {
          // Mini candlestick bars
          for (let b = 0; b < 5; b++) {
            const bh = (8 + 14 * Math.abs(Math.sin(rawTime * 2 + b * 1.1))) * u;
            ctx.fillStyle = b % 2 === 0 ? '#10B981' : '#EF4444';
            ctx.fillRect(c.x + cellW * 0.18 + b * (cellW * 0.14), my + 12 * u - bh, 6 * u, bh);
          }
        } else {
          // Radar reticle
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.5 * u;
          ctx.beginPath();
          ctx.arc(mx, my, (7 + ((rawTime * 14) % 10)) * u, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = c.color;
          ctx.beginPath();
          ctx.arc(mx, my, 3 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(226,232,240,0.85)';
        ctx.font = `700 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(c.label, mx, c.y + cellH - 8 * u);
      });

      // Center glowing badge
      const bw = 74 * u;
      const bh = 22 * u;
      ctx.fillStyle = '#4F46E5';
      ctx.strokeStyle = '#C7D2FE';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, (w - bw) / 2, (h - bh) / 2, bw, bh, 11 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(9.5 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('17+ SKILLS', w / 2, h / 2);
      return;
    }

    case 'local-auto-motion': {
      drawStageBg(ctx, w, h, '#06B6D4');
      const cycle = rawTime % 3.0;
      const prog = cycle / 3.0;

      // Top SRT subtitle block
      const boxW = w * 0.82;
      const boxX = (w - boxW) / 2;
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 1.4 * u;
      roundRect(ctx, boxX, h * 0.13, boxW, h * 0.30, 8 * u);
      ctx.fill();
      ctx.stroke();

      const lines = ['00:00.0 → 00:02.1  开场暴击钩子', '00:02.1 → 00:05.4  核心拆解证据', '00:05.4 → 00:08.0  反转高能结论'];
      const activeLine = Math.floor(prog * 3);
      lines.forEach((txt, i) => {
        const ly = h * 0.20 + i * h * 0.085;
        if (i === activeLine) {
          ctx.fillStyle = 'rgba(6,182,212,0.22)';
          roundRect(ctx, boxX + 6 * u, ly - 7 * u, boxW - 12 * u, 14 * u, 4 * u);
          ctx.fill();
        }
        ctx.fillStyle = i === activeLine ? '#67E8F9' : 'rgba(148,163,184,0.75)';
        ctx.font = `600 ${Math.round(8.2 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, boxX + 10 * u, ly);
      });

      // Down arrow pulse
      const pulse = 0.5 + 0.5 * Math.sin(rawTime * 7);
      ctx.fillStyle = `rgba(56,189,248,${0.45 + 0.55 * pulse})`;
      ctx.font = `800 ${Math.round(11 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('▼ AUTO MG TIMELINE ▼', w / 2, h * 0.52);

      // Multi-track generated MG clips
      const colors = ['#FF3B5C', '#38BDF8', '#A855F7', '#10B981'];
      const trackY = h * 0.61;
      const trackH = 18 * u;
      const clipW = (boxW - 12 * u) / 4;
      for (let i = 0; i < 4; i++) {
        const revealed = clamp((prog * 4.2) - i * 0.85, 0, 1);
        const cx = boxX + i * (clipW + 4 * u);
        ctx.fillStyle = 'rgba(30,41,59,0.7)';
        roundRect(ctx, cx, trackY, clipW, trackH, 4 * u);
        ctx.fill();
        if (revealed > 0) {
          ctx.fillStyle = colors[i];
          roundRect(ctx, cx, trackY, clipW * eOut(revealed), trackH, 4 * u);
          ctx.fill();
        }
      }

      // Playhead & MP4 export bar
      const px = boxX + boxW * prog;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(px, trackY - 5 * u);
      ctx.lineTo(px, trackY + trackH + 5 * u);
      ctx.stroke();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = `700 ${Math.round(9 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`final.mp4 · ${Math.round(prog * 100)}%`, w / 2, h * 0.87);
      return;
    }

    case 'local-sfx-wave': {
      drawStageBg(ctx, w, h, '#F59E0B');
      const sfxList = ['WHOOSH', 'POP', 'SLAM', 'TICK'];
      const beat = rawTime % 0.8;
      const activeIdx = Math.floor(rawTime / 0.8) % sfxList.length;
      const hit = Math.exp(-beat * 6.5);

      // Expanding soundwave ring
      ctx.strokeStyle = `rgba(245,158,11,${(1 - beat / 0.8) * 0.65})`;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.44, (14 + (beat / 0.8) * 58) * u, 0, Math.PI * 2);
      ctx.stroke();

      // 20-bar stereo spectrum
      const bars = 20;
      const totalW = w * 0.78;
      const startX = (w - totalW) / 2;
      const bw = totalW / bars - 2.2 * u;
      for (let i = 0; i < bars; i++) {
        const dist = 1 - Math.abs(i - bars / 2) / (bars / 2);
        const amp = (0.2 + 0.8 * dist) * (0.25 + 0.75 * hit * Math.abs(Math.sin(i * 0.9 + rawTime * 11)));
        const bh = Math.max(6 * u, amp * h * 0.42);
        ctx.fillStyle = i % 2 === 0 ? '#F59E0B' : '#FDE047';
        roundRect(ctx, startX + i * (totalW / bars), h * 0.44 - bh / 2, Math.max(2, bw), bh, 2 * u);
        ctx.fill();
      }

      // SFX pills
      const pillW = w * 0.19;
      const gap = 5 * u;
      const rowStart = (w - (pillW * 4 + gap * 3)) / 2;
      sfxList.forEach((lbl, i) => {
        const px = rowStart + i * (pillW + gap);
        const py = h * 0.76;
        const isAct = i === activeIdx;
        ctx.fillStyle = isAct ? '#F59E0B' : 'rgba(30,41,59,0.85)';
        ctx.strokeStyle = isAct ? '#FEF08A' : 'rgba(148,163,184,0.25)';
        ctx.lineWidth = 1.2 * u;
        roundRect(ctx, px, py, pillW, 18 * u, 6 * u);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isAct ? '#090D16' : '#CBD5E1';
        ctx.font = `800 ${Math.round(7.6 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, px + pillW / 2, py + 9 * u);
      });
      return;
    }

    case 'local-remotion-2d': {
      drawStageBg(ctx, w, h, '#3B82F6');
      const cycle = rawTime % 3.0;
      const frame = Math.floor(cycle * 30);
      const springP = eBack((rawTime % 1.5) / 0.45);

      // Studio stage frame
      const sx = w * 0.12;
      const sy = h * 0.14;
      const sw = w * 0.76;
      const sh = h * 0.44;
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 1.8 * u;
      roundRect(ctx, sx, sy, sw, sh, 8 * u);
      ctx.fill();
      ctx.stroke();

      // Animated React/Remotion diamond play logo inside stage
      ctx.save();
      ctx.translate(w / 2, sy + sh / 2);
      ctx.scale(0.75 + 0.25 * springP, 0.75 + 0.25 * springP);
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.moveTo(-10 * u, -13 * u);
      ctx.lineTo(15 * u, 0);
      ctx.lineTo(-10 * u, 13 * u);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Frame readout badge
      ctx.fillStyle = '#93C5FD';
      ctx.font = `700 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(`f=${String(frame).padStart(3, '0')}/090`, sx + sw - 6 * u, sy + 12 * u);

      // Sequence timeline tracks
      const tracks = [
        { s: 0.0, e: 0.48, c: '#38BDF8' },
        { s: 0.25, e: 0.82, c: '#818CF8' },
        { s: 0.52, e: 1.0, c: '#34D399' },
      ];
      tracks.forEach((tr, i) => {
        const ty = h * 0.66 + i * 12 * u;
        ctx.fillStyle = 'rgba(30,41,59,0.8)';
        roundRect(ctx, sx, ty, sw, 8 * u, 3 * u);
        ctx.fill();
        ctx.fillStyle = tr.c;
        roundRect(ctx, sx + sw * tr.s, ty, sw * (tr.e - tr.s), 8 * u, 3 * u);
        ctx.fill();
      });

      // Red playhead sweeping
      const phX = sx + sw * (cycle / 3.0);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(phX, h * 0.63);
      ctx.lineTo(phX, h * 0.90);
      ctx.stroke();
      return;
    }

    case 'local-threejs-3d': {
      drawStageBg(ctx, w, h, '#22D3EE');
      const cx = w / 2;
      const cy = h * 0.48;
      const rad = Math.min(w, h) * 0.28;
      const ay = rawTime * 1.25;
      const ax = 0.55 + Math.sin(rawTime * 0.7) * 0.25;

      // 3D cube vertices
      const verts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      const proj = verts.map(([x, y, z]) => {
        const x1 = x * Math.cos(ay) - z * Math.sin(ay);
        const z1 = x * Math.sin(ay) + z * Math.cos(ay);
        const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
        const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
        const k = 2.6 / (3.4 + z2);
        return [cx + x1 * rad * k, cy + y2 * rad * k, z2];
      });

      // Orbit ring
      ctx.strokeStyle = 'rgba(34,211,238,0.28)';
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.45, rad * 0.45, 0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Wireframe edges
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.8 * u;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(proj[a][0], proj[a][1]);
        ctx.lineTo(proj[b][0], proj[b][1]);
        ctx.stroke();
      });

      // Glowing vertices
      proj.forEach(([px, py]) => {
        ctx.fillStyle = '#A5F3FC';
        ctx.beginPath();
        ctx.arc(px, py, 3.2 * u, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#67E8F9';
      ctx.font = `800 ${Math.round(9 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('THREE.JS · 3D STAGE', w / 2, h * 0.89);
      return;
    }

    case 'local-remotion-starter': {
      drawStageBg(ctx, w, h, '#10B981');
      const layers = [
        { title: '01 HOOKS · 规则守护', color: '#10B981' },
        { title: '02 SKILLS · 动效编排', color: '#38BDF8' },
        { title: '03 REMOTION · 渲染出片', color: '#A855F7' },
      ];
      const bw = w * 0.78;
      const bx = (w - bw) / 2;
      const bh = 24 * u;
      const activeIdx = Math.floor(rawTime / 0.9) % 3;

      // Vertical spine line
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.22);
      ctx.lineTo(w / 2, h * 0.80);
      ctx.stroke();

      // Traveling data packet dot
      const flowY = h * 0.22 + ((rawTime * 0.45) % 1) * h * 0.58;
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(w / 2, flowY, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();

      layers.forEach((ly, i) => {
        const y = h * 0.16 + i * h * 0.27;
        const isAct = i === activeIdx;
        ctx.fillStyle = isAct ? 'rgba(15,23,42,0.96)' : 'rgba(15,23,42,0.78)';
        ctx.strokeStyle = isAct ? ly.color : ly.color + '55';
        ctx.lineWidth = isAct ? 2.2 * u : 1.2 * u;
        roundRect(ctx, bx, y, bw, bh, 8 * u);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ly.color;
        ctx.beginPath();
        ctx.arc(bx + 12 * u, y + bh / 2, 4 * u, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isAct ? '#FFFFFF' : '#CBD5E1';
        ctx.font = `700 ${Math.round(9.2 * u)}px system-ui, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ly.title, bx + 22 * u, y + bh / 2);
      });
      return;
    }

    case 'local-code-explainer': {
      drawStageBg(ctx, w, h, '#8B5CF6');
      const wx = w * 0.1;
      const wy = h * 0.14;
      const ww = w * 0.8;
      const wh = h * 0.56;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = 'rgba(139,92,246,0.55)';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, wx, wy, ww, wh, 8 * u);
      ctx.fill();
      ctx.stroke();

      // macOS traffic lights
      ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(wx + 10 * u + i * 8 * u, wy + 9 * u, 2.6 * u, 0, Math.PI * 2);
        ctx.fill();
      });

      const codeRows = [
        { k: 'const ', v: 'frame = useCurrentFrame()', tip: '读取当前帧号' },
        { k: 'const ', v: 's = spring({ frame, fps })', tip: '弹簧物理缓动' },
        { k: 'return ', v: '<Title scale={s} />', tip: '实时渲染组件' },
      ];
      const act = Math.floor(rawTime / 1.1) % codeRows.length;
      const localP = eOut((rawTime % 1.1) / 0.35);

      codeRows.forEach((row, i) => {
        const ry = wy + 24 * u + i * 18 * u;
        if (i === act) {
          ctx.fillStyle = 'rgba(139,92,246,0.26)';
          roundRect(ctx, wx + 5 * u, ry - 7 * u, ww - 10 * u, 14 * u, 4 * u);
          ctx.fill();
        }
        ctx.font = `600 ${Math.round(8.2 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#C084FC';
        ctx.fillText(row.k, wx + 10 * u, ry);
        ctx.fillStyle = i === act ? '#F8FAFC' : 'rgba(148,163,184,0.65)';
        ctx.fillText(row.v, wx + 36 * u, ry);
      });

      // Floating explanation callout pill
      const tipY = h * 0.77 + (1 - localP) * 8 * u;
      ctx.fillStyle = '#7C3AED';
      roundRect(ctx, w * 0.2, tipY, w * 0.6, 20 * u, 10 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(9.2 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`💡 ${codeRows[act].tip}`, w / 2, tipY + 10 * u);
      return;
    }

    case 'local-vm-website': {
      drawStageBg(ctx, w, h, '#6366F1');
      const wx = w * 0.1;
      const wy = h * 0.12;
      const ww = w * 0.8;
      const wh = h * 0.74;
      ctx.fillStyle = '#0B1020';
      ctx.strokeStyle = 'rgba(99,102,241,0.55)';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, wx, wy, ww, wh, 9 * u);
      ctx.fill();
      ctx.stroke();

      // Browser URL bar
      ctx.fillStyle = 'rgba(30,41,59,0.9)';
      roundRect(ctx, wx + 8 * u, wy + 7 * u, ww - 16 * u, 12 * u, 6 * u);
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.font = `600 ${Math.round(7.5 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('vibe-motion.github.io (离线)', w / 2, wy + 13 * u);

      // Glowing aurora hero orb
      const orbR = 20 * u * (0.9 + 0.1 * Math.sin(rawTime * 3.5));
      const g = ctx.createRadialGradient(w / 2, wy + wh * 0.38, 2, w / 2, wy + wh * 0.38, orbR * 1.4);
      g.addColorStop(0, '#818CF8');
      g.addColorStop(0.6, '#EC489966');
      g.addColorStop(1, 'rgba(11,16,32,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, wy + wh * 0.38, orbR * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(12 * u)}px system-ui, sans-serif`;
      ctx.fillText('Vibe Motion', w / 2, wy + wh * 0.38);

      // 3 animated feature tiles
      const tw = (ww - 28 * u) / 3;
      const actTile = Math.floor(rawTime / 0.85) % 3;
      for (let i = 0; i < 3; i++) {
        const tx = wx + 10 * u + i * (tw + 4 * u);
        const ty = wy + wh * 0.62;
        ctx.fillStyle = i === actTile ? 'rgba(99,102,241,0.32)' : 'rgba(30,41,59,0.75)';
        ctx.strokeStyle = i === actTile ? '#818CF8' : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = 1.2 * u;
        roundRect(ctx, tx, ty, tw, 24 * u, 5 * u);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    case 'local-web-capture': {
      drawStageBg(ctx, w, h, '#EC4899');
      const cw = w * 0.74;
      const ch = h * 0.48;
      const cx = (w - cw) / 2;
      const cy = (h - ch) / 2;
      const shimmer = (rawTime * 0.9) % 1;

      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 1.8 * u;
      roundRect(ctx, cx, cy, cw, ch, 12 * u);
      ctx.fill();
      ctx.stroke();

      // Animated light sweep across card
      ctx.save();
      roundRect(ctx, cx, cy, cw, ch, 12 * u);
      ctx.clip();
      const sx = cx - cw * 0.3 + shimmer * cw * 1.6;
      const sg = ctx.createLinearGradient(sx - 20 * u, cy, sx + 20 * u, cy + ch);
      sg.addColorStop(0, 'rgba(236,72,153,0)');
      sg.addColorStop(0.5, 'rgba(244,114,182,0.28)');
      sg.addColorStop(1, 'rgba(236,72,153,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.restore();

      ctx.fillStyle = '#F9A8D4';
      ctx.font = `800 ${Math.round(11 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('<MotionUI />', w / 2, cy + ch * 0.42);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = `600 ${Math.round(8.5 * u)}px system-ui, sans-serif`;
      ctx.fillText('已本地化离线组件', w / 2, cy + ch * 0.68);
      return;
    }

    case 'local-react-bits-text': {
      drawStageBg(ctx, w, h, '#38BDF8');
      const modes = ['SPLIT TEXT', 'BLUR REVEAL', 'DECRYPTED', 'GLITCH FX'];
      const seg = 1.4;
      const idx = Math.floor(rawTime / seg) % modes.length;
      const p = (rawTime % seg) / seg;
      const word = modes[idx];
      const chars = word.split('');
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%';

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const step = Math.min(13.5 * u, (w * 0.82) / chars.length);
      const startX = w / 2 - ((chars.length - 1) * step) / 2;

      chars.forEach((ch, i) => {
        const cp = clamp((p - i * 0.045) / 0.35);
        const cx = startX + i * step;
        let cy = h * 0.46;
        let alpha = 1;
        let display = ch;

        if (idx === 0) {
          cy = h * 0.46 + (1 - eBack(cp)) * 28 * u;
          alpha = clamp(cp * 2);
        } else if (idx === 1) {
          alpha = eOut(cp);
          cy = h * 0.46 - (1 - alpha) * 8 * u;
        } else if (idx === 2) {
          if (cp < 0.85 && ch !== ' ') {
            display = glyphs[Math.floor(rawTime * 28 + i * 7) % glyphs.length];
          }
        } else {
          const jitter = Math.sin(rawTime * 40 + i) * 3 * u * (p < 0.5 ? 1 : 0.2);
          ctx.fillStyle = 'rgba(239,68,68,0.65)';
          ctx.font = `900 ${Math.round(15 * u)}px ui-monospace, monospace`;
          ctx.fillText(ch, cx - jitter, cy);
          ctx.fillStyle = 'rgba(6,182,212,0.65)';
          ctx.fillText(ch, cx + jitter, cy);
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = idx === 2 && cp < 0.85 ? '#38BDF8' : '#FFFFFF';
        ctx.font = `900 ${Math.round(15 * u)}px ui-monospace, monospace`;
        ctx.fillText(display, cx, cy);
        ctx.restore();
      });

      ctx.fillStyle = '#7DD3FC';
      ctx.font = `700 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.fillText('REACT BITS · 100+ TEXT & FX', w / 2, h * 0.82);
      return;
    }

    case 'local-react-bits-aurora': {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, w, h);
      const ribbons = [
        { c1: '#06B6D4', c2: '#3B82F6', y0: 0.32, amp: 24, spd: 1.4, ph: 0 },
        { c1: '#A855F7', c2: '#EC4899', y0: 0.48, amp: 28, spd: 1.1, ph: 2.1 },
        { c1: '#10B981', c2: '#38BDF8', y0: 0.64, amp: 20, spd: 1.7, ph: 4.2 },
      ];
      ribbons.forEach((rb) => {
        ctx.save();
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const nx = x / w;
          const y = h * rb.y0 + Math.sin(nx * 5 + rawTime * rb.spd + rb.ph) * rb.amp * u + Math.cos(nx * 3 - rawTime * 0.9) * 10 * u;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, h * (rb.y0 - 0.15), w, h * (rb.y0 + 0.35));
        g.addColorStop(0, rb.c1 + '66');
        g.addColorStop(0.5, rb.c2 + '55');
        g.addColorStop(1, 'rgba(5,8,22,0)');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      });

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(13 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AURORA / SHADER BG', w / 2, h * 0.48);
      ctx.fillStyle = 'rgba(226,232,240,0.8)';
      ctx.font = `600 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.fillText('WebGL · Silk · Beams · Particles', w / 2, h * 0.62);
      return;
    }

    case 'local-magicui-beam': {
      drawStageBg(ctx, w, h, '#F472B6');
      const cw = w * 0.78;
      const ch = h * 0.52;
      const cx = (w - cw) / 2;
      const cy = (h - ch) / 2;

      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1.5 * u;
      roundRect(ctx, cx, cy, cw, ch, 14 * u);
      ctx.fill();
      ctx.stroke();

      // Animated Border Beam travelling around card perimeter
      const perim = (cw + ch) * 2;
      const head = (rawTime * 110 * u) % perim;
      const pointOnRect = (d) => {
        const s = ((d % perim) + perim) % perim;
        if (s < cw) return [cx + s, cy];
        if (s < cw + ch) return [cx + cw, cy + (s - cw)];
        if (s < cw * 2 + ch) return [cx + cw - (s - cw - ch), cy + ch];
        return [cx, cy + ch - (s - cw * 2 - ch)];
      };
      for (let i = 0; i < 24; i++) {
        const [bx, by] = pointOnRect(head - i * 3.2 * u);
        ctx.fillStyle = i < 12 ? `rgba(244,114,182,${1 - i / 24})` : `rgba(99,102,241,${1 - i / 24})`;
        ctx.beginPath();
        ctx.arc(bx, by, (3.2 - i * 0.08) * u, 0, Math.PI * 2);
        ctx.fill();
      }

      // Number ticker + Magic UI title
      const num = Math.floor(100 + ((rawTime * 42) % 50));
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(18 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${num}+`, w / 2, cy + ch * 0.38);
      ctx.fillStyle = '#F9A8D4';
      ctx.font = `800 ${Math.round(10 * u)}px system-ui, sans-serif`;
      ctx.fillText('MAGIC UI · BORDER BEAM', w / 2, cy + ch * 0.68);
      return;
    }

    case 'local-magicui-marquee': {
      drawStageBg(ctx, w, h, '#818CF8');
      const rows = [
        { y: h * 0.26, dir: 1, items: ['MARQUEE', 'SHIMMER', 'BENTO', 'CONFETTI', 'DOCK'] },
        { y: h * 0.50, dir: -1, items: ['NUMBER TICKER', 'HYPER TEXT', 'ORBIT', 'LENS', 'METEOR'] },
        { y: h * 0.74, dir: 1, items: ['SPARKLES', 'RETRO GRID', 'GLOBE', 'BEAM', 'SHINE'] },
      ];
      rows.forEach((row, rIdx) => {
        const pillW = 66 * u;
        const gap = 8 * u;
        const span = (pillW + gap) * row.items.length;
        const shift = ((rawTime * 36 * u * row.dir) % span + span) % span;
        for (let rep = -1; rep <= 1; rep++) {
          row.items.forEach((txt, i) => {
            const x = rep * span + shift + i * (pillW + gap) - span * 0.3;
            if (x + pillW < -10 || x > w + 10) return;
            ctx.fillStyle = rIdx === 1 ? 'rgba(99,102,241,0.28)' : 'rgba(15,23,42,0.88)';
            ctx.strokeStyle = rIdx === 1 ? '#818CF8' : 'rgba(148,163,184,0.32)';
            ctx.lineWidth = 1.2 * u;
            roundRect(ctx, x, row.y - 12 * u, pillW, 24 * u, 8 * u);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#F8FAFC';
            ctx.font = `700 ${Math.round(8 * u)}px ui-monospace, monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(txt, x + pillW / 2, row.y);
          });
        }
      });
      return;
    }

    case 'local-magicui-orbit': {
      drawStageBg(ctx, w, h, '#60A5FA');
      const cx = w / 2;
      const cy = h / 2;
      const r1 = Math.min(w, h) * 0.19;
      const r2 = Math.min(w, h) * 0.34;

      [r1, r2].forEach((r) => {
        ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.lineWidth = 1.3 * u;
        ctx.setLineDash([4 * u, 4 * u]);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Center core
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.arc(cx, cy, 13 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(9 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AI', cx, cy);

      const innerColors = ['#38BDF8', '#A855F7', '#34D399'];
      innerColors.forEach((c, i) => {
        const a = rawTime * 1.4 + (i * Math.PI * 2) / 3;
        const x = cx + Math.cos(a) * r1;
        const y = cy + Math.sin(a) * r1;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, 5.5 * u, 0, Math.PI * 2);
        ctx.fill();
      });

      const outerColors = ['#F59E0B', '#EC4899', '#22D3EE', '#F43F5E'];
      outerColors.forEach((c, i) => {
        const a = -rawTime * 0.95 + (i * Math.PI * 2) / 4;
        const x = cx + Math.cos(a) * r2;
        const y = cy + Math.sin(a) * r2;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, 6.5 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    case 'local-motion-primitives': {
      drawStageBg(ctx, w, h, '#34D399');
      const words = ['MORPH', 'SCRAMBLE', 'SPRING', 'MAGNETIC'];
      const seg = 1.25;
      const idx = Math.floor(rawTime / seg) % words.length;
      const p = eBack((rawTime % seg) / 0.42);

      // Spotlight moving smoothly across card
      const sx = w * 0.5 + Math.cos(rawTime * 1.8) * w * 0.25;
      const sy = h * 0.45 + Math.sin(rawTime * 1.3) * h * 0.14;
      const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 58 * u);
      sg.addColorStop(0, 'rgba(52,211,153,0.42)');
      sg.addColorStop(1, 'rgba(52,211,153,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);

      // Sliding number pill
      const numVal = 100 + (Math.floor(rawTime * 3) % 99);
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.5 * u;
      roundRect(ctx, w * 0.18, h * 0.22, w * 0.64, h * 0.52, 12 * u);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(w / 2, h * 0.42);
      ctx.scale(0.84 + 0.16 * p, 0.84 + 0.16 * p);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(14 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(words[idx], 0, 0);
      ctx.restore();

      ctx.fillStyle = '#6EE7B7';
      ctx.font = `800 ${Math.round(11 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`#0${numVal} · MOTION PRIMITIVES`, w / 2, h * 0.61);
      return;
    }

    case 'local-animate-css': {
      drawStageBg(ctx, w, h, '#FB923C');
      const anims = ['bounceIn', 'rubberBand', 'flipInX', 'zoomInUp'];
      const seg = 1.3;
      const idx = Math.floor(rawTime / seg) % anims.length;
      const p = (rawTime % seg) / seg;
      let sx = 1, sy = 1, rot = 0, ty = 0;

      if (idx === 0) {
        const b = eBack(p / 0.45);
        sx = b; sy = b;
      } else if (idx === 1) {
        const wv = Math.sin(p * Math.PI * 4) * Math.exp(-p * 3.5);
        sx = 1 + wv * 0.35;
        sy = 1 - wv * 0.28;
      } else if (idx === 2) {
        sy = Math.max(0.08, Math.abs(Math.cos((1 - eOut(p / 0.55)) * Math.PI * 0.5)));
      } else {
        const z = eOut(p / 0.45);
        sx = 0.3 + 0.7 * z;
        sy = 0.3 + 0.7 * z;
        ty = (1 - z) * 32 * u;
      }

      ctx.save();
      ctx.translate(w / 2, h * 0.45 + ty);
      ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.fillStyle = '#F97316';
      roundRect(ctx, -46 * u, -20 * u, 92 * u, 40 * u, 10 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(12 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(anims[idx], 0, 0);
      ctx.restore();

      ctx.fillStyle = '#FDBA74';
      ctx.font = `700 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('ANIMATE.CSS · 90+ KEYFRAMES', w / 2, h * 0.84);
      return;
    }

    case 'local-animejs': {
      drawStageBg(ctx, w, h, '#F43F5E');
      const cols = 7;
      const rows = 5;
      const sp = Math.min(w * 0.78 / cols, h * 0.62 / rows);
      const ox = (w - (cols - 1) * sp) / 2;
      const oy = (h * 0.86 - (rows - 1) * sp) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dist = Math.hypot(c - (cols - 1) / 2, r - (rows - 1) / 2);
          const wave = Math.sin(rawTime * 4.2 - dist * 1.15);
          const sc = 0.45 + 0.55 * (0.5 + 0.5 * wave);
          const x = ox + c * sp;
          const y = oy + r * sp;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(wave * 0.6);
          ctx.scale(sc, sc);
          ctx.fillStyle = wave > 0.2 ? '#FB7185' : '#F43F5E';
          roundRect(ctx, -6 * u, -6 * u, 12 * u, 12 * u, 3 * u);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.fillStyle = '#FDA4AF';
      ctx.font = `800 ${Math.round(8.8 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('ANIME.JS · STAGGER + SVG', w / 2, h * 0.89);
      return;
    }

    case 'local-remotion-tiktok': {
      drawStageBg(ctx, w, h, '#FACC15');
      const words = ['3秒', '抓住', '观众', '完播率', '暴涨!'];
      const beatSec = 0.45;
      const idx = Math.floor(rawTime / beatSec) % words.length;
      const localP = eBack((rawTime % beatSec) / 0.22);

      // Vertical phone frame outline
      const pw = Math.min(w * 0.68, h * 0.46);
      const ph = h * 0.78;
      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.strokeStyle = 'rgba(250,204,21,0.5)';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, (w - pw) / 2, (h - ph) / 2, pw, ph, 14 * u);
      ctx.fill();
      ctx.stroke();

      // Karaoke bounced word
      ctx.save();
      ctx.translate(w / 2, h * 0.48);
      ctx.scale(0.75 + 0.35 * localP, 0.75 + 0.35 * localP);
      ctx.fillStyle = '#FACC15';
      roundRect(ctx, -40 * u, -16 * u, 80 * u, 32 * u, 8 * u);
      ctx.fill();
      ctx.fillStyle = '#090D16';
      ctx.font = `900 ${Math.round(15 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(words[idx], 0, 0);
      ctx.restore();

      ctx.fillStyle = '#FEF08A';
      ctx.font = `700 ${Math.round(8 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('TIKTOK AUTO CAPTIONS', w / 2, h * 0.78);
      return;
    }

    case 'local-cursorswam': {
      drawStageBg(ctx, w, h, '#22C55E');
      const tx = w * 0.5 + Math.cos(rawTime * 1.3) * w * 0.25;
      const ty = h * 0.48 + Math.sin(rawTime * 1.9) * h * 0.2;

      // Glowing target attractor
      ctx.strokeStyle = 'rgba(34,197,94,0.6)';
      ctx.lineWidth = 1.5 * u;
      ctx.beginPath();
      ctx.arc(tx, ty, (9 + Math.sin(rawTime * 6) * 3) * u, 0, Math.PI * 2);
      ctx.stroke();

      const palette = ['#38BDF8', '#F472B6', '#FACC15', '#34D399', '#A855F7', '#FB923C'];
      for (let i = 0; i < 14; i++) {
        const ang = i * 0.45 + rawTime * (1.2 + (i % 3) * 0.35);
        const rad = (20 + (i % 4) * 14) * u;
        const cx = tx + Math.cos(ang) * rad;
        const cy = ty + Math.sin(ang * 1.15) * rad * 0.7;
        const dir = Math.atan2(ty - cy, tx - cx);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(dir + Math.PI * 0.75);
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.moveTo(0, -6 * u);
        ctx.lineTo(4.5 * u, 5 * u);
        ctx.lineTo(0, 2.5 * u);
        ctx.lineTo(-4.5 * u, 5 * u);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#86EFAC';
      ctx.font = `800 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('CURSORSWAM · FLOCK', w / 2, h * 0.89);
      return;
    }

    case 'local-threejs-boids': {
      drawStageBg(ctx, w, h, '#0EA5E9');
      const count = 22;
      for (let i = 0; i < count; i++) {
        const phase = i * 0.55;
        const t2 = rawTime * 1.1 + phase;
        const x = w * 0.5 + Math.cos(t2 * 0.9) * w * 0.34 + Math.sin(t2 * 1.7 + i) * 14 * u;
        const y = h * 0.48 + Math.sin(t2 * 1.1) * h * 0.28 + Math.cos(t2 * 1.4) * 10 * u;
        const vx = -Math.sin(t2 * 0.9) * w * 0.34 * 0.9;
        const vy = Math.cos(t2 * 1.1) * h * 0.28 * 1.1;
        const ang = Math.atan2(vy, vx);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#67E8F9' : '#818CF8';
        ctx.beginPath();
        ctx.moveTo(7 * u, 0);
        ctx.lineTo(-5 * u, -3 * u);
        ctx.lineTo(-3 * u, 0);
        ctx.lineTo(-5 * u, 3 * u);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#7DD3FC';
      ctx.font = `800 ${Math.round(8.5 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('THREE.JS BOIDS · 3D 鱼群', w / 2, h * 0.89);
      return;
    }

    case 'local-hoverslam': {
      drawStageBg(ctx, w, h, '#EF4444');
      const cycle = rawTime % 3.2;
      const norm = cycle / 3.2;
      const landP = eOut(clamp(norm / 0.78));
      const padY = h * 0.78;
      const bodyY = h * 0.16 + landP * (padY - h * 0.16 - 16 * u);
      const tilt = Math.sin(norm * Math.PI * 3) * (1 - landP) * 0.25;
      const firing = norm > 0.32 && norm < 0.78;

      // Landing pad
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.22, padY);
      ctx.lineTo(w * 0.78, padY);
      ctx.stroke();

      // Vehicle + cold-gas thruster plume
      ctx.save();
      ctx.translate(w / 2, bodyY);
      ctx.rotate(tilt);
      if (firing) {
        const flameH = (16 + Math.sin(rawTime * 45) * 6) * u;
        const fg = ctx.createLinearGradient(0, 12 * u, 0, 12 * u + flameH);
        fg.addColorStop(0, '#FEF08A');
        fg.addColorStop(0.5, '#F97316');
        fg.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(-7 * u, 12 * u);
        ctx.lineTo(0, 12 * u + flameH);
        ctx.lineTo(7 * u, 12 * u);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, -11 * u, -12 * u, 22 * u, 24 * u, 5 * u);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Touchdown shockwave ring
      if (norm >= 0.78) {
        const sp = (norm - 0.78) / 0.22;
        ctx.strokeStyle = `rgba(249,115,22,${1 - sp})`;
        ctx.lineWidth = 2 * u;
        ctx.beginPath();
        ctx.ellipse(w / 2, padY, (10 + sp * 42) * u, (3 + sp * 10) * u, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const vel = Math.max(0, Math.round((1 - landP) * 42));
      ctx.fillStyle = '#FCA5A5';
      ctx.font = `700 ${Math.round(8.2 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`HOVERSLAM MPC · v=${vel}m/s`, w / 2, h * 0.90);
      return;
    }

    // ===== Parameterized Individual Single-Effect Renderers (for 460+ unpacked local effects) =====
    case 'fx-text': {
      const mode = params.mode || 'split';
      const label = (params.label || 'MOTION').slice(0, 14);
      const c1 = params.accent || '#38BDF8';
      const c2 = params.accent2 || '#A855F7';
      drawStageBg(ctx, w, h, c1);
      const cycle = rawTime % 2.4;
      const p = cycle / 2.4;
      const chars = label.split('');
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$@%';

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (mode === 'circular') {
        const rad = Math.min(w, h) * 0.27;
        const ringText = (label + ' · ' + label + ' · ').toUpperCase();
        ctx.save();
        ctx.translate(w / 2, h * 0.48);
        ctx.rotate(rawTime * 0.9);
        for (let i = 0; i < ringText.length; i++) {
          const a = (i / ringText.length) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.translate(0, -rad);
          ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : c1;
          ctx.font = `900 ${Math.round(10 * u)}px ui-monospace, monospace`;
          ctx.fillText(ringText[i], 0, 0);
          ctx.restore();
        }
        ctx.restore();
        return;
      }

      if (mode === 'curved') {
        const str = (label + '  ✦  ' + label + '  ✦  ').toUpperCase();
        for (let i = 0; i < str.length; i++) {
          const nx = ((i / str.length + rawTime * 0.16) % 1);
          const x = w * 0.08 + nx * w * 0.84;
          const y = h * 0.48 + Math.sin(nx * Math.PI * 2) * h * 0.18;
          const dy = Math.cos(nx * Math.PI * 2) * 0.45;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(dy);
          ctx.fillStyle = i % 3 === 0 ? c1 : '#FFFFFF';
          ctx.font = `900 ${Math.round(11 * u)}px system-ui, sans-serif`;
          ctx.fillText(str[i], 0, 0);
          ctx.restore();
        }
        return;
      }

      if (mode === 'falling') {
        const words = label.split(/\s+/).length > 1 ? label.split(/\s+/) : chars.slice(0, 7);
        const step = (w * 0.76) / Math.max(1, words.length);
        words.forEach((wd, i) => {
          const dropT = clamp((p * 1.4 - i * 0.08) / 0.55);
          const bounce = dropT < 0.7 ? (dropT / 0.7) ** 2 : 1 - Math.abs(Math.sin(((dropT - 0.7) / 0.3) * Math.PI)) * 0.18;
          const y = h * 0.14 + bounce * h * 0.54;
          const x = w * 0.12 + step * (i + 0.5);
          const rot = Math.sin(i * 2.1 + dropT * 3) * 0.25 * (dropT > 0.7 ? 1 : 0.4);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.fillStyle = i % 2 === 0 ? c1 : '#FFFFFF';
          ctx.font = `900 ${Math.round(14 * u)}px system-ui, sans-serif`;
          ctx.fillText(wd, 0, 0);
          ctx.restore();
        });
        return;
      }

      if (mode === 'focus') {
        const words = ['TRUE', 'FOCUS', 'FRAME'];
        const act = Math.floor(rawTime / 0.9) % words.length;
        const gap = w * 0.28;
        words.forEach((wd, i) => {
          const x = w / 2 + (i - 1) * gap;
          const isAct = i === act;
          ctx.save();
          ctx.globalAlpha = isAct ? 1 : 0.25;
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `900 ${Math.round(11.5 * u)}px system-ui, sans-serif`;
          ctx.fillText(wd, x, h * 0.48);
          ctx.restore();
          if (isAct) {
            ctx.strokeStyle = c1;
            ctx.lineWidth = 2 * u;
            roundRect(ctx, x - 26 * u, h * 0.48 - 14 * u, 52 * u, 28 * u, 5 * u);
            ctx.stroke();
          }
        });
        return;
      }

      if (mode === 'count') {
        const val = Math.round(eOut(clamp(p / 0.75)) * 9840);
        ctx.fillStyle = c1;
        ctx.font = `900 ${Math.round(28 * u)}px ui-monospace, monospace`;
        ctx.fillText(val.toLocaleString(), w / 2, h * 0.46);
        ctx.fillStyle = 'rgba(226,232,240,0.75)';
        ctx.font = `700 ${Math.round(9 * u)}px ui-monospace, monospace`;
        ctx.fillText(label.toUpperCase(), w / 2, h * 0.72);
        return;
      }

      if (mode === 'velocity') {
        for (let r = 0; r < 2; r++) {
          const dir = r === 0 ? 1 : -1;
          const y = h * (r === 0 ? 0.36 : 0.62);
          const span = w * 0.95;
          const shift = ((rawTime * 95 * u * dir) % span + span) % span;
          ctx.fillStyle = r === 0 ? '#FFFFFF' : c1;
          ctx.font = `900 ${Math.round(15 * u)}px system-ui, sans-serif`;
          ctx.fillText(label.toUpperCase(), shift - span * 0.2, y);
          ctx.fillText(label.toUpperCase(), shift - span * 1.2, y);
          ctx.fillText(label.toUpperCase(), shift + span * 0.8, y);
        }
        return;
      }

      if (mode === 'comic') {
        const pop = eBack(clamp(p / 0.35));
        ctx.save();
        ctx.translate(w / 2, h * 0.48);
        ctx.rotate(-0.08);
        ctx.scale(0.6 + 0.45 * pop, 0.6 + 0.45 * pop);
        ctx.font = `900 ${Math.round(20 * u)}px system-ui, sans-serif`;
        ctx.fillStyle = '#0F172A';
        ctx.fillText(label.toUpperCase(), 4 * u, 4 * u);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4 * u;
        ctx.strokeText(label.toUpperCase(), 0, 0);
        ctx.fillStyle = '#FACC15';
        ctx.fillText(label.toUpperCase(), 0, 0);
        ctx.restore();
        return;
      }

      if (mode === 'sparkles') {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(17 * u)}px system-ui, sans-serif`;
        ctx.fillText(label, w / 2, h * 0.48);
        for (let i = 0; i < 9; i++) {
          const sx = w * 0.16 + ((i * 73) % 68) * (w / 100);
          const sy = h * 0.28 + ((i * 41) % 42) * (h / 100);
          const sc = Math.max(0, Math.sin(rawTime * 4.5 + i * 1.3));
          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(sc, sc);
          ctx.fillStyle = i % 2 === 0 ? c1 : '#FDE047';
          ctx.beginPath();
          ctx.moveTo(0, -7 * u);
          ctx.lineTo(2 * u, -2 * u);
          ctx.lineTo(7 * u, 0);
          ctx.lineTo(2 * u, 2 * u);
          ctx.lineTo(0, 7 * u);
          ctx.lineTo(-2 * u, 2 * u);
          ctx.lineTo(-7 * u, 0);
          ctx.lineTo(-2 * u, -2 * u);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      if (mode === 'gradient' || mode === 'shiny' || mode === 'aurora' || mode === 'shimmer') {
        const shift = (rawTime * 0.65) % 1;
        const g = ctx.createLinearGradient(w * (shift - 0.5), 0, w * (shift + 0.8), 0);
        g.addColorStop(0, c1);
        g.addColorStop(0.5, '#FFFFFF');
        g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.font = `900 ${Math.round(17 * u)}px system-ui, sans-serif`;
        ctx.fillText(label, w / 2, h * 0.48);
        return;
      }

      if (mode === 'type') {
        const vis = Math.floor(clamp(p / 0.72) * chars.length);
        const shown = label.slice(0, vis);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(15 * u)}px ui-monospace, monospace`;
        ctx.fillText(shown + (Math.floor(rawTime * 4) % 2 === 0 ? '▌' : ' '), w / 2, h * 0.48);
        return;
      }

      if (mode === 'rotate' || mode === 'morph' || mode === 'roll' || mode === 'loop' || mode === 'flip') {
        const pool = [label.toUpperCase(), 'DYNAMIC', 'KINETIC'];
        const wi = Math.floor(rawTime / 1.1) % pool.length;
        const lp = (rawTime % 1.1) / 1.1;
        const ep = eBack(clamp(lp / 0.4));
        ctx.save();
        ctx.translate(w / 2, h * 0.48 + (mode === 'roll' || mode === 'rotate' ? (1 - ep) * 22 * u : 0));
        if (mode === 'flip') ctx.scale(1, Math.max(0.1, Math.abs(Math.sin(ep * Math.PI * 0.5))));
        else ctx.scale(0.85 + 0.15 * ep, 0.85 + 0.15 * ep);
        ctx.fillStyle = wi % 2 === 0 ? '#FFFFFF' : c1;
        ctx.font = `900 ${Math.round(16 * u)}px system-ui, sans-serif`;
        ctx.fillText(pool[wi], 0, 0);
        ctx.restore();
        return;
      }

      // Per-character animations: split / blur / decrypt / glitch / fuzzy / pressure / particle / stroke
      const step = Math.min(13 * u, (w * 0.84) / Math.max(1, chars.length));
      const startX = w / 2 - ((chars.length - 1) * step) / 2;
      chars.forEach((ch, i) => {
        const cp = clamp((p - i * 0.04) / 0.36);
        const cx = startX + i * step;
        let cy = h * 0.48;
        let alpha = 1;
        let sx = 1, sy = 1;
        let disp = ch;

        if (mode === 'decrypt' || mode === 'scramble' || mode === 'hyper' || mode === 'ascii') {
          if (cp < 0.85 && ch !== ' ') disp = glyphs[Math.floor(rawTime * 28 + i * 7) % glyphs.length];
        } else if (mode === 'blur') {
          alpha = eOut(cp);
          cy += (1 - alpha) * 10 * u;
        } else if (mode === 'pressure' || mode === 'proximity') {
          const wave = Math.exp(-Math.pow((i / Math.max(1, chars.length) - ((rawTime * 0.55) % 1)) * 5, 2));
          sy = 1 + wave * 0.7;
          sx = 1 - wave * 0.15;
        } else if (mode === 'glitch' || mode === 'fuzzy') {
          const jit = Math.sin(rawTime * 38 + i * 2) * (mode === 'fuzzy' ? 4 : 2.5) * u;
          ctx.fillStyle = 'rgba(239,68,68,0.65)';
          ctx.font = `900 ${Math.round(14.5 * u)}px ui-monospace, monospace`;
          ctx.fillText(ch, cx - jit, cy);
          ctx.fillStyle = 'rgba(6,182,212,0.65)';
          ctx.fillText(ch, cx + jit, cy);
        } else if (mode === 'echo' || mode === 'depth' || mode === 'shadow') {
          for (let e = 3; e >= 1; e--) {
            ctx.fillStyle = c1 + '44';
            ctx.font = `900 ${Math.round(14.5 * u)}px system-ui, sans-serif`;
            ctx.fillText(ch, cx + e * 2.5 * u, cy + e * 2.5 * u);
          }
        } else {
          cy += (1 - eBack(cp)) * 26 * u;
          alpha = clamp(cp * 2.2);
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.font = `900 ${Math.round(14.5 * u)}px ${mode === 'decrypt' || mode === 'ascii' ? 'ui-monospace, monospace' : 'system-ui, sans-serif'}`;
        if (mode === 'stroke') {
          ctx.strokeStyle = c1;
          ctx.lineWidth = 1.6 * u;
          ctx.strokeText(disp, 0, 0);
        } else {
          ctx.fillStyle = (mode === 'decrypt' || mode === 'scramble' || mode === 'hyper') && cp < 0.85 ? c1 : '#FFFFFF';
          ctx.fillText(disp, 0, 0);
        }
        ctx.restore();
      });
      return;
    }

    case 'fx-bg': {
      const mode = params.mode || 'aurora';
      const c1 = params.accent || '#38BDF8';
      const c2 = params.accent2 || '#A855F7';
      ctx.fillStyle = '#060914';
      ctx.fillRect(0, 0, w, h);

      if (mode === 'lightning') {
        const flash = (rawTime % 1.4) < 0.22 ? 1 : 0.25;
        drawStageBg(ctx, w, h, c1);
        ctx.save();
        ctx.globalAlpha = flash;
        ctx.strokeStyle = '#E0F2FE';
        ctx.shadowColor = c1;
        ctx.shadowBlur = 14 * u;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        let lx = w * 0.5, ly = 0;
        ctx.moveTo(lx, ly);
        for (let s = 1; s <= 12; s++) {
          lx += Math.sin(s * 3.7 + Math.floor(rawTime * 8) * 2.1) * 18 * u;
          ly = (s / 12) * h;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (mode === 'galaxy' || mode === 'particles' || mode === 'snow') {
        for (let i = 0; i < 42; i++) {
          let px, py, r;
          if (mode === 'galaxy') {
            const arm = i % 3;
            const dist = (i / 42) * Math.min(w, h) * 0.44;
            const a = rawTime * 0.75 + arm * ((Math.PI * 2) / 3) + dist * 0.04;
            px = w / 2 + Math.cos(a) * dist;
            py = h / 2 + Math.sin(a) * dist * 0.72;
            r = (1.5 + (i % 3)) * u;
          } else if (mode === 'snow') {
            px = ((i * 37 + Math.sin(rawTime + i) * 18) % w + w) % w;
            py = ((i * 29 + rawTime * (28 + (i % 4) * 10)) % h);
            r = (2 + (i % 3)) * u;
          } else {
            px = w * 0.5 + Math.cos(rawTime * (0.4 + (i % 5) * 0.15) + i * 1.9) * w * 0.44;
            py = h * 0.5 + Math.sin(rawTime * (0.5 + (i % 4) * 0.15) + i * 2.3) * h * 0.42;
            r = (1.8 + (i % 3) * 0.9) * u;
          }
          ctx.fillStyle = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (mode === 'hyperspeed' || mode === 'tunnel' || mode === 'warp' || mode === 'rays') {
        const cx = w / 2, cy = h / 2;
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2 + (mode === 'tunnel' ? rawTime * 0.4 : 0);
          const prog = (rawTime * 1.4 + i * 0.17) % 1;
          const r1 = prog * Math.max(w, h) * 0.65;
          const r2 = (prog + 0.18) * Math.max(w, h) * 0.65;
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = (1 + prog * 2.5) * u;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.stroke();
        }
        return;
      }

      if (mode === 'meteors') {
        for (let i = 0; i < 9; i++) {
          const p = (rawTime * (0.75 + (i % 3) * 0.2) + i * 0.29) % 1;
          const x = w * (0.1 + (i * 0.11) % 0.9) - p * w * 0.55;
          const y = -10 + p * (h + 30);
          const g = ctx.createLinearGradient(x, y, x + 28 * u, y - 28 * u);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.4, c1);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2 * u;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 28 * u, y - 28 * u);
          ctx.stroke();
        }
        return;
      }

      if (mode === 'matrix' || mode === 'ascii') {
        const cols = 12;
        const cw = w / cols;
        const chars = '01アイウXYZ#$';
        ctx.font = `700 ${Math.round(9.5 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        for (let c = 0; c < cols; c++) {
          const head = ((rawTime * (3.5 + (c % 3)) + c * 2.7) % 14);
          for (let r = 0; r < 10; r++) {
            const dist = head - r;
            if (dist < 0 || dist > 5) continue;
            ctx.fillStyle = dist < 1 ? '#FFFFFF' : `rgba(52,211,153,${1 - dist / 5})`;
            ctx.fillText(chars[(c * 7 + r + Math.floor(rawTime * 6)) % chars.length], (c + 0.5) * cw, (r + 1) * (h / 11));
          }
        }
        return;
      }

      if (mode === 'retrogrid' || mode === 'grid' || mode === 'scan' || mode === 'squares' || mode === 'dots' || mode === 'flicker' || mode === 'hex') {
        if (mode === 'retrogrid') {
          const hy = h * 0.42;
          ctx.strokeStyle = c1 + '99';
          ctx.lineWidth = 1.2 * u;
          for (let i = -6; i <= 6; i++) {
            ctx.beginPath();
            ctx.moveTo(w / 2 + i * 10 * u, hy);
            ctx.lineTo(w / 2 + i * 52 * u, h);
            ctx.stroke();
          }
          for (let r = 0; r < 8; r++) {
            const p = ((r / 8 + rawTime * 0.45) % 1) ** 2;
            const y = hy + p * (h - hy);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          return;
        }
        const cols = 8, rows = 8;
        const cw = w / cols, ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const pulse = 0.5 + 0.5 * Math.sin(rawTime * 3.5 + c * 0.7 + r * 0.9);
            const lit = mode === 'flicker' ? (Math.sin(Math.floor(rawTime * 5) * 13 + c * 7 + r * 3) > 0.45 ? 0.85 : 0.12) : 0.12 + pulse * 0.55;
            ctx.fillStyle = c1;
            ctx.globalAlpha = lit;
            if (mode === 'dots') {
              ctx.beginPath();
              ctx.arc((c + 0.5) * cw, (r + 0.5) * ch, (2 + pulse * 2.5) * u, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
            }
          }
        }
        ctx.globalAlpha = 1;
        if (mode === 'scan') {
          const sy = ((rawTime * 0.55) % 1) * h;
          ctx.fillStyle = c2;
          ctx.fillRect(0, sy, w, 3 * u);
        }
        return;
      }

      if (mode === 'orb' || mode === 'radar' || mode === 'ripple' || mode === 'rings') {
        const cx = w / 2, cy = h / 2;
        if (mode === 'orb') {
          const rad = Math.min(w, h) * (0.28 + 0.04 * Math.sin(rawTime * 3));
          const g = ctx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, 2, cx, cy, rad);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.35, c1);
          g.addColorStop(0.75, c2);
          g.addColorStop(1, 'rgba(6,9,20,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        for (let i = 0; i < 4; i++) {
          const p = (rawTime * 0.65 + i * 0.25) % 1;
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.globalAlpha = 1 - p;
          ctx.lineWidth = 2 * u;
          ctx.beginPath();
          ctx.arc(cx, cy, p * Math.min(w, h) * 0.48, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (mode === 'radar') {
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2 * u;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(rawTime * 2.4) * Math.min(w, h) * 0.44, cy + Math.sin(rawTime * 2.4) * Math.min(w, h) * 0.44);
          ctx.stroke();
        }
        return;
      }

      if (mode === 'waves' || mode === 'threads' || mode === 'silk' || mode === 'lines') {
        const count = mode === 'threads' ? 9 : 6;
        for (let i = 0; i < count; i++) {
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.globalAlpha = 0.45 + 0.45 * (i / count);
          ctx.lineWidth = (mode === 'silk' ? 5 : 2) * u;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const nx = x / w;
            const y = h * (0.22 + (i / count) * 0.56) + Math.sin(nx * 6 + rawTime * (1.8 + i * 0.18) + i) * 16 * u;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        return;
      }

      if (mode === 'prism' || mode === 'beams' || mode === 'pillar') {
        for (let i = 0; i < 5; i++) {
          const bx = w * (0.14 + i * 0.18) + Math.sin(rawTime * 1.6 + i) * 14 * u;
          const g = ctx.createLinearGradient(bx, 0, bx + 20 * u, h);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.5, i % 2 === 0 ? c1 + '99' : c2 + '99');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(bx - 9 * u, 0, 18 * u, h);
        }
        return;
      }

      // Default fluid / aurora / plasma / balatro / liquid shader waves
      for (let i = 0; i < 3; i++) {
        const ox = w * (0.3 + i * 0.2) + Math.cos(rawTime * (1.1 + i * 0.3) + i * 2) * w * 0.22;
        const oy = h * (0.35 + i * 0.15) + Math.sin(rawTime * (0.9 + i * 0.25) + i * 1.5) * h * 0.2;
        const rg = ctx.createRadialGradient(ox, oy, 4, ox, oy, Math.max(w, h) * 0.48);
        rg.addColorStop(0, (i % 2 === 0 ? c1 : c2) + '99');
        rg.addColorStop(1, 'rgba(6,9,20,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    case 'fx-ui': {
      const mode = params.mode || 'card';
      const label = (params.label || 'UI').slice(0, 14);
      const c1 = params.accent || '#6366F1';
      drawStageBg(ctx, w, h, c1);

      if (mode === 'beam' || mode === 'border' || mode === 'electric') {
        const cw = w * 0.72, ch = h * 0.5;
        const cx = (w - cw) / 2, cy = (h - ch) / 2;
        ctx.fillStyle = 'rgba(15,23,42,0.9)';
        ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.lineWidth = 1.5 * u;
        roundRect(ctx, cx, cy, cw, ch, 12 * u);
        ctx.fill();
        ctx.stroke();
        const perim = (cw + ch) * 2;
        const head = (rawTime * 120 * u) % perim;
        const pt = (d) => {
          const s = ((d % perim) + perim) % perim;
          if (s < cw) return [cx + s, cy];
          if (s < cw + ch) return [cx + cw, cy + (s - cw)];
          if (s < cw * 2 + ch) return [cx + cw - (s - cw - ch), cy + ch];
          return [cx, cy + ch - (s - cw * 2 - ch)];
        };
        for (let i = 0; i < 20; i++) {
          const [bx, by] = pt(head - i * 3 * u);
          ctx.fillStyle = c1;
          ctx.globalAlpha = 1 - i / 20;
          ctx.beginPath();
          ctx.arc(bx, by, 3 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(10.5 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, w / 2, h / 2);
        return;
      }

      if (mode === 'tilted' || mode === 'stack' || mode === 'bounce' || mode === 'gallery' || mode === 'carousel') {
        const count = mode === 'tilted' ? 1 : 3;
        for (let i = count - 1; i >= 0; i--) {
          const phase = rawTime * 1.8 + i * 0.8;
          const ox = mode === 'tilted' ? 0 : (i - 1) * 20 * u + Math.sin(phase) * 8 * u;
          const oy = mode === 'stack' ? i * 7 * u - Math.abs(Math.sin(phase)) * 8 * u : Math.cos(phase) * 6 * u;
          const rot = mode === 'tilted' ? Math.sin(rawTime * 2) * 0.14 : (i - 1) * 0.12;
          ctx.save();
          ctx.translate(w / 2 + ox, h / 2 + oy);
          ctx.rotate(rot);
          ctx.fillStyle = i === 0 ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.85)';
          ctx.strokeStyle = i === 0 ? c1 : 'rgba(148,163,184,0.35)';
          ctx.lineWidth = 1.6 * u;
          roundRect(ctx, -34 * u, -24 * u, 68 * u, 48 * u, 9 * u);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#E2E8F0';
        ctx.font = `800 ${Math.round(9.5 * u)}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(label, w / 2, h * 0.87);
        return;
      }

      if (mode === 'dock' || mode === 'menu' || mode === 'nav') {
        const n = 5;
        const active = ((rawTime * 1.4) % n);
        const bw = w * 0.78;
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.strokeStyle = 'rgba(148,163,184,0.3)';
        ctx.lineWidth = 1.2 * u;
        roundRect(ctx, (w - bw) / 2, h * 0.48 - 16 * u, bw, 32 * u, 16 * u);
        ctx.fill();
        ctx.stroke();
        for (let i = 0; i < n; i++) {
          const dist = Math.abs(i - active);
          const sc = 1 + Math.max(0, 1 - dist * 0.75) * 0.6;
          const x = (w - bw) / 2 + (bw / (n + 1)) * (i + 1);
          ctx.fillStyle = dist < 0.7 ? c1 : '#64748B';
          ctx.beginPath();
          ctx.arc(x, h * 0.48 - (sc - 1) * 10 * u, 7.5 * u * sc, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (mode === 'confetti' || mode === 'spark') {
        const p = (rawTime % 1.6) / 1.6;
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const d = eOut(p) * Math.min(w, h) * (0.2 + (i % 4) * 0.08);
          const x = w / 2 + Math.cos(a) * d;
          const y = h / 2 + Math.sin(a) * d + p * p * 18 * u;
          ctx.save();
          ctx.globalAlpha = 1 - p;
          ctx.translate(x, y);
          ctx.rotate(rawTime * 5 + i);
          ctx.fillStyle = ['#FF3B5C', '#FACC15', '#38BDF8', '#34D399', '#A855F7'][i % 5];
          ctx.fillRect(-3.5 * u, -2 * u, 7 * u, 4 * u);
          ctx.restore();
        }
        return;
      }

      if (mode === 'cursor' || mode === 'magnet' || mode === 'crosshair' || mode === 'lens' || mode === 'metaballs') {
        const cx = w * 0.5 + Math.cos(rawTime * 1.8) * w * 0.24;
        const cy = h * 0.5 + Math.sin(rawTime * 2.3) * h * 0.2;
        if (mode === 'crosshair') {
          ctx.strokeStyle = c1;
          ctx.lineWidth = 1.2 * u;
          ctx.beginPath();
          ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
          ctx.moveTo(0, cy); ctx.lineTo(w, cy);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 14 * u, 0, Math.PI * 2);
          ctx.stroke();
          return;
        }
        if (mode === 'metaballs') {
          for (let i = 0; i < 4; i++) {
            const bx = w * 0.5 + Math.cos(rawTime * (1.2 + i * 0.3) + i * 1.6) * 28 * u;
            const by = h * 0.5 + Math.sin(rawTime * (1.4 + i * 0.25) + i * 2.1) * 22 * u;
            const rg = ctx.createRadialGradient(bx, by, 2, bx, by, 26 * u);
            rg.addColorStop(0, c1);
            rg.addColorStop(1, 'rgba(99,102,241,0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(bx, by, 26 * u, 0, Math.PI * 2);
            ctx.fill();
          }
          return;
        }
        // Glowing trail + pointer/lens
        for (let t = 5; t >= 0; t--) {
          const tt = rawTime - t * 0.06;
          const tx = w * 0.5 + Math.cos(tt * 1.8) * w * 0.24;
          const ty = h * 0.5 + Math.sin(tt * 2.3) * h * 0.2;
          ctx.fillStyle = c1;
          ctx.globalAlpha = (6 - t) / 10;
          ctx.beginPath();
          ctx.arc(tx, ty, (mode === 'lens' ? 16 : 9 - t) * u, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        return;
      }

      if (mode === 'bento' || mode === 'masonry' || mode === 'list' || mode === 'tree') {
        const boxes = [
          [0.12, 0.16, 0.44, 0.30],
          [0.60, 0.16, 0.28, 0.30],
          [0.12, 0.52, 0.28, 0.30],
          [0.44, 0.52, 0.44, 0.30],
        ];
        const act = Math.floor(rawTime / 0.8) % boxes.length;
        boxes.forEach(([x, y, bw, bh], i) => {
          ctx.fillStyle = i === act ? c1 + '44' : 'rgba(15,23,42,0.88)';
          ctx.strokeStyle = i === act ? c1 : 'rgba(148,163,184,0.28)';
          ctx.lineWidth = 1.4 * u;
          roundRect(ctx, w * x, h * y, w * bw, h * bh, 7 * u);
          ctx.fill();
          ctx.stroke();
        });
        return;
      }

      if (mode === 'button' || mode === 'toggle' || mode === 'slider' || mode === 'progress') {
        const p = (rawTime % 2.0) / 2.0;
        if (mode === 'progress' || mode === 'slider') {
          const bw = w * 0.72;
          ctx.fillStyle = 'rgba(30,41,59,0.9)';
          roundRect(ctx, (w - bw) / 2, h * 0.48 - 6 * u, bw, 12 * u, 6 * u);
          ctx.fill();
          ctx.fillStyle = c1;
          roundRect(ctx, (w - bw) / 2, h * 0.48 - 6 * u, bw * eOut(p), 12 * u, 6 * u);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc((w - bw) / 2 + bw * eOut(p), h * 0.48, 8 * u, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        const press = Math.sin(rawTime * 4) > 0.7 ? 0.92 : 1;
        ctx.save();
        ctx.translate(w / 2, h * 0.48);
        ctx.scale(press, press);
        ctx.fillStyle = c1;
        roundRect(ctx, -44 * u, -16 * u, 88 * u, 32 * u, 16 * u);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(10 * u)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label.slice(0, 10), 0, 0);
        ctx.restore();
        return;
      }

      if (mode === 'device' || mode === 'compare') {
        const dw = w * 0.72, dh = h * 0.56;
        const dx = (w - dw) / 2, dy = (h - dh) / 2;
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = c1;
        ctx.lineWidth = 1.8 * u;
        roundRect(ctx, dx, dy, dw, dh, 10 * u);
        ctx.fill();
        ctx.stroke();
        const splitX = dx + dw * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(rawTime * 2)));
        ctx.fillStyle = c1 + '33';
        ctx.fillRect(dx + 2, dy + 2, splitX - dx - 2, dh - 4);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(splitX, dy);
        ctx.lineTo(splitX, dy + dh);
        ctx.stroke();
        return;
      }

      // Generic sleek spotlight/card
      const cw = w * 0.72, ch = h * 0.5;
      const cx = (w - cw) / 2, cy = (h - ch) / 2;
      const sx = cx + cw * (0.5 + 0.35 * Math.cos(rawTime * 2));
      const sy = cy + ch * (0.5 + 0.3 * Math.sin(rawTime * 1.6));
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.strokeStyle = c1;
      ctx.lineWidth = 1.5 * u;
      roundRect(ctx, cx, cy, cw, ch, 12 * u);
      ctx.fill();
      ctx.stroke();
      const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 42 * u);
      sg.addColorStop(0, c1 + '66');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(10 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2);
      return;
    }

    case 'fx-css': {
      const name = params.label || 'bounceIn';
      const lower = name.toLowerCase();
      const c1 = params.accent || '#F97316';
      drawStageBg(ctx, w, h, c1);
      const p = (rawTime % 1.6) / 1.6;
      const ep = clamp(p / 0.55);
      let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0, alpha = 1;

      if (lower.includes('out')) {
        const outP = clamp((p - 0.35) / 0.5);
        alpha = 1 - outP;
        if (lower.includes('zoom')) { sx = 1 - outP * 0.7; sy = sx; }
        else if (lower.includes('up')) ty = -outP * 40 * u;
        else if (lower.includes('down')) ty = outP * 40 * u;
        else if (lower.includes('left')) tx = -outP * 55 * u;
        else if (lower.includes('right')) tx = outP * 55 * u;
        else if (lower.includes('rotate') || lower.includes('roll')) { rot = outP * 1.4; tx = outP * 35 * u; }
        else if (lower.includes('flip')) sy = Math.max(0.05, 1 - outP);
      } else if (lower.includes('rubber') || lower.includes('jello')) {
        const wv = Math.sin(p * Math.PI * 5) * Math.exp(-p * 3.2);
        sx = 1 + wv * 0.35; sy = 1 - wv * 0.28;
      } else if (lower.includes('shake') || lower.includes('wobble')) {
        tx = Math.sin(p * Math.PI * 8) * Math.exp(-p * 2.5) * 16 * u;
        if (lower.includes('wobble')) rot = Math.sin(p * Math.PI * 6) * 0.18;
      } else if (lower.includes('tada') || lower.includes('swing')) {
        rot = Math.sin(p * Math.PI * 6) * Math.exp(-p * 2.2) * 0.25;
        sx = sy = lower.includes('tada') ? 1 + Math.sin(p * Math.PI) * 0.18 : 1;
      } else if (lower.includes('pulse') || lower.includes('heart')) {
        const hb = 1 + Math.abs(Math.sin(p * Math.PI * (lower.includes('heart') ? 4 : 2))) * 0.24;
        sx = sy = hb;
      } else if (lower.includes('flash')) {
        alpha = Math.abs(Math.cos(p * Math.PI * 3));
      } else if (lower.includes('flip')) {
        sy = Math.max(0.08, Math.abs(Math.sin(eOut(ep) * Math.PI * 0.5)));
      } else if (lower.includes('rotate') || lower.includes('roll') || lower.includes('hinge')) {
        rot = (1 - eOut(ep)) * (lower.includes('hinge') ? 1.2 : -1.5);
        alpha = clamp(ep * 2);
      } else if (lower.includes('zoom') || lower.includes('jack')) {
        const z = eBack(ep);
        sx = sy = 0.2 + 0.8 * z;
        alpha = clamp(ep * 2);
      } else if (lower.includes('bounce')) {
        const b = eBack(ep);
        sx = sy = lower === 'bounce' ? 1 : 0.4 + 0.6 * b;
        if (lower === 'bounce') ty = -Math.abs(Math.sin(p * Math.PI * 3)) * 22 * u;
        else if (lower.includes('down')) ty = (1 - b) * -36 * u;
        else if (lower.includes('up')) ty = (1 - b) * 36 * u;
        else if (lower.includes('left')) tx = (1 - b) * -48 * u;
        else if (lower.includes('right')) tx = (1 - b) * 48 * u;
      } else {
        const m = eOut(ep);
        alpha = m;
        if (lower.includes('up')) ty = (1 - m) * 34 * u;
        else if (lower.includes('down')) ty = (1 - m) * -34 * u;
        else if (lower.includes('left')) tx = (1 - m) * -46 * u;
        else if (lower.includes('right')) tx = (1 - m) * 46 * u;
      }

      ctx.save();
      ctx.globalAlpha = clamp(alpha);
      ctx.translate(w / 2 + tx, h * 0.47 + ty);
      ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.fillStyle = c1;
      roundRect(ctx, -46 * u, -18 * u, 92 * u, 36 * u, 9 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(9.8 * u)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name.slice(0, 14), 0, 0);
      ctx.restore();
      return;
    }

    default: {
      drawStageBg(ctx, w, h, accent);
      const pulse = 1 + 0.08 * Math.sin(rawTime * 4);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 34 * u, rawTime * 1.5, rawTime * 1.5 + Math.PI * 1.45);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(13 * u)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CUSTOM', 0, 0);
      ctx.restore();
    }
  }
}

export function renderPacingVisualizer(ctx, w, h, rawTime, pacing = {}) {
  const segs = Array.isArray(pacing.segments) && pacing.segments.length
    ? pacing.segments
    : [
        { label: '开场', sec: 1.0, energy: 0.85, color: '#FF3B5C' },
        { label: '推进', sec: 1.5, energy: 0.7, color: '#38BDF8' },
        { label: '爆点', sec: 1.0, energy: 1.0, color: '#A855F7' },
      ];

  const totalSec = Math.max(0.5, segs.reduce((sum, s) => sum + (Number(s.sec) || 1), 0));
  const t = ((rawTime % totalSec) + totalSec) % totalSec;
  const u = Math.min(w, h) / 140;

  // Locate active segment & time since cut
  let acc = 0;
  let activeIdx = 0;
  let sinceCut = 0;
  const ranges = segs.map((s, idx) => {
    const dur = Math.max(0.15, Number(s.sec) || 1);
    const start = acc;
    const end = acc + dur;
    if (t >= start && t <= end) {
      activeIdx = idx;
      sinceCut = t - start;
    }
    acc = end;
    return { ...s, dur, start, end };
  });
  const activeSeg = ranges[activeIdx] || ranges[0];
  const cutFlash = Math.exp(-sinceCut * 9.5);

  // Beat pulse from BPM
  const bpm = Number(pacing.bpm) || 120;
  const beatDur = 60 / bpm;
  const beatPhase = (rawTime % beatDur) / beatDur;
  const beatEnv = Math.exp(-beatPhase * 8);

  // Apple Clean Light Silver-White Timeline Stage
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(1, '#F2F2F7');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient wash from active segment
  const wash = ctx.createRadialGradient(w * 0.5, h * 0.35, 4, w * 0.5, h * 0.4, Math.max(w, h) * 0.65);
  wash.addColorStop(0, (activeSeg.color || '#0071E3') + '18');
  wash.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  // Subtle cut flash on border
  if (cutFlash > 0.04) {
    ctx.strokeStyle = activeSeg.color || '#0071E3';
    ctx.globalAlpha = cutFlash * 0.45;
    ctx.lineWidth = 2.5 * u;
    ctx.strokeRect(1.25, 1.25, w - 2.5, h - 2.5);
    ctx.globalAlpha = 1;
  }

  const padX = Math.max(10, w * 0.05);
  const trackW = w - padX * 2;

  // Top telemetry strip: Beat LED + BPM + Active segment name
  const topY = Math.max(18, h * 0.16);
  ctx.fillStyle = activeSeg.color || '#0071E3';
  ctx.beginPath();
  ctx.arc(padX + 5 * u, topY - 1 * u, (3.1 + beatEnv * 2.0) * u, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `700 ${Math.max(10, Math.round(9.5 * u))}px ui-monospace, "SF Mono", monospace`;
  ctx.fillStyle = '#6E6E73';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${bpm} BPM`, padX + 13 * u, topY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1D1D1F';
  ctx.font = `700 ${Math.max(10, Math.round(9.5 * u))}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
  ctx.fillText(`${activeSeg.label} · ${activeSeg.dur}s`, w - padX, topY);

  // Middle Energy Curve Area
  const curveTop = h * 0.28;
  const curveBot = h * 0.58;
  const curveH = curveBot - curveTop;

  // Faint beat ticks behind curve
  ctx.strokeStyle = 'rgba(29, 29, 31, 0.07)';
  ctx.lineWidth = 1;
  for (let bt = 0; bt <= totalSec; bt += beatDur) {
    const bx = padX + (bt / totalSec) * trackW;
    ctx.beginPath();
    ctx.moveTo(bx, curveTop);
    ctx.lineTo(bx, curveBot);
    ctx.stroke();
  }

  // Build stepped-smooth energy polyline
  const pts = [];
  ranges.forEach((r) => {
    const x1 = padX + (r.start / totalSec) * trackW;
    const x2 = padX + (r.end / totalSec) * trackW;
    const y = curveBot - clamp(r.energy ?? 0.7, 0.05, 1) * curveH;
    pts.push({ x: x1 + (x2 - x1) * 0.12, y });
    pts.push({ x: x2 - (x2 - x1) * 0.12, y });
  });

  if (pts.length >= 2) {
    // Fill under curve
    ctx.beginPath();
    ctx.moveTo(padX, curveBot);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(padX + trackW, curveBot);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, curveTop, 0, curveBot);
    grad.addColorStop(0, (activeSeg.color || '#0071E3') + '38');
    grad.addColorStop(1, 'rgba(242,242,247,0.04)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Stroke curve
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = activeSeg.color || '#0071E3';
    ctx.lineWidth = 1.75 * u;
    ctx.stroke();
  }

  // Bottom NLE Multi-Clip Timeline Track
  const trackY = h * 0.64;
  const trackH = Math.max(22, h * 0.24);
  const gap = 2.5;

  ranges.forEach((r, idx) => {
    const x = padX + (r.start / totalSec) * trackW;
    const cw = Math.max(4, (r.dur / totalSec) * trackW - gap);
    const isAct = idx === activeIdx;

    ctx.save();
    roundRect(ctx, x, trackY, cw, trackH, 5 * u);
    ctx.fillStyle = r.color || '#0071E3';
    ctx.globalAlpha = isAct ? 0.96 : 0.48;
    ctx.fill();
    if (isAct) {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#1D1D1F';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
    ctx.restore();

    if (cw > 30) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 3, trackY, cw - 6, trackH);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.max(9, Math.round(8.2 * u))}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.fillText(r.label, x + cw / 2, trackY + trackH * 0.5);
      ctx.restore();
    }
  });

  // Sweeping Playhead (Apple System Blue)
  const px = padX + (t / totalSec) * trackW;
  ctx.strokeStyle = '#0071E3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, curveTop - 4);
  ctx.lineTo(px, trackY + trackH + 5);
  ctx.stroke();

  ctx.fillStyle = '#0071E3';
  ctx.beginPath();
  ctx.moveTo(px - 4.5, curveTop - 6);
  ctx.lineTo(px + 4.5, curveTop - 6);
  ctx.lineTo(px, curveTop + 1);
  ctx.closePath();
  ctx.fill();
}

// ==================== 28 Authentic Structural UI Archetype Renderers ====================
const VALID_UI_ARCHETYPES = new Set([
  'ukiyo-cartouche',
  'ink-scroll',
  'oil-impasto-frame',
  'klimt-mosaic-frame',
  'mucha-arch-poster',
  'mondrian-grid-ui',
  'bauhaus-poster',
  'pop-comic-panel',
  'basquiat-neo-brutal',
  'rothko-colorfield',
  'anime-cinema-hud',
  'chrome-y2k-capsule',
  'octopath-rpg-plaque',
  'persona-jagged-ui',
  'zelda-sheikah-slate',
  'cyber-chamfer-hud',
  'souls-epic-banner',
  'cuphead-vintage-card',
  'monument-iso-card',
  'apple-bento-glass',
  'hardware-knob-panel',
  'nothing-dotmatrix',
  'linear-command-palette',
  'retro-os-window',
  'bloomberg-terminal',
  'art-deco-ziggurat',
  'risograph-zine',
  'editorial-magazine',
]);

function resolveUiArchetype(uiStyle) {
  if (uiStyle?.uiArchetype && VALID_UI_ARCHETYPES.has(uiStyle.uiArchetype)) {
    return uiStyle.uiArchetype;
  }
  const id = String(uiStyle?.id || '').toLowerCase();
  const pat = String(uiStyle?.tokens?.pattern || '').toLowerCase();
  const variant = String(uiStyle?.cardVariant || '').toLowerCase();
  if (/hokusai|hiroshige|ukiyo/.test(id) || pat === 'ukiyo-wave') return 'ukiyo-cartouche';
  if (/wukong|elden|souls|black-gold|blackgold/.test(id)) return 'souls-epic-banner';
  if (/qibaishi|zhangdaqian|wangximeng|xubeihong|wuguanzhong|okami|tsushima|celadon|porcelain/.test(id) || pat === 'ink-wash' || pat === 'porcelain') return 'ink-scroll';
  if (/klimt|dunhuang|lacquer|stained/.test(id) || pat === 'gold-mosaic' || pat === 'stained-glass') return 'klimt-mosaic-frame';
  if (/mucha|nouveau|amano/.test(id) || pat === 'art-nouveau') return 'mucha-arch-poster';
  if (/mondrian|klee|stijl/.test(id) || pat === 'mondrian-grid') return 'mondrian-grid-ui';
  if (/bauhaus|kandinsky|memphis|pentagram|spotify|koto/.test(id) || pat === 'bauhaus-geo' || pat === 'memphis') return 'bauhaus-poster';
  if (/warhol|lichtenstein|kusama|murakami|splatoon|mario/.test(id) || pat === 'pop-dots' || pat === 'comic-halftone') return 'pop-comic-panel';
  if (/basquiat|haring|nara|gumroad|brutal|control/.test(id) || variant === 'brutal-pop') return 'basquiat-neo-brutal';
  if (/persona|valorant|zzz|akira|otomo/.test(id) || pat === 'persona-slash') return 'persona-jagged-ui';
  if (/octopath|stardew|celeste|pixel-arcade|ff-crystal|final-fantasy/.test(id) || variant === 'pixel-arcade') return 'octopath-rpg-plaque';
  if (/zelda|botw|totk|hollow|hades|destiny/.test(id) || pat === 'sheikah-rune') return 'zelda-sheikah-slate';
  if (/cyber|stranding|arknights|nier|gt7|palantir/.test(id) || variant === 'hud-bracket' || pat === 'cyber-hud') return 'cyber-chamfer-hud';
  if (/cuphead|1999|animal-crossing/.test(id)) return 'cuphead-vintage-card';
  if (/monument|origami|minecraft|picasso|matisse/.test(id) || pat === 'isometric' || pat === 'paper-cut') return 'monument-iso-card';
  if (/teenage|rams|leica|swiss-watch/.test(id) || pat === 'hardware-knobs') return 'hardware-knob-panel';
  if (/nothing|gameboy|dmg/.test(id) || pat === 'dot-matrix') return 'nothing-dotmatrix';
  if (/linear|vercel|raycast|stripe|framer|figma|discord|github|shadcn/.test(id)) return 'linear-command-palette';
  if (/platinum|win95|pixel-os|classic-mac/.test(id) || variant === 'pixel-os') return 'retro-os-window';
  if (/bloomberg|terminal/.test(id) || pat === 'terminal-grid') return 'bloomberg-terminal';
  if (/deco|bioshock/.test(id) || pat === 'art-deco') return 'art-deco-ziggurat';
  if (/riso|zine|cyanotype|woodcut/.test(id) || pat === 'risograph' || pat === 'woodcut') return 'risograph-zine';
  if (/sorayama|acid|y2k|vapor|lusion/.test(id) || pat === 'chrome-liquid' || pat === 'vapor-grid') return 'chrome-y2k-capsule';
  if (/ghibli|miyazaki|shinkai|kon|moebius|blue-archive|star-rail|wong|anderson|kodak|kurosawa/.test(id) || pat === 'cinema-grain' || pat === 'ghibli-sky') return 'anime-cinema-hud';
  if (/apple|vision|arc|airbnb|wise|porsche|polestar/.test(id) || variant === 'glass-light') return 'apple-bento-glass';
  if (/vangogh|monet|munch|rembrandt|vermeer|morandi|disco|arcane|frida|okeeffe|schiele/.test(id) || pat === 'oil-swirl' || pat === 'impasto' || pat === 'chiaroscuro') return 'oil-impasto-frame';
  if (/rothko|klein|sugimoto|hopper|magritte|dali|hockney|shiota|ando|zaha|barragan|wabi/.test(id)) return 'rothko-colorfield';
  return 'editorial-magazine';
}

function pickSpecimenCaption(uiStyle) {
  const cap = uiStyle?.designSpec?.previewCaption;
  if (cap && String(cap).trim()) return String(cap).trim();
  const nm = String(uiStyle?.name || 'STYLE');
  const first = nm.split(/[·・\-—]/)[0].replace(/[：:]/g, '').trim();
  return first.slice(0, 8) || 'STYLE';
}

function pickSpecimenSub(uiStyle) {
  const origin = uiStyle?.origin ? String(uiStyle.origin).split('·')[0].trim() : '';
  if (origin) return origin.slice(0, 16);
  const en = uiStyle?.enName ? String(uiStyle.enName).trim() : '';
  return (en || uiStyle?.name || '').slice(0, 18);
}

function drawChamferRect(ctx, x, y, bw, bh, cut, asymmetric = false) {
  const c = Math.min(cut, bw * 0.3, bh * 0.3);
  const c2 = asymmetric ? c * 0.32 : c;
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + bw - c2, y);
  ctx.lineTo(x + bw, y + c2);
  ctx.lineTo(x + bw, y + bh - c);
  ctx.lineTo(x + bw - c, y + bh);
  ctx.lineTo(x + c2, y + bh);
  ctx.lineTo(x, y + bh - c2);
  ctx.lineTo(x, y + c);
  ctx.closePath();
}

function drawScallopRect(ctx, x, y, bw, bh, r) {
  const c = Math.min(r, bw * 0.22, bh * 0.25);
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + bw - c, y);
  ctx.arc(x + bw, y, c, Math.PI, Math.PI * 0.5, true);
  ctx.lineTo(x + bw, y + bh - c);
  ctx.arc(x + bw, y + bh, c, -Math.PI * 0.5, Math.PI, true);
  ctx.lineTo(x + c, y + bh);
  ctx.arc(x, y + bh, c, 0, -Math.PI * 0.5, true);
  ctx.lineTo(x, y + c);
  ctx.arc(x, y, c, Math.PI * 0.5, 0, true);
  ctx.closePath();
}

function drawZigguratRect(ctx, x, y, bw, bh, s) {
  const d = Math.min(s, bw * 0.14, bh * 0.18);
  ctx.beginPath();
  ctx.moveTo(x + d * 2, y);
  ctx.lineTo(x + bw - d * 2, y);
  ctx.lineTo(x + bw - d * 2, y + d);
  ctx.lineTo(x + bw - d, y + d);
  ctx.lineTo(x + bw - d, y + d * 2);
  ctx.lineTo(x + bw, y + d * 2);
  ctx.lineTo(x + bw, y + bh - d * 2);
  ctx.lineTo(x + bw - d, y + bh - d * 2);
  ctx.lineTo(x + bw - d, y + bh - d);
  ctx.lineTo(x + bw - d * 2, y + bh - d);
  ctx.lineTo(x + bw - d * 2, y + bh);
  ctx.lineTo(x + d * 2, y + bh);
  ctx.lineTo(x + d * 2, y + bh - d);
  ctx.lineTo(x + d, y + bh - d);
  ctx.lineTo(x + d, y + bh - d * 2);
  ctx.lineTo(x, y + bh - d * 2);
  ctx.lineTo(x, y + d * 2);
  ctx.lineTo(x + d, y + d * 2);
  ctx.lineTo(x + d, y + d);
  ctx.lineTo(x + d * 2, y + d);
  ctx.closePath();
}

function drawStarPolygon(ctx, cx, cy, spikes, outerR, innerR, rot = -Math.PI / 2) {
  ctx.beginPath();
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + i * step;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawTrackedText(ctx, text, x, y, tracking, align = 'center') {
  const chars = Array.from(String(text || ''));
  if (!chars.length) return;
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, y);
    curX += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function drawVerticalText(ctx, text, cx, startY, stepY, maxChars = 5) {
  const chars = Array.from(String(text || '').replace(/\s+/g, '')).slice(0, maxChars);
  const prevAlign = ctx.textAlign;
  const prevBase = ctx.textBaseline;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cx, startY + idx * stepY);
  });
  ctx.textAlign = prevAlign;
  ctx.textBaseline = prevBase;
}

function drawHeart(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.45);
  ctx.bezierCurveTo(cx - s * 0.65, cy + s * 0.05, cx - s * 0.65, cy - s * 0.55, cx, cy - s * 0.16);
  ctx.bezierCurveTo(cx + s * 0.65, cy - s * 0.55, cx + s * 0.65, cy + s * 0.05, cx, cy + s * 0.45);
  ctx.closePath();
}

const DOT_FONT_3X5 = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  ':': ['000', '010', '000', '010', '000'],
  '.': ['000', '000', '000', '000', '010'],
  '-': ['000', '000', '111', '000', '000'],
  'A': ['010', '101', '111', '101', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'C': ['111', '100', '100', '100', '111'],
  'D': ['110', '101', '101', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'F': ['111', '100', '110', '100', '100'],
  'G': ['111', '100', '101', '101', '111'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['111', '010', '010', '010', '111'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['101', '111', '111', '101', '101'],
  'N': ['111', '101', '101', '101', '101'],
  'O': ['111', '101', '101', '101', '111'],
  'P': ['111', '101', '111', '100', '100'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['111', '100', '111', '001', '111'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'V': ['101', '101', '101', '101', '010'],
  'X': ['101', '101', '010', '101', '101'],
  'Y': ['101', '101', '010', '010', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

function drawDotMatrixText(ctx, text, startX, startY, step, dotR, color, offColor) {
  const str = String(text || '').toUpperCase();
  let cx = startX;
  for (const ch of str) {
    const glyph = DOT_FONT_3X5[ch] || DOT_FONT_3X5['0'];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        const on = glyph[r][c] === '1';
        if (!on && !offColor) continue;
        ctx.fillStyle = on ? color : offColor;
        ctx.beginPath();
        ctx.arc(cx + c * step, startY + r * step, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    cx += step * 4.1;
  }
}

// ==================== Real Physical Media & Brushwork Engine (Cached 60fps) ====================
const _brushPlateCache = new Map();
const BRUSH_CACHE_LIMIT = 96;

function hashBrushSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || 'brush');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeBrushPrng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shiftHexLum(hex, delta) {
  const rgb = parseHexRgb(hex);
  if (!rgb) return delta > 0 ? '#FFFFFF' : '#111111';
  const r = Math.round(clamp(rgb[0] + delta, 0, 255));
  const g = Math.round(clamp(rgb[1] + delta, 0, 255));
  const b = Math.round(clamp(rgb[2] + delta, 0, 255));
  return `rgb(${r},${g},${b})`;
}

function getCachedBrushPlate(key, w, h, painter) {
  const cw = Math.max(4, Math.round(w));
  const ch = Math.max(4, Math.round(h));
  const fullKey = `${key}|${cw}x${ch}`;
  if (_brushPlateCache.has(fullKey)) {
    const val = _brushPlateCache.get(fullKey);
    _brushPlateCache.delete(fullKey);
    _brushPlateCache.set(fullKey, val);
    return val;
  }
  const dpr = 2;
  const off = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!off) return null;
  off.width = Math.round(cw * dpr);
  off.height = Math.round(ch * dpr);
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.save();
  octx.scale(dpr, dpr);
  painter(octx, cw, ch);
  octx.restore();
  if (_brushPlateCache.size >= BRUSH_CACHE_LIMIT) {
    const oldest = _brushPlateCache.keys().next().value;
    _brushPlateCache.delete(oldest);
  }
  _brushPlateCache.set(fullKey, off);
  return off;
}

// 1. Authentic Xuan-paper / kozo washi fiber substrate (cellulose threads + mineral flecks + aged patina)
function drawXuanPaper(ctx, w, h, bg, bg2, rand, isLight = true) {
  const g = ctx.createLinearGradient(0, 0, w * 0.85, h);
  g.addColorStop(0, bg);
  g.addColorStop(0.55, bg2 || bg);
  g.addColorStop(1, bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle uneven paper moisture patina clouds
  for (let i = 0; i < 6; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const pr = (26 + rand() * 54) * (Math.min(w, h) / 160);
    const pg = ctx.createRadialGradient(px, py, 1, px, py, pr);
    pg.addColorStop(0, isLight ? 'rgba(138,108,68,0.065)' : 'rgba(255,244,220,0.045)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 220 translucent raw Xuan cellulose pulp fibers
  const fiberCount = 220;
  ctx.lineCap = 'round';
  for (let i = 0; i < fiberCount; i++) {
    const fx = rand() * w;
    const fy = rand() * h;
    const len = 6 + rand() * 22;
    const ang = (rand() - 0.5) * 1.15 + (i % 5 === 0 ? Math.PI * 0.5 : 0);
    const bend = (rand() - 0.5) * 4.5;
    const bright = i % 3 === 0;
    ctx.strokeStyle = isLight
      ? bright ? 'rgba(255,252,245,0.42)' : 'rgba(116,96,70,0.095)'
      : bright ? 'rgba(255,250,238,0.075)' : 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 0.45 + rand() * 0.65;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(
      fx + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
      fy + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
      fx + Math.cos(ang) * len,
      fy + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // 110 fine mineral paper-tooth flecks
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = isLight
      ? i % 2 === 0 ? 'rgba(92,72,48,0.12)' : 'rgba(255,255,255,0.35)'
      : 'rgba(255,245,220,0.07)';
    ctx.fillRect(rand() * w, rand() * h, 0.9 + rand() * 1.1, 0.9 + rand() * 1.1);
  }

  // Soft warm aged perimeter patina
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, isLight ? 'rgba(96,74,46,0.13)' : 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

// 2. Woven oil-painting linen canvas substrate (warp/weft grain + gesso tooth)
function drawLinenCanvas(ctx, w, h, bg, bg2, rand) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, bg);
  g.addColorStop(1, bg2 || bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const step = 3.2;
  ctx.lineWidth = 0.7;
  for (let y = 0; y < h; y += step) {
    ctx.strokeStyle = (Math.floor(y / step) % 2 === 0) ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  for (let x = 0; x < w; x += step) {
    ctx.strokeStyle = (Math.floor(x / step) % 2 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.055)';
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(rand() * w, rand() * h, 1.4, 1.4);
  }
}

// 3. Multi-bristle split-tip dry/wet ink brush stroke (18 bristles + feibai 飞白 gaps + Xuan-paper ink bleed 洇墨)
function drawBristleStroke(ctx, pts, width, color, rand, opts = {}) {
  if (!pts || pts.length < 2) return;
  const bristles = opts.bristles || 18;
  const dryness = opts.dryness ?? 0.45; // 0 = saturated wet ink, 0.85 = crispy dry-brush feibai
  const inkBleed = opts.inkBleed ?? 0.38;
  const alpha = opts.alpha ?? 0.88;
  const samples = opts.samples || 34;

  // Resample polyline smoothly into dense spine points
  const spine = [];
  for (let i = 0; i <= samples; i++) {
    const f = (i / samples) * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(f));
    const local = f - idx;
    const p0 = pts[Math.max(0, idx - 1)];
    const p1 = pts[idx];
    const p2 = pts[idx + 1];
    const p3 = pts[Math.min(pts.length - 1, idx + 2)];
    const t2 = local * local;
    const t3 = t2 * local;
    const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * local + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
    const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * local + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
    spine.push([x, y]);
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Raw Xuan-paper fingered ink-bleed halo (生宣洇墨晕边)
  if (inkBleed > 0.02) {
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = withAlpha(color, alpha * inkBleed * (pass === 0 ? 0.16 : 0.10));
      ctx.lineWidth = width * (pass === 0 ? 1.48 : 1.95);
      ctx.beginPath();
      for (let i = 0; i < spine.length; i++) {
        const jx = (rand() - 0.5) * width * 0.24;
        const jy = (rand() - 0.5) * width * 0.24;
        if (i === 0) ctx.moveTo(spine[i][0] + jx, spine[i][1] + jy);
        else ctx.lineTo(spine[i][0] + jx, spine[i][1] + jy);
      }
      ctx.stroke();
    }
  }

  // Pass 2: Individual split-tip bristles with organic pressure taper & feibai dry-brush skips
  for (let b = 0; b < bristles; b++) {
    const lane = (b / Math.max(1, bristles - 1)) * 2 - 1; // -1..1 across brush width
    const edgeFactor = Math.abs(lane);
    const bThick = Math.max(0.45, (width / bristles) * (1.25 + rand() * 0.9));
    const bAlpha = alpha * (0.48 + (1 - edgeFactor) * 0.45) * (0.75 + rand() * 0.25);
    ctx.strokeStyle = withAlpha(color, bAlpha);
    ctx.lineWidth = bThick;

    let drawing = false;
    let dryPhase = rand() * 6.28;
    ctx.beginPath();
    for (let i = 0; i < spine.length; i++) {
      const s = i / (spine.length - 1);
      // Heavy brush entry -> broad mid belly -> lifted pointed tip taper
      const pressure = opts.noTaper ? 1 : (s < 0.12 ? 0.68 + (s / 0.12) * 0.42 : Math.pow(1 - s, 0.55) * 1.05 + 0.12);
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(spine.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const spread = lane * width * 0.5 * pressure + (rand() - 0.5) * width * 0.08;
      const px = spine[i][0] + nx * spread;
      const py = spine[i][1] + ny * spread;

      // Authentic feibai (飞白) paper-tooth skip probability increases toward outer bristles & tail!
      const skipThreshold = dryness * (0.35 + edgeFactor * 0.65 + s * 0.45);
      const waveSkip = 0.5 + 0.5 * Math.sin(s * 18 + dryPhase);
      const skipped = rand() * 0.65 + waveSkip * 0.35 < skipThreshold;

      if (skipped) {
        drawing = false;
      } else {
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();
  }

  // Pass 3: Subtle ink-pooling head knot + micro dry splatters
  if (opts.splatter) {
    for (let k = 0; k < 5; k++) {
      const idx = Math.floor(rand() * spine.length);
      const sp = spine[idx];
      ctx.fillStyle = withAlpha(color, alpha * (0.28 + rand() * 0.4));
      ctx.beginPath();
      ctx.arc(sp[0] + (rand() - 0.5) * width * 2.2, sp[1] + (rand() - 0.5) * width * 2.2, 0.7 + rand() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// 4. Irregular wet-edge ink / watercolor bleed pool (破墨水渍与水彩积边 — ZERO smooth ellipses!)
function drawInkWashPool(ctx, cx, cy, rx, ry, color, rand, opts = {}) {
  const layers = opts.layers || 4;
  const alpha = opts.alpha ?? 0.24;
  const wetRim = opts.wetRim ?? true;
  const verts = 28;
  const p1 = rand() * 6.28, p2 = rand() * 6.28, p3 = rand() * 6.28;

  const traceOrganic = (ox, oy, sx, sy) => {
    ctx.beginPath();
    for (let i = 0; i <= verts; i++) {
      const a = (i / verts) * Math.PI * 2;
      const wobble = 1 + 0.16 * Math.sin(a * 3 + p1) + 0.10 * Math.cos(a * 5 + p2) + 0.06 * Math.sin(a * 7 + p3);
      const px = cx + ox + Math.cos(a) * rx * sx * wobble;
      const py = cy + oy + Math.sin(a) * ry * sy * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  ctx.save();
  for (let l = 0; l < layers; l++) {
    const sc = 0.72 + l * 0.11;
    const ox = (rand() - 0.5) * rx * 0.18;
    const oy = (rand() - 0.5) * ry * 0.18;
    const rg = ctx.createRadialGradient(cx + ox, cy + oy, 1, cx + ox, cy + oy, Math.max(rx, ry) * sc * 1.15);
    // Authentic watercolor/ink-wash backrun: slightly paler center, denser pigment along outer capillary rim!
    rg.addColorStop(0, withAlpha(color, alpha * (0.42 + l * 0.08)));
    rg.addColorStop(0.76, withAlpha(color, alpha * (0.58 + l * 0.10)));
    rg.addColorStop(0.95, withAlpha(color, alpha * (wetRim ? 1.18 : 0.65)));
    rg.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = rg;
    traceOrganic(ox, oy, sc, sc * (0.94 + rand() * 0.12));
    ctx.fill();
  }
  if (wetRim) {
    ctx.strokeStyle = withAlpha(shiftHexLum(color, -28), alpha * 1.25);
    ctx.lineWidth = 0.9;
    traceOrganic(0, 0, 1.03, 1.01);
    ctx.stroke();
  }
  ctx.restore();
}

// 5. Authentic Chinese Shan-Shui Cunfa Mountain (披麻皴 / 斧劈皴 / 雨点皴 — ZERO geometric triangles!)
function drawCunfaMountain(ctx, ridgePts, baseY, washCol, inkCol, rand, opts = {}) {
  if (!ridgePts || ridgePts.length < 3) return;
  const cunfa = opts.cunfa || 'pima'; // 'pima' (hemp fiber) | 'fupi' (axe cut) | 'yudian' (raindrop)
  const strokes = opts.strokes || 68;
  const minX = ridgePts[0][0];
  const maxX = ridgePts[ridgePts.length - 1][0];
  const minY = Math.min(...ridgePts.map((p) => p[1]));

  // Perturb ridge into organic craggy mountain silhouette
  const crags = [];
  const segs = 38;
  for (let i = 0; i <= segs; i++) {
    const f = (i / segs) * (ridgePts.length - 1);
    const idx = Math.min(ridgePts.length - 2, Math.floor(f));
    const local = f - idx;
    const x = ridgePts[idx][0] + (ridgePts[idx + 1][0] - ridgePts[idx][0]) * local;
    const baseRy = ridgePts[idx][1] + (ridgePts[idx + 1][1] - ridgePts[idx][1]) * local;
    const rock = (Math.sin(i * 1.7 + rand() * 0.6) * 2.4 + (rand() - 0.5) * 3.2) * (opts.u || 1);
    crags.push([x, baseRy + rock]);
  }

  // Layered misty mineral/ink wash body fading into luminous fog at base (留白山脚烟岚)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(crags[0][0], baseY);
  crags.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(crags[crags.length - 1][0], baseY);
  ctx.closePath();
  const mg = ctx.createLinearGradient(0, minY, 0, baseY);
  mg.addColorStop(0, withAlpha(washCol, opts.topAlpha ?? 0.72));
  mg.addColorStop(0.62, withAlpha(washCol, (opts.topAlpha ?? 0.72) * 0.45));
  mg.addColorStop(1, withAlpha(washCol, 0.02));
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.clip();

  // Internal directional dry-brush cunfa (皴法) rock shading strokes
  const u = opts.u || 1;
  for (let i = 0; i < strokes; i++) {
    const ci = Math.floor(rand() * (crags.length - 2));
    const [rx, ry] = crags[ci];
    const depth = rand() * (baseY - ry) * 0.78;
    const sx = rx + (rand() - 0.5) * 8 * u;
    const sy = ry + depth;
    const fade = clamp(1 - depth / Math.max(10, baseY - ry), 0.15, 0.9);
    ctx.strokeStyle = withAlpha(inkCol, fade * (0.22 + rand() * 0.36));
    ctx.lineCap = 'round';
    if (cunfa === 'yudian') {
      // 范宽雨点皴：密实短竖点皴
      ctx.lineWidth = (0.9 + rand() * 1.3) * u;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (rand() - 0.5) * 1.5 * u, sy + (2.5 + rand() * 4.5) * u);
      ctx.stroke();
    } else if (cunfa === 'fupi') {
      // 李唐/夏圭斧劈皴：斜切硬朗带飞白侧锋
      ctx.lineWidth = (1.6 + rand() * 2.2) * u;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (5 + rand() * 9) * u, sy + (4 + rand() * 7) * u);
      ctx.stroke();
    } else {
      // 黄公望/王希孟披麻皴：长条舒缓干笔曲线麻丝
      ctx.lineWidth = (0.65 + rand() * 0.95) * u;
      const len = (8 + rand() * 16) * u;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx - 2.5 * u, sy + len * 0.5, sx - 5 * u + rand() * 4 * u, sy + len);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Hand-brushed split-tip dry-ink contour crest along the mountain ridge
  drawBristleStroke(ctx, crags.filter((_, idx) => idx % 3 === 0 || idx === crags.length - 1), (2.2 + rand() * 0.6) * (opts.u || 1), inkCol, rand, {
    bristles: 12,
    dryness: 0.58,
    inkBleed: 0.32,
    alpha: 0.72,
    samples: 30,
  });
}

// 6. Authentic hand-carved chipped stone vermilion seal (朱砂石印 + 残边 + 宣纸透白点)
function drawErodedSeal(ctx, x, y, size, color, char, rand, paperCol = '#F5EFE2') {
  ctx.save();
  const s = size;
  // Slightly imperfect hand-cut stone polygon
  ctx.fillStyle = color || '#B8332A';
  ctx.beginPath();
  ctx.moveTo(x + rand() * 1.1, y + rand() * 1.1);
  ctx.lineTo(x + s - rand() * 1.1, y + rand() * 1.0);
  ctx.lineTo(x + s - rand() * 0.8, y + s - rand() * 1.1);
  ctx.lineTo(x + rand() * 1.0, y + s - rand() * 0.9);
  ctx.closePath();
  ctx.fill();

  // Inner seal cut line
  ctx.strokeStyle = withAlpha(paperCol, 0.86);
  ctx.lineWidth = Math.max(0.85, s * 0.068);
  ctx.strokeRect(x + s * 0.13, y + s * 0.13, s * 0.74, s * 0.74);

  // Carved seal-script character
  ctx.fillStyle = paperCol;
  ctx.font = `900 ${Math.round(s * 0.58)}px "Songti SC", "STKaiti", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char || '印', x + s * 0.5, y + s * 0.53);

  // Chipped edge nicks & Xuan-paper white tooth speckles eroding cinnabar paste!
  ctx.fillStyle = withAlpha(paperCol, 0.72);
  for (let i = 0; i < 16; i++) {
    const px = x + rand() * s;
    const py = y + rand() * s;
    ctx.fillRect(px, py, 0.8 + rand() * 1.1, 0.8 + rand() * 1.1);
  }
  for (let k = 0; k < 5; k++) {
    const edge = k % 4;
    const nx = edge === 0 || edge === 2 ? x + rand() * s : edge === 1 ? x + s - 1.1 : x;
    const ny = edge === 1 || edge === 3 ? y + rand() * s : edge === 2 ? y + s - 1.1 : y;
    ctx.fillRect(nx, ny, 1.5, 1.5);
  }
  ctx.restore();
}

// 7. Sculpted 3D Oil Impasto Brush Daub (暗面投影 + 猪鬃刷纹 + 高光漆脊!)
function drawImpastoDaub(ctx, x, y, len, thick, angle, color, hiColor, loColor, rand) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const hl = len * 0.5;
  const ht = thick * 0.5;

  // Cast shadow underside of raised thick oil paint
  ctx.fillStyle = withAlpha(loColor || shiftHexLum(color, -46), 0.58);
  ctx.beginPath();
  ctx.roundRect(-hl + 0.8, -ht + 1.2, len, thick, ht * 0.85);
  ctx.fill();

  // Main thick sculpted pigment body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-hl, -ht, len, thick, ht * 0.82);
  ctx.fill();

  // 5 internal hog-bristle rake grooves along stroke direction
  for (let b = -2; b <= 2; b++) {
    const gy = (b / 2.6) * ht;
    ctx.strokeStyle = b % 2 === 0 ? withAlpha(hiColor || shiftHexLum(color, 34), 0.42) : withAlpha(loColor || shiftHexLum(color, -32), 0.34);
    ctx.lineWidth = Math.max(0.45, thick * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hl * 0.78, gy + (rand() - 0.5) * 0.5);
    ctx.lineTo(hl * 0.78, gy + (rand() - 0.5) * 0.5);
    ctx.stroke();
  }

  // Bright gallery specular crest along top paint ridge
  ctx.strokeStyle = withAlpha(hiColor || shiftHexLum(color, 60), 0.62);
  ctx.lineWidth = Math.max(0.65, thick * 0.20);
  ctx.beginPath();
  ctx.moveTo(-hl * 0.65, -ht * 0.52);
  ctx.lineTo(hl * 0.58, -ht * 0.52);
  ctx.stroke();
  ctx.restore();
}

// 8. Rough.js-style multi-pass hand-drawn nib border + angled cross-hatching
function drawSketchHatch(ctx, x, y, bw, bh, color, rand, opts = {}) {
  const passes = opts.passes || 2;
  const jitter = opts.jitter ?? 1.4;
  const lw = opts.lineWidth || 1.4;
  const hatch = opts.hatch ?? false;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  const drawJitterLine = (x1, y1, x2, y2) => {
    const mx = (x1 + x2) / 2 + (rand() - 0.5) * jitter * 1.4;
    const my = (y1 + y2) / 2 + (rand() - 0.5) * jitter * 1.4;
    ctx.beginPath();
    ctx.moveTo(x1 + (rand() - 0.5) * jitter, y1 + (rand() - 0.5) * jitter);
    ctx.quadraticCurveTo(mx, my, x2 + (rand() - 0.5) * jitter, y2 + (rand() - 0.5) * jitter);
    ctx.stroke();
  };

  if (hatch) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, bw, bh);
    ctx.clip();
    const sp = opts.hatchSpacing || 5.2;
    ctx.strokeStyle = withAlpha(color, opts.hatchAlpha ?? 0.24);
    ctx.lineWidth = Math.max(0.6, lw * 0.55);
    for (let d = -bh; d < bw + bh; d += sp) {
      drawJitterLine(x + d, y, x + d - bh * 0.85, y + bh);
    }
    if (opts.crossHatch) {
      for (let d = -bh; d < bw + bh; d += sp * 1.35) {
        drawJitterLine(x + d, y, x + d + bh * 0.75, y + bh);
      }
    }
    ctx.restore();
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  for (let p = 0; p < passes; p++) {
    const ov = opts.overshoot ?? 2.2;
    drawJitterLine(x - ov, y, x + bw + ov, y);
    drawJitterLine(x + bw, y - ov, x + bw, y + bh + ov);
    drawJitterLine(x + bw + ov, y + bh, x - ov, y + bh);
    drawJitterLine(x, y + bh + ov, x, y - ov);
  }
  ctx.restore();
}

// Physical Media & Real Brushwork UI Specimen Renderer (Offscreen-Cached Plate + 60fps Atmospheric Life)
function renderPhysicalBrushArchetype(ctx, w, h, t, u, topY, botPad, sidePad, safeW, safeH, isCompactSplit, uiStyle, tk, archetype, caption, subLabel, hasMotif) {
  const isLight = tk.mode === 'light';
  const bg = tk.bg || (isLight ? '#F3ECE0' : '#12151C');
  const bg2 = tk.bg2 || bg;
  const surface = tk.surfaceSolid || tk.surface || (isLight ? '#FBF7EE' : '#1B1F2A');
  const acc = tk.accent || '#2B5B6C';
  const acc2 = tk.accent2 || acc;
  const textCol = tk.text || (isLight ? '#1D1D1F' : '#F6F2E9');
  const mutedCol = tk.textMuted || (isLight ? '#6B655B' : '#A6A298');
  const fontH = tk.fontHeading || '"Songti SC", "STKaiti", Georgia, serif';
  const fontM = tk.fontMono || 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const tags = Array.isArray(uiStyle.tags) ? uiStyle.tags.map((x) => String(x)) : [];
  const isChineseMaster = tags.some((x) => /中国传统|中国美术史|中国名画/.test(x)) || /wangximeng|zhangzeduan|huanggongwang|fankuan|guoxi|huizong|guhongzhong|gukaizhi|zhoufang|zhaomengfu|tangyin|langshining|qibaishi|zhangdaqian|xubeihong|wuguanzhong|bada|shitao|xuwei|gongxian|hongren|nizan|litang|mayuan|liangkai|qiuying|chenhongshou|jinnong|wuchangshuo|linfengmian|pantianshou|fubaoshi/.test(String(uiStyle.id || '').toLowerCase());

  // Chinese monumental vertical mountain masters (like Fan Kuan 范宽《溪山行旅图》) use physical ink brushwork instead of RPG boss bars!
  const effectiveArch = archetype === 'souls-epic-banner' && isChineseMaster ? 'ink-scroll' : archetype;

  const handled = new Set([
    'ink-scroll',
    'ukiyo-cartouche',
    'oil-impasto-frame',
    'klimt-mosaic-frame',
    'mucha-arch-poster',
    'rothko-colorfield',
    'basquiat-neo-brutal',
    'risograph-zine',
  ]);
  if (!handled.has(effectiveArch)) return false;

  const seedBase = hashBrushSeed(`${uiStyle.id || uiStyle.name}|${effectiveArch}`);
  const plateKey = `phys3|${uiStyle.id || uiStyle.name}|${effectiveArch}`;

  const plate = getCachedBrushPlate(plateKey, w, h, (octx, cw, ch) => {
    const rand = makeBrushPrng(seedBase);
    const inkDark = isLight ? (parseHexRgb(textCol) ? textCol : '#1B1A18') : '#101216';

    // ==================== 1. 中国水墨 / 宋画青绿 / 宣纸枯笔飞白：真实可用 UI 数据卡演示稿（绝不重画山水！） ====================
    if (effectiveArch === 'ink-scroll') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);

      // Subtle silk brocade vertical edge trims (宋锦装裱细边)
      const trimW = 5 * u;
      octx.fillStyle = withAlpha(acc2, isLight ? 0.16 : 0.24);
      octx.fillRect(0, 0, trimW, ch);
      octx.fillRect(cw - trimW, 0, trimW, ch);

      // Soft atmospheric ink-wash aura strictly at outer corner (氛围感留白，不画具体景物)
      drawInkWashPool(octx, cw * 0.14, ch * 0.88, 36 * u, 20 * u, acc2, rand, { layers: 3, alpha: isLight ? 0.15 : 0.22, wetRim: false });
      drawInkWashPool(octx, cw * 0.72, topY + 6 * u, 28 * u, 16 * u, acc, rand, { layers: 3, alpha: isLight ? 0.12 : 0.18, wetRim: false });

      // Main usable Song-brocade UI data card (left 68% of canvas)
      const cardX = 11 * u;
      const cardY = topY + 2 * u;
      const cardW = cw * 0.67 - cardX;
      const cardH = ch - cardY - (isCompactSplit ? 22 * u : 10 * u);

      // Translucent Xuan card fill + double silk hairline frame
      octx.fillStyle = withAlpha(surface, isLight ? 0.78 : 0.72);
      octx.fillRect(cardX, cardY, cardW, cardH);
      drawSketchHatch(octx, cardX, cardY, cardW, cardH, withAlpha(textCol, 0.42), rand, { passes: 1, jitter: 0.65, lineWidth: 1.05 * u, overshoot: 1.5 });
      drawSketchHatch(octx, cardX + 2.8 * u, cardY + 2.8 * u, cardW - 5.6 * u, cardH - 5.6 * u, withAlpha(acc, 0.48), rand, { passes: 1, jitter: 0.45, lineWidth: 0.75 * u, overshoot: 0.6 });

      // UI Header: Calligraphic title + chapter/KPI badge
      octx.fillStyle = textCol;
      octx.font = `800 ${Math.round(13 * u)}px "Songti SC", "STKaiti", serif`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';
      octx.fillText(Array.from(caption).slice(0, 6).join(''), cardX + 9 * u, cardY + 14 * u);

      // Small metric badge on top-right of card
      const metText = '98.4%';
      octx.fillStyle = acc;
      octx.font = `800 ${Math.round(9.2 * u)}px ${fontM}`;
      octx.textAlign = 'right';
      octx.fillText(metText, cardX + cardW - 8 * u, cardY + 14.5 * u);

      // 1 organic split-tip dry-brush feibai divider stroke under header!
      drawBristleStroke(octx, [[cardX + 7 * u, cardY + 25 * u], [cardX + cardW * 0.52, cardY + 24.5 * u], [cardX + cardW - 7 * u, cardY + 25.5 * u]], 2.8 * u, textCol, rand, {
        bristles: 14,
        dryness: 0.64,
        inkBleed: 0.30,
        alpha: 0.74,
      });

      // 3 real brushed data progress bars (painted with dry-brush strokes — NOT flat digital bars!)
      const barLabels = ['气韵', '墨色', '留白'];
      const barPcts = [0.88, 0.72, 0.60];
      const barCols = [acc, acc2, textCol];
      const barsStartY = cardY + 37 * u;
      const barRowGap = Math.min(18 * u, (cardH - 44 * u) / 3);
      const barLeft = cardX + 30 * u;
      const barMaxW = Math.max(24 * u, cardW - 40 * u);

      barLabels.forEach((lbl, idx) => {
        const by = barsStartY + idx * barRowGap;
        octx.fillStyle = mutedCol;
        octx.font = `600 ${Math.round(7.6 * u)}px "Songti SC", serif`;
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText(lbl, cardX + 9 * u, by);

        // Subtle dry track line
        octx.strokeStyle = withAlpha(textCol, 0.14);
        octx.lineWidth = 1.2 * u;
        octx.beginPath();
        octx.moveTo(barLeft, by);
        octx.lineTo(barLeft + barMaxW, by);
        octx.stroke();

        // Real multi-bristle brushed progress stroke with authentic feibai!
        drawBristleStroke(octx, [[barLeft, by], [barLeft + barMaxW * barPcts[idx] * 0.55, by - 0.5 * u], [barLeft + barMaxW * barPcts[idx], by + 0.4 * u]], 5.2 * u, barCols[idx], rand, {
          bristles: 12,
          dryness: 0.46 + idx * 0.08,
          inkBleed: 0.28,
          alpha: 0.86,
          noTaper: false,
          samples: 18,
        });
      });

      // Right Marginalia UI Column: Vertical brushed rule + classical vertical title + eroded vermilion stone seal CTA!
      const divX = cw * 0.72;
      drawBristleStroke(octx, [[divX, topY + 2 * u], [divX - 0.8 * u, topY + safeH * 0.5], [divX + 0.6 * u, ch - (isCompactSplit ? 22 * u : 10 * u)]], 2.6 * u, textCol, rand, {
        bristles: 12,
        dryness: 0.64,
        inkBleed: 0.26,
        alpha: 0.62,
      });

      octx.fillStyle = textCol;
      octx.font = `800 ${Math.round(11 * u)}px "Songti SC", "STKaiti", serif`;
      drawVerticalText(octx, caption.replace(/[·\s]/g, ''), cw * 0.84, isCompactSplit ? topY + 26 * u : topY + 18 * u, 13 * u, 4);

      const sealS = 17 * u;
      drawErodedSeal(octx, cw * 0.84 - sealS / 2, ch - (isCompactSplit ? 24 * u : 11 * u) - sealS, sealS, '#BA342A', '印', rand, isLight ? '#F4EEE1' : '#1E2229');
    }

    // ==================== 2. 浮世绘 / 新版画：木刻双墨框真实 UI 面板 + 竖排和纸题签栏（绝不重画富士浪花！） ====================
    else if (effectiveArch === 'ukiyo-cartouche') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
      // Subtle woodblock bokashi wash at top margin only
      drawInkWashPool(octx, cw * 0.5, topY * 0.6, cw * 0.55, 22 * u, acc, rand, { layers: 3, alpha: 0.16, wetRim: false });

      // Hand-carved outer woodblock double ink border
      drawSketchHatch(octx, 6 * u, 6 * u, cw - 12 * u, ch - 12 * u, isLight ? '#182438' : withAlpha(textCol, 0.82), rand, { passes: 2, jitter: 0.85, lineWidth: 2.0 * u, overshoot: 1.2 });
      drawSketchHatch(octx, 9.5 * u, 9.5 * u, cw - 19 * u, ch - 19 * u, isLight ? '#182438' : withAlpha(acc, 0.68), rand, { passes: 1, jitter: 0.6, lineWidth: 0.8 * u, overshoot: 0.6 });

      // Right vertical cream-washi woodblock title cartouche
      const cartW = 28 * u;
      const cartH = Math.min(safeH - 2 * u, 82 * u);
      const cartX = cw - 13 * u - cartW;
      const cartY = topY + 2 * u;
      octx.fillStyle = withAlpha(isLight ? '#FCF8EE' : surface, 0.94);
      octx.fillRect(cartX, cartY, cartW, cartH);
      octx.fillStyle = withAlpha(acc2, 0.88);
      octx.fillRect(cartX + 2 * u, cartY + 2 * u, cartW - 4 * u, 6 * u);
      drawSketchHatch(octx, cartX, cartY, cartW, cartH, isLight ? '#182438' : acc, rand, { passes: 2, jitter: 0.7, lineWidth: 1.4 * u, overshoot: 1.0 });
      octx.fillStyle = isLight ? '#141D2E' : textCol;
      octx.font = `900 ${Math.round(10.5 * u)}px "Songti SC", serif`;
      drawVerticalText(octx, caption.replace(/[·\s]/g, ''), cartX + cartW / 2, cartY + 17 * u, 13.5 * u, 4);

      // Left real usable woodblock UI content card
      const lx = 14 * u;
      const ly = topY + 2 * u;
      const lw = cartX - lx - 7 * u;
      const lh = ch - ly - (isCompactSplit ? 22 * u : 13 * u);
      octx.fillStyle = withAlpha(surface, isLight ? 0.88 : 0.82);
      octx.fillRect(lx, ly, lw, lh);
      drawSketchHatch(octx, lx, ly, lw, lh, isLight ? '#182438' : withAlpha(acc, 0.75), rand, { passes: 2, jitter: 0.7, lineWidth: 1.4 * u, overshoot: 1 });

      // Top Prussian/Indigo woodblock header bar
      octx.fillStyle = acc;
      octx.fillRect(lx + 2 * u, ly + 2 * u, lw - 4 * u, 14 * u);
      octx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      octx.font = `800 ${Math.round(7.4 * u)}px ${fontM}`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';
      octx.fillText('UKIYO · PLATE 01', lx + 7 * u, ly + 9 * u);

      // Crisp KPI metric & brushed woodblock progress bar
      octx.fillStyle = textCol;
      octx.font = `900 ${Math.round(16 * u)}px "Songti SC", serif`;
      octx.fillText('+96.4%', lx + 8 * u, ly + 31 * u);

      drawBristleStroke(octx, [[lx + 8 * u, ly + 46 * u], [lx + lw * 0.76, ly + 45.5 * u]], 5.5 * u, acc2, rand, { bristles: 14, dryness: 0.42, inkBleed: 0.2, alpha: 0.90 });
      drawBristleStroke(octx, [[lx + 8 * u, ly + 56 * u], [lx + lw * 0.56, ly + 56.2 * u]], 4.2 * u, acc, rand, { bristles: 12, dryness: 0.50, inkBleed: 0.18, alpha: 0.80 });

      // Hand-carved vermilion stamp CTA at bottom of UI card
      drawErodedSeal(octx, lx + lw - 21 * u, ly + lh - 20 * u, 15.5 * u, '#C83E2B', '印', rand, isLight ? '#F8F2E4' : '#1E2430');
      octx.fillStyle = mutedCol;
      octx.font = `700 ${Math.round(7.2 * u)}px "Songti SC", serif`;
      octx.fillText(Array.from(subLabel).slice(0, 7).join(''), lx + 8 * u, ly + lh - 11 * u);
    }

    // ==================== 3. 油画厚涂 / 水彩印象派：真实可用艺术质感 UI 卡片（笔触装框 + 清晰信息层！） ====================
    else if (effectiveArch === 'oil-impasto-frame') {
      const isWatercolorStyle = hasMotif('water-lilies', /monet|莫奈|睡莲|watercolor|水彩|hockney/);

      if (isWatercolorStyle) {
        // 水彩 / 莫奈印象派：冷压水彩纸 + 外缘柔和湿边晕染 + 真实可用的水彩湿边 UI 卡片！
        drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
        // Outer soft wet-edge pastel pigment washes along canvas edges
        drawInkWashPool(octx, cw * 0.15, ch * 0.22, 34 * u, 24 * u, acc, rand, { layers: 3, alpha: 0.24, wetRim: true });
        drawInkWashPool(octx, cw * 0.86, ch * 0.76, 36 * u, 24 * u, acc2, rand, { layers: 3, alpha: 0.24, wetRim: true });

        // Main usable wet-edge watercolor UI card
        const cx = 12 * u, cy = topY + 2 * u, cwCard = cw - 24 * u, chCard = ch - cy - (isCompactSplit ? 22 * u : 10 * u);
        drawInkWashPool(octx, cx + cwCard * 0.5, cy + chCard * 0.5, cwCard * 0.54, chCard * 0.56, surface, rand, { layers: 4, alpha: 0.88, wetRim: true });
        drawSketchHatch(octx, cx, cy, cwCard, chCard, withAlpha(acc, 0.55), rand, { passes: 1, jitter: 0.9, lineWidth: 1.2 * u, overshoot: 1.2 });

        // Soft tinted watercolor header wash pill
        drawInkWashPool(octx, cx + 36 * u, cy + 13 * u, 30 * u, 8.5 * u, acc, rand, { layers: 3, alpha: 0.34, wetRim: true });
        octx.fillStyle = textCol;
        octx.font = `700 ${Math.round(7.2 * u)}px ${fontM}`;
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText('● WATERCOLOR', cx + 11 * u, cy + 13 * u);

        // Crisp legible UI headline & wet-edge data chips
        octx.fillStyle = textCol;
        octx.font = `800 ${Math.round(14 * u)}px "Georgia", "Songti SC", serif`;
        octx.fillText(Array.from(caption).slice(0, 8).join(''), cx + 10 * u, cy + 31 * u);

        // 2 soft wet-edge tinted data pills
        const pillY = cy + 50 * u;
        const pW = (cwCard - 26 * u) / 2;
        [[acc, '光影 92%'], [acc2, '柔焦 86%']].forEach(([pCol, pTxt], i) => {
          const px = cx + 10 * u + i * (pW + 6 * u);
          drawInkWashPool(octx, px + pW * 0.5, pillY, pW * 0.52, 9.5 * u, pCol, rand, { layers: 3, alpha: 0.28, wetRim: true });
          octx.fillStyle = textCol;
          octx.font = `700 ${Math.round(7.6 * u)}px ${fontH}`;
          octx.textAlign = 'center';
          octx.fillText(pTxt, px + pW * 0.5, pillY + 0.5);
        });

        // Translucent wet watercolor progress brush bar at bottom
        drawBristleStroke(octx, [[cx + 10 * u, cy + chCard - 13 * u], [cx + cwCard * 0.78, cy + chCard - 13.5 * u]], 5.5 * u, acc, rand, { bristles: 14, dryness: 0.28, inkBleed: 0.45, alpha: 0.78 });
      } else {
        // 梵高 / 透纳 / 塞尚 / 萨金特 / 蒙克 / 伦勃朗 / 修拉：亚麻画布 + 3D 油画厚涂笔触装框 + 清晰可用画廊 UI 卡片！
        drawLinenCanvas(octx, cw, ch, bg, bg2, rand);

        // Lush 3D impasto brushstrokes framing ONLY the outer perimeter aura (NEVER obscuring interior UI typography!)
        const isPointillist = hasMotif('seurat', /seurat|修拉|点彩/);
        if (isPointillist) {
          for (let i = 0; i < 190; i++) {
            const onEdge = i % 2 === 0;
            const px = onEdge ? (rand() > 0.5 ? rand() * 18 * u : cw - rand() * 18 * u) : rand() * cw;
            const py = onEdge ? rand() * ch : (rand() > 0.5 ? rand() * (topY + 8 * u) : ch - rand() * 18 * u);
            const col = i % 3 === 0 ? acc : i % 3 === 1 ? acc2 : shiftHexLum(acc, 45);
            octx.fillStyle = withAlpha(col, 0.78);
            octx.beginPath(); octx.arc(px, py, (1.4 + rand() * 1.4) * u, 0, Math.PI * 2); octx.fill();
          }
        } else {
          for (let i = 0; i < 54; i++) {
            const side = i % 4;
            const px = side === 0 ? rand() * cw : side === 1 ? cw - 4 * u - rand() * 12 * u : side === 2 ? rand() * cw : 4 * u + rand() * 12 * u;
            const py = side === 0 ? 4 * u + rand() * (topY + 4 * u) : side === 1 ? rand() * ch : side === 2 ? ch - 4 * u - rand() * 14 * u : rand() * ch;
            const ang = side === 0 || side === 2 ? (rand() - 0.5) * 0.45 : Math.PI * 0.5 + (rand() - 0.5) * 0.45;
            const col = i % 3 === 0 ? acc : i % 3 === 1 ? acc2 : shiftHexLum(acc, 38);
            drawImpastoDaub(octx, px, py, (11 + rand() * 12) * u, (3.2 + rand() * 2.5) * u, ang, col, shiftHexLum(col, 52), shiftHexLum(col, -42), rand);
          }
        }

        // Main crisp painterly oil-gallery UI card centered inside the impasto frame
        const cx = 13 * u;
        const cy = topY + 2 * u;
        const cwCard = cw - 26 * u;
        const chCard = ch - cy - (isCompactSplit ? 22 * u : 10 * u);

        octx.fillStyle = withAlpha(surface, isLight ? 0.93 : 0.89);
        octx.fillRect(cx, cy, cwCard, chCard);
        drawSketchHatch(octx, cx, cy, cwCard, chCard, withAlpha(acc, 0.78), rand, { passes: 2, jitter: 0.7, lineWidth: 1.5 * u, overshoot: 1.0 });

        // Thick sculpted 3D impasto header accent strokes along top bar of card!
        for (let k = 0; k < 6; k++) {
          const dx = cx + 10 * u + k * ((cwCard - 20 * u) / 5);
          const col = k % 2 === 0 ? acc : acc2;
          drawImpastoDaub(octx, dx, cy + 5.5 * u, 22 * u, 4.4 * u, (rand() - 0.5) * 0.08, col, shiftHexLum(col, 54), shiftHexLum(col, -42), rand);
        }

        // Crisp readable UI headline + bold metric + painted impasto progress bar
        octx.fillStyle = textCol;
        octx.font = `800 ${Math.round(13.2 * u)}px "Georgia", "Songti SC", serif`;
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText(Array.from(caption).slice(0, 8).join(''), cx + 10 * u, cy + 23 * u);

        octx.fillStyle = acc;
        octx.font = `900 ${Math.round(11 * u)}px ${fontM}`;
        octx.textAlign = 'right';
        octx.fillText('+94.2%', cx + cwCard - 9 * u, cy + 23.5 * u);

        // Sculpted 3D impasto progress bar (sequence of thick painted oil daubs!)
        const barY = cy + 41 * u;
        octx.fillStyle = withAlpha(textCol, 0.12);
        octx.fillRect(cx + 10 * u, barY - 2.5 * u, cwCard - 20 * u, 5 * u);
        const daubs = 7;
        const fillW = (cwCard - 24 * u) * 0.78;
        for (let d = 0; d < daubs; d++) {
          const dx = cx + 13 * u + (d / daubs) * fillW;
          const col = d < 5 ? acc : acc2;
          drawImpastoDaub(octx, dx, barY, (fillW / daubs) * 1.15, 5.2 * u, (rand() - 0.5) * 0.09, col, shiftHexLum(col, 50), shiftHexLum(col, -40), rand);
        }

        // Bottom gallery brass pill tag + origin
        const tagY = cy + chCard - 13 * u;
        octx.fillStyle = withAlpha(acc, isLight ? 0.16 : 0.25);
        roundRect(octx, cx + 10 * u, tagY - 6.5 * u, 54 * u, 13 * u, 3 * u);
        octx.fill();
        octx.fillStyle = acc;
        octx.font = `800 ${Math.round(6.8 * u)}px ${fontM}`;
        octx.textAlign = 'center';
        octx.fillText('IMPASTO UI', cx + 37 * u, tagY + 0.5);

        octx.fillStyle = mutedCol;
        octx.font = `600 ${Math.round(7.0 * u)}px ${fontM}`;
        octx.textAlign = 'right';
        octx.fillText(Array.from(subLabel).slice(0, 9).join('').toUpperCase(), cx + cwCard - 9 * u, tagY + 0.5);
      }
    }

    // ==================== 4. 罗斯科色域 / 宋徽宗瑞鹤 / 侘寂 / 哈默肖伊：干笔擦色头部 + 极简美术馆 UI 卡 ====================
    else if (effectiveArch === 'rothko-colorfield') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
      // Top scumbled dry-brush Rothko color-field banner band
      const bandY = topY + 2 * u;
      const bandH = safeH * 0.34;
      drawInkWashPool(octx, cw * 0.5, bandY + bandH * 0.5, cw * 0.45, bandH * 0.55, acc, rand, { layers: 4, alpha: 0.48, wetRim: false });
      for (let i = 0; i < 10; i++) {
        const py = bandY + ((i + 0.5) / 10) * bandH;
        drawBristleStroke(octx, [[12 * u, py], [cw - 12 * u, py + (rand() - 0.5) * 2 * u]], (bandH / 10) * 1.9, acc, rand, {
          bristles: 12, dryness: 0.58, inkBleed: 0.36, alpha: 0.52, noTaper: true, samples: 18,
        });
      }

      // Clean calm minimalist museum UI card below the scumbled color field
      const plX = 12 * u;
      const plY = bandY + bandH + 7 * u;
      const plW = cw - 24 * u;
      const plH = ch - plY - (isCompactSplit ? 22 * u : 10 * u);
      octx.fillStyle = withAlpha(surface, isLight ? 0.92 : 0.85);
      octx.fillRect(plX, plY, plW, plH);
      drawSketchHatch(octx, plX, plY, plW, plH, withAlpha(textCol, 0.25), rand, { passes: 1, jitter: 0.5, lineWidth: 0.9 * u, overshoot: 0.8 });

      octx.fillStyle = mutedCol;
      octx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';
      octx.fillText('NO.04 · MINIMAL UI', plX + 9 * u, plY + 11 * u);

      octx.fillStyle = textCol;
      octx.font = `800 ${Math.round(12.5 * u)}px ${fontH}`;
      octx.fillText(Array.from(caption).slice(0, 8).join(''), plX + 9 * u, plY + 26 * u);

      drawBristleStroke(octx, [[plX + 9 * u, plY + plH - 11 * u], [plX + plW * 0.65, plY + plH - 11 * u]], 3.2 * u, acc2, rand, { bristles: 10, dryness: 0.55, inkBleed: 0.25, alpha: 0.75 });
    }

    // ==================== 5. 克林姆特 / 敦煌 / 拜占庭镶嵌金箔：手工贴金肌理 + 浮雕金砖 ====================
    else if (effectiveArch === 'klimt-mosaic-frame') {
      drawLinenCanvas(octx, cw, ch, bg, bg2, rand);
      const bandW = 22 * u;
      const cell = 7.5 * u;
      const cols = Math.max(2, Math.floor(bandW / cell));
      const rows = Math.ceil(ch / cell);
      for (const sideX of [0, cw - bandW]) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const pick = (r * 3 + c) % 4;
            const tileCol = pick === 0 ? acc : pick === 1 ? acc2 : pick === 2 ? '#E8C55B' : surface;
            drawImpastoDaub(octx, sideX + c * cell + cell * 0.5, r * cell + cell * 0.5, cell * 0.88, cell * 0.82, (rand() - 0.5) * 0.14, tileCol, shiftHexLum(tileCol, 45), shiftHexLum(tileCol, -36), rand);
          }
        }
      }
      // Hand-painted golden Byzantine arch medallion
      const archW = Math.min(cw - bandW * 2 - 14 * u, 134 * u);
      const archX = (cw - archW) / 2;
      const archTop = topY + 2 * u;
      const archBot = ch - 10 * u;
      const archR = archW / 2;
      octx.fillStyle = withAlpha(surface, 0.90);
      octx.beginPath();
      octx.arc(cw / 2, archTop + archR, archR, Math.PI, 0);
      octx.lineTo(archX + archW, archBot);
      octx.lineTo(archX, archBot);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = acc;
      octx.lineWidth = 2.4 * u;
      octx.stroke();

      // Tactile gilded pigment spiral & caption
      drawInkWashPool(octx, cw / 2, archTop + archR * 0.58, 16 * u, 16 * u, acc, rand, { layers: 3, alpha: 0.32, wetRim: true });
      octx.fillStyle = textCol;
      octx.font = `800 ${Math.round(13 * u)}px "Didot", "Songti SC", serif`;
      octx.textBaseline = 'middle';
      drawTrackedText(octx, caption, cw / 2, archBot - 28 * u, 1.6 * u, 'center');
      octx.fillStyle = mutedCol;
      octx.font = `600 ${Math.round(6.8 * u)}px ${fontM}`;
      octx.textAlign = 'center';
      octx.fillText(subLabel.slice(0, 12).toUpperCase(), cw / 2, archBot - 11 * u);
    }

    // ==================== 6. 穆夏 / 新艺术石版水彩：石版纸肌理 + 水彩光环晕染 + 蘸水笔藤蔓 ====================
    else if (effectiveArch === 'mucha-arch-poster') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
      const cx = cw / 2;
      const haloCy = topY + safeH * 0.36;
      const haloR = Math.min(safeW * 0.31, safeH * 0.42);
      drawInkWashPool(octx, cx, haloCy, haloR * 1.15, haloR * 1.12, acc, rand, { layers: 4, alpha: 0.24, wetRim: true });
      octx.fillStyle = withAlpha(surface, 0.88);
      octx.beginPath(); octx.arc(cx, haloCy, haloR, 0, Math.PI * 2); octx.fill();
      octx.strokeStyle = acc;
      octx.lineWidth = 2 * u;
      octx.stroke();
      for (const dir of [-1, 1]) {
        const px = cx + dir * (safeW * 0.42);
        drawBristleStroke(octx, [[px, topY + 6 * u], [px - dir * 7 * u, topY + safeH * 0.45], [px + dir * 4 * u, ch - 16 * u]], 2.6 * u, acc2, rand, { bristles: 8, dryness: 0.35, inkBleed: 0.2, alpha: 0.82 });
      }
      octx.fillStyle = textCol;
      octx.font = `800 ${Math.round(12.5 * u)}px "Georgia", "Songti SC", serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(caption, cx, haloCy);
      // Hand-inked watercolor bottom ribbon
      const ribW = safeW * 0.78, ribH = 19 * u, ribX = cx - ribW / 2, ribY = ch - 11 * u - ribH;
      drawInkWashPool(octx, cx, ribY + ribH / 2, ribW * 0.52, ribH * 0.58, acc, rand, { layers: 3, alpha: 0.78, wetRim: true });
      drawSketchHatch(octx, ribX, ribY, ribW, ribH, withAlpha(textCol, 0.55), rand, { passes: 2, jitter: 0.8, lineWidth: 1.1 * u, overshoot: 1.5 });
      octx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      octx.font = `800 ${Math.round(7.8 * u)}px "Georgia", serif`;
      octx.fillText(subLabel.slice(0, 14).toUpperCase(), cx, ribY + ribH / 2 + 0.5);
    }

    // ==================== 7. 巴斯奎特油画棒 / 丢勒多雷铜版排线 / 手绘粗野涂鸦 ====================
    else if (effectiveArch === 'basquiat-neo-brutal') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
      const isEngraving = /dore|durer|beardsley|多雷|丢勒|比亚兹莱|木刻|铜版/.test(String(uiStyle.id || '') + String(uiStyle.name || ''));

      if (isEngraving) {
        // 丢勒 / 多雷 / 比亚兹莱：密集交叉排线铜版雕刻 + 放射刻线神光
        drawSketchHatch(octx, 8 * u, 8 * u, cw - 16 * u, ch - 16 * u, withAlpha(textCol, 0.85), rand, { passes: 2, jitter: 0.8, lineWidth: 1.6 * u, hatch: true, crossHatch: true, hatchSpacing: 4.8 * u, hatchAlpha: 0.24 });
        const cx = cw * 0.5, cy = topY + safeH * 0.48;
        const pw = safeW * 0.78, ph = safeH * 0.52;
        octx.fillStyle = withAlpha(surface, 0.94);
        octx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
        drawSketchHatch(octx, cx - pw / 2, cy - ph / 2, pw, ph, textCol, rand, { passes: 2, jitter: 0.9, lineWidth: 1.8 * u, overshoot: 2.5 });
        octx.fillStyle = textCol;
        octx.font = `900 ${Math.round(13.5 * u)}px "Georgia", "Songti SC", serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(caption, cx, cy - 4 * u);
        octx.fillStyle = mutedCol;
        octx.font = `700 ${Math.round(7.0 * u)}px ${fontM}`;
        octx.fillText('ENGRAVING · ETCH', cx, cy + 13 * u);
      } else {
        // 巴斯奎特 / 奈良美智 / 基思·哈林：手绘双遍抖动墨线 + 油画棒粗笔皇冠 + 飞墨点
        const px = 14 * u, py = topY + 6 * u, pw = safeW - 6 * u, ph = safeH - 12 * u;
        octx.fillStyle = '#0B0B0D';
        octx.fillRect(px + 5 * u, py + 5 * u, pw, ph);
        octx.fillStyle = surface;
        octx.fillRect(px, py, pw, ph);
        drawSketchHatch(octx, px, py, pw, ph, '#0B0B0D', rand, { passes: 2, jitter: 1.4, lineWidth: 2.6 * u, hatch: true, hatchSpacing: 9 * u, hatchAlpha: 0.08, overshoot: 3 });

        // Raw oil-stick 3-point Basquiat crown drawn with dry bristle strokes!
        const crX = px + 14 * u, crY = py + 17 * u;
        drawBristleStroke(octx, [[crX, crY + 6 * u], [crX - 2 * u, crY - 5 * u], [crX + 6 * u, crY + 1 * u], [crX + 12 * u, crY - 8 * u], [crX + 18 * u, crY + 1 * u], [crX + 25 * u, crY - 5 * u], [crX + 22 * u, crY + 6 * u], [crX, crY + 6 * u]], 3.2 * u, acc, rand, { bristles: 10, dryness: 0.58, inkBleed: 0.15, alpha: 0.92, splatter: true });
        // Crossed-out bold stencil word with dry-brush slash
        octx.fillStyle = mutedCol;
        octx.font = `900 ${Math.round(8 * u)}px ${fontM}`;
        octx.textAlign = 'left';
        octx.textBaseline = 'middle';
        octx.fillText('ORIGINAL', crX + 34 * u, crY);
        drawBristleStroke(octx, [[crX + 30 * u, crY + 1 * u], [crX + 86 * u, crY - 1 * u]], 2.8 * u, acc2, rand, { bristles: 8, dryness: 0.52, alpha: 0.9 });

        octx.fillStyle = textCol;
        octx.font = `900 ${Math.round(15 * u)}px ${fontH}`;
        octx.fillText(caption, px + 12 * u, py + ph * 0.56);
        octx.fillStyle = acc;
        octx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
        octx.fillText('★ RAW BRUSH', px + 12 * u, py + ph - 12 * u);
      }
    }

    // ==================== 8. 孔版印刷 Risograph / 蓝晒 / 木刻：棉纸肌理 + 错位双墨浸润 + 胶带手绘卡 ====================
    else if (effectiveArch === 'risograph-zine') {
      drawXuanPaper(octx, cw, ch, bg, bg2, rand, isLight);
      // Misregistered grainy ink-bleed overprint blobs
      drawInkWashPool(octx, cw * 0.28, topY + safeH * 0.42, 28 * u, 26 * u, acc, rand, { layers: 3, alpha: 0.58, wetRim: true });
      drawInkWashPool(octx, cw * 0.34, topY + safeH * 0.47, 28 * u, 26 * u, acc2, rand, { layers: 3, alpha: 0.52, wetRim: true });

      const px = cw * 0.18, py = topY + safeH * 0.18, pw = safeW * 0.76, ph = safeH * 0.66;
      octx.fillStyle = withAlpha(surface, 0.93);
      octx.fillRect(px, py, pw, ph);
      drawSketchHatch(octx, px, py, pw, ph, textCol, rand, { passes: 2, jitter: 1.1, lineWidth: 1.5 * u, hatch: true, hatchSpacing: 7.5 * u, hatchAlpha: 0.08, overshoot: 2 });

      // Translucent masking tape corners
      octx.fillStyle = 'rgba(244,230,182,0.74)';
      octx.save(); octx.translate(px + 6 * u, py + 2 * u); octx.rotate(-0.42); octx.fillRect(-12 * u, -4 * u, 24 * u, 8 * u); octx.restore();
      octx.save(); octx.translate(px + pw - 6 * u, py + 2 * u); octx.rotate(0.38); octx.fillRect(-12 * u, -4 * u, 24 * u, 8 * u); octx.restore();

      octx.font = `900 ${Math.round(14 * u)}px ${fontH}`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';
      octx.fillStyle = withAlpha(acc2, 0.72);
      octx.fillText(caption, px + 12 * u + 2 * u, py + ph * 0.44 + 1.5 * u);
      octx.fillStyle = acc;
      octx.fillText(caption, px + 10 * u, py + ph * 0.42);
      octx.fillStyle = textCol;
      octx.font = `700 ${Math.round(7.2 * u)}px ${fontM}`;
      octx.fillText('RISO · PRINT PASS', px + 10 * u, py + ph - 13 * u);
    }
  });

  if (plate) {
    ctx.drawImage(plate, 0, 0, w, h);
  }

  // ==================== Lightweight 60fps Live Physical Atmosphere Overlay ====================
  ctx.save();
  if (effectiveArch === 'ink-scroll' || effectiveArch === 'ukiyo-cartouche') {
    // Drifting delicate Xuan-paper mountain mist veil + subtle wet-ink breathing aura
    const mistX = Math.sin(t * 0.55) * 14 * u;
    const mg = ctx.createLinearGradient(mistX, h * 0.55, w + mistX, h * 0.88);
    mg.addColorStop(0, 'rgba(255,252,244,0)');
    mg.addColorStop(0.5, isLight ? 'rgba(255,252,244,0.22)' : 'rgba(230,224,205,0.08)');
    mg.addColorStop(1, 'rgba(255,252,244,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, h * 0.52, w, h * 0.36);
  } else if (effectiveArch === 'oil-impasto-frame' || effectiveArch === 'klimt-mosaic-frame') {
    // Subtle gliding museum gallery specular light catching 3D impasto ridges / gold leaf!
    const sx = ((t * 0.22) % 1.4 - 0.2) * w;
    const lg = ctx.createLinearGradient(sx - 28 * u, 0, sx + 28 * u, h);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, effectiveArch === 'klimt-mosaic-frame' ? 'rgba(255,236,158,0.18)' : 'rgba(255,252,240,0.11)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
  return true;
}

// Faithful 1:1 Iconic Game HUD Replica Renderer (for 「游戏风格设计 (80)」)
function renderGameHudReplica(ctx, w, h, t, u, topY, botPad, sidePad, safeW, safeH, isCompactSplit, uiStyle, tk, archetype, caption, subLabel, hasMotif) {
  const isGame = uiStyle.category === '游戏风格设计';
  const id = String(uiStyle.id || '').toLowerCase();
  const isLight = tk.mode === 'light';
  const bg = tk.bg || '#0D1017';
  const bg2 = tk.bg2 || bg;
  const surface = tk.surfaceSolid || tk.surface || '#171C28';
  const acc = tk.accent || '#F59E0B';
  const acc2 = tk.accent2 || acc;
  const textCol = tk.text || '#F8FAFC';
  const mutedCol = tk.textMuted || '#94A3B8';
  const fontH = tk.fontHeading || '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const fontM = tk.fontMono || 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const botLimit = h - (isCompactSplit ? 22 * u : 10 * u);

  // 1. Balatro 小丑牌: Classic CRT green felt + Blue×Red Chips×Mult calc + fanned pixel cards!
  if (/balatro/.test(id)) {
    ctx.fillStyle = '#183C2E';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < h; y += 3 * u) ctx.fillRect(0, y, w, 1);

    // Left dark CRT score sidebar (Chips × Mult)
    const sbX = 8 * u, sbY = topY, sbW = w * 0.44 - 8 * u, sbH = botLimit - sbY;
    ctx.fillStyle = '#1E242B';
    roundRect(ctx, sbX, sbY, sbW, sbH, 6 * u);
    ctx.fill();
    ctx.strokeStyle = '#3C4752';
    ctx.lineWidth = 1.4 * u;
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FLUSH · LV.4', sbX + sbW / 2, sbY + 11 * u);

    const calcY = sbY + 28 * u;
    const boxW = (sbW - 18 * u) / 2;
    ctx.fillStyle = '#0093FF';
    roundRect(ctx, sbX + 5 * u, calcY - 10 * u, boxW, 20 * u, 4 * u);
    ctx.fill();
    ctx.fillStyle = '#FF4B4B';
    roundRect(ctx, sbX + sbW - 5 * u - boxW, calcY - 10 * u, boxW, 20 * u, 4 * u);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(9.5 * u)}px ${fontM}`;
    ctx.fillText('180', sbX + 5 * u + boxW / 2, calcY + 0.5);
    ctx.fillText('24', sbX + sbW - 5 * u - boxW / 2, calcY + 0.5);
    ctx.fillStyle = '#F43F5E';
    ctx.fillText('×', sbX + sbW / 2, calcY);

    // Orange PLAY HAND button
    ctx.fillStyle = '#F97316';
    roundRect(ctx, sbX + 6 * u, sbY + sbH - 22 * u, sbW - 12 * u, 16 * u, 4 * u);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
    ctx.fillText('PLAY HAND', sbX + sbW / 2, sbY + sbH - 14 * u);

    // Right fanned crisp pixel playing cards (A♠ K♥ Q♦)
    const cards = [['A', '♠', '#111827'], ['K', '♥', '#DC2626'], ['Q', '♦', '#DC2626']];
    cards.forEach(([rank, suit, col], idx) => {
      const cx = w * 0.56 + idx * 24 * u;
      const cy = topY + safeH * 0.46 + (idx === 1 ? -5 * u : 2 * u) + Math.sin(t * 2.4 + idx) * 2 * u;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((idx - 1) * 0.14);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, -14 * u + 2 * u, -21 * u + 3 * u, 28 * u, 42 * u, 4 * u);
      ctx.fill();
      ctx.fillStyle = '#FCFBF7';
      roundRect(ctx, -14 * u, -21 * u, 28 * u, 42 * u, 4 * u);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = `900 ${Math.round(10 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.fillText(rank, -10 * u, -12 * u);
      ctx.font = `900 ${Math.round(15 * u)}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(suit, 0, 6 * u);
      ctx.restore();
    });
    return true;
  }

  // 2. Undertale 传说之下: Pure pitch-black + thick 3px white dialog box + red pixel heart + [FIGHT/ACT/ITEM/MERCY]
  if (/undertale/.test(id)) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const bx = 12 * u, by = topY + 2 * u, bw = w - 24 * u, bh = Math.max(44 * u, (botLimit - by) * 0.58);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3 * u;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(10.5 * u)}px ${fontM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('* 你充满了决心。', bx + 10 * u, by + 18 * u);

    // Classic glowing red soul heart inside battle box
    ctx.fillStyle = '#FF0000';
    drawHeart(ctx, bx + bw * 0.5 + Math.sin(t * 2.5) * 8 * u, by + bh * 0.68, 11 * u);
    ctx.fill();

    // 4 iconic orange-bordered bottom buttons: FIGHT / ACT / ITEM / MERCY
    const btns = ['FIGHT', 'ACT', 'ITEM', 'MERCY'];
    const gap = 5 * u;
    const btnW = (bw - gap * 3) / 4;
    const btnY = by + bh + 12 * u;
    const actIdx = Math.floor(t * 1.1) % 4;
    btns.forEach((lbl, i) => {
      const x = bx + i * (btnW + gap);
      const active = i === actIdx;
      ctx.strokeStyle = active ? '#FACC15' : '#F97316';
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(x, btnY, btnW, 18 * u);
      ctx.fillStyle = active ? '#FACC15' : '#F97316';
      ctx.font = `900 ${Math.round(6.8 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.fillText(lbl, x + btnW / 2, btnY + 9.5 * u);
    });
    return true;
  }

  // 3. NieR: Automata YoRHa 尼尔机械纪元: Warm beige parchment + top tabs + dotted rule + stark black menu bar
  if (/nier|yorha/.test(id)) {
    ctx.fillStyle = '#DAD4BB';
    ctx.fillRect(0, 0, w, h);
    // Subtle YoRHa faint grid
    ctx.strokeStyle = 'rgba(78,75,66,0.09)';
    ctx.lineWidth = 0.8;
    for (let x = 0; x < w; x += 14 * u) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }

    // Top YoRHa horizontal tab strip
    const tabs = ['MAP', 'QUEST', 'ITEMS', 'SKILLS'];
    const tY = topY + 2 * u;
    tabs.forEach((tb, i) => {
      const tx = 10 * u + i * 44 * u;
      ctx.fillStyle = i === 1 ? '#454138' : '#C8C1A8';
      ctx.fillRect(tx, tY, 40 * u, 13 * u);
      ctx.fillStyle = i === 1 ? '#DAD4BB' : '#454138';
      ctx.font = `800 ${Math.round(6.8 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tb, tx + 20 * u, tY + 6.8 * u);
    });

    // Signature YoRHa dotted square separator rule (`■ ■ ■ ■`)
    const ruleY = tY + 19 * u;
    ctx.fillStyle = '#454138';
    for (let x = 10 * u; x < w - 10 * u; x += 8 * u) ctx.fillRect(x, ruleY, 3 * u, 3 * u);

    // Left vertical menu list with stark solid-black active row
    const items = ['◆ 状态 STATUS', '◇ 武器 WEAPON', '◇ 芯片 CHIPS'];
    const actRow = Math.floor(t * 0.9) % 3;
    const mW = w * 0.56;
    items.forEach((it, i) => {
      const ry = ruleY + 10 * u + i * 20 * u;
      const isAct = i === actRow;
      ctx.fillStyle = isAct ? '#454138' : 'rgba(69,65,56,0.12)';
      ctx.fillRect(10 * u, ry, mW, 15 * u);
      ctx.fillStyle = isAct ? '#DAD4BB' : '#454138';
      ctx.font = `700 ${Math.round(7.6 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.fillText(it, 16 * u, ry + 8 * u);
    });

    // Right YoRHa unit card (`2B · LV.48`)
    const rx = 16 * u + mW, rw = w - rx - 10 * u;
    ctx.fillStyle = 'rgba(255,252,240,0.52)';
    ctx.fillRect(rx, ruleY + 10 * u, rw, 55 * u);
    ctx.fillStyle = '#454138';
    ctx.fillRect(rx, ruleY + 10 * u, rw, 12 * u);
    ctx.fillStyle = '#DAD4BB';
    ctx.font = `800 ${Math.round(6.8 * u)}px ${fontM}`;
    ctx.fillText('UNIT 2B', rx + 5 * u, ruleY + 16 * u);
    ctx.fillStyle = '#454138';
    ctx.font = `900 ${Math.round(11 * u)}px ${fontM}`;
    ctx.fillText('LV.48', rx + 5 * u, ruleY + 34 * u);
    ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
    ctx.fillText('HP 2480', rx + 5 * u, ruleY + 51 * u);
    return true;
  }

  if (!isGame) return false;

  // 4. Faithful 1:1 Octopath Traveler HD-2D Battle HUD (Left gilded command menu + Top BP ♦♦♦♦ + Right HP/SP status!)
  if (archetype === 'octopath-rpg-plaque' && !hasMotif('stardew-wood', /stardew|星露谷/)) {
    const bgG = ctx.createLinearGradient(0, 0, 0, h);
    bgG.addColorStop(0, bg);
    bgG.addColorStop(1, bg2);
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, w, h);

    // Top-right glowing 4 BP amber boost diamonds (`BP ♦ ♦ ♦ ♦`)
    const litBp = 1 + (Math.floor(t * 1.4) % 4);
    ctx.fillStyle = acc;
    ctx.font = `800 ${Math.round(7.4 * u)}px ${fontM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('BP', w * 0.54, topY + 7 * u);
    for (let i = 0; i < 4; i++) {
      const dx = w * 0.65 + i * 12 * u;
      const dy = topY + 7 * u;
      ctx.save();
      if (i < litBp) { ctx.shadowColor = acc; ctx.shadowBlur = 7 * u; }
      ctx.fillStyle = i < litBp ? acc : withAlpha(mutedCol, 0.28);
      ctx.beginPath();
      ctx.moveTo(dx, dy - 4.5 * u); ctx.lineTo(dx + 4 * u, dy); ctx.lineTo(dx, dy + 4.5 * u); ctx.lineTo(dx - 4 * u, dy); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Left dark-walnut gilded filigree Command Box (`▶ 攻击 / 技能 / 道具 / 防御`)
    const lx = 10 * u, ly = topY + 18 * u, lw = w * 0.44, lh = botLimit - ly;
    ctx.fillStyle = withAlpha(surface, 0.94);
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = acc;
    ctx.lineWidth = 1.8 * u;
    ctx.strokeRect(lx, ly, lw, lh);
    ctx.strokeStyle = withAlpha(acc, 0.5);
    ctx.lineWidth = 0.8 * u;
    ctx.strokeRect(lx + 3 * u, ly + 3 * u, lw - 6 * u, lh - 6 * u);

    const cmds = ['攻击', '技能', '道具', '防御'];
    const actCmd = Math.floor(t * 1.1) % 4;
    const rowH = (lh - 10 * u) / 4;
    cmds.forEach((cmd, i) => {
      const ry = ly + 5 * u + i * rowH + rowH / 2;
      if (i === actCmd) {
        ctx.fillStyle = withAlpha(acc, 0.22);
        ctx.fillRect(lx + 4 * u, ry - rowH * 0.42, lw - 8 * u, rowH * 0.84);
      }
      ctx.fillStyle = i === actCmd ? acc : textCol;
      ctx.font = `${i === actCmd ? 800 : 600} ${Math.round(8.2 * u)}px "Songti SC", serif`;
      ctx.textAlign = 'left';
      ctx.fillText((i === actCmd ? '▶ ' : '   ') + cmd, lx + 7 * u, ry);
    });

    // Right Party Status Plaque (`HP 2840 / SP 165` green & blue pixel gauges)
    const rx = lx + lw + 8 * u, ry = topY + 18 * u, rw = w - rx - 10 * u, rh = botLimit - ry;
    ctx.fillStyle = withAlpha(surface, 0.90);
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = withAlpha(acc, 0.85);
    ctx.lineWidth = 1.4 * u;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.fillStyle = textCol;
    ctx.font = `800 ${Math.round(8.8 * u)}px "Songti SC", serif`;
    ctx.fillText(Array.from(caption).slice(0, 6).join(''), rx + 7 * u, ry + 13 * u);

    const drawGauge = (gy, lbl, val, pct, col) => {
      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(6.6 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.fillText(lbl, rx + 7 * u, gy);
      ctx.textAlign = 'right';
      ctx.fillStyle = textCol;
      ctx.fillText(val, rx + rw - 7 * u, gy);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(rx + 7 * u, gy + 5 * u, rw - 14 * u, 5 * u);
      ctx.fillStyle = col;
      ctx.fillRect(rx + 8 * u, gy + 6 * u, (rw - 16 * u) * pct, 3 * u);
    };
    drawGauge(ry + rh * 0.44, 'HP', '2840', 0.82, '#22C55E');
    drawGauge(ry + rh * 0.76, 'SP', '165', 0.64, '#38BDF8');
    return true;
  }

  // 5. Faithful 1:1 Persona 5 Battle/Dialogue HUD (Ransom header + PlayStation prompts + bottom jagged speech box)
  if (archetype === 'persona-jagged-ui' && !hasMotif('valorant-slash', /valorant|无畏契约/)) {
    ctx.fillStyle = '#0B0B0F';
    ctx.fillRect(0, 0, w, h);
    // Crimson radial burst rays
    ctx.save();
    ctx.translate(w * 0.78, h * 0.45);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t * 0.16;
      ctx.fillStyle = i % 2 === 0 ? withAlpha(acc, 0.34) : 'rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * w, Math.sin(a) * w); ctx.lineTo(Math.cos(a + 0.18) * w, Math.sin(a + 0.18) * w); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Top-left ransom-note cutout tiles (`TAKEHEART`)
    const chars = Array.from(caption.replace(/\s+/g, '')).slice(0, 8);
    const step = Math.min(16 * u, (w * 0.64) / Math.max(1, chars.length));
    chars.forEach((ch, idx) => {
      ctx.save();
      ctx.translate(14 * u + idx * step, topY + 12 * u + (idx % 2 === 0 ? -2 * u : 2 * u));
      ctx.rotate((idx % 2 === 0 ? -1 : 1) * 0.12);
      ctx.fillStyle = idx % 3 === 1 ? acc : '#FFFFFF';
      ctx.fillRect(-step * 0.46, -9 * u, step * 0.92, 18 * u);
      ctx.fillStyle = idx % 3 === 1 ? '#FFFFFF' : '#0B0B0F';
      ctx.font = `900 ${Math.round(9.5 * u)}px ${fontH}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 0.5);
      ctx.restore();
    });

    // Angled PlayStation battle command prompts on right (`✕ 攻击` `△ 技能`)
    [['✕', '攻击', acc], ['△', '技能', '#FFFFFF']].forEach(([sym, lbl, bgC], idx) => {
      ctx.save();
      ctx.translate(w - 42 * u, topY + 34 * u + idx * 19 * u);
      ctx.rotate(-0.08);
      ctx.fillStyle = bgC;
      ctx.fillRect(-30 * u, -7 * u, 60 * u, 14 * u);
      ctx.fillStyle = bgC === '#FFFFFF' ? '#0B0B0F' : '#FFFFFF';
      ctx.font = `900 ${Math.round(7.8 * u)}px ${fontH}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${sym} ${lbl}`, 0, 0.5);
      ctx.restore();
    });

    // Bottom jagged black-and-white Persona dialogue box
    const dy = botLimit - 34 * u;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(12 * u, dy + 4 * u); ctx.lineTo(w - 10 * u, dy - 2 * u); ctx.lineTo(w - 14 * u, botLimit + 2 * u); ctx.lineTo(8 * u, botLimit);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0B0B0F';
    ctx.beginPath();
    ctx.moveTo(15 * u, dy + 6 * u); ctx.lineTo(w - 14 * u, dy + 1 * u); ctx.lineTo(w - 18 * u, botLimit - 2 * u); ctx.lineTo(12 * u, botLimit - 3 * u);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(8.2 * u)}px ${fontH}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHOWTIME · 偷走你的心！', 22 * u, dy + 18 * u);
    return true;
  }

  // 6. Faithful 1:1 Zelda BotW / TotK HUD (Top-left red hearts + Bottom-left stamina ring/Zonai cells + Right frosted item card!)
  if (archetype === 'zelda-sheikah-slate') {
    const bgG = ctx.createLinearGradient(0, 0, w, h);
    bgG.addColorStop(0, bg);
    bgG.addColorStop(1, bg2);
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, w, h);

    // Top-left crisp red heart containers (`♥♥♥♥♥`)
    for (let i = 0; i < 5; i++) {
      const hx = 14 * u + i * 12 * u;
      const hy = topY + 6 * u;
      ctx.fillStyle = i < 4 ? '#EF4444' : withAlpha('#EF4444', 0.4);
      drawHeart(ctx, hx, hy, 8.5 * u);
      ctx.fill();
    }

    // Bottom-left Stamina Ring (BotW) OR stacked green Zonai battery cells (TotK)
    const isTotk = hasMotif('zonai', /totk|王国之泪|佐纳乌/);
    if (isTotk) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = c < 3 ? '#22C55E' : 'rgba(255,255,255,0.22)';
        roundRect(ctx, 14 * u + c * 10 * u, botLimit - 22 * u, 7.5 * u, 16 * u, 2 * u);
        ctx.fill();
      }
    } else {
      const sx = 28 * u, sy = botLimit - 22 * u, sr = 14 * u;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#4ADE80';
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(sx, sy, sr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.55); ctx.stroke();
    }

    // Right frosted Sheikah / Zonai rune item card
    const cx = w * 0.42, cy = topY + 18 * u, cwCard = w - cx - 10 * u, chCard = botLimit - cy;
    ctx.fillStyle = withAlpha(surface, isLight ? 0.88 : 0.82);
    drawChamferRect(ctx, cx, cy, cwCard, chCard, 9 * u, false);
    ctx.fill();
    ctx.strokeStyle = acc;
    ctx.lineWidth = 1.6 * u;
    ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.font = `800 ${Math.round(10.5 * u)}px "Songti SC", serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(Array.from(caption).slice(0, 6).join(''), cx + 10 * u, cy + chCard * 0.36);
    ctx.fillStyle = acc;
    ctx.font = `800 ${Math.round(8.2 * u)}px ${fontM}`;
    ctx.fillText('⚔ 42 · MASTER', cx + 10 * u, cy + chCard * 0.68);
    return true;
  }

  // 7. Faithful 1:1 Soulsborne / Black Myth Wukong HUD (Top-left HP/MP/Stamina bars + Lower-third Boss name & crimson Boss bar!)
  if (archetype === 'souls-epic-banner') {
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, 6 * u, w * 0.5, h * 0.5, w * 0.72);
    vg.addColorStop(0, bg2);
    vg.addColorStop(1, bg);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // Top-left thin player HP (crimson) / MP (cerulean) / Stamina (emerald) gauges
    const bars = [
      ['#DC2626', 0.86],
      ['#2563EB', 0.68],
      ['#16A34A', 0.76],
    ];
    bars.forEach(([col, pct], idx) => {
      const bx = 12 * u, by = topY + 2 * u + idx * 8.5 * u, bw = w * 0.52;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bx, by, bw, 4.8 * u);
      ctx.fillStyle = col;
      ctx.fillRect(bx + 1, by + 1, (bw - 2) * pct, 2.8 * u);
      ctx.strokeStyle = withAlpha(acc, 0.55);
      ctx.lineWidth = 0.8 * u;
      ctx.strokeRect(bx, by, bw, 4.8 * u);
    });

    // Lower-third full-width Boss Name + Razor-thin gilded rules + Crimson Boss HP bar
    const bossY = botLimit - 34 * u;
    ctx.fillStyle = acc;
    ctx.font = `700 ${Math.round(12.5 * u)}px "Songti SC", "Georgia", serif`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, Array.from(caption).slice(0, 10).join(''), w / 2, bossY, 2.8 * u, 'center');

    const hpW = w - 28 * u, hpX = 14 * u, hpY = bossY + 14 * u;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(hpX, hpY, hpW, 6 * u);
    const bossPct = 0.42 + 0.46 * (0.5 + 0.5 * Math.cos(t * 1.1));
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(hpX + 1, hpY + 1, (hpW - 2) * bossPct, 4 * u);
    ctx.strokeStyle = acc;
    ctx.lineWidth = 1.1 * u;
    ctx.strokeRect(hpX, hpY, hpW, 6 * u);
    return true;
  }

  // 8. Faithful 1:1 Cyberpunk 2077 45° Chamfered HUD (Top-left HP+RAM + Top-right yellow quest + Bottom-right ammo!)
  if (archetype === 'cyber-chamfer-hud') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < h; y += 3.5 * u) ctx.fillRect(0, y, w, 1);

    // Top-left red-cyan HP bar + segmented cyan RAM slots
    const hx = 10 * u, hy = topY + 2 * u, hw = w * 0.48;
    ctx.fillStyle = '#FF2A5F';
    ctx.fillRect(hx, hy, hw * 0.84, 7 * u);
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 1.1 * u;
    ctx.strokeRect(hx, hy, hw, 7 * u);
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = r < 4 ? '#00F0FF' : 'rgba(0,240,255,0.22)';
      ctx.fillRect(hx + r * 9 * u, hy + 11 * u, 6.5 * u, 4.5 * u);
    }

    // Top-right yellow angled mission tracker
    ctx.fillStyle = '#FCEE0A';
    ctx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('▸ 追踪目标', w - 10 * u, hy + 5 * u);
    ctx.fillStyle = '#00F0FF';
    ctx.font = `700 ${Math.round(6.6 * u)}px ${fontM}`;
    ctx.fillText(Array.from(caption).slice(0, 8).join(''), w - 10 * u, hy + 16 * u);

    // Bottom-right 45° chamfered ammo / quickhack readout (`30 / 120`)
    const aw = w * 0.56, ah = 30 * u, ax = w - 10 * u - aw, ay = botLimit - ah;
    ctx.fillStyle = withAlpha(surface, 0.90);
    drawChamferRect(ctx, ax, ay, aw, ah, 9 * u, true);
    ctx.fill();
    ctx.strokeStyle = acc;
    ctx.lineWidth = 1.5 * u;
    ctx.stroke();

    ctx.font = `900 ${Math.round(13.5 * u)}px ${fontM}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,42,95,0.8)';
    ctx.fillText('30', ax + 11 * u - 1.2 * u, ay + ah * 0.52);
    ctx.fillStyle = '#00F0FF';
    ctx.fillText('30', ax + 11 * u + 1.2 * u, ay + ah * 0.52);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('30', ax + 11 * u, ay + ah * 0.52);
    ctx.fillStyle = mutedCol;
    ctx.font = `700 ${Math.round(8.2 * u)}px ${fontM}`;
    ctx.fillText('/ 120  NET', ax + 34 * u, ay + ah * 0.54);
    return true;
  }

  return false;
}

// Live animated 28-Archetype Structural + Real Physical Brushwork UI Renderer (for 「UI风格与组件 → 视觉皮肤」)
export function renderUiStyleCard(ctx, w, h, rawTime, uiStyle) {
  if (!uiStyle) return;
  const prevStyle = activeUiStyle;
  activeUiStyle = uiStyle;
  activePreviewTime = rawTime || 0;

  const tk = uiStyle.tokens || {};
  const aspect = w / Math.max(1, h);
  const isCompactSplit = aspect < 1.28;
  // Aspect-responsive unit: guarantees w >= 224*u and h >= 156*u so square/split panels NEVER squish or clip text!
  const u = Math.min(w / 224, h / 156);
  const t = rawTime || 0;
  const isLight = tk.mode === 'light';
  const bg = tk.bg || (isLight ? '#F5F5F7' : '#0E111A');
  const bg2 = tk.bg2 || bg;
  const surface = tk.surfaceSolid || tk.surface || (isLight ? '#FFFFFF' : '#181D2B');
  const border = tk.border || (isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.18)');
  const acc = tk.accent || '#0071E3';
  const acc2 = tk.accent2 || acc;
  const textCol = tk.text || (isLight ? '#1D1D1F' : '#F8FAFC');
  const mutedCol = tk.textMuted || (isLight ? '#6E6E73' : '#94A3B8');
  const fontH = tk.fontHeading || '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const fontM = tk.fontMono || 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const caption = pickSpecimenCaption(uiStyle);
  const subLabel = pickSpecimenSub(uiStyle);
  const archetype = resolveUiArchetype(uiStyle);
  const rawMotif = String(uiStyle?.designSpec?.microMotif || '').toLowerCase();
  const sid = String(uiStyle?.id || '').toLowerCase();
  const sname = String(uiStyle?.name || '').toLowerCase();
  const hasMotif = (key, rx) => rawMotif.includes(key) || (rx && (rx.test(sid) || rx.test(sname)));

  // Safe inner composition bounds (keeps top badge/star and split corner pill unobstructed)
  const topY = isCompactSplit ? 24 * u : 32 * u;
  const botPad = isCompactSplit ? 22 * u : 9 * u;
  const sidePad = isCompactSplit ? 10 * u : 14 * u;
  const safeW = w - sidePad * 2;
  const safeH = Math.max(92 * u, h - topY - botPad);

  // Base gradient fill (archetypes that do full-canvas structural art draw their own crisp surface!)
  const paintBaseBg = (withPattern = true) => {
    if (withPattern) {
      activeUiStyle = { ...uiStyle, cardVariant: 'none' };
      drawStageBg(ctx, w, h, acc);
      activeUiStyle = uiStyle;
    } else {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, bg);
      g.addColorStop(1, bg2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  };

  ctx.save();
  if (renderGameHudReplica(ctx, w, h, t, u, topY, botPad, sidePad, safeW, safeH, isCompactSplit, uiStyle, tk, archetype, caption, subLabel, hasMotif)) {
    ctx.restore();
    activeUiStyle = prevStyle;
    return;
  }
  if (renderPhysicalBrushArchetype(ctx, w, h, t, u, topY, botPad, sidePad, safeW, safeH, isCompactSplit, uiStyle, tk, archetype, caption, subLabel, hasMotif)) {
    ctx.restore();
    activeUiStyle = prevStyle;
    return;
  }
  switch (archetype) {
    // 1. 浮世绘题签 + 朱印 + 墨线双框（北斋浪爪远峰 / 广重暮雨拱桥）
    case 'ukiyo-cartouche': {
      paintBaseBg(false);
      // Warm woodblock bokashi horizon gradient
      const skyG = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      skyG.addColorStop(0, bg);
      skyG.addColorStop(0.62, bg2);
      skyG.addColorStop(1, withAlpha(acc2, 0.32));
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, w, h);

      if (hasMotif('rain-bridge', /hiroshige|广重|雨|bridge/)) {
        // 歌川广重：暮色 Bokashi 晕染 + 拱形木桥（太鼓桥）+ 斜织细雨 + 温暖灯笼光
        // Arched wooden bridge silhouette across lower-left
        const brY = h - 22 * u;
        ctx.fillStyle = withAlpha(textCol, 0.85);
        ctx.beginPath();
        ctx.moveTo(8 * u, brY + 6 * u);
        ctx.quadraticCurveTo(w * 0.36, brY - 34 * u, w * 0.68, brY + 8 * u);
        ctx.lineTo(w * 0.68, brY + 15 * u);
        ctx.quadraticCurveTo(w * 0.36, brY - 24 * u, 8 * u, brY + 13 * u);
        ctx.closePath();
        ctx.fill();
        // Bridge pilings & railing posts
        for (let p = 0; p < 5; p++) {
          const px = 22 * u + p * 22 * u;
          ctx.fillRect(px, brY - 12 * u, 3 * u, 28 * u);
        }
        // Warm glowing vermilion bridge lantern
        const lx = w * 0.38, ly = brY - 22 * u;
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 15 * u);
        lg.addColorStop(0, '#FFAE63');
        lg.addColorStop(0.45, withAlpha(acc2, 0.55));
        lg.addColorStop(1, 'rgba(255,140,80,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, ly, 15 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE4A3';
        ctx.beginPath(); ctx.arc(lx, ly, 3 * u, 0, Math.PI * 2); ctx.fill();

        // Fine animated diagonal Hiroshige evening rain streaks
        ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.52)' : 'rgba(226,232,240,0.34)';
        ctx.lineWidth = 0.9 * u;
        const rainShift = (t * 36 * u) % (22 * u);
        for (let i = -2; i < 16; i++) {
          const rx = i * 16 * u - rainShift * 0.5;
          const ry = topY - 12 * u + ((i * 19) % 40) * u + rainShift;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 9 * u, ry + 26 * u);
          ctx.stroke();
        }
      } else {
        // 葛饰北斋：朱红落日 + 积雪富士山 + 神奈川大浪爪沫
        ctx.fillStyle = withAlpha(acc2, 0.85);
        ctx.beginPath();
        ctx.arc(w * 0.62, topY + safeH * 0.26, 17 * u, 0, Math.PI * 2);
        ctx.fill();

        const fujiX = w * 0.50;
        const fujiBaseY = h - 18 * u;
        ctx.fillStyle = withAlpha(acc, 0.82);
        ctx.beginPath();
        ctx.moveTo(fujiX - 42 * u, fujiBaseY);
        ctx.quadraticCurveTo(fujiX - 10 * u, fujiBaseY - 12 * u, fujiX - 5 * u, fujiBaseY - 36 * u);
        ctx.lineTo(fujiX + 5 * u, fujiBaseY - 36 * u);
        ctx.quadraticCurveTo(fujiX + 12 * u, fujiBaseY - 12 * u, fujiX + 44 * u, fujiBaseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FBF7EE';
        ctx.beginPath();
        ctx.moveTo(fujiX - 5 * u, fujiBaseY - 36 * u);
        ctx.lineTo(fujiX + 5 * u, fujiBaseY - 36 * u);
        ctx.lineTo(fujiX + 10 * u, fujiBaseY - 24 * u);
        ctx.lineTo(fujiX + 2 * u, fujiBaseY - 27 * u);
        ctx.lineTo(fujiX - 3 * u, fujiBaseY - 22 * u);
        ctx.lineTo(fujiX - 10 * u, fujiBaseY - 25 * u);
        ctx.closePath();
        ctx.fill();

        const waveShift = Math.sin(t * 1.4) * 3.5 * u;
        for (let layer = 0; layer < 2; layer++) {
          ctx.fillStyle = layer === 0 ? acc : withAlpha(textCol, 0.82);
          ctx.beginPath();
          ctx.moveTo(7 * u, h - 7 * u);
          ctx.lineTo(7 * u, topY + (28 + layer * 20) * u + waveShift);
          ctx.bezierCurveTo(
            w * 0.20, topY + (8 + layer * 18) * u,
            w * 0.42, topY + (24 + layer * 22) * u + waveShift,
            w * 0.48 - layer * 10 * u, topY + (44 + layer * 18) * u
          );
          ctx.quadraticCurveTo(w * 0.34, topY + (40 + layer * 20) * u, w * 0.32, h - 7 * u);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#FCF8EE';
          ctx.lineWidth = 2 * u;
          ctx.beginPath();
          for (let f = 0; f < 5; f++) {
            const fx = w * (0.28 + f * 0.045) - layer * 7 * u;
            const fy = topY + (28 + layer * 20 + f * 3.5) * u + waveShift * 0.6;
            ctx.moveTo(fx, fy);
            ctx.quadraticCurveTo(fx + 5 * u, fy - 4 * u, fx + 7 * u, fy + 2 * u);
          }
          ctx.stroke();
        }
      }

      // Bold sumi-ink double outer print frame
      const fx = 7 * u, fy = 7 * u, fw = w - 14 * u, fh = h - 14 * u;
      ctx.strokeStyle = isLight ? '#182438' : withAlpha(textCol, 0.85);
      ctx.lineWidth = 2.6 * u;
      ctx.strokeRect(fx, fy, fw, fh);
      ctx.lineWidth = 0.9 * u;
      ctx.strokeRect(fx + 3.5 * u, fy + 3.5 * u, fw - 7 * u, fh - 7 * u);

      // Top-right vertical cream/vermilion woodblock title cartouche (y >= topY)
      const cw = 32 * u;
      const ch = Math.min(safeH - 6 * u, 88 * u);
      const cx = w - 16 * u - cw;
      const cy = topY + 2 * u;
      ctx.fillStyle = isLight ? '#FCF8EE' : surface;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = isLight ? '#182438' : acc;
      ctx.lineWidth = 1.8 * u;
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.fillStyle = acc2;
      ctx.fillRect(cx + 2.5 * u, cy + 2.5 * u, cw - 5 * u, 7 * u);

      ctx.fillStyle = isLight ? '#141D2E' : textCol;
      ctx.font = `900 ${Math.round(11 * u)}px ${fontH}`;
      const vertStr = Array.from(caption.replace(/[·\s]/g, '')).slice(0, 4).join('');
      drawVerticalText(ctx, vertStr, cx + cw / 2, cy + 19 * u, 14.5 * u, 4);

      // Carved square vermilion seal stamp (`印`)
      const sealS = 16 * u;
      const sx = cx - sealS - 6 * u;
      const sy = cy + ch - sealS;
      ctx.fillStyle = '#C83E2B';
      roundRect(ctx, sx, sy, sealS, sealS, 2 * u);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,236,0.85)';
      ctx.lineWidth = 1.1 * u;
      ctx.strokeRect(sx + 2 * u, sy + 2 * u, sealS - 4 * u, sealS - 4 * u);
      ctx.fillStyle = '#FFF8EC';
      ctx.font = `900 ${Math.round(9.5 * u)}px "Songti SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('印', sx + sealS / 2, sy + sealS / 2 + 0.5);
      break;
    }

    // 2. 水墨宣纸留白画卷 + 竖排书法题签 + 枯笔分割 + 朱砂方印
    case 'ink-scroll': {
      paintBaseBg(false);
      // 65% breathing xuan-paper negative space + subtle silk brocade left/right strips
      ctx.fillStyle = withAlpha(acc2, isLight ? 0.14 : 0.22);
      ctx.fillRect(0, 0, 8 * u, h);
      ctx.fillRect(w - 8 * u, 0, 8 * u, h);
      ctx.strokeStyle = withAlpha(textCol, 0.18);
      ctx.lineWidth = 0.8 * u;
      ctx.beginPath();
      ctx.moveTo(8 * u, 0); ctx.lineTo(8 * u, h);
      ctx.moveTo(w - 8 * u, 0); ctx.lineTo(w - 8 * u, h);
      ctx.stroke();

      // Micro-motif ink backdrop: Zhang Daqian splashed mineral gold / Wang Ximeng silk peaks / Song celadon crackle / Qi Baishi misty ink
      const drift = Math.sin(t * 0.7) * 5 * u;
      if (hasMotif('mineral-splash', /zhangdaqian|张大千|泼彩/)) {
        // 张大千：浓墨泼彩石青石绿矿彩池 + 流动金箔裂脉
        const pools = [
          [w * 0.28, h * 0.62, 46 * u, acc],
          [w * 0.46, h * 0.74, 38 * u, acc2],
          [w * 0.18, h * 0.80, 32 * u, '#0E7490'],
        ];
        pools.forEach(([px, py, pr, col], idx) => {
          const pg = ctx.createRadialGradient(px + Math.sin(t + idx) * 2 * u, py, 2, px, py, pr);
          pg.addColorStop(0, withAlpha(col, 0.82));
          pg.addColorStop(0.6, withAlpha(col, 0.35));
          pg.addColorStop(1, withAlpha(col, 0));
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        });
        // Shimmering gold-leaf splash veins
        ctx.strokeStyle = withAlpha('#F5C84C', 0.75);
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(18 * u, h * 0.72);
        ctx.bezierCurveTo(w * 0.24, h * 0.56, w * 0.38, h * 0.76, w * 0.56, h * 0.52);
        ctx.stroke();
        for (let g = 0; g < 9; g++) {
          ctx.fillStyle = withAlpha('#FFE082', 0.45 + 0.45 * Math.abs(Math.sin(t * 2 + g)));
          ctx.fillRect(18 * u + g * 12 * u, h * 0.58 + Math.sin(g * 2) * 14 * u, 2.5 * u, 2.5 * u);
        }
      } else if (hasMotif('silk-peaks', /wangximeng|王希孟|千里江山/)) {
        // 王希孟《千里江山图》：绢本赭黄底 + 峭拔层叠石青石绿宋代青绿峰峦
        for (let m = 0; m < 3; m++) {
          const peakBase = h * (0.64 + m * 0.11);
          ctx.fillStyle = m === 0 ? withAlpha(acc2, 0.72) : m === 1 ? withAlpha(acc, 0.82) : withAlpha('#1B4D3E', 0.85);
          ctx.beginPath();
          ctx.moveTo(8 * u, h);
          ctx.lineTo(14 * u, peakBase - 6 * u);
          ctx.lineTo(w * (0.20 + m * 0.05), peakBase - (36 - m * 6) * u);
          ctx.lineTo(w * (0.34 + m * 0.03), peakBase - 12 * u);
          ctx.lineTo(w * (0.48 - m * 0.04), peakBase - (44 - m * 8) * u);
          ctx.lineTo(w * 0.62, peakBase - 10 * u);
          ctx.lineTo(w - 8 * u, peakBase + 4 * u);
          ctx.lineTo(w - 8 * u, h);
          ctx.closePath();
          ctx.fill();
          // Golden silk mist band at mountain foot
          const mistG = ctx.createLinearGradient(0, peakBase - 6 * u, 0, peakBase + 10 * u);
          mistG.addColorStop(0, 'rgba(236,222,190,0)');
          mistG.addColorStop(1, 'rgba(236,222,190,0.45)');
          ctx.fillStyle = mistG;
          ctx.fillRect(8 * u, peakBase - 6 * u, w - 16 * u, 16 * u);
        }
      } else if (hasMotif('celadon', /celadon|porcelain|青花|汝窑|宋瓷/)) {
        // 宋瓷金丝冰裂纹 / 青花回纹瓷边
        ctx.strokeStyle = withAlpha(acc, 0.42);
        ctx.lineWidth = 1.0 * u;
        ctx.beginPath();
        ctx.moveTo(16 * u, topY + 14 * u); ctx.lineTo(w * 0.34, topY + 38 * u); ctx.lineTo(w * 0.22, h - 22 * u);
        ctx.moveTo(w * 0.34, topY + 38 * u); ctx.lineTo(w * 0.56, topY + 52 * u); ctx.lineTo(w * 0.48, h - 14 * u);
        ctx.moveTo(w * 0.22, h - 22 * u); ctx.lineTo(w * 0.48, h - 14 * u);
        ctx.stroke();
        // Delicate corner blue-and-white/celadon fretwork square
        ctx.strokeStyle = withAlpha(acc, 0.72);
        ctx.lineWidth = 1.4 * u;
        ctx.strokeRect(16 * u, h - 28 * u, 16 * u, 16 * u);
        ctx.strokeRect(20 * u, h - 24 * u, 8 * u, 8 * u);
      } else {
        // 齐白石 / 徐悲鸿 / 吴冠中 / 大神：留白宣纸远山 + 写意水墨荷茎墨点
        for (let m = 0; m < 3; m++) {
          const mg = ctx.createLinearGradient(0, h * (0.46 + m * 0.12), 0, h);
          const col = m === 0 ? acc2 : m === 1 ? acc : textCol;
          mg.addColorStop(0, withAlpha(col, 0.18 + m * 0.13));
          mg.addColorStop(1, withAlpha(col, 0.02));
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.moveTo(8 * u, h);
          for (let x = 8 * u; x <= w - 8 * u; x += 6) {
            const nx = x / w;
            const peak = Math.sin(nx * Math.PI * (1.8 + m * 0.6) + m * 1.4 + drift * 0.02) * (18 - m * 4) * u;
            const ridge = Math.cos(nx * Math.PI * 3.1 + m) * 5 * u;
            ctx.lineTo(x, h * (0.64 + m * 0.10) - Math.max(0, peak) + ridge);
          }
          ctx.lineTo(w - 8 * u, h);
          ctx.closePath();
          ctx.fill();
        }
        // Expressive brushwork per Chinese ink master
        if (hasMotif('galloping-brush', /xubeihong|徐悲鸿|奔腾/)) {
          // 徐悲鸿：刚劲飞白狂草焦墨扫弧（奔马鬃毛势）
          for (let b = 0; b < 4; b++) {
            ctx.strokeStyle = withAlpha(textCol, 0.78 - b * 0.14);
            ctx.lineWidth = (4.2 - b * 0.85) * u;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(16 * u, h * (0.78 - b * 0.04));
            ctx.bezierCurveTo(w * 0.24, h * (0.50 + b * 0.03), w * 0.42, h * (0.64 - b * 0.04), w * 0.58, h * (0.44 + b * 0.05));
            ctx.stroke();
          }
        } else if (hasMotif('point-line-plane', /wuguanzhong|吴冠中|点线/)) {
          // 吴冠中：江南白墙黑瓦构成线条 + 灵动彩点（点线面韵律）
          ctx.strokeStyle = withAlpha(textCol, 0.75);
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.moveTo(16 * u, h * 0.66); ctx.bezierCurveTo(w * 0.26, h * 0.48, w * 0.40, h * 0.78, w * 0.58, h * 0.54);
          ctx.stroke();
          const cDots = [[0.22, 0.56, acc], [0.34, 0.62, '#EAB308'], [0.46, 0.58, '#10B981'], [0.30, 0.74, acc], [0.50, 0.68, acc2]];
          cDots.forEach(([dx, dy, col]) => {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(w * dx, h * dy, 3.2 * u, 0, Math.PI * 2); ctx.fill();
          });
        } else {
          // 齐白石：大写意泼墨荷叶与荷茎
          ctx.fillStyle = withAlpha(textCol, 0.72);
          ctx.beginPath();
          ctx.ellipse(w * 0.26, h * 0.60, 17 * u, 9 * u, -0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = withAlpha(textCol, 0.65);
          ctx.lineWidth = 1.6 * u;
          ctx.beginPath();
          ctx.moveTo(w * 0.26, h * 0.64);
          ctx.quadraticCurveTo(w * 0.23, h * 0.80, w * 0.29, h - 10 * u);
          ctx.stroke();
        }
      }

      // Organic dry-brush vertical ink divider
      const divX = w * 0.66;
      for (let s = 0; s < 3; s++) {
        ctx.strokeStyle = withAlpha(textCol, 0.35 - s * 0.09);
        ctx.lineWidth = (1.5 - s * 0.4) * u;
        ctx.beginPath();
        ctx.moveTo(divX + s * 1.1 * u, topY + 6 * u);
        ctx.quadraticCurveTo(divX - 2 * u, topY + safeH * 0.5, divX + 1 * u, h - 18 * u);
        ctx.stroke();
      }

      // Vertical brush calligraphy title column on right
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(14 * u)}px "Songti SC", "STKaiti", serif`;
      drawVerticalText(ctx, caption.replace(/[·\s]/g, ''), w * 0.78, topY + 18 * u, 17.5 * u, 4);

      // Subtitle horizontal note in left breathing space
      ctx.fillStyle = mutedCol;
      ctx.font = `500 ${Math.round(8 * u)}px "Songti SC", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(subLabel, 18 * u, topY + 18 * u);

      // Carved vermilion square seal button (gently breathing)
      const sealS = 19 * u;
      const sx = divX - sealS - 10 * u;
      const sy = topY + safeH * 0.42;
      const pulse = 0.94 + 0.06 * Math.sin(t * 2.2);
      ctx.save();
      ctx.translate(sx + sealS / 2, sy + sealS / 2);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = acc === '#1D1D1F' || !acc ? '#B8332A' : acc;
      roundRect(ctx, -sealS / 2, -sealS / 2, sealS, sealS, 2.5 * u);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,242,0.8)';
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(-sealS / 2 + 2.2 * u, -sealS / 2 + 2.2 * u, sealS - 4.4 * u, sealS - 4.4 * u);
      ctx.fillStyle = pickContrastInk(acc, '#FFF8F0');
      ctx.font = `900 ${Math.round(10 * u)}px "Songti SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('印', 0, 0.5);
      ctx.restore();
      break;
    }

    // 3. 油画厚涂笔触 + 美术馆阶梯画框 + 底部展签铭牌（梵高星夜 / 莫奈睡莲 / 蒙克呐喊 / 明暗聚光 / 莫兰迪静物）
    case 'oil-impasto-frame': {
      paintBaseBg(false);
      if (hasMotif('water-lilies', /monet|莫奈|睡莲/)) {
        // 莫奈《睡莲》：柔和水平水光印象笔触 + 浮水睡莲叶与粉白莲花 + 拱桥轮廓
        for (let i = 0; i < 24; i++) {
          const px = 14 * u + ((i * 29) % Math.max(10, Math.floor(w - 30 * u)));
          const py = topY + 6 * u + ((i * 19) % Math.max(10, Math.floor(safeH * 0.62)));
          ctx.strokeStyle = i % 3 === 0 ? withAlpha(acc, 0.42) : i % 3 === 1 ? withAlpha(acc2, 0.48) : withAlpha('#FFFFFF', 0.35);
          ctx.lineWidth = 3 * u;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px - 8 * u + Math.sin(t + i) * 2 * u, py);
          ctx.lineTo(px + 9 * u + Math.sin(t + i) * 2 * u, py);
          ctx.stroke();
        }
        // Floating lily pads + delicate blossom
        const pads = [[w * 0.28, topY + 34 * u, 15 * u], [w * 0.62, topY + 42 * u, 18 * u], [w * 0.78, topY + 26 * u, 12 * u]];
        pads.forEach(([lx, ly, lr], idx) => {
          ctx.fillStyle = withAlpha(acc2, 0.78);
          ctx.beginPath();
          ctx.ellipse(lx, ly + Math.sin(t * 1.2 + idx) * 1.5 * u, lr, lr * 0.52, 0, 0.25, Math.PI * 2 - 0.15);
          ctx.lineTo(lx, ly);
          ctx.closePath();
          ctx.fill();
          if (idx < 2) {
            ctx.fillStyle = idx === 0 ? '#F9C6D0' : '#FFF7ED';
            ctx.beginPath();
            ctx.arc(lx + 2 * u, ly - 2 * u, 4.2 * u, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      } else if (hasMotif('scream-sky', /munch|蒙克|呐喊/)) {
        // 蒙克《呐喊》：翻涌焦橙血红波浪天空 + 斜向透视峡湾桥栏
        for (let band = 0; band < 4; band++) {
          ctx.strokeStyle = band % 2 === 0 ? withAlpha(acc, 0.78) : withAlpha(acc2, 0.72);
          ctx.lineWidth = 7 * u;
          ctx.beginPath();
          for (let x = 8 * u; x <= w - 8 * u; x += 6) {
            const wy = topY + (8 + band * 11) * u + Math.sin(x * 0.045 + t * 1.4 + band) * 5 * u;
            if (x === 8 * u) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
        // Receding diagonal bridge railings
        ctx.strokeStyle = withAlpha(textCol, 0.65);
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(10 * u, h - 18 * u); ctx.lineTo(w * 0.78, topY + 44 * u);
        ctx.moveTo(10 * u, h - 42 * u); ctx.lineTo(w * 0.78, topY + 34 * u);
        ctx.stroke();
      } else if (hasMotif('chiaroscuro', /rembrandt|vermeer|伦勃朗|维米尔|明暗/)) {
        // 伦勃朗 / 维米尔：斜向巴洛克金色聚光光束 + 珍珠微光
        const beam = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.75);
        beam.addColorStop(0, withAlpha(acc, 0.55));
        beam.addColorStop(0.55, withAlpha(acc, 0.16));
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(10 * u, 10 * u); ctx.lineTo(w * 0.42, 10 * u);
        ctx.lineTo(w * 0.85, h - 20 * u); ctx.lineTo(w * 0.22, h - 20 * u);
        ctx.closePath();
        ctx.fill();
        const pearlX = w * 0.68, pearlY = topY + 32 * u;
        const pg = ctx.createRadialGradient(pearlX - 3 * u, pearlY - 3 * u, 1, pearlX, pearlY, 13 * u);
        pg.addColorStop(0, '#FFFDF7');
        pg.addColorStop(0.55, acc);
        pg.addColorStop(1, withAlpha(acc, 0));
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(pearlX, pearlY, 13 * u, 0, Math.PI * 2); ctx.fill();
      } else if (hasMotif('morandi', /morandi|莫兰迪/)) {
        // 莫兰迪：高级灰低饱和哑光静物瓶罐剪影 + 静谧桌面地平线
        const tableY = h - 48 * u;
        ctx.fillStyle = withAlpha(bg2, 0.85);
        ctx.fillRect(10 * u, tableY, w - 20 * u, 28 * u);
        // 3 serene matte Morandi vases
        ctx.fillStyle = acc;
        roundRect(ctx, w * 0.24, tableY - 36 * u, 20 * u, 38 * u, 8 * u); ctx.fill();
        ctx.fillRect(w * 0.29, tableY - 46 * u, 10 * u, 12 * u);
        ctx.fillStyle = acc2;
        roundRect(ctx, w * 0.44, tableY - 26 * u, 26 * u, 28 * u, 11 * u); ctx.fill();
        ctx.fillStyle = withAlpha(textCol, 0.35);
        roundRect(ctx, w * 0.68, tableY - 42 * u, 16 * u, 44 * u, 5 * u); ctx.fill();
      } else {
        // 梵高《星月夜》：旋涡星云笔触 + 发光圆月 + 深色丝柏轮廓
        const cx1 = w * 0.30, cy1 = topY + safeH * 0.34;
        const cx2 = w * 0.72, cy2 = topY + safeH * 0.28;
        for (let ring = 0; ring < 4; ring++) {
          const rad = (14 + ring * 10) * u;
          ctx.strokeStyle = ring % 2 === 0 ? withAlpha(acc, 0.72 - ring * 0.1) : withAlpha(acc2, 0.62 - ring * 0.08);
          ctx.lineWidth = (4.2 - ring * 0.5) * u;
          ctx.lineCap = 'round';
          for (let k = 0; k < 5; k++) {
            const a0 = t * 0.45 + ring * 0.5 + k * ((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.arc(cx1, cy1, rad, a0, a0 + 0.78);
            ctx.stroke();
          }
        }
        const sg = ctx.createRadialGradient(cx2, cy2, 2, cx2, cy2, 24 * u);
        sg.addColorStop(0, acc);
        sg.addColorStop(0.5, withAlpha(acc2, 0.45));
        sg.addColorStop(1, withAlpha(acc, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx2, cy2, 24 * u, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 16; i++) {
          const px = 18 * u + ((i * 37) % Math.max(10, Math.floor(w - 36 * u)));
          const py = topY + 6 * u + ((i * 23) % Math.max(10, Math.floor(safeH * 0.58)));
          ctx.strokeStyle = i % 3 === 0 ? withAlpha(acc, 0.65) : i % 3 === 1 ? withAlpha(acc2, 0.55) : withAlpha(textCol, 0.25);
          ctx.lineWidth = 3.2 * u;
          ctx.beginPath();
          ctx.moveTo(px - 5 * u, py + Math.sin(t + i) * 1.5 * u);
          ctx.lineTo(px + 6 * u, py - 2 * u + Math.cos(t + i) * 1.5 * u);
          ctx.stroke();
        }
      }

      // Ornate stepped museum gallery bevel frame
      const f = 7 * u;
      ctx.strokeStyle = withAlpha(acc, 0.85);
      ctx.lineWidth = 4.5 * u;
      ctx.strokeRect(f, f, w - f * 2, h - f * 2);
      ctx.strokeStyle = withAlpha(textCol, 0.35);
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(f + 4 * u, f + 4 * u, w - (f + 4 * u) * 2, h - (f + 4 * u) * 2);

      // Museum exhibition plaque strip anchored at bottom
      const pqH = 34 * u;
      const pqX = 18 * u;
      const pqY = h - 13 * u - pqH;
      const pqW = w - 36 * u;
      ctx.fillStyle = withAlpha(surface, isLight ? 0.94 : 0.90);
      roundRect(ctx, pqX, pqY, pqW, pqH, 3 * u);
      ctx.fill();
      ctx.strokeStyle = withAlpha(acc, 0.72);
      ctx.lineWidth = 1.3 * u;
      ctx.stroke();
      // 4 brass corner pins on plaque
      for (const [bx, by] of [[pqX + 4 * u, pqY + 4 * u], [pqX + pqW - 4 * u, pqY + 4 * u], [pqX + 4 * u, pqY + pqH - 4 * u], [pqX + pqW - 4 * u, pqY + pqH - 4 * u]]) {
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(bx, by, 1.3 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(12 * u)}px "Georgia", "Songti SC", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, pqX + 11 * u, pqY + 13 * u);
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(7.5 * u)}px ${fontM}`;
      ctx.fillText(subLabel.toUpperCase(), pqX + 11 * u, pqY + 25 * u);

      // 3 impasto pigment dots on right side of plaque
      [acc, acc2, bg2].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(pqX + pqW - (28 - idx * 9) * u, pqY + pqH / 2, 3.2 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    // 4. 克林姆特 / 敦煌鎏金马赛克镶嵌 + 中央拜占庭金拱徽章
    case 'klimt-mosaic-frame': {
      paintBaseBg(false);
      // Left & right shimmering Byzantine gold-leaf mosaic border bands
      const bandW = 24 * u;
      const cell = 7.5 * u;
      const cols = Math.floor(bandW / cell);
      const rows = Math.ceil(h / cell);
      for (const sideX of [0, w - bandW]) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const shimmer = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + r * 0.7 + c * 1.3));
            const pick = (r * 3 + c) % 4;
            ctx.fillStyle =
              pick === 0 ? withAlpha(acc, 0.78 * shimmer)
              : pick === 1 ? withAlpha(acc2, 0.62)
              : pick === 2 ? withAlpha('#F5D061', 0.65 * shimmer)
              : withAlpha(surface, 0.7);
            ctx.fillRect(sideX + c * cell + 1, r * cell + 1, cell - 2, cell - 2);
            if ((r + c) % 3 === 0) {
              ctx.strokeStyle = withAlpha('#FFF4C2', 0.55);
              ctx.lineWidth = 0.8 * u;
              ctx.strokeRect(sideX + c * cell + 2.2, r * cell + 2.2, cell - 4.4, cell - 4.4);
            }
          }
        }
      }

      // Centered golden Byzantine arch medallion (elongated Jugendstil panel)
      const archW = Math.min(w - bandW * 2 - 22 * u, 134 * u);
      const archX = (w - archW) / 2;
      const archTop = topY + 2 * u;
      const archBot = h - 10 * u;
      const archR = archW / 2;
      const archPath = (inset = 0) => {
        const ax = archX + inset;
        const aw = archW - inset * 2;
        const ar = aw / 2;
        ctx.beginPath();
        ctx.arc(w / 2, archTop + ar + inset * 0.5, ar, Math.PI, 0);
        ctx.lineTo(ax + aw, archBot - inset);
        ctx.lineTo(ax, archBot - inset);
        ctx.closePath();
      };
      ctx.fillStyle = withAlpha(surface, 0.90);
      archPath(0);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.4 * u;
      ctx.stroke();
      ctx.strokeStyle = withAlpha('#FFE89E', 0.75);
      ctx.lineWidth = 0.9 * u;
      archPath(4 * u);
      ctx.stroke();

      // Concentric gold spiral medallion crown inside arch
      const mcY = archTop + archR * 0.56;
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = k === 0 ? acc : withAlpha(acc2, 0.75);
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.arc(w / 2, mcY, (6 + k * 5) * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(w / 2, mcY - 5 * u);
      ctx.lineTo(w / 2 + 4 * u, mcY);
      ctx.lineTo(w / 2, mcY + 5 * u);
      ctx.lineTo(w / 2 - 4 * u, mcY);
      ctx.closePath();
      ctx.fill();

      // Jugendstil centered caption + mosaic divider
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(13.5 * u)}px "Didot", "Songti SC", serif`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, caption, w / 2, archBot - 32 * u, 1.8 * u, 'center');

      // Tiny gold squares divider
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? acc : acc2;
        ctx.fillRect(w / 2 + i * 9 * u - 2 * u, archBot - 19 * u, 4 * u, 4 * u);
      }
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(7 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.fillText(subLabel.toUpperCase(), w / 2, archBot - 9 * u);
      break;
    }

    // 5. 穆夏新艺术运动：圆形花环光环拱门 + 对称曲线藤蔓柱 + 底部飘带横幅
    case 'mucha-arch-poster': {
      paintBaseBg(false);
      const cx = w / 2;
      const haloCy = topY + safeH * 0.36;
      const haloR = Math.min(safeW * 0.30, safeH * 0.44);

      // Radiating botanical halo spokes
      ctx.strokeStyle = withAlpha(acc, 0.32);
      ctx.lineWidth = 0.9 * u;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + t * 0.12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * haloR * 0.55, haloCy + Math.sin(a) * haloR * 0.55);
        ctx.lineTo(cx + Math.cos(a) * haloR * 1.02, haloCy + Math.sin(a) * haloR * 1.02);
        ctx.stroke();
      }

      // Concentric Art Nouveau beaded halo arch
      ctx.fillStyle = withAlpha(surface, 0.92);
      ctx.beginPath();
      ctx.arc(cx, haloCy, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.2 * u;
      ctx.stroke();
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 1.0 * u;
      ctx.beginPath();
      ctx.arc(cx, haloCy, haloR - 5 * u, 0, Math.PI * 2);
      ctx.stroke();

      // Beaded pearls along halo rim
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 - t * 0.1;
        ctx.fillStyle = i % 2 === 0 ? acc : acc2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * (haloR - 2.5 * u), haloCy + Math.sin(a) * (haloR - 2.5 * u), 1.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }

      // Symmetrical curved whiplash vine pillars on left & right
      for (const dir of [-1, 1]) {
        const px = cx + dir * (safeW * 0.43);
        ctx.strokeStyle = acc2;
        ctx.lineWidth = 1.9 * u;
        ctx.beginPath();
        ctx.moveTo(px, topY + 6 * u);
        ctx.bezierCurveTo(px - dir * 10 * u, topY + safeH * 0.35, px + dir * 8 * u, topY + safeH * 0.65, px - dir * 4 * u, h - 14 * u);
        ctx.stroke();
        // Lotus buds along vine
        for (let b = 0; b < 3; b++) {
          const by = topY + (22 + b * 24) * u;
          ctx.fillStyle = b === 1 ? acc : acc2;
          ctx.beginPath();
          ctx.ellipse(px - dir * 3 * u, by, 4.5 * u, 2.5 * u, dir * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Centered monogram / title inside halo
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(13 * u)}px "Georgia", "Songti SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, cx, haloCy - 2 * u);
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(6.8 * u)}px ${fontM}`;
      ctx.fillText('ART NOUVEAU', cx, haloCy + 12 * u);

      // Curved ribbon banner across bottom with pointed swallowtail ends
      const ribW = safeW * 0.78;
      const ribH = 20 * u;
      const ribX = cx - ribW / 2;
      const ribY = h - 12 * u - ribH;
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(ribX - 8 * u, ribY + ribH / 2);
      ctx.lineTo(ribX, ribY);
      ctx.lineTo(ribX + ribW, ribY);
      ctx.lineTo(ribX + ribW + 8 * u, ribY + ribH / 2);
      ctx.lineTo(ribX + ribW, ribY + ribH);
      ctx.lineTo(ribX, ribY + ribH);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = withAlpha(surface, 0.9);
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();
      ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      ctx.font = `800 ${Math.round(8.2 * u)}px "Georgia", serif`;
      ctx.fillText(subLabel.toUpperCase(), cx, ribY + ribH / 2 + 0.5);
      break;
    }

    // 6. 蒙德里安风格派：无浮卡！4.5px 纯黑正交线全屏切分红黄蓝白结构网格
    case 'mondrian-grid-ui': {
      // Fill pure canvas paper white/surface
      ctx.fillStyle = isLight ? '#F8F6F0' : bg;
      ctx.fillRect(0, 0, w, h);

      const lineW = Math.max(3.6, 4.4 * u);
      const pulseShift = Math.sin(t * 1.1) * 3.5 * u;
      const x1 = w * 0.24;
      const x2 = w * 0.72 + pulseShift;
      const y1 = topY + 2 * u;
      const y2 = topY + safeH * 0.62;

      // Pure primary structural cells (NO floating card!)
      ctx.fillStyle = acc; // Primary Red / Accent cell top-right
      ctx.fillRect(x2, y1, w - x2, y2 - y1);

      ctx.fillStyle = acc2; // Primary Blue / Accent2 cell bottom-left
      ctx.fillRect(0, y2, x1, h - y2);

      // Primary Yellow / Gold cell bottom-right
      const yellowCol = isLight ? '#F5C400' : withAlpha(acc, 0.55);
      ctx.fillStyle = yellowCol;
      ctx.fillRect(x2, y2, w - x2, h - y2);

      // Subtle tint in left-middle strip
      ctx.fillStyle = isLight ? '#ECE9DF' : surface;
      ctx.fillRect(0, y1, x1, y2 - y1);

      // Main clean structural content cell (x1..x2, y1..y2)
      ctx.fillStyle = isLight ? '#FFFFFF' : bg2;
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1);

      // Thick 4.5px pitch-black orthogonal lines slicing edge-to-edge
      ctx.fillStyle = '#0D0D0F';
      ctx.fillRect(x1 - lineW / 2, 0, lineW, h);
      ctx.fillRect(x2 - lineW / 2, 0, lineW, h);
      ctx.fillRect(0, y1 - lineW / 2, w, lineW);
      ctx.fillRect(0, y2 - lineW / 2, w, lineW);
      // Secondary split inside bottom center
      const xMid = x1 + (x2 - x1) * 0.56;
      ctx.fillRect(xMid - lineW / 2, y2, lineW, h - y2);

      // Crisp De Stijl typography inside structural white & colored cells
      ctx.fillStyle = isLight ? '#111111' : textCol;
      ctx.font = `900 ${Math.round(15 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, x1 + 10 * u, y1 + (y2 - y1) * 0.40);

      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px ${fontM}`;
      ctx.fillText(subLabel.toUpperCase(), x1 + 10 * u, y1 + (y2 - y1) * 0.72);

      // Index inside red cell & metric inside bottom cells
      ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      ctx.font = `900 ${Math.round(15 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.fillText('01', x2 + (w - x2) / 2, y1 + (y2 - y1) / 2);

      ctx.fillStyle = pickContrastInk(acc2, '#FFFFFF');
      ctx.font = `800 ${Math.round(8.5 * u)}px ${fontM}`;
      ctx.fillText('GRID', x1 / 2, y2 + (h - y2) / 2);

      ctx.fillStyle = isLight ? '#111111' : textCol;
      ctx.fillText('DE STIJL', x1 + (xMid - x1) / 2, y2 + (h - y2) / 2);
      break;
    }

    // 7. 包豪斯几何海报 / 孟菲斯 80s 锯齿波浪糖果几何
    case 'bauhaus-poster': {
      paintBaseBg(false);
      const bob = Math.sin(t * 1.4) * 2.5 * u;

      if (hasMotif('memphis', /memphis|孟菲斯/)) {
        // 孟菲斯 Memphis 80s：黑白棋盘格块 + 彩色锯齿波浪线 + 漂浮三角纸屑 + 粗黑偏移贴纸卡片
        // Checkered mini-grid patch in top-right
        const gx0 = w - 48 * u, gy0 = topY + 2 * u, cs = 7 * u;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 5; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#111111' : '#FFFFFF';
            ctx.fillRect(gx0 + c * cs, gy0 + r * cs, cs, cs);
          }
        }
        // Iconic 80s zig-zag squiggle wave across bottom-left
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3.6 * u;
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const zx = 14 * u + i * 11 * u;
          const zy = h - 22 * u + (i % 2 === 0 ? -6 : 6) * u + bob * 0.4;
          if (i === 0) ctx.moveTo(zx, zy); else ctx.lineTo(zx, zy);
        }
        ctx.stroke();
        // Confetti geometric triangle & pastel circle
        ctx.fillStyle = acc2;
        ctx.beginPath();
        ctx.moveTo(w - 30 * u, h - 14 * u);
        ctx.lineTo(w - 14 * u, h - 42 * u);
        ctx.lineTo(w - 6 * u, h - 14 * u);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 1.8 * u;
        ctx.stroke();

        // Playful tilted Memphis offset sticker card
        const cw = safeW * 0.72, ch = 46 * u, cx = 20 * u, cy = topY + 20 * u;
        ctx.fillStyle = '#111111';
        ctx.fillRect(cx + 5 * u, cy + 5 * u, cw, ch);
        ctx.fillStyle = surface;
        ctx.fillRect(cx, cy, cw, ch);
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 2.6 * u;
        ctx.strokeRect(cx, cy, cw, ch);
        ctx.fillStyle = '#111111';
        ctx.font = `900 ${Math.round(14.5 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption, cx + 10 * u, cy + 18 * u);
        ctx.fillStyle = acc;
        ctx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
        ctx.fillText('▲ MEMPHIS · 1981 ▲', cx + 10 * u, cy + 35 * u);
        break;
      }

      // Vertical accent structural bar on left
      ctx.fillStyle = acc;
      ctx.fillRect(14 * u, topY, 12 * u, safeH);

      // Large translucent primary circle on right
      ctx.fillStyle = withAlpha(acc2, 0.85);
      ctx.beginPath();
      ctx.arc(w * 0.74, topY + safeH * 0.44 + bob, 36 * u, 0, Math.PI * 2);
      ctx.fill();

      // Crisp Bauhaus geometric triangle intersecting circle
      ctx.fillStyle = withAlpha(acc, 0.88);
      ctx.beginPath();
      ctx.moveTo(w * 0.54, h - 14 * u);
      ctx.lineTo(w * 0.72, topY + 14 * u - bob * 0.6);
      ctx.lineTo(w * 0.89, h - 14 * u);
      ctx.closePath();
      ctx.fill();

      // Secondary hollow geometric ring
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.arc(w * 0.74, topY + safeH * 0.44 + bob, 20 * u, 0, Math.PI * 2);
      ctx.stroke();

      // Asymmetric bold geometric headline block on left-center
      ctx.save();
      ctx.translate(34 * u, topY + 20 * u);
      ctx.fillStyle = textCol;
      ctx.font = `900 ${Math.round(7.5 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('01 / 02  FORM FOLLOWS', 0, 0);

      // Horizontal thick black rule
      ctx.fillRect(0, 9 * u, safeW * 0.48, 2.6 * u);

      // Slightly angled / staggered bold geometric display title
      ctx.rotate(-0.045);
      ctx.font = `900 ${Math.round(18 * u)}px ${fontH}`;
      ctx.fillText(caption, 0, 29 * u);
      ctx.restore();

      // Bottom technical index pill
      ctx.fillStyle = surface;
      ctx.fillRect(34 * u, h - 30 * u, 76 * u, 16 * u);
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 1.6 * u;
      ctx.strokeRect(34 * u, h - 30 * u, 76 * u, 16 * u);
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(7.5 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.fillText(subLabel.slice(0, 12).toUpperCase(), 39 * u, h - 22 * u);
      break;
    }

    // 8. 波普 / 无限波点 / 沃霍尔四格丝网印 / 村上隆太阳花 / 漫画网点分镜
    case 'pop-comic-panel': {
      paintBaseBg(false);
      if (hasMotif('infinity-dots', /kusama|草间|波点/)) {
        // 草间弥生：迷幻多尺度波点无限网 + 黑色硬框画廊题签
        const rows = 8, cols = 12;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const dx = (c + 0.5) * (w / cols);
            const dy = (r + 0.5) * (h / rows);
            const dist = Math.hypot(dx - w * 0.5, dy - h * 0.55) / (w * 0.55);
            const rad = (2.2 + (1 - clamp(dist)) * 5.2 + Math.sin(t * 2 + r + c) * 0.7) * u;
            ctx.fillStyle = (r + c) % 3 === 0 ? textCol : acc2;
            ctx.beginPath(); ctx.arc(dx, dy, Math.max(1.5 * u, rad), 0, Math.PI * 2); ctx.fill();
          }
        }
        const pw = safeW * 0.76, ph = 42 * u, px = (w - pw) / 2, py = topY + safeH * 0.5 - ph / 2;
        ctx.fillStyle = '#0B0B0D';
        ctx.fillRect(px + 5 * u, py + 5 * u, pw, ph);
        ctx.fillStyle = surface;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#0B0B0D';
        ctx.lineWidth = 3 * u;
        ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = textCol;
        ctx.font = `900 ${Math.round(14 * u)}px ${fontH}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption, w / 2, py + ph * 0.42);
        ctx.fillStyle = acc;
        ctx.font = `800 ${Math.round(7.4 * u)}px ${fontM}`;
        ctx.fillText('● INFINITY NET ●', w / 2, py + ph * 0.78);
        break;
      }

      if (hasMotif('warhol-quad', /warhol|沃霍尔|丝网/)) {
        // 安迪·沃霍尔：2×2 高反差丝网印刷四色变体格
        const qx = 14 * u, qy = topY + 2 * u, qw = safeW, qh = safeH - 2 * u;
        const hw = qw / 2, hh = qh / 2;
        const quads = [
          [qx, qy, acc, acc2],
          [qx + hw, qy, acc2, '#FACC15'],
          [qx, qy + hh, '#EC4899', '#22D3EE'],
          [qx + hw, qy + hh, '#FACC15', acc],
        ];
        quads.forEach(([x0, y0, bgC, fgC], idx) => {
          ctx.fillStyle = bgC;
          ctx.fillRect(x0, y0, hw, hh);
          // Stylized silkscreen high-contrast pop silhouette inside each cell
          ctx.fillStyle = fgC;
          ctx.beginPath();
          ctx.arc(x0 + hw * 0.5, y0 + hh * 0.44, Math.min(hw, hh) * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0B0B0D';
          ctx.beginPath();
          ctx.arc(x0 + hw * 0.5, y0 + hh * 0.44, Math.min(hw, hh) * 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `900 ${Math.round(7 * u)}px ${fontM}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`0${idx + 1}`, x0 + 5 * u, y0 + 9 * u);
        });
        ctx.strokeStyle = '#0B0B0D';
        ctx.lineWidth = 3 * u;
        ctx.strokeRect(qx, qy, qw, qh);
        ctx.beginPath();
        ctx.moveTo(qx + hw, qy); ctx.lineTo(qx + hw, qy + qh);
        ctx.moveTo(qx, qy + hh); ctx.lineTo(qx + qw, qy + hh);
        ctx.stroke();
        // Centered silkscreen nameplate
        const lw = safeW * 0.62, lh = 20 * u;
        ctx.fillStyle = '#0B0B0D';
        ctx.fillRect(w / 2 - lw / 2, qy + hh - lh / 2, lw, lh);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(10.5 * u)}px ${fontH}`;
        ctx.textAlign = 'center';
        ctx.fillText(caption, w / 2, qy + hh + 0.5);
        break;
      }

      // Default / Lichtenstein Ben-Day halftone comic panel + jagged starburst callout!
      const dotSp = 9 * u;
      ctx.fillStyle = withAlpha(acc2, isLight ? 0.24 : 0.30);
      for (let y = 6; y < h; y += dotSp) {
        for (let x = 6; x < w; x += dotSp) {
          ctx.beginPath();
          ctx.arc(x + ((y / dotSp) % 2) * 4 * u, y, 2.1 * u, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Main comic panel box with thick black outline + solid hard offset shadow
      const px = 14 * u, py = topY + 6 * u, pw = safeW - 14 * u, ph = safeH - 12 * u;
      ctx.fillStyle = '#0D0D10';
      ctx.fillRect(px + 5.5 * u, py + 5.5 * u, pw, ph);
      ctx.fillStyle = surface;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#0D0D10';
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(px, py, pw, ph);

      // Diagonal comic split line inside panel
      const splitX = px + pw * 0.56;
      ctx.fillStyle = withAlpha(acc2, 0.25);
      ctx.beginPath();
      ctx.moveTo(splitX, py);
      ctx.lineTo(px + pw, py);
      ctx.lineTo(px + pw, py + ph);
      ctx.lineTo(splitX - 16 * u, py + ph);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(splitX, py);
      ctx.lineTo(splitX - 16 * u, py + ph);
      ctx.stroke();

      // Jagged 12-point starburst action callout badge popping in upper-right!
      const bx = px + pw * 0.74;
      const by = py + ph * 0.44;
      const burstScale = 0.94 + 0.08 * Math.sin(t * 3.4);
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(burstScale, burstScale);
      ctx.fillStyle = '#0D0D10';
      drawStarPolygon(ctx, 3 * u, 3 * u, 11, 31 * u, 19 * u, t * 0.2);
      ctx.fill();
      ctx.fillStyle = acc;
      drawStarPolygon(ctx, 0, 0, 11, 31 * u, 19 * u, t * 0.2);
      ctx.fill();
      ctx.strokeStyle = '#0D0D10';
      ctx.lineWidth = 2.2 * u;
      ctx.stroke();
      ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      ctx.font = `900 ${Math.round(10 * u)}px "Impact", ${fontH}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('POP!', 0, 0);
      ctx.restore();

      // Comic caption banner on left
      ctx.fillStyle = textCol;
      ctx.font = `900 ${Math.round(14 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, px + 10 * u, py + ph * 0.34);

      // Speech box strip at bottom-left
      const sbW = pw * 0.50, sbH = 19 * u;
      ctx.fillStyle = acc2;
      ctx.fillRect(px + 9 * u, py + ph - sbH - 9 * u, sbW, sbH);
      ctx.strokeStyle = '#0D0D10';
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(px + 9 * u, py + ph - sbH - 9 * u, sbW, sbH);
      ctx.fillStyle = pickContrastInk(acc2, '#111111');
      ctx.font = `900 ${Math.round(7.6 * u)}px ${fontM}`;
      ctx.fillText(subLabel.slice(0, 12).toUpperCase(), px + 14 * u, py + ph - sbH / 2 - 9 * u);
      break;
    }

    // 9. 巴斯奎特 / 新粗野主义：倾斜粗黑框 + 6px 硬偏移投影 + 手绘三尖皇冠 + 划掉涂鸦字 + 亮色贴纸
    case 'basquiat-neo-brutal': {
      paintBaseBg(false);
      // Subtle raw grid sketch lines
      ctx.strokeStyle = withAlpha(textCol, 0.08);
      ctx.lineWidth = 1;
      for (let x = 20 * u; x < w; x += 22 * u) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }

      const cx = w / 2;
      const cy = topY + safeH * 0.52;
      const cw = safeW * 0.86;
      const ch = safeH * 0.78;
      const wobble = Math.sin(t * 2.2) * 0.012;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.032 + wobble);

      // Solid hard 6px black offset shadow
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(-cw / 2 + 6 * u, -ch / 2 + 6 * u, cw, ch);

      // Raw thick-bordered Neo-Brutal card
      ctx.fillStyle = surface;
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = 3.2 * u;
      ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);

      // Hand-drawn 3-point Basquiat crown doodle above headline!
      const crX = -cw / 2 + 14 * u;
      const crY = -ch / 2 + 18 * u;
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.6 * u;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(crX, crY + 8 * u);
      ctx.lineTo(crX - 2 * u, crY - 4 * u);
      ctx.lineTo(crX + 6 * u, crY + 2 * u);
      ctx.lineTo(crX + 12 * u, crY - 7 * u);
      ctx.lineTo(crX + 18 * u, crY + 2 * u);
      ctx.lineTo(crX + 25 * u, crY - 4 * u);
      ctx.lineTo(crX + 23 * u, crY + 8 * u);
      ctx.closePath();
      ctx.stroke();

      // Crossed-out bold stencil word (Basquiat signature!)
      ctx.fillStyle = mutedCol;
      ctx.font = `900 ${Math.round(8.5 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('COPYRIGHT', crX + 34 * u, crY + 2 * u);
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(crX + 32 * u, crY + 2 * u);
      ctx.lineTo(crX + 94 * u, crY + 1 * u);
      ctx.stroke();

      // Bold brutalist display caption
      ctx.fillStyle = textCol;
      ctx.font = `900 ${Math.round(16 * u)}px ${fontH}`;
      ctx.fillText(caption, crX, 6 * u);

      // Bright tilted sticker pill with hard shadow
      const stW = 66 * u, stH = 18 * u;
      const stX = cw / 2 - stW - 10 * u, stY = ch / 2 - stH - 8 * u;
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(stX + 3 * u, stY + 3 * u, stW, stH);
      ctx.fillStyle = acc;
      ctx.fillRect(stX, stY, stW, stH);
      ctx.strokeStyle = '#0B0B0D';
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(stX, stY, stW, stH);
      ctx.fillStyle = pickContrastInk(acc, '#111111');
      ctx.font = `900 ${Math.round(8 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.fillText('★ RAW UI', stX + stW / 2, stY + stH / 2 + 0.5);
      ctx.restore();
      break;
    }

    // 10. 罗斯科色域 / 克莱因 / 杉本博司极简沉思 + 极简美术馆左下角展签
    case 'rothko-colorfield': {
      // Deep calm meditative field
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const isHorizon = /sugimoto|horizon|hopper|ando/.test(String(uiStyle.id || '').toLowerCase());
      const breathe = Math.sin(t * 0.9) * 3 * u;

      if (isHorizon) {
        // Razor-clean Sugimoto sea/sky luminous horizon line
        const hy = h * 0.52;
        const sky = ctx.createLinearGradient(0, 0, 0, hy);
        sky.addColorStop(0, bg);
        sky.addColorStop(1, withAlpha(acc, 0.35));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, hy);

        const sea = ctx.createLinearGradient(0, hy, 0, h);
        sea.addColorStop(0, bg2);
        sea.addColorStop(1, bg);
        ctx.fillStyle = sea;
        ctx.fillRect(0, hy, w, h - hy);

        ctx.strokeStyle = withAlpha(textCol, 0.55);
        ctx.lineWidth = 1.1 * u;
        ctx.beginPath();
        ctx.moveTo(0, hy);
        ctx.lineTo(w, hy);
        ctx.stroke();
      } else {
        // Large feathered floating Rothko luminous color-field bands
        const drawFeatheredBlock = (x, y, bw, bh, col) => {
          ctx.save();
          ctx.shadowColor = col;
          ctx.shadowBlur = 18 * u;
          ctx.fillStyle = withAlpha(col, 0.88);
          roundRect(ctx, x, y, bw, bh, 5 * u);
          ctx.fill();
          ctx.restore();
        };
        drawFeatheredBlock(14 * u, topY + 2 * u + breathe * 0.4, w - 28 * u, safeH * 0.44, acc);
        drawFeatheredBlock(14 * u, topY + safeH * 0.52 - breathe * 0.4, w - 28 * u, safeH * 0.34, acc2);
      }

      // Ultra-minimal museum gallery caption placard at bottom-left
      const plW = Math.min(safeW * 0.68, 128 * u);
      const plH = 30 * u;
      const plX = 14 * u;
      const plY = h - 10 * u - plH;
      ctx.fillStyle = withAlpha(surface, isLight ? 0.92 : 0.82);
      ctx.fillRect(plX, plY, plW, plH);
      ctx.strokeStyle = withAlpha(textCol, 0.22);
      ctx.lineWidth = 0.9 * u;
      ctx.strokeRect(plX, plY, plW, plH);

      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(6.6 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('NO.04 · GALLERY', plX + 8 * u, plY + 9 * u);
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(10.5 * u)}px ${fontH}`;
      ctx.fillText(caption, plX + 8 * u, plY + 21 * u);
      break;
    }

    // 11. 动画电影宽银幕黑边 + 丁达尔光束流云 + 底部番剧字幕 + 胶片时间码
    case 'anime-cinema-hud': {
      // Luminous twilight cinema gradient
      const skyG = ctx.createLinearGradient(0, 0, w, h);
      skyG.addColorStop(0, bg);
      skyG.addColorStop(0.55, bg2);
      skyG.addColorStop(1, withAlpha(acc2, 0.85));
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, w, h);

      // Diagonal volumetric god-rays
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const rx = w * (0.18 + i * 0.26) + Math.sin(t * 0.7 + i) * 6 * u;
        const rg = ctx.createLinearGradient(rx, 0, rx + 40 * u, h);
        rg.addColorStop(0, withAlpha(acc, 0.28));
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 26 * u, 0);
        ctx.lineTo(rx + 68 * u, h);
        ctx.lineTo(rx + 36 * u, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Soft stylized volumetric anime clouds
      const cloudShift = (t * 8 * u) % (w + 60 * u);
      for (let c = 0; c < 3; c++) {
        const cx = ((c * w * 0.42 + cloudShift) % (w + 50 * u)) - 25 * u;
        const cy = topY + (28 + c * 14) * u;
        ctx.fillStyle = withAlpha('#FFFFFF', isLight ? 0.62 : 0.20);
        ctx.beginPath();
        ctx.arc(cx, cy, 16 * u, 0, Math.PI * 2);
        ctx.arc(cx + 15 * u, cy - 4 * u, 13 * u, 0, Math.PI * 2);
        ctx.arc(cx + 28 * u, cy + 2 * u, 11 * u, 0, Math.PI * 2);
        ctx.fill();
      }

      // Widescreen 2.39:1 cinematic letterbox bars
      const barTop = 27 * u;
      const barBot = 20 * u;
      ctx.fillStyle = '#090B10';
      ctx.fillRect(0, 0, w, barTop);
      ctx.fillRect(0, h - barBot, w, barBot);

      // Floating glass REC / timecode pill inside mid-right cinema frame
      const tcW = 68 * u, tcH = 14 * u;
      const tcX = w - 14 * u - tcW, tcY = barTop + 8 * u;
      ctx.fillStyle = 'rgba(10,14,22,0.52)';
      roundRect(ctx, tcX, tcY, tcW, tcH, 7 * u);
      ctx.fill();
      ctx.fillStyle = Math.floor(t * 2) % 2 === 0 ? '#FF453A' : 'rgba(255,69,58,0.35)';
      ctx.beginPath();
      ctx.arc(tcX + 8 * u, tcY + tcH / 2, 2.4 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('24FPS · 01:24', tcX + 14 * u, tcY + tcH / 2 + 0.5);

      // Crisp centered anime subtitle bar above bottom letterbox
      const subY = h - barBot - 18 * u;
      ctx.fillStyle = 'rgba(8,10,16,0.52)';
      roundRect(ctx, w * 0.14, subY - 11 * u, w * 0.72, 22 * u, 4 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(11.5 * u)}px ${fontH}`;
      ctx.textAlign = 'center';
      ctx.fillText(`「${caption}」`, w / 2, subY);

      // Bottom letterbox credit
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = `600 ${Math.round(6.6 * u)}px ${fontM}`;
      ctx.fillText(subLabel.toUpperCase(), w / 2, h - barBot / 2);
      break;
    }

    // 12. 空山基 / Y2K 液态金属镀铬胶囊 + 镜面高光月牙 + 四角星芒
    case 'chrome-y2k-capsule': {
      paintBaseBg(false);
      // Perspective synth/chrome horizon grid lines
      ctx.strokeStyle = withAlpha(acc2, 0.24);
      ctx.lineWidth = 0.9 * u;
      for (let i = 1; i <= 5; i++) {
        const gy = h * 0.58 + i * i * 3.2 * u;
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // Iridescent floating metallic orb top-right
      const orbX = w * 0.78, orbY = topY + 20 * u + Math.sin(t * 1.8) * 3 * u;
      const orbG = ctx.createRadialGradient(orbX - 5 * u, orbY - 5 * u, 2, orbX, orbY, 17 * u);
      orbG.addColorStop(0, '#FFFFFF');
      orbG.addColorStop(0.35, acc2);
      orbG.addColorStop(0.75, '#252B3B');
      orbG.addColorStop(1, acc);
      ctx.fillStyle = orbG;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 16 * u, 0, Math.PI * 2);
      ctx.fill();

      // Main high-gloss liquid metallic silver chrome pill capsule
      const pw = safeW * 0.86;
      const ph = 42 * u;
      const px = (w - pw) / 2;
      const py = topY + safeH * 0.44 - ph / 2;
      const chromeG = ctx.createLinearGradient(px, py, px, py + ph);
      chromeG.addColorStop(0, '#FFFFFF');
      chromeG.addColorStop(0.24, '#D6DCE8');
      chromeG.addColorStop(0.49, '#3A4356');
      chromeG.addColorStop(0.54, '#141924');
      chromeG.addColorStop(0.76, '#CBD5E1');
      chromeG.addColorStop(1, acc2);
      ctx.fillStyle = chromeG;
      roundRect(ctx, px, py, pw, ph, ph / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 1.6 * u;
      ctx.stroke();

      // Bright specular crescent gleam along top curve of capsule
      const gleamX = px + 14 * u + ((t * 36 * u) % (pw - 28 * u));
      ctx.save();
      roundRect(ctx, px, py, pw, ph, ph / 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      roundRect(ctx, px + 10 * u, py + 4 * u, pw - 20 * u, 7 * u, 4 * u);
      ctx.fill();
      const swG = ctx.createLinearGradient(gleamX - 18 * u, py, gleamX + 18 * u, py + ph);
      swG.addColorStop(0, 'rgba(255,255,255,0)');
      swG.addColorStop(0.5, 'rgba(255,255,255,0.55)');
      swG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = swG;
      ctx.fillRect(gleamX - 18 * u, py, 36 * u, ph);
      ctx.restore();

      // Chrome capsule caption
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 4 * u;
      ctx.font = `900 ${Math.round(13.5 * u)}px ${fontH}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, w / 2, py + ph / 2 + 1 * u);
      ctx.shadowColor = 'transparent';

      // Secondary lower chrome micro-pill
      const spW = 86 * u, spH = 16 * u;
      ctx.fillStyle = withAlpha(acc, 0.25);
      roundRect(ctx, (w - spW) / 2, py + ph + 10 * u, spW, spH, 8 * u);
      ctx.fill();
      ctx.strokeStyle = withAlpha('#FFFFFF', 0.65);
      ctx.lineWidth = 1 * u;
      ctx.stroke();
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(7 * u)}px ${fontM}`;
      ctx.fillText('CHROME · Y2K', w / 2, py + ph + 18.5 * u);

      // Animated 4-point Y2K sparkle stars
      const sparkles = [[px + 6 * u, py + 2 * u, 9], [px + pw - 8 * u, py + ph - 2 * u, 11], [w * 0.20, h - 18 * u, 7]];
      sparkles.forEach(([sx, sy, sr], idx) => {
        const sc = 0.72 + 0.32 * Math.sin(t * 3 + idx * 1.8);
        ctx.fillStyle = idx === 1 ? acc : '#FFFFFF';
        drawStarPolygon(ctx, sx, sy, 4, sr * u * sc, sr * 0.22 * u * sc, 0);
        ctx.fill();
      });
      break;
    }

    // 13. 八方旅人 HD-2D 鎏金指令牌 / 星露谷雕花木牌 / 最终幻想水晶蓝框
    case 'octopath-rpg-plaque': {
      paintBaseBg(false);
      if (hasMotif('stardew-wood', /stardew|星露谷|木牌/)) {
        // 星露谷物语：温润橡木板纹理 + 四角铜钉 + 凹陷羊皮纸栏 + 金币与农场体力条
        const px = 14 * u, py = topY + 2 * u, pw = safeW, ph = safeH - 2 * u;
        ctx.fillStyle = '#B8743B';
        roundRect(ctx, px, py, pw, ph, 6 * u);
        ctx.fill();
        ctx.strokeStyle = '#5B3214';
        ctx.lineWidth = 2.6 * u;
        ctx.stroke();
        // Woodgrain horizontal plank lines
        ctx.strokeStyle = 'rgba(91,50,20,0.28)';
        ctx.lineWidth = 1.1 * u;
        for (let y = py + 12 * u; y < py + ph - 6 * u; y += 14 * u) {
          ctx.beginPath(); ctx.moveTo(px + 3 * u, y); ctx.lineTo(px + pw - 3 * u, y); ctx.stroke();
        }
        // Recessed warm cream parchment interior
        const ix = px + 8 * u, iy = py + 8 * u, iw = pw - 16 * u, ih = ph - 16 * u;
        ctx.fillStyle = '#FDECC8';
        roundRect(ctx, ix, iy, iw, ih, 3 * u);
        ctx.fill();
        ctx.strokeStyle = '#8B5022';
        ctx.lineWidth = 1.6 * u;
        ctx.stroke();
        // 4 brass corner nail heads
        for (const [nx, ny] of [[px + 5 * u, py + 5 * u], [px + pw - 5 * u, py + 5 * u], [px + 5 * u, py + ph - 5 * u], [px + pw - 5 * u, py + ph - 5 * u]]) {
          ctx.fillStyle = '#F6C945';
          ctx.beginPath(); ctx.arc(nx, ny, 2.2 * u, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#4A260D';
        ctx.font = `900 ${Math.round(13 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption, ix + 9 * u, iy + 18 * u);
        // Golden coin badge + farmhouse energy gauge
        ctx.fillStyle = '#E69F00';
        ctx.beginPath(); ctx.arc(ix + iw - 42 * u, iy + 18 * u, 5.5 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#78350F';
        ctx.font = `900 ${Math.round(8.2 * u)}px ${fontM}`;
        ctx.fillText('4,280G', ix + iw - 33 * u, iy + 18.5 * u);
        // Energy bar
        const eY = iy + ih - 18 * u, eW = iw - 18 * u;
        ctx.fillStyle = '#D9B98C';
        ctx.fillRect(ix + 9 * u, eY, eW, 9 * u);
        ctx.fillStyle = '#43A047';
        ctx.fillRect(ix + 10 * u, eY + 1, (eW - 2) * (0.72 + 0.18 * Math.sin(t * 1.5)), 7 * u);
        ctx.strokeStyle = '#5B3214';
        ctx.lineWidth = 1.2 * u;
        ctx.strokeRect(ix + 9 * u, eY, eW, 9 * u);
        break;
      }

      // Default Octopath Traveler HD-2D gilded filigree plaque + 4 glowing BP diamonds
      for (let i = 0; i < 6; i++) {
        const bx = (w * (0.12 + i * 0.16) + Math.sin(t + i) * 5 * u);
        const by = (h * 0.22 + ((i * 29) % 70) * u);
        ctx.fillStyle = withAlpha(acc, 0.25);
        ctx.beginPath();
        ctx.arc(bx, by, (2.5 + (i % 3)) * u, 0, Math.PI * 2);
        ctx.fill();
      }

      const px = 14 * u, py = topY + 2 * u, pw = safeW, ph = safeH - 2 * u;
      // Dark walnut / parchment RPG command box
      ctx.fillStyle = withAlpha(surface, 0.94);
      ctx.fillRect(px, py, pw, ph);
      // Double gilded frame
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.1 * u;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = withAlpha(acc, 0.55);
      ctx.lineWidth = 0.9 * u;
      ctx.strokeRect(px + 3.5 * u, py + 3.5 * u, pw - 7 * u, ph - 7 * u);

      // Ornate gilded filigree corner brackets (4 corners)
      const fl = 9 * u;
      ctx.fillStyle = acc;
      for (const [cx, cy, dx, dy] of [
        [px, py, 1, 1],
        [px + pw, py, -1, 1],
        [px, py + ph, 1, -1],
        [px + pw, py + ph, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx * fl, cy);
        ctx.lineTo(cx + dx * fl * 0.45, cy + dy * fl * 0.45);
        ctx.lineTo(cx, cy + dy * fl);
        ctx.closePath();
        ctx.fill();
      }

      // Header command row with blinking golden selection arrow `▶`
      const blink = Math.floor(t * 2.6) % 2 === 0;
      ctx.fillStyle = acc;
      ctx.font = `900 ${Math.round(9.5 * u)}px "Georgia", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(blink ? '▶' : '▷', px + 11 * u, py + 18 * u);
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(12 * u)}px "Georgia", "Songti SC", serif`;
      ctx.fillText(caption, px + 23 * u, py + 18 * u);

      // Horizontal diamond center rule
      const ruleY = py + 32 * u;
      ctx.strokeStyle = withAlpha(acc, 0.65);
      ctx.lineWidth = 1 * u;
      ctx.beginPath();
      ctx.moveTo(px + 10 * u, ruleY);
      ctx.lineTo(px + pw - 10 * u, ruleY);
      ctx.stroke();
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(px + pw / 2, ruleY - 3.5 * u);
      ctx.lineTo(px + pw / 2 + 4 * u, ruleY);
      ctx.lineTo(px + pw / 2, ruleY + 3.5 * u);
      ctx.lineTo(px + pw / 2 - 4 * u, ruleY);
      ctx.closePath();
      ctx.fill();

      // 4 glowing amber BP diamonds (`♦ ♦ ♦ ♦`) pulsing sequentially
      const bpY = ruleY + 17 * u;
      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(7.8 * u)}px ${fontM}`;
      ctx.fillText('BP', px + 12 * u, bpY);
      const litBp = 1 + (Math.floor(t * 1.5) % 4);
      for (let i = 0; i < 4; i++) {
        const dx = px + 34 * u + i * 14 * u;
        const lit = i < litBp;
        ctx.save();
        if (lit) { ctx.shadowColor = acc; ctx.shadowBlur = 7 * u; }
        ctx.fillStyle = lit ? acc : withAlpha(mutedCol, 0.28);
        ctx.beginPath();
        ctx.moveTo(dx, bpY - 5 * u);
        ctx.lineTo(dx + 4.5 * u, bpY);
        ctx.lineTo(dx, bpY + 5 * u);
        ctx.lineTo(dx - 4.5 * u, bpY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Pixel HP / SP gauge bar at bottom
      const hpY = bpY + 17 * u;
      const barW = pw - 44 * u;
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px ${fontM}`;
      ctx.fillText('HP', px + 12 * u, hpY);
      ctx.fillStyle = isLight ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.5)';
      ctx.fillRect(px + 28 * u, hpY - 4 * u, barW, 8 * u);
      const hpPct = 0.62 + 0.30 * (0.5 + 0.5 * Math.sin(t * 1.8));
      ctx.fillStyle = acc2;
      ctx.fillRect(px + 29 * u, hpY - 3 * u, (barW - 2 * u) * hpPct, 6 * u);
      ctx.strokeStyle = withAlpha(acc, 0.75);
      ctx.lineWidth = 1 * u;
      ctx.strokeRect(px + 28 * u, hpY - 4 * u, barW, 8 * u);
      break;
    }

    // 14. 女神异闻录 5 锯齿撕纸勒索信 / 无畏契约战术斜切
    case 'persona-jagged-ui': {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (hasMotif('valorant-slash', /valorant|无畏契约|瓦/)) {
        // 无畏契约：凌厉不对称斜切战术红条 + 超大半透明水印编号 01 + 细角标框
        ctx.fillStyle = withAlpha(textCol, 0.06);
        ctx.font = `900 ${Math.round(74 * u)}px ${fontH}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText('01', w - 10 * u, topY + safeH * 0.56);

        // Razor-sharp diagonal coral slash polygon
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(12 * u, topY + 16 * u);
        ctx.lineTo(w * 0.78, topY + 16 * u);
        ctx.lineTo(w * 0.68, topY + 52 * u);
        ctx.lineTo(12 * u, topY + 52 * u);
        ctx.closePath();
        ctx.fill();

        // Crisp tactical white/dark frame border
        ctx.strokeStyle = withAlpha(textCol, 0.35);
        ctx.lineWidth = 1.2 * u;
        ctx.strokeRect(12 * u, topY + 4 * u, safeW, safeH - 4 * u);
        ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
        ctx.font = `900 ${Math.round(14.5 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.fillText(caption, 22 * u, topY + 34 * u);
        ctx.fillStyle = textCol;
        ctx.font = `800 ${Math.round(7.6 * u)}px ${fontM}`;
        ctx.fillText('▸ AGENT // TACTICAL LOCK', 22 * u, h - 22 * u);
        break;
      }

      // Default Persona 5: Crimson halftone radial rays + jagged white/black torn-paper polygons + ransom-note tiles
      ctx.save();
      ctx.translate(w * 0.75, h * 0.55);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.18;
        ctx.fillStyle = i % 2 === 0 ? withAlpha(acc, 0.35) : withAlpha(acc2, 0.16);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * w * 1.2, Math.sin(a) * w * 1.2);
        ctx.lineTo(Math.cos(a + 0.16) * w * 1.2, Math.sin(a + 0.16) * w * 1.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Skewed dramatic white cutout backing + pitch-black jagged torn-paper polygon
      const jSlide = Math.sin(t * 2.4) * 3 * u;
      const drawJaggedPoly = (ox, oy, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(10 * u + ox, topY + 14 * u + oy);
        ctx.lineTo(w - 14 * u + ox, topY + 2 * u + oy);
        ctx.lineTo(w - 6 * u + ox, topY + 46 * u + oy);
        ctx.lineTo(w - 22 * u + ox, h - 14 * u + oy);
        ctx.lineTo(18 * u + ox, h - 8 * u + oy);
        ctx.lineTo(6 * u + ox, topY + 52 * u + oy);
        ctx.closePath();
        ctx.fill();
      };
      drawJaggedPoly(5 * u + jSlide * 0.4, 4 * u, '#FFFFFF');
      drawJaggedPoly(0, 0, '#0B0B0F');

      // Dynamic 5-point Persona star crest spinning slightly in upper-right
      ctx.save();
      ctx.translate(w - 28 * u, topY + 22 * u);
      ctx.rotate(t * 0.45);
      ctx.fillStyle = acc;
      drawStarPolygon(ctx, 0, 0, 5, 16 * u, 6.5 * u);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6 * u;
      ctx.stroke();
      ctx.restore();

      // Tilted ransom-note cutout title tiles (alternating black-on-white / white-on-red!)
      const chars = Array.from(caption.replace(/\s+/g, '')).slice(0, 9);
      const tileStep = Math.min(21 * u, (safeW - 38 * u) / Math.max(1, chars.length));
      const startX = 18 * u;
      const baseY = topY + safeH * 0.43;
      const tileFontPx = Math.round(Math.min(12.5, Math.max(8.5, tileStep / u * 0.66)) * u);
      const th = Math.min(22 * u, tileStep * 1.15);
      chars.forEach((ch, idx) => {
        ctx.save();
        ctx.translate(startX + idx * tileStep + tileStep * 0.48, baseY + (idx % 2 === 0 ? -3 * u : 3 * u));
        ctx.rotate((idx % 2 === 0 ? -1 : 1) * 0.13);
        const tw = tileStep * 0.92;
        ctx.fillStyle = idx % 3 === 1 ? acc : '#FFFFFF';
        ctx.fillRect(-tw / 2, -th / 2, tw, th);
        ctx.fillStyle = idx % 3 === 1 ? '#FFFFFF' : '#0B0B0F';
        ctx.font = `900 ${tileFontPx}px ${fontH}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, 0, 0.5);
        ctx.restore();
      });

      // Skewed comic action stripe along bottom
      ctx.save();
      ctx.translate(w * 0.46, h - 22 * u);
      ctx.rotate(-0.04);
      ctx.fillStyle = acc;
      ctx.fillRect(-58 * u, -8 * u, 116 * u, 16 * u);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(8 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★ ALL-OUT ATTACK', 0, 0.5);
      ctx.restore();
      break;
    }

    // 15. 旷野之息希卡石板：发光符文八角框 + 左上红心容器 + 右侧发光体力圆环
    case 'zelda-sheikah-slate': {
      paintBaseBg(false);
      // Translucent ancient frosted temple slate
      const sx = 14 * u, sy = topY + 2 * u, sw = safeW, sh = safeH - 2 * u;
      ctx.fillStyle = withAlpha(surface, 0.84);
      drawChamferRect(ctx, sx, sy, sw, sh, 13 * u, false);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.9 * u;
      ctx.stroke();

      // Inner rune hairline octagon + glowing corner diamonds
      ctx.strokeStyle = withAlpha(acc2, 0.65);
      ctx.lineWidth = 0.9 * u;
      drawChamferRect(ctx, sx + 4 * u, sy + 4 * u, sw - 8 * u, sh - 8 * u, 10 * u, false);
      ctx.stroke();

      if (hasMotif('zonai', /totk|王国之泪|佐纳乌/)) {
        // 王国之泪佐纳乌古文明：同心旋转青铜翡翠齿轮环 + 佐纳乌三角浮雕
        const gx = sx + sw - 30 * u, gy = sy + sh * 0.50, gr = 20 * u;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(t * 0.45);
        ctx.strokeStyle = acc;
        ctx.lineWidth = 2.2 * u;
        ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.fillStyle = acc;
          ctx.fillRect(Math.cos(a) * (gr - 2 * u) - 2.5 * u, Math.sin(a) * (gr - 2 * u) - 2.5 * u, 5 * u, 5 * u);
        }
        ctx.strokeStyle = acc2;
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath();
        ctx.moveTo(0, -10 * u); ctx.lineTo(9 * u, 6 * u); ctx.lineTo(-9 * u, 6 * u); ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Top-left heart containers (`♥ ♥ ♥`) neatly inside slate
      const heartPulse = 1 + 0.12 * Math.sin(t * 3.2);
      for (let i = 0; i < 4; i++) {
        const hx = sx + 17 * u + i * 14 * u;
        const hy = sy + 17 * u;
        ctx.save();
        ctx.translate(hx, hy);
        if (i === 3) ctx.scale(heartPulse, heartPulse);
        ctx.fillStyle = i < 3 ? '#F43F5E' : withAlpha('#F43F5E', 0.45);
        drawHeart(ctx, 0, 0, 10 * u);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 0.8 * u;
        ctx.stroke();
        ctx.restore();
      }

      // Circular glowing green/cyan stamina wheel on the right
      const stX = sx + sw - 26 * u;
      const stY = sy + sh * 0.50;
      const stR = 16 * u;
      const stamPct = 0.35 + 0.62 * (0.5 + 0.5 * Math.sin(t * 1.4));
      ctx.strokeStyle = withAlpha(mutedCol, 0.25);
      ctx.lineWidth = 4.5 * u;
      ctx.beginPath();
      ctx.arc(stX, stY, stR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.shadowColor = acc2;
      ctx.shadowBlur = 8 * u;
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 4.5 * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(stX, stY, stR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * stamPct);
      ctx.stroke();
      ctx.restore();

      // Center Sheikah eye sigil dot
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(stX, stY, 3.2 * u, 0, Math.PI * 2);
      ctx.fill();

      // Ancient serif caption + rune divider on left
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(13 * u)}px "Georgia", "Songti SC", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, sx + 13 * u, sy + sh * 0.56);

      ctx.fillStyle = acc;
      ctx.font = `600 ${Math.round(7.2 * u)}px ${fontM}`;
      ctx.fillText('◈ ' + subLabel.slice(0, 14).toUpperCase(), sx + 13 * u, sy + sh * 0.78);
      break;
    }

    // 16. 赛博朋克 / 明日方舟：45° 切角战术 HUD + 红青色散故障标题 + 斜纹警戒条 + 分段血条/RAM
    case 'cyber-chamfer-hud': {
      paintBaseBg(false);
      // Subtle scanlines
      ctx.fillStyle = isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.03)';
      for (let y = 0; y < h; y += 3.5 * u) ctx.fillRect(0, y, w, 1);

      const hx = 14 * u, hy = topY + 2 * u, hw = safeW, hh = safeH - 2 * u;
      // 45° chamfered tactical HUD container
      ctx.fillStyle = withAlpha(surface, 0.90);
      drawChamferRect(ctx, hx, hy, hw, hh, 14 * u, true);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.9 * u;
      ctx.stroke();

      // Corner targeting L-reticles
      const L = 9 * u;
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(hx - 3 * u, hy + L); ctx.lineTo(hx - 3 * u, hy - 2 * u); ctx.lineTo(hx + L, hy - 2 * u);
      ctx.moveTo(hx + hw - L, hy + hh + 2 * u); ctx.lineTo(hx + hw + 3 * u, hy + hh + 2 * u); ctx.lineTo(hx + hw + 3 * u, hy + hh - L);
      ctx.stroke();

      // Top telemetry row `[SYS.OK]`
      ctx.fillStyle = acc2;
      ctx.font = `800 ${Math.round(7.2 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('[SYS.OK] // RAM 94%', hx + 13 * u, hy + 13 * u);

      // Red / Cyan chromatic aberration double-offset glitch headline!
      const glitch = Math.sin(t * 9) > 0.75 ? 2.4 * u : 1.3 * u;
      const ty = hy + hh * 0.44;
      ctx.font = `900 ${Math.round(15.5 * u)}px ${fontH}`;
      ctx.fillStyle = 'rgba(255,42,109,0.82)';
      ctx.fillText(caption, hx + 13 * u - glitch, ty);
      ctx.fillStyle = 'rgba(0,240,255,0.82)';
      ctx.fillText(caption, hx + 13 * u + glitch, ty);
      ctx.fillStyle = textCol;
      ctx.fillText(caption, hx + 13 * u, ty);

      // Segmented tactical health / RAM tick bars
      const segs = 12;
      const filled = 7 + Math.floor((Math.sin(t * 2) * 0.5 + 0.5) * 5);
      const segW = (hw - 28 * u) / segs;
      const barY = hy + hh * 0.65;
      for (let i = 0; i < segs; i++) {
        ctx.fillStyle = i < filled ? (i > 9 ? acc2 : acc) : withAlpha(mutedCol, 0.22);
        ctx.fillRect(hx + 13 * u + i * segW, barY, segW - 2.5 * u, 7.5 * u);
      }

      // Diagonal warning hazard stripes along bottom edge
      const hazH = 9 * u;
      const hazY = hy + hh - hazH - 5 * u;
      ctx.save();
      ctx.beginPath();
      ctx.rect(hx + 13 * u, hazY, hw - 26 * u, hazH);
      ctx.clip();
      ctx.fillStyle = withAlpha(acc, 0.16);
      ctx.fillRect(hx + 13 * u, hazY, hw - 26 * u, hazH);
      ctx.fillStyle = acc;
      const shift = (t * 14 * u) % (12 * u);
      for (let sx = hx - 20 * u; sx < hx + hw + 20 * u; sx += 12 * u) {
        ctx.beginPath();
        ctx.moveTo(sx + shift, hazY + hazH);
        ctx.lineTo(sx + 5 * u + shift, hazY + hazH);
        ctx.lineTo(sx + 10 * u + shift, hazY);
        ctx.lineTo(sx + 5 * u + shift, hazY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // 17. 黑神话悟空 / 艾尔登法环：暗金雾气 + 渐隐金线中央史诗横幅 + 宽字距古典衬线 + Boss 血条
    case 'souls-epic-banner': {
      // Dark atmospheric ember vignette
      const vg = ctx.createRadialGradient(w / 2, h * 0.54, 8 * u, w / 2, h * 0.54, w * 0.65);
      vg.addColorStop(0, bg2);
      vg.addColorStop(1, bg);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      // Drifting golden embers
      for (let i = 0; i < 12; i++) {
        const ex = (w * ((i * 19) % 100) / 100) + Math.sin(t * 1.1 + i) * 6 * u;
        const ey = h - (((t * (12 + (i % 4) * 5) + i * 24) * u) % h);
        ctx.fillStyle = withAlpha(acc, 0.55);
        ctx.beginPath();
        ctx.arc(ex, ey, (1.2 + (i % 2) * 0.9) * u, 0, Math.PI * 2);
        ctx.fill();
      }

      // Centered full-width translucent dark-gold epic banner
      const banH = 44 * u;
      const banY = topY + safeH * 0.44 - banH / 2;
      const banG = ctx.createLinearGradient(0, banY, w, banY);
      banG.addColorStop(0, 'rgba(0,0,0,0)');
      banG.addColorStop(0.2, withAlpha(surface, 0.85));
      banG.addColorStop(0.8, withAlpha(surface, 0.85));
      banG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = banG;
      ctx.fillRect(0, banY, w, banH);

      // Razor-thin tapered gilded rules top & bottom + center diamond ornament
      for (const ry of [banY, banY + banH]) {
        const lg = ctx.createLinearGradient(12 * u, ry, w - 12 * u, ry);
        lg.addColorStop(0, withAlpha(acc, 0));
        lg.addColorStop(0.5, acc);
        lg.addColorStop(1, withAlpha(acc, 0));
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath();
        ctx.moveTo(12 * u, ry);
        ctx.lineTo(w - 12 * u, ry);
        ctx.stroke();

        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(w / 2, ry - 3 * u);
        ctx.lineTo(w / 2 + 3.5 * u, ry);
        ctx.lineTo(w / 2, ry + 3 * u);
        ctx.lineTo(w / 2 - 3.5 * u, ry);
        ctx.closePath();
        ctx.fill();
      }

      // Wide-tracked classical serif epic title
      ctx.save();
      ctx.shadowColor = withAlpha(acc, 0.55);
      ctx.shadowBlur = 10 * u;
      ctx.fillStyle = acc;
      ctx.font = `700 ${Math.round(14 * u)}px "Songti SC", "Georgia", serif`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, caption, w / 2, banY + banH / 2 + 0.5, 3.8 * u, 'center');
      ctx.restore();

      // Thin crimson/amber Boss HP gauge bar with golden end-caps
      const hpW = safeW * 0.78;
      const hpX = (w - hpW) / 2;
      const hpY = banY + banH + 19 * u;
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(6.8 * u)}px "Georgia", serif`;
      ctx.textAlign = 'left';
      ctx.fillText(subLabel.toUpperCase(), hpX, hpY - 7 * u);

      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(hpX, hpY, hpW, 5.5 * u);
      const bossHp = 0.45 + 0.45 * (0.5 + 0.5 * Math.cos(t * 1.1));
      ctx.fillStyle = acc2 === acc ? '#B91C1C' : acc2;
      ctx.fillRect(hpX + 1, hpY + 1, (hpW - 2) * bossHp, 3.5 * u);
      ctx.strokeStyle = withAlpha(acc, 0.8);
      ctx.lineWidth = 1 * u;
      ctx.strokeRect(hpX, hpY, hpW, 5.5 * u);
      break;
    }

    // 18. 茶杯头 / 1930s 复古胶片标题卡：两侧胶片齿孔 + 内凹花瓣双框 + 旋转太阳放射徽章
    case 'cuphead-vintage-card': {
      paintBaseBg(false);
      // Subtle film sprocket holes running down left & right edges
      ctx.fillStyle = withAlpha(textCol, 0.24);
      for (let y = 10 * u; y < h - 8 * u; y += 15 * u) {
        roundRect(ctx, 4.5 * u, y, 6 * u, 9 * u, 1.5 * u);
        ctx.fill();
        roundRect(ctx, w - 10.5 * u, y, 6 * u, 9 * u, 1.5 * u);
        ctx.fill();
      }

      // Double ornate scalloped/curved-corner vintage frame
      const fx = 16 * u, fy = topY + 2 * u, fw = w - 32 * u, fh = safeH - 2 * u;
      ctx.fillStyle = withAlpha(surface, 0.94);
      drawScallopRect(ctx, fx, fy, fw, fh, 12 * u);
      ctx.fill();
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 2.4 * u;
      ctx.stroke();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.2 * u;
      drawScallopRect(ctx, fx + 4.5 * u, fy + 4.5 * u, fw - 9 * u, fh - 9 * u, 9 * u);
      ctx.stroke();

      // 1930s spinning multi-point sunburst badge in upper-right
      const bx = fx + fw - 22 * u, by = fy + 22 * u;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(t * 0.65);
      ctx.fillStyle = acc;
      drawStarPolygon(ctx, 0, 0, 14, 15 * u, 10 * u);
      ctx.fill();
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 1.1 * u;
      ctx.stroke();
      ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      ctx.font = `900 ${Math.round(6.6 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('1930', 0, 0.5);
      ctx.restore();

      // Warm vintage display typography + curved banner underline
      ctx.fillStyle = textCol;
      ctx.font = `900 ${Math.round(15 * u)}px "Georgia", "Songti SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, w / 2 - 8 * u, fy + fh * 0.48);

      // Vintage double curved swoosh divider
      const ulY = fy + fh * 0.68;
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(fx + 22 * u, ulY);
      ctx.quadraticCurveTo(w / 2, ulY - 5 * u, fx + fw - 22 * u, ulY);
      ctx.stroke();

      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px "Georgia", serif`;
      ctx.fillText('★ ' + subLabel.slice(0, 14) + ' ★', w / 2, fy + fh * 0.82);
      break;
    }

    // 19. 纪念碑谷 / 折纸 / 立体派：真实 30° 等轴测 3D 粉彩阶梯与拱门建筑 + 悬浮图腾球
    case 'monument-iso-card': {
      paintBaseBg(false);
      const cx = w * 0.50;
      const baseY = h - 18 * u;
      const cos30 = 0.866;
      const sin30 = 0.5;

      const drawIsoBlock = (ox, oy, lx, ly, lz, topC, leftC, rightC) => {
        const p0 = [ox, oy];
        const p1 = [ox + lx * cos30, oy - lx * sin30];
        const p2 = [ox + (lx - ly) * cos30, oy - (lx + ly) * sin30];
        const p3 = [ox - ly * cos30, oy - ly * sin30];
        // Top face
        ctx.fillStyle = topC;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1] - lz);
        ctx.lineTo(p1[0], p1[1] - lz);
        ctx.lineTo(p2[0], p2[1] - lz);
        ctx.lineTo(p3[0], p3[1] - lz);
        ctx.closePath();
        ctx.fill();
        // Left face
        ctx.fillStyle = leftC;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.lineTo(p3[0], p3[1] - lz);
        ctx.lineTo(p0[0], p0[1] - lz);
        ctx.closePath();
        ctx.fill();
        // Right face
        ctx.fillStyle = rightC;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.lineTo(p1[0], p1[1] - lz);
        ctx.lineTo(p0[0], p0[1] - lz);
        ctx.closePath();
        ctx.fill();
      };

      // Base isometric plinth + stepped architectural tower
      drawIsoBlock(cx, baseY, 44 * u, 44 * u, 14 * u, surface, withAlpha(acc, 0.72), withAlpha(acc2, 0.85));
      // Ascending 3 isometric steps on left
      for (let s = 0; s < 3; s++) {
        drawIsoBlock(cx - (12 + s * 6) * u, baseY - (14 + s * 7) * u, 16 * u, 14 * u, 8 * u, surface, acc, acc2);
      }
      // Tall right isometric archway monolith tower
      drawIsoBlock(cx + 16 * u, baseY - 14 * u, 24 * u, 24 * u, 46 * u, surface, withAlpha(acc, 0.85), withAlpha(acc2, 0.92));

      // Arched cutout doorway on tower's right face
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx + 26 * u, baseY - 30 * u, 6.5 * u, Math.PI, 0);
      ctx.lineTo(cx + 32.5 * u, baseY - 19 * u);
      ctx.lineTo(cx + 19.5 * u, baseY - 19 * u);
      ctx.closePath();
      ctx.fill();

      // Floating levitating totem orb above tower
      const orbY = baseY - 76 * u + Math.sin(t * 2.2) * 3.5 * u;
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(cx + 16 * u, orbY, 6.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();

      // Clean minimalist pastel floating caption pill at top-left (below badge)
      const capW = Math.min(safeW * 0.56, 108 * u);
      ctx.fillStyle = withAlpha(surface, 0.90);
      roundRect(ctx, 14 * u, topY + 4 * u, capW, 24 * u, 12 * u);
      ctx.fill();
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(10.5 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, 23 * u, topY + 16 * u);
      break;
    }

    // 20. 苹果液态玻璃 Bento Grid：顶部灵动岛胶囊 + 非对称 2×2 磨砂玻璃宫格 + 1px 顶部高光描边
    case 'apple-bento-glass': {
      paintBaseBg(false);
      // Soft luminous studio gradient orb behind frosted glass
      const og = ctx.createRadialGradient(w * 0.35, h * 0.48, 4, w * 0.35, h * 0.48, 66 * u);
      og.addColorStop(0, withAlpha(acc, isLight ? 0.22 : 0.36));
      og.addColorStop(1, withAlpha(acc, 0));
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, w, h);

      const drawGlassTile = (x, y, bw, bh, rad) => {
        ctx.save();
        ctx.shadowColor = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(0,0,0,0.34)';
        ctx.shadowBlur = 12 * u;
        ctx.shadowOffsetY = 4 * u;
        ctx.fillStyle = withAlpha(surface, isLight ? 0.86 : 0.72);
        roundRect(ctx, x, y, bw, bh, rad);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.1 * u;
        ctx.stroke();
        // 1px bright specular top highlight edge
        ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.moveTo(x + rad, y + 0.8);
        ctx.lineTo(x + bw - rad, y + 0.8);
        ctx.stroke();
        ctx.restore();
      };

      if (hasMotif('vision-spatial', /visionos|vision/)) {
        // Apple VisionOS 空间计算 UI：左侧悬浮胶囊图标导轨 + 半透明大圆角空间玻璃视窗 + 底部拖拽白条
        const railX = 14 * u, railY = topY + 14 * u, railW = 20 * u, railH = safeH - 26 * u;
        drawGlassTile(railX, railY, railW, railH, 10 * u);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i === 0 ? acc : withAlpha(textCol, 0.25);
          ctx.beginPath();
          ctx.arc(railX + railW / 2, railY + 12 * u + i * 16 * u, i === 0 ? 4.8 * u : 3.4 * u, 0, Math.PI * 2);
          ctx.fill();
        }
        const winX = railX + railW + 9 * u, winY = topY + 4 * u, winW = w - winX - 14 * u, winH = safeH - 16 * u;
        drawGlassTile(winX, winY, winW, winH, 18 * u);
        // Spatial specular sheen
        const sheenG = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
        sheenG.addColorStop(0, 'rgba(255,255,255,0.38)');
        sheenG.addColorStop(0.5, 'rgba(255,255,255,0)');
        sheenG.addColorStop(1, withAlpha(acc2, 0.18));
        ctx.fillStyle = sheenG;
        roundRect(ctx, winX, winY, winW, winH, 18 * u);
        ctx.fill();
        ctx.fillStyle = textCol;
        ctx.font = `800 ${Math.round(14 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption, winX + 14 * u, winY + winH * 0.42);
        ctx.fillStyle = mutedCol;
        ctx.font = `600 ${Math.round(7.4 * u)}px ${fontM}`;
        ctx.fillText('SPATIAL GLASS · 28PX', winX + 14 * u, winY + winH * 0.68);
        // Floating spatial window grabber pill beneath window
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        roundRect(ctx, winX + winW * 0.30, h - 10 * u, winW * 0.40, 4 * u, 2 * u);
        ctx.fill();
        break;
      }

      // Top Dynamic Island pill centered at y = topY
      const diW = (52 + 12 * (0.5 + 0.5 * Math.sin(t * 1.6))) * u;
      const diH = 13 * u;
      const diX = (w - diW) / 2;
      const diY = topY + 1 * u;
      ctx.fillStyle = '#0D0E12';
      roundRect(ctx, diX, diY, diW, diH, diH / 2);
      ctx.fill();
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(diX + 8 * u, diY + diH / 2, 2.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      roundRect(ctx, diX + diW - 20 * u, diY + 4.5 * u, 13 * u, 4 * u, 2 * u);
      ctx.fill();

      // Asymmetric 2×2 Frosted Glass Bento Grid below Dynamic Island
      const gx = 14 * u;
      const gy = diY + diH + 8 * u;
      const gw = safeW;
      const gh = h - gy - 9 * u;
      const gap = 7 * u;
      const leftW = gw * 0.56;
      const rightW = gw - leftW - gap;
      const topRowH = gh * 0.66;
      const botRowH = gh - topRowH - gap;

      // Hero left glass Bento tile
      drawGlassTile(gx, gy, leftW, topRowH, 12 * u);
      ctx.fillStyle = acc;
      ctx.font = `700 ${Math.round(7 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('● BENTO GLASS', gx + 10 * u, gy + 12 * u);
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(14 * u)}px ${fontH}`;
      ctx.fillText(caption, gx + 10 * u, gy + topRowH * 0.56);
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(7.2 * u)}px ${fontH}`;
      ctx.fillText(subLabel.slice(0, 14), gx + 10 * u, gy + topRowH - 11 * u);

      // Two stacked right glass mini-tiles
      const rH = (topRowH - gap) / 2;
      drawGlassTile(gx + leftW + gap, gy, rightW, rH, 10 * u);
      // Mini circular Apple Activity progress ring in top-right tile
      const ringX = gx + leftW + gap + rightW / 2;
      const ringY = gy + rH / 2;
      ctx.strokeStyle = withAlpha(acc, 0.22);
      ctx.lineWidth = 3.2 * u;
      ctx.beginPath(); ctx.arc(ringX, ringY, 9 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = acc;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ringX, ringY, 9 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45); ctx.stroke();

      drawGlassTile(gx + leftW + gap, gy + rH + gap, rightW, rH, 10 * u);
      // Sleek iOS toggle switch in mid-right tile
      const swW = 24 * u, swH = 12 * u;
      const swX = gx + leftW + gap + (rightW - swW) / 2;
      const swY = gy + rH + gap + (rH - swH) / 2;
      ctx.fillStyle = acc2;
      roundRect(ctx, swX, swY, swW, swH, swH / 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(swX + swW - 6 * u, swY + swH / 2, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();

      // Bottom wide specular glass dock pill
      drawGlassTile(gx, gy + topRowH + gap, gw, botRowH, Math.min(11 * u, botRowH / 2));
      const dots = [acc, acc2, '#34C759', '#FF9F0A'];
      dots.forEach((c, i) => {
        ctx.fillStyle = c;
        roundRect(ctx, gx + 12 * u + i * 18 * u, gy + topRowH + gap + (botRowH - 11 * u) / 2, 11 * u, 11 * u, 3.5 * u);
        ctx.fill();
      });
      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px ${fontM}`;
      ctx.textAlign = 'right';
      ctx.fillText('60FPS · GLASS', gx + gw - 11 * u, gy + topRowH + gap + botRowH / 2 + 0.5);
      break;
    }

    // 21. Teenage Engineering 旋钮面板 / 徕卡红点镜头光圈环 / 瑞士机械腕表盘
    case 'hardware-knob-panel': {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (hasMotif('leica-red-dot', /leica|徕卡/)) {
        // 徕卡相机工业美学：磨砂黑阳极氧化机身 + 标志性红点 + 精密多叶片 f/1.4 镜头光圈环 + 测距刻度
        const px = 12 * u, py = topY + 2 * u, pw = w - 24 * u, ph = safeH - 2 * u;
        ctx.fillStyle = '#141518';
        roundRect(ctx, px, py, pw, ph, 8 * u);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.2 * u;
        ctx.stroke();

        // Iconic circular Leica red dot logo (top-left of body)
        ctx.fillStyle = '#E20613';
        ctx.beginPath();
        ctx.arc(px + 18 * u, py + 18 * u, 8.5 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `italic 800 ${Math.round(6.6 * u)}px "Georgia", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Leica', px + 18 * u, py + 18.5 * u);

        // Precision machined camera lens aperture ring on right
        const lx = px + pw - 38 * u, ly = py + ph * 0.50, lr = Math.min(28 * u, ph * 0.36);
        ctx.fillStyle = '#090A0D';
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2.4 * u;
        ctx.stroke();
        // Knurled focus ring ticks
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 0.9 * u;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2 + t * 0.25;
          ctx.beginPath();
          ctx.moveTo(lx + Math.cos(a) * (lr - 4 * u), ly + Math.sin(a) * (lr - 4 * u));
          ctx.lineTo(lx + Math.cos(a) * lr, ly + Math.sin(a) * lr);
          ctx.stroke();
        }
        // Optical coated glass lens reflection inside aperture
        const lensG = ctx.createRadialGradient(lx - 5 * u, ly - 5 * u, 1, lx, ly, lr * 0.65);
        lensG.addColorStop(0, 'rgba(56,189,248,0.45)');
        lensG.addColorStop(0.5, 'rgba(30,41,59,0.85)');
        lensG.addColorStop(1, '#050608');
        ctx.fillStyle = lensG;
        ctx.beginPath(); ctx.arc(lx, ly, lr * 0.65, 0, Math.PI * 2); ctx.fill();

        // Engraved white rangefinder scale + caption on left
        ctx.fillStyle = '#F8FAFC';
        ctx.font = `700 ${Math.round(12 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.fillText(caption, px + 12 * u, py + ph * 0.54);
        ctx.fillStyle = '#9CA3AF';
        ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
        ctx.fillText('SUMMILUX 1:1.4 / 50', px + 12 * u, py + ph - 13 * u);
        break;
      }

      // Default Teenage Engineering / Dieter Rams anodized chassis + recessed OLED + 3 rotary encoder knobs
      const px = 12 * u, py = topY + 2 * u, pw = w - 24 * u, ph = safeH - 2 * u;
      ctx.fillStyle = surface;
      roundRect(ctx, px, py, pw, ph, 7 * u);
      ctx.fill();
      ctx.strokeStyle = withAlpha(textCol, 0.20);
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();

      // 4 machined corner screw dots
      for (const [sx, sy] of [[px + 6 * u, py + 6 * u], [px + pw - 6 * u, py + 6 * u], [px + 6 * u, py + ph - 6 * u], [px + pw - 6 * u, py + ph - 6 * u]]) {
        ctx.fillStyle = withAlpha(textCol, 0.25);
        ctx.beginPath(); ctx.arc(sx, sy, 1.6 * u, 0, Math.PI * 2); ctx.fill();
      }

      // Recessed dark monochrome OLED synth waveform display at top
      const lcdX = px + 11 * u, lcdY = py + 10 * u, lcdW = pw - 22 * u, lcdH = ph * 0.40;
      ctx.fillStyle = '#0D1014';
      roundRect(ctx, lcdX, lcdY, lcdW, lcdH, 4 * u);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1.4 * u;
      ctx.stroke();

      // Live crisp animated synth oscilloscope wave inside OLED
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.7 * u;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const wx = lcdX + 6 * u + (i / 36) * (lcdW - 12 * u);
        const wy = lcdY + lcdH * 0.56 + Math.sin(i * 0.55 + t * 4.2) * (lcdH * 0.24) * Math.sin((i / 36) * Math.PI);
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Tiny OLED telemetry & orange power LED
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `700 ${Math.round(7 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption.slice(0, 10).toUpperCase(), lcdX + 6 * u, lcdY + 9 * u);
      ctx.fillStyle = '#FF5500';
      ctx.beginPath();
      ctx.arc(lcdX + lcdW - 8 * u, lcdY + 9 * u, 2.3 * u, 0, Math.PI * 2);
      ctx.fill();

      // 3 circular CNC rotary encoder knobs with animated indicator tick lines!
      const knobCols = [acc, acc2, isLight ? '#3B82F6' : '#E2E8F0'];
      const knobLabels = ['GAIN', 'FREQ', 'RES'];
      const ky = lcdY + lcdH + (ph - lcdH - 12 * u) * 0.48;
      const kr = Math.min(14.5 * u, ph * 0.17);
      knobCols.forEach((col, idx) => {
        const kx = px + pw * (0.24 + idx * 0.26);
        // Machined recessed socket
        ctx.fillStyle = withAlpha('#000000', isLight ? 0.14 : 0.42);
        ctx.beginPath(); ctx.arc(kx + 1.5 * u, ky + 2 * u, kr + 1.5 * u, 0, Math.PI * 2); ctx.fill();
        // Colored CNC encoder cap
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = withAlpha('#FFFFFF', 0.55);
        ctx.lineWidth = 1 * u;
        ctx.stroke();
        // Rotating indicator notch line
        const ang = -2.2 + Math.sin(t * 1.4 + idx * 1.7) * 1.5;
        ctx.strokeStyle = pickContrastInk(col, '#FFFFFF');
        ctx.lineWidth = 2.2 * u;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx + Math.cos(ang) * (kr * 0.28), ky + Math.sin(ang) * (kr * 0.28));
        ctx.lineTo(kx + Math.cos(ang) * (kr * 0.82), ky + Math.sin(ang) * (kr * 0.82));
        ctx.stroke();
        // Technical silkscreen micro-label
        ctx.fillStyle = mutedCol;
        ctx.font = `700 ${Math.round(6.3 * u)}px ${fontM}`;
        ctx.textAlign = 'center';
        ctx.fillText(knobLabels[idx], kx, ky + kr + 8 * u);
      });
      break;
    }

    // 22. Nothing OS / Game Boy DMG：点阵圆点像素数字 + 分段发光 Glyph LED 圆环 + 点阵开关
    case 'nothing-dotmatrix': {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle industrial matte panel card
      const px = 14 * u, py = topY + 2 * u, pw = safeW, ph = safeH - 2 * u;
      ctx.fillStyle = surface;
      roundRect(ctx, px, py, pw, ph, 14 * u);
      ctx.fill();
      ctx.strokeStyle = withAlpha(textCol, 0.16);
      ctx.lineWidth = 1.1 * u;
      ctx.stroke();

      // Authentic dot-matrix pixel-circle clock/text (`09:41` or ascii caption!)
      const dotStr = /^[A-Za-z0-9:\-\s]{2,6}$/.test(caption) ? caption.slice(0, 5) : '09:41';
      drawDotMatrixText(
        ctx,
        dotStr,
        px + 14 * u,
        py + 20 * u,
        3.9 * u,
        1.45 * u,
        textCol,
        withAlpha(mutedCol, 0.18)
      );

      // Segmented circular Glyph LED light ring on right
      const gx = px + pw - 32 * u;
      const gy = py + ph * 0.50;
      const gr = 20 * u;
      const glyphPulse = 0.65 + 0.35 * Math.sin(t * 2.6);
      ctx.save();
      ctx.shadowColor = isLight ? acc : '#FFFFFF';
      ctx.shadowBlur = 9 * u * glyphPulse;
      ctx.strokeStyle = isLight ? textCol : '#FFFFFF';
      ctx.lineWidth = 3.2 * u;
      ctx.lineCap = 'round';
      // 3 classic Glyph curved LED segments
      const segs = [[-2.4, -0.5], [0.1, 1.5], [2.1, 3.2]];
      segs.forEach(([a0, a1]) => {
        ctx.beginPath();
        ctx.arc(gx, gy, gr, a0, a1);
        ctx.stroke();
      });
      // Exclamation LED dot at center
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(gx, gy, 3.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dotted pill toggle switch + red/accent recording dot at bottom-left
      const tw = 34 * u, th = 15 * u;
      const tx = px + 14 * u, ty = py + ph - th - 12 * u;
      ctx.strokeStyle = withAlpha(textCol, 0.45);
      ctx.lineWidth = 1.2 * u;
      ctx.setLineDash([2 * u, 2 * u]);
      roundRect(ctx, tx, ty, tw, th, th / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(tx + tw - 8 * u, ty + th / 2, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(7.2 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(subLabel.slice(0, 12).toUpperCase(), tx + tw + 8 * u, ty + th / 2 + 0.5);
      break;
    }

    // 23. Linear 命令面板 / Vercel 极简黑白棱镜网格 / Stripe 斜切流体支付卡 / Raycast 启动器
    case 'linear-command-palette': {
      paintBaseBg(false);
      if (hasMotif('vercel-geo', /vercel|geist/)) {
        // Vercel Geist：纯黑工程网格十字准星 + 经典纯白 ▲ 棱镜徽标 + 部署状态条
        const gx = 14 * u, gy = topY + 2 * u, gw = safeW, gh = safeH - 2 * u;
        ctx.strokeStyle = withAlpha(textCol, 0.16);
        ctx.lineWidth = 1;
        ctx.strokeRect(gx, gy, gw, gh);
        // Technical corner crosshairs `+`
        for (const [cx, cy] of [[gx, gy], [gx + gw, gy], [gx, gy + gh], [gx + gw, gy + gh]]) {
          ctx.strokeStyle = withAlpha(textCol, 0.55);
          ctx.beginPath();
          ctx.moveTo(cx - 5 * u, cy); ctx.lineTo(cx + 5 * u, cy);
          ctx.moveTo(cx, cy - 5 * u); ctx.lineTo(cx, cy + 5 * u);
          ctx.stroke();
        }
        // Iconic Vercel ▲ triangle prism
        ctx.fillStyle = textCol;
        ctx.beginPath();
        ctx.moveTo(gx + 26 * u, gy + 16 * u);
        ctx.lineTo(gx + 39 * u, gy + 38 * u);
        ctx.lineTo(gx + 13 * u, gy + 38 * u);
        ctx.closePath();
        ctx.fill();
        ctx.font = `800 ${Math.round(13.5 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption, gx + 48 * u, gy + 24 * u);
        ctx.fillStyle = mutedCol;
        ctx.font = `600 ${Math.round(7.4 * u)}px ${fontM}`;
        ctx.fillText('▲ DEPLOYED · READY · 14MS', gx + 48 * u, gy + 38 * u);
        // Bottom live build status bar
        const bY = gy + gh - 24 * u;
        ctx.fillStyle = withAlpha(textCol, 0.07);
        ctx.fillRect(gx + 10 * u, bY, gw - 20 * u, 16 * u);
        ctx.fillStyle = '#22C55E';
        ctx.beginPath(); ctx.arc(gx + 18 * u, bY + 8 * u, 3 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = textCol;
        ctx.font = `700 ${Math.round(7.2 * u)}px ${fontM}`;
        ctx.fillText('prod-edge.vercel.app', gx + 25 * u, bY + 8.5 * u);
        break;
      }

      if (hasMotif('stripe-mesh', /stripe/)) {
        // Stripe：标志性斜切极光流体彩带 + 精致悬浮支付卡片（芯片 + 金额 + 蓝紫渐变）
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.44); ctx.lineTo(0, h * 0.66);
        ctx.closePath();
        const sg = ctx.createLinearGradient(0, 0, w, h * 0.55);
        sg.addColorStop(0, acc);
        sg.addColorStop(0.55, acc2);
        sg.addColorStop(1, '#F472B6');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h * 0.66);
        ctx.restore();
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.64); ctx.lineTo(w, h * 0.42); ctx.lineTo(w, h); ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Crisp floating Stripe Checkout Card
        const cx = 18 * u, cy = topY + 6 * u, cw = safeW - 8 * u, ch = safeH - 12 * u;
        ctx.save();
        ctx.shadowColor = 'rgba(15,23,42,0.16)';
        ctx.shadowBlur = 16 * u;
        ctx.shadowOffsetY = 6 * u;
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, cx, cy, cw, ch, 10 * u);
        ctx.fill();
        ctx.restore();
        // Gold EMV chip + Stripe amount
        ctx.fillStyle = '#F5C451';
        roundRect(ctx, cx + 12 * u, cy + 12 * u, 16 * u, 11 * u, 2.5 * u);
        ctx.fill();
        ctx.fillStyle = '#0A2540';
        ctx.font = `900 ${Math.round(14 * u)}px ${fontH}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText('$4,280.00', cx + cw - 12 * u, cy + 18 * u);
        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(8.2 * u)}px ${fontM}`;
        ctx.fillStyle = '#425466';
        ctx.fillText('•••• 4242 · ' + caption.slice(0, 8), cx + 12 * u, cy + 38 * u);
        // Pay CTA button
        ctx.fillStyle = acc;
        roundRect(ctx, cx + 12 * u, cy + ch - 23 * u, cw - 24 * u, 15 * u, 5 * u);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(7.6 * u)}px ${fontH}`;
        ctx.textAlign = 'center';
        ctx.fillText('Pay with Stripe →', cx + cw / 2, cy + ch - 15.5 * u);
        break;
      }

      // Default Linear / Raycast / Figma Command Palette modal
      ctx.fillStyle = withAlpha(textCol, 0.09);
      for (let y = 10 * u; y < h; y += 14 * u) {
        for (let x = 10 * u; x < w; x += 14 * u) {
          ctx.fillRect(x, y, 1.3 * u, 1.3 * u);
        }
      }

      const mx = 14 * u, my = topY + 2 * u, mw = safeW, mh = safeH - 2 * u;
      ctx.save();
      ctx.shadowColor = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 18 * u;
      ctx.shadowOffsetY = 6 * u;
      ctx.fillStyle = surface;
      roundRect(ctx, mx, my, mw, mh, 10 * u);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.1 * u;
      roundRect(ctx, mx, my, mw, mh, 10 * u);
      ctx.stroke();

      // 1px luminous top-edge specular gradient highlight (Linear signature!)
      const topG = ctx.createLinearGradient(mx, my, mx + mw, my);
      topG.addColorStop(0, 'rgba(255,255,255,0)');
      topG.addColorStop(0.5, isLight ? '#FFFFFF' : withAlpha(acc, 0.9));
      topG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = topG;
      ctx.lineWidth = 1.5 * u;
      ctx.beginPath();
      ctx.moveTo(mx + 12 * u, my + 0.8);
      ctx.lineTo(mx + mw - 12 * u, my + 0.8);
      ctx.stroke();

      // Top search bar row + `⌘K` keycap pill
      const sH = 24 * u;
      ctx.strokeStyle = withAlpha(textCol, 0.10);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, my + sH);
      ctx.lineTo(mx + mw, my + sH);
      ctx.stroke();

      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(8.2 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⌕  ${caption}...`, mx + 10 * u, my + sH / 2);

      // `⌘K` keycap badge on right
      const kcW = 24 * u, kcH = 13 * u;
      ctx.fillStyle = withAlpha(textCol, 0.08);
      roundRect(ctx, mx + mw - kcW - 8 * u, my + (sH - kcH) / 2, kcW, kcH, 3.5 * u);
      ctx.fill();
      ctx.strokeStyle = withAlpha(textCol, 0.18);
      ctx.stroke();
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(7.2 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.fillText('⌘K', mx + mw - kcW / 2 - 8 * u, my + sH / 2 + 0.5);

      // 3 sleek command rows with animated cycling active highlight!
      const activeIdx = Math.floor(t * 0.95) % 3;
      const rowLabels = ['Create Motion Scene', 'Apply Design Tokens', 'Export 60fps MP4'];
      const rowKeys = ['↵', '⌘T', '⌘E'];
      const rowH = (mh - sH - 10 * u) / 3;
      for (let i = 0; i < 3; i++) {
        const ry = my + sH + 5 * u + i * rowH;
        const isAct = i === activeIdx;
        if (isAct) {
          ctx.fillStyle = withAlpha(acc, isLight ? 0.13 : 0.24);
          roundRect(ctx, mx + 5 * u, ry + 1 * u, mw - 10 * u, rowH - 2 * u, 5 * u);
          ctx.fill();
          ctx.fillStyle = acc;
          roundRect(ctx, mx + 5 * u, ry + 4 * u, 2.5 * u, rowH - 8 * u, 1.5 * u);
          ctx.fill();
        }
        ctx.fillStyle = isAct ? textCol : mutedCol;
        ctx.font = `${isAct ? 700 : 500} ${Math.round(7.8 * u)}px ${fontH}`;
        ctx.textAlign = 'left';
        ctx.fillText(rowLabels[i], mx + 14 * u, ry + rowH / 2);

        ctx.fillStyle = isAct ? acc : withAlpha(mutedCol, 0.7);
        ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
        ctx.textAlign = 'right';
        ctx.fillText(rowKeys[i], mx + mw - 11 * u, ry + rowH / 2);
      }
      break;
    }

    // 24. 经典 macOS Platinum 条纹窗 / Windows 95 蓝栏任务栏浮雕窗
    case 'retro-os-window': {
      // Classic desktop teal/platinum backdrop
      ctx.fillStyle = hasMotif('win95', /win95|windows/) ? '#008080' : bg;
      ctx.fillRect(0, 0, w, h);

      const isWin95 = hasMotif('win95', /win95|windows/);
      const wx = 14 * u, wy = topY + 2 * u, ww = safeW, wh = safeH - (isWin95 ? 16 * u : 2 * u);
      // 3D beveled raised outer window border (white top-left, dark bottom-right!)
      ctx.fillStyle = isWin95 ? '#C0C0C0' : surface;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy); ctx.lineTo(wx + ww, wy);
      ctx.stroke();
      ctx.strokeStyle = '#404040';
      ctx.beginPath();
      ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh);
      ctx.stroke();
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1 * u;
      ctx.strokeRect(wx - 0.5, wy - 0.5, ww + 1, wh + 1);

      // Horizontal pinstripe titlebar (Classic Mac Platinum) OR solid Navy titlebar + right [ _ ][ □ ][ × ] (Win95)
      const tbH = 16 * u;
      ctx.fillStyle = isWin95 ? '#000080' : (acc === '#1D1D1F' ? '#D6D6D6' : acc);
      ctx.fillRect(wx + 2 * u, wy + 2 * u, ww - 4 * u, tbH);
      if (isWin95) {
        // Right-side Win95 3D bevel controls [ _ ][ □ ][ × ]
        ['_', '□', '×'].forEach((sym, i) => {
          const bx = wx + ww - (34 - i * 11) * u;
          ctx.fillStyle = '#C0C0C0';
          ctx.fillRect(bx, wy + 4.5 * u, 9.5 * u, 10 * u);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, wy + 4.5 * u, 9.5 * u, 10 * u);
          ctx.fillStyle = '#111111';
          ctx.font = `900 ${Math.round(7 * u)}px ${fontM}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sym, bx + 4.8 * u, wy + 9.5 * u);
        });
        // Bottom Win95 Start Taskbar strip
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(0, h - 14 * u, w, 14 * u);
        ctx.strokeStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(0, h - 14 * u); ctx.lineTo(w, h - 14 * u); ctx.stroke();
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(4 * u, h - 12 * u, 36 * u, 10 * u);
        ctx.strokeStyle = '#404040';
        ctx.strokeRect(4 * u, h - 12 * u, 36 * u, 10 * u);
        ctx.fillStyle = '#111111';
        ctx.font = `900 ${Math.round(6.6 * u)}px ${fontM}`;
        ctx.textAlign = 'center';
        ctx.fillText('⊞ Start', 22 * u, h - 7 * u);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        for (let py = wy + 4.5 * u; py < wy + tbH; py += 2.6 * u) {
          ctx.beginPath();
          ctx.moveTo(wx + 18 * u, py);
          ctx.lineTo(wx + ww - 18 * u, py);
          ctx.stroke();
        }
        ctx.fillStyle = surface;
        ctx.fillRect(wx + 5 * u, wy + 5 * u, 9.5 * u, 9.5 * u);
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 1.1 * u;
        ctx.strokeRect(wx + 5 * u, wy + 5 * u, 9.5 * u, 9.5 * u);
      }

      // Centered title plate in pinstripe bar
      ctx.fillStyle = pickContrastInk(acc, '#FFFFFF');
      ctx.font = `800 ${Math.round(7.8 * u)}px ${fontM}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption.slice(0, 14), wx + ww / 2, wy + 2 * u + tbH / 2 + 0.5);

      // Recessed inner workspace pane
      const inX = wx + 8 * u, inY = wy + tbH + 7 * u, inW = ww - 16 * u, inH = wh - tbH - 36 * u;
      ctx.fillStyle = isLight ? '#FFFFFF' : bg2;
      ctx.fillRect(inX, inY, inW, inH);
      ctx.strokeStyle = '#707070';
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(inX, inY + inH); ctx.lineTo(inX, inY); ctx.lineTo(inX + inW, inY);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(inX + inW, inY); ctx.lineTo(inX + inW, inY + inH); ctx.lineTo(inX, inY + inH);
      ctx.stroke();

      ctx.fillStyle = isLight ? '#111111' : textCol;
      ctx.font = `700 ${Math.round(8.5 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.fillText('▸ SYSTEM READY · 98%', inX + 8 * u, inY + inH * 0.48);

      // Classic 3D beveled raised gray buttons (`OK` + `Cancel`)
      const drawBevelBtn = (bx, by, bw, bh, label, focused) => {
        ctx.fillStyle = surface;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath(); ctx.moveTo(bx, by + bh); ctx.lineTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
        ctx.strokeStyle = '#333333';
        ctx.beginPath(); ctx.moveTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx, by + bh); ctx.stroke();
        if (focused) {
          ctx.strokeStyle = '#111111';
          ctx.lineWidth = 1.4 * u;
          ctx.strokeRect(bx - 1.5 * u, by - 1.5 * u, bw + 3 * u, bh + 3 * u);
        }
        ctx.fillStyle = isLight ? '#111111' : textCol;
        ctx.font = `700 ${Math.round(7.6 * u)}px ${fontM}`;
        ctx.textAlign = 'center';
        ctx.fillText(label, bx + bw / 2, by + bh / 2 + 0.5);
      };
      const btnY = wy + wh - 22 * u;
      drawBevelBtn(wx + ww - 94 * u, btnY, 40 * u, 15 * u, 'Cancel', false);
      drawBevelBtn(wx + ww - 48 * u, btnY, 40 * u, 15 * u, 'OK', true);
      break;
    }

    // 25. 彭博财经终端：纯黑高密数据表 + 顶部琥珀行情栏 + 绿/红涨跌幅 + 实时锯齿折线图
    case 'bloomberg-terminal': {
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, w, h);

      const tx = 10 * u, ty = topY + 2 * u, tw = w - 20 * u, th = safeH - 2 * u;
      ctx.strokeStyle = withAlpha(acc, 0.55);
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(tx, ty, tw, th);

      // Top amber ticker header bar
      const hdrH = 15 * u;
      ctx.fillStyle = acc;
      ctx.fillRect(tx, ty, tw, hdrH);
      ctx.fillStyle = pickContrastInk(acc, '#050608');
      ctx.font = `900 ${Math.round(7.4 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${caption.slice(0, 10).toUpperCase()}  SPX +1.42%  LIVE`, tx + 5 * u, ty + hdrH / 2 + 0.5);

      // 4-row compact monospace data table on left (55% width)
      const splitX = tx + tw * 0.55;
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath(); ctx.moveTo(splitX, ty + hdrH); ctx.lineTo(splitX, ty + th); ctx.stroke();

      const rows = [
        ['NVDA', '138.4', '+4.2%', true],
        ['AAPL', '229.1', '+1.1%', true],
        ['TSLA', '244.8', '-0.8%', false],
        ['BTC ', '96.4K', '+3.6%', true],
      ];
      const rowH = (th - hdrH - 4 * u) / 4;
      rows.forEach(([sym, pxVal, delta, up], idx) => {
        const ry = ty + hdrH + 2 * u + idx * rowH;
        if (idx % 2 === 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(tx + 1, ry, splitX - tx - 2, rowH);
        }
        ctx.font = `700 ${Math.round(7.0 * u)}px ${fontM}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = acc;
        ctx.fillText(sym, tx + 5 * u, ry + rowH / 2);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillText(pxVal, tx + 34 * u, ry + rowH / 2);
        ctx.fillStyle = up ? '#22C55E' : '#EF4444';
        ctx.textAlign = 'right';
        ctx.fillText(delta, splitX - 5 * u, ry + rowH / 2);
      });

      // Live jagged cyan/amber sparkline chart on right
      const cx0 = splitX + 6 * u, cw = tx + tw - splitX - 12 * u;
      const cy0 = ty + hdrH + 10 * u, ch = th - hdrH - 20 * u;
      // Hairline chart grid
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 0.8;
      for (let g = 0; g <= 3; g++) {
        const gy = cy0 + (g / 3) * ch;
        ctx.beginPath(); ctx.moveTo(cx0, gy); ctx.lineTo(cx0 + cw, gy); ctx.stroke();
      }
      ctx.strokeStyle = acc2;
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      const pts = 14;
      let lastX = cx0, lastY = cy0;
      for (let i = 0; i <= pts; i++) {
        const pxPos = cx0 + (i / pts) * cw;
        const val = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(i * 0.9 + t * 2.2) * Math.cos(i * 0.35));
        const pyPos = cy0 + ch * (1 - val);
        if (i === 0) ctx.moveTo(pxPos, pyPos);
        else ctx.lineTo(pxPos, pyPos);
        lastX = pxPos; lastY = pyPos;
      }
      ctx.stroke();
      // Pulsing live price cursor dot
      ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(lastX, lastY, 2.8 * u, 0, Math.PI * 2); ctx.fill();
      break;
    }

    // 26. 装饰艺术 Art Deco / BioShock：金色放射日光扇 + 阶梯金字塔双金框 + 菱形徽章 + 竖向金条纹
    case 'art-deco-ziggurat': {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Symmetrical golden sunburst fan rays radiating from bottom-center
      ctx.save();
      ctx.translate(w / 2, h + 10 * u);
      for (let i = -8; i <= 8; i++) {
        const a = -Math.PI / 2 + i * 0.13;
        ctx.strokeStyle = i % 2 === 0 ? withAlpha(acc, 0.26) : withAlpha(acc2, 0.14);
        ctx.lineWidth = (i % 2 === 0 ? 3.5 : 1.5) * u;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * w, Math.sin(a) * w);
        ctx.stroke();
      }
      ctx.restore();

      // Vertical gold pinstripe flanks
      for (const sx of [9 * u, 13 * u, w - 9 * u, w - 13 * u]) {
        ctx.strokeStyle = withAlpha(acc, 0.45);
        ctx.lineWidth = 1 * u;
        ctx.beginPath(); ctx.moveTo(sx, topY); ctx.lineTo(sx, h - 10 * u); ctx.stroke();
      }

      // Stepped Ziggurat Art Deco double-line gold frame
      const zx = 20 * u, zy = topY + 2 * u, zw = w - 40 * u, zh = safeH - 2 * u;
      ctx.fillStyle = withAlpha(surface, 0.90);
      drawZigguratRect(ctx, zx, zy, zw, zh, 6 * u);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.0 * u;
      ctx.stroke();
      ctx.strokeStyle = withAlpha(acc, 0.65);
      ctx.lineWidth = 0.9 * u;
      drawZigguratRect(ctx, zx + 4 * u, zy + 4 * u, zw - 8 * u, zh - 8 * u, 4.5 * u);
      ctx.stroke();

      // Geometric elongated diamond centerpiece crest
      const dy = zy + 17 * u;
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(w / 2, dy - 7 * u);
      ctx.lineTo(w / 2 + 12 * u, dy);
      ctx.lineTo(w / 2, dy + 7 * u);
      ctx.lineTo(w / 2 - 12 * u, dy);
      ctx.closePath();
      ctx.fill();

      // Bold tall gold-trimmed Art Deco display lettering
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(13.5 * u)}px "Didot", "Optima", serif`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, caption, w / 2, zy + zh * 0.56, 2.4 * u, 'center');

      ctx.fillStyle = acc;
      ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
      drawTrackedText(ctx, 'ART DECO · 1925', w / 2, zy + zh * 0.80, 1.4 * u, 'center');
      break;
    }

    // 27. 孔版印刷 Risograph / 拼贴杂志：错位双色套印几何 + 网点 + 美纹纸胶带倾斜剪贴卡片 + 套准十字
    case 'risograph-zine': {
      paintBaseBg(false);
      // Tactile halftone dot patch in top-right
      ctx.fillStyle = withAlpha(acc, 0.25);
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(w - 52 * u + c * 7 * u, topY + 4 * u + r * 7 * u, 1.8 * u, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Misregistered dual-ink offset geometric shapes (classic Risograph overprint!)
      const jitter = Math.sin(t * 2.0) * 1.6 * u;
      ctx.fillStyle = withAlpha(acc, 0.72);
      ctx.beginPath();
      ctx.arc(w * 0.26, topY + safeH * 0.42, 26 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = withAlpha(acc2, 0.68);
      ctx.beginPath();
      ctx.arc(w * 0.26 + 6 * u + jitter, topY + safeH * 0.42 + 4 * u, 26 * u, 0, Math.PI * 2);
      ctx.fill();

      // Slightly tilted zine cutout card pinned with translucent masking tape strips!
      ctx.save();
      ctx.translate(w * 0.54, topY + safeH * 0.52);
      ctx.rotate(0.035);
      const cw = safeW * 0.76, ch = safeH * 0.68;
      ctx.fillStyle = withAlpha(surface, 0.95);
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 1.6 * u;
      ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);

      // Dual-ink misregistered headline inside zine card
      ctx.font = `900 ${Math.round(14.5 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = withAlpha(acc2, 0.75);
      ctx.fillText(caption, -cw / 2 + 12 * u + 2 * u, -4 * u + 1.5 * u);
      ctx.fillStyle = acc;
      ctx.fillText(caption, -cw / 2 + 10 * u, -5 * u);

      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px ${fontM}`;
      ctx.fillText('RISO 2-PASS · ' + subLabel.slice(0, 10).toUpperCase(), -cw / 2 + 10 * u, ch / 2 - 14 * u);

      // Translucent masking tape strips pinning top corners
      ctx.fillStyle = 'rgba(245,232,185,0.72)';
      ctx.save();
      ctx.translate(-cw / 2 + 8 * u, -ch / 2 + 2 * u);
      ctx.rotate(-0.42);
      ctx.fillRect(-14 * u, -4.5 * u, 28 * u, 9 * u);
      ctx.restore();
      ctx.save();
      ctx.translate(cw / 2 - 8 * u, -ch / 2 + 2 * u);
      ctx.rotate(0.38);
      ctx.fillRect(-14 * u, -4.5 * u, 28 * u, 9 * u);
      ctx.restore();
      ctx.restore();

      // Print registration crosshairs (`+`)
      for (const [rx, ry] of [[12 * u, h - 12 * u], [w - 12 * u, h - 12 * u]]) {
        ctx.strokeStyle = withAlpha(textCol, 0.55);
        ctx.lineWidth = 1 * u;
        ctx.beginPath();
        ctx.moveTo(rx - 4 * u, ry); ctx.lineTo(rx + 4 * u, ry);
        ctx.moveTo(rx, ry - 4 * u); ctx.lineTo(rx, ry + 4 * u);
        ctx.stroke();
      }
      break;
    }

    // 28. 瑞士国际 / Monocle / 报刊编辑杂志排版：顶栏 ISSUE 细线 + 高反差大标题 + 双栏网格线 + 点睛块
    case 'editorial-magazine':
    default: {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const ex = 15 * u, ey = topY + 2 * u, ew = safeW, eh = safeH - 2 * u;
      // Crisp editorial paper/card container
      ctx.fillStyle = surface;
      ctx.fillRect(ex, ey, ew, eh);
      ctx.strokeStyle = withAlpha(textCol, 0.14);
      ctx.lineWidth = 1 * u;
      ctx.strokeRect(ex, ey, ew, eh);

      // Top hairline editorial masthead rule `ISSUE 04 · ARCHIVE`
      const mastY = ey + 13 * u;
      ctx.fillStyle = acc;
      ctx.fillRect(ex + 9 * u, mastY - 3 * u, 6 * u, 6 * u);
      ctx.fillStyle = mutedCol;
      ctx.font = `700 ${Math.round(6.8 * u)}px ${fontM}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ISSUE 04 · ARCHIVE', ex + 19 * u, mastY);
      ctx.textAlign = 'right';
      ctx.fillText('2026', ex + ew - 9 * u, mastY);

      ctx.strokeStyle = textCol;
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(ex + 9 * u, mastY + 7 * u);
      ctx.lineTo(ex + ew - 9 * u, mastY + 7 * u);
      ctx.stroke();

      // High-contrast editorial serif/sans headline
      const headY = mastY + 23 * u;
      ctx.fillStyle = textCol;
      ctx.font = `900 ${Math.round(16 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.fillText(caption, ex + 9 * u, headY);

      // Crisp 2-column editorial hairline grid below headline
      const gridTop = headY + 13 * u;
      const gridBot = ey + eh - 8 * u;
      const midX = ex + ew * 0.54;
      ctx.strokeStyle = withAlpha(textCol, 0.22);
      ctx.lineWidth = 0.9 * u;
      ctx.beginPath();
      ctx.moveTo(ex + 9 * u, gridTop); ctx.lineTo(ex + ew - 9 * u, gridTop);
      ctx.moveTo(midX, gridTop + 4 * u); ctx.lineTo(midX, gridBot);
      ctx.stroke();

      // Left column: Drop-cap square + crisp body lead lines
      const dcS = 14 * u;
      ctx.fillStyle = textCol;
      ctx.fillRect(ex + 9 * u, gridTop + 6 * u, dcS, dcS);
      ctx.fillStyle = surface;
      ctx.font = `900 ${Math.round(9.5 * u)}px "Georgia", serif`;
      ctx.textAlign = 'center';
      ctx.fillText(Array.from(caption)[0] || 'E', ex + 9 * u + dcS / 2, gridTop + 6 * u + dcS / 2 + 0.5);

      ctx.fillStyle = withAlpha(mutedCol, 0.42);
      ctx.fillRect(ex + 27 * u, gridTop + 8 * u, midX - ex - 34 * u, 3 * u);
      ctx.fillRect(ex + 27 * u, gridTop + 14 * u, midX - ex - 40 * u, 3 * u);
      ctx.fillRect(ex + 9 * u, gridTop + 24 * u, midX - ex - 16 * u, 2.8 * u);
      ctx.fillRect(ex + 9 * u, gridTop + 30 * u, midX - ex - 24 * u, 2.8 * u);

      // Right column: Framed editorial accent focal block / pull-quote
      const rX = midX + 7 * u;
      const rW = ex + ew - 9 * u - rX;
      const rH = Math.max(22 * u, gridBot - gridTop - 8 * u);
      ctx.fillStyle = withAlpha(acc, isLight ? 0.14 : 0.26);
      ctx.fillRect(rX, gridTop + 6 * u, rW, rH);
      ctx.fillStyle = acc;
      ctx.fillRect(rX, gridTop + 6 * u, 3 * u, rH);
      ctx.fillStyle = textCol;
      ctx.font = `700 ${Math.round(7.4 * u)}px ${fontH}`;
      ctx.textAlign = 'left';
      ctx.fillText(subLabel.slice(0, 10), rX + 7 * u, gridTop + 6 * u + rH * 0.42);
      ctx.fillStyle = mutedCol;
      ctx.font = `600 ${Math.round(6.6 * u)}px ${fontM}`;
      ctx.fillText('GRID · TYPE', rX + 7 * u, gridTop + 6 * u + rH * 0.72);
      break;
    }
  }
  ctx.restore();

  activeUiStyle = prevStyle;
}
