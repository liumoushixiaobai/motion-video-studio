#!/usr/bin/env node
/**
 * Optional Sync Script: Shallow-clones curated open-source Physical Brushwork Engines
 * (8 repos) and UI Component Libraries (into `assets/local-library/`), strips `.git`,
 * and runs `assets/scripts/build-ui-index.mjs` to rebuild the local component index.
 *
 * Usage:
 *   node scripts/sync-open-source-libs.mjs             # Clone the 8 lightweight physical brushwork engines (~17 MB)
 *   node scripts/sync-open-source-libs.mjs --all       # Also clone featured React/Tailwind UI libraries
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const LOCAL_LIB_DIR = path.join(ROOT, 'assets', 'local-library');

const BRUSHWORK_REPOS = [
  { slug: 'ink-painting', url: 'https://github.com/dli/paint.git', note: 'Fluid bristle brush & pigment simulation' },
  { slug: 'shan-shui-inf', url: 'https://github.com/LingDong-/shan-shui-inf.git', note: 'Procedural infinite Chinese ink shanshui' },
  { slug: 'p5-brush', url: 'https://github.com/acamposuribe/p5.brush.git', note: 'Physical watercolor, hatch, dry-brush & bleed engine' },
  { slug: 'rough-js', url: 'https://github.com/rough-stuff/rough.git', note: 'Hand-drawn sketchy lines & hachure renderer' },
  { slug: 'anisotropic-kuwahara', url: 'https://github.com/GarrettGunnell/Post-Processing.git', note: 'Anisotropic Kuwahara painterly oil-brush shaders' },
];

const FEATURED_UI_REPOS = [
  { slug: 'magicui', url: 'https://github.com/magicuidesign/magicui.git', note: 'Animated React + Tailwind landing components' },
  { slug: 'react-bits', url: 'https://github.com/DavidHDev/react-bits.git', note: 'High-craft interactive text & motion components' },
  { slug: 'cult-ui', url: 'https://github.com/nolly-studio/cult-ui.git', note: 'Apple-inspired React UI primitives' },
  { slug: 'motion-primitives', url: 'https://github.com/ibelick/motion-primitives.git', note: 'Framer Motion micro-interaction kit' },
];

const includeAll = process.argv.includes('--all');
const targets = includeAll ? [...BRUSHWORK_REPOS, ...FEATURED_UI_REPOS] : BRUSHWORK_REPOS;

fs.mkdirSync(LOCAL_LIB_DIR, { recursive: true });

for (const repo of targets) {
  const dest = path.join(LOCAL_LIB_DIR, repo.slug);
  if (fs.existsSync(dest)) {
    console.log(`• Skip existing: ${repo.slug}`);
    continue;
  }
  console.log(`↓ Shallow-cloning ${repo.slug} (${repo.note})...`);
  const res = spawnSync('git', ['clone', '--depth', '1', repo.url, dest], { stdio: 'inherit' });
  if (res.status === 0) {
    fs.rmSync(path.join(dest, '.git'), { recursive: true, force: true });
    console.log(`✓ Ready: assets/local-library/${repo.slug}`);
  } else {
    console.warn(`⚠ Failed to clone ${repo.slug}, continuing...`);
  }
}

console.log('\nRebuilding offline UI & brushwork component index...');
spawnSync(process.execPath, [path.join(ROOT, 'assets', 'scripts', 'build-ui-index.mjs')], {
  stdio: 'inherit',
});
