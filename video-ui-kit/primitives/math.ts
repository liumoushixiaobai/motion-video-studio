/**
 * Deterministic animation math utilities for 60fps frame-exact video rendering.
 * STRICT RULE: Pure functions only — zero Math.random(), zero wall-clock Date/performance.now().
 */

export function clamp(v: number, min = 0, max = 1): number {
  if (Number.isNaN(v)) return min;
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function invLerp(a: number, b: number, v: number): number {
  if (b === a) return 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function remap(
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clamped = true
): number {
  const raw = inMax === inMin ? 0 : (v - inMin) / (inMax - inMin);
  const t = clamped ? clamp(raw, 0, 1) : raw;
  return lerp(outMin, outMax, t);
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutExpo(t: number): number {
  const x = clamp(t, 0, 1);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

export function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp(t, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export interface SpringOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  velocity?: number;
}

/**
 * Closed-form analytical damped harmonic oscillator spring evaluator.
 * Given elapsed seconds `t >= 0`, returns deterministic position starting at 0 and settling at 1.
 */
export function springEval(t: number, opts: SpringOptions = {}): number {
  if (t <= 0) return 0;
  const k = opts.stiffness ?? 260;
  const c = opts.damping ?? 20;
  const m = opts.mass ?? 1;
  const v0 = opts.velocity ?? 0;

  const w0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  // Initial displacement x0 = -1 relative to target 1
  const x0 = -1;
  let displacement: number;

  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * w0 * t);
    const A = x0;
    const B = (zeta * w0 * x0 + v0) / wd;
    displacement = decay * (A * Math.cos(wd * t) + B * Math.sin(wd * t));
  } else if (Math.abs(zeta - 1) < 1e-4) {
    const decay = Math.exp(-w0 * t);
    displacement = decay * (x0 + (v0 + w0 * x0) * t);
  } else {
    const sq = Math.sqrt(zeta * zeta - 1);
    const r1 = -w0 * (zeta - sq);
    const r2 = -w0 * (zeta + sq);
    const c2 = (v0 - r1 * x0) / (r2 - r1);
    const c1 = x0 - c2;
    displacement = c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
  }

  const val = 1 + displacement;
  // Clean settle for long t
  if (t > 2.5 && Math.abs(1 - val) < 0.0005) return 1;
  return val;
}

/**
 * Deterministic pseudo-random generator (Mulberry32).
 * Accepts numeric or string seed and returns a float in [0, 1).
 */
export function seededRandom(seed: number | string): number {
  let h = 0;
  if (typeof seed === 'string') {
    h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
  } else {
    h = Math.floor(seed * 2654435761) >>> 0;
  }
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Deterministic micro camera shake offset (x, y, rot) decaying exponentially after `impactAt`.
 */
export function impactShake(
  localT: number,
  impactAt: number,
  duration = 0.28,
  amplitude = 14
): { x: number; y: number; rot: number } {
  const dt = localT - impactAt;
  if (dt < 0 || dt > duration) return { x: 0, y: 0, rot: 0 };
  const decay = Math.pow(1 - dt / duration, 2.2);
  const freq = 58;
  return {
    x: Math.sin(dt * freq * 1.13) * amplitude * decay,
    y: Math.cos(dt * freq * 1.47) * amplitude * 0.75 * decay,
    rot: Math.sin(dt * freq * 0.89) * (amplitude * 0.06) * decay,
  };
}

/**
 * Smooth deterministic wave driven by time.
 */
export function smoothWave(t: number, freq = 1, phase = 0): number {
  return Math.sin(t * Math.PI * 2 * freq + phase);
}

/**
 * Format numeric values cleanly with optional commas and fixed decimals.
 */
export function formatNumeric(
  value: number,
  decimals = 0,
  separator = ','
): string {
  const fixed = value.toFixed(decimals);
  if (!separator) return fixed;
  const parts = fixed.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return parts.join('.');
}

/**
 * Convert hex color (#RGB or #RRGGBB) to rgba(r,g,b,a) safely.
 */
export function hexToRgba(color: string, alpha: number): string {
  const a = clamp(alpha, 0, 1);
  if (!color) return `rgba(0, 113, 227, ${a})`;
  const trimmed = color.trim();
  if (trimmed.startsWith('rgba(') || trimmed.startsWith('rgb(')) {
    const nums = trimmed.match(/[\d.]+/g);
    if (nums && nums.length >= 3) {
      return `rgba(${nums[0]}, ${nums[1]}, ${nums[2]}, ${a})`;
    }
    return trimmed;
  }
  const hex = trimmed.replace('#', '');
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  if (hex.length >= 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
  }
  return `rgba(0, 113, 227, ${a})`;
}

/**
 * Detect whether the active style tokens belong to a crisp pixel/brutalist hard-edge aesthetic.
 */
export function isHardEdgeStyle(uiStyleId?: string, radius?: number): boolean {
  if (radius === 0) return true;
  if (!uiStyleId) return false;
  return (
    uiStyleId.includes('pixel') ||
    uiStyleId.includes('neobrutalism') ||
    uiStyleId.includes('brutal')
  );
}
