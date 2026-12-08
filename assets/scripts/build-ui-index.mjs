#!/usr/bin/env node
/**
 * Offline indexer for local open-source UI repos under:
 *   <libraryDir>/local-library/
 *
 * Outputs a lightweight (< 500 KB), fast-loading (< 5ms) index:
 *   <libraryDir>/ui-components-index.json
 *
 * Also precomputes folderStats for all folderRel items in local-library.json
 * so motion-library/src/server.mjs never performs synchronous 36k-file walks
 * inside getLibraryState().
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LIBRARY_DIR = path.resolve(__dirname, '..');
const LOCAL_LIB_DIR = path.join(LIBRARY_DIR, 'local-library');
const LOCAL_LIB_JSON = path.join(LIBRARY_DIR, 'local-library.json');
const OUTPUT_PATH = path.join(LIBRARY_DIR, 'ui-components-index.json');

const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.turbo',
  '.cache',
  'coverage',
  '__tests__',
  '__mocks__',
  '__snapshots__',
  'e2e',
  'fixtures',
  'test',
  'tests',
]);

const SKIP_FILE_RE = /\.(test|spec|stories|story|d)\.(tsx|ts|jsx|js|vue)$/i;
const BOILERPLATE_BASENAMES = new Set([
  'index',
  'layout',
  'page',
  'loading',
  'error',
  'not-found',
  'providers',
  'provider',
  'utils',
  'types',
  'constants',
  'config',
  'schema',
  'meta',
  '_registry',
  '__index__',
]);

/**
 * Curated extraction rules for all 18 local open-source UI repositories.
 * - roots: preferred subpaths containing genuine UI components (relative to repo root)
 * - exts: allowed extensions
 * - maxComponents: per-repo cap to keep total index ~1200-1800 items and < 500 KB
 */
const REPO_SPECS = [
  // Tier 1: Production React/Tailwind/Token building blocks
  {
    repo: 'shadcn-ui',
    tier: 1,
    roots: [
      'apps/v4/registry/bases/radix/ui',
      'apps/v4/registry/bases/radix/blocks',
    ],
    exts: ['.tsx'],
    maxComponents: 110,
    repoTags: ['react', 'tailwind', 'radix', 'minimal'],
  },
  {
    repo: 'tweakcn',
    tier: 1,
    roots: [
      'components/ui',
      'components/examples/cards',
      'utils',
    ],
    exts: ['.tsx', '.ts'],
    includeFilter: (rel) =>
      rel.startsWith('components/ui/') ||
      rel.startsWith('components/examples/cards/') ||
      /theme-presets\.ts$/i.test(rel),
    maxComponents: 80,
    repoTags: ['theme', 'tokens', 'shadcn', 'css-vars'],
  },
  {
    repo: 'tremor',
    tier: 1,
    roots: ['src/components'],
    exts: ['.tsx'],
    maxComponents: 60,
    repoTags: ['chart', 'dashboard', 'kpi', 'finance'],
  },
  {
    repo: 'origin-ui',
    tier: 1,
    roots: [
      'packages/ui/src/components',
      'apps/origin/registry/default/components',
    ],
    exts: ['.tsx'],
    maxComponents: 110,
    repoTags: ['react', 'tailwind', 'micro-ui'],
  },
  {
    repo: 'kibo-ui',
    tier: 1,
    roots: ['packages'],
    exts: ['.tsx'],
    includeFilter: (rel) => !rel.startsWith('packages/patterns/') && !rel.startsWith('packages/shadcn-ui/'),
    maxComponents: 90,
    repoTags: ['react', 'shadcn', 'kanban', 'timeline'],
  },
  {
    repo: 'neobrutalism-ui',
    tier: 1,
    roots: ['src/components/ui', 'src/components/templates'],
    exts: ['.tsx'],
    maxComponents: 90,
    repoTags: ['brutalism', 'pop', 'hard-shadow', 'douyin'],
  },
  {
    repo: 'magicui',
    tier: 1,
    roots: ['apps/www/registry/magicui'],
    exts: ['.tsx'],
    maxComponents: 95,
    repoTags: ['motion', 'beam', 'bento', 'shine'],
  },
  {
    repo: 'motion-primitives',
    tier: 1,
    roots: ['components/core'],
    exts: ['.tsx'],
    maxComponents: 50,
    repoTags: ['motion', 'primitives', 'kinetic'],
  },

  // Tier 2: High-craft animated & visual showcase UI repos
  {
    repo: 'animate-ui',
    tier: 2,
    roots: [
      'packages/react/src/primitives',
      'apps/v2/registry/backgrounds',
      'apps/v2/registry/buttons',
      'apps/v2/registry/components',
      'apps/v1/apps/www/registry/components',
    ],
    exts: ['.tsx'],
    includeFilter: (rel) => !/\/icons\//i.test(rel) && !/hugeicons/i.test(rel),
    maxComponents: 140,
    repoTags: ['animated', 'react', 'spring', 'micro'],
  },
  {
    repo: 'cult-ui',
    tier: 2,
    roots: ['apps/www/registry/default/ui'],
    exts: ['.tsx'],
    maxComponents: 145,
    repoTags: ['apple-mockup', 'ai-ui', 'showcase', 'tailwind'],
  },
  {
    repo: 'kokonut-ui',
    tier: 2,
    roots: ['components/kokonutui'],
    exts: ['.tsx'],
    maxComponents: 135,
    repoTags: ['cards', 'ai-ui', 'glass', 'modern'],
  },
  {
    repo: 'react-bits',
    tier: 2,
    roots: ['src/ts-tailwind'],
    exts: ['.tsx'],
    maxComponents: 180,
    repoTags: ['text-fx', 'background', 'shader', 'interactive'],
  },
  {
    repo: '21st-dev',
    tier: 2,
    roots: ['apps/web/components/ui'],
    exts: ['.tsx'],
    maxComponents: 85,
    repoTags: ['21st-dev', 'react', 'saas', 'tailwind'],
  },
  {
    repo: 'heroui',
    tier: 2,
    roots: ['packages/react/src/components'],
    exts: ['.tsx'],
    maxComponents: 95,
    repoTags: ['glass', 'modern', 'apple-like', 'react'],
  },

  // Tier 3: CSS / Design System / HTML Inspiration Galleries
  {
    repo: 'daisyui',
    tier: 3,
    roots: ['packages/daisyui/src/components', 'packages/daisyui/src/themes'],
    exts: ['.css'],
    maxComponents: 90,
    repoTags: ['css', 'themes', 'tailwind-plugin'],
  },
  {
    repo: 'radix-themes',
    tier: 3,
    roots: ['packages/radix-ui-themes/src/components'],
    exts: ['.tsx', '.css'],
    includeFilter: (rel) => !/\.props\.tsx$/i.test(rel) && !/\/_internal\//i.test(rel),
    maxComponents: 95,
    repoTags: ['radix', 'design-system', 'tokens'],
  },
  {
    repo: 'uiverse-galaxy',
    tier: 3,
    roots: [
      'Cards',
      'Notifications',
      'Toggle-switches',
      'Tooltips',
      'Buttons',
      'Inputs',
      'Forms',
      'Patterns',
      'loaders',
    ],
    exts: ['.html', '.css'],
    maxComponents: 120,
    perRootCap: 15,
    repoTags: ['html-css', 'micro-fx', 'visual-inspo'],
  },
  {
    repo: 'component-gallery',
    tier: 3,
    roots: ['src/content/componentContent', 'src/components'],
    exts: ['.tsx', '.jsx', '.css', '.md', '.mdx'],
    maxComponents: 65,
    repoTags: ['design-system', 'patterns', 'reference'],
  },

  // Physical Brushwork / Chinese Ink / Oil Impasto / Natural Media Engines
  {
    repo: 'ink-painting',
    tier: 2,
    roots: ['.'],
    exts: ['.js', '.html', '.css'],
    includeFilter: (rel) => !rel.startsWith('vendor/') && !rel.startsWith('scripts/'),
    maxComponents: 6,
    repoTags: ['物理笔触', '水墨引擎', '自然媒介', 'ink', 'xuan-paper', 'calligraphy', 'feibai'],
  },
  {
    repo: 'shanshui-webgl',
    tier: 2,
    roots: ['src/engine', 'src/lib', 'src/scenes'],
    exts: ['.js'],
    maxComponents: 22,
    repoTags: ['物理笔触', '水墨引擎', '自然媒介', 'shanshui', 'webgl', 'landscape', 'cunfa'],
  },
  {
    repo: 'shan-shui-inf',
    tier: 2,
    roots: ['.'],
    exts: ['.html', '.md'],
    maxComponents: 3,
    repoTags: ['物理笔触', '水墨引擎', '自然媒介', 'shanshui', 'procedural', 'cunfa'],
  },
  {
    repo: 'inkwash-fluid',
    tier: 2,
    roots: ['.'],
    exts: ['.html', '.js'],
    includeFilter: (rel) => rel !== 'sw.js',
    maxComponents: 4,
    repoTags: ['物理笔触', '水墨引擎', '自然媒介', 'fluid', 'sumi-e', 'webgl2', 'ink-bleed'],
  },
  {
    repo: 'p5-brush',
    tier: 2,
    roots: ['src'],
    exts: ['.js', '.frag', '.vert', '.glsl'],
    maxComponents: 22,
    repoTags: ['物理笔触', '自然媒介', '油画厚涂', 'watercolor', 'flowfield', 'spectral', 'dry-brush'],
  },
  {
    repo: 'fluid-paint-impasto',
    tier: 2,
    roots: ['.', 'shaders'],
    exts: ['.js', '.frag', '.vert', '.css'],
    maxComponents: 18,
    repoTags: ['物理笔触', '油画厚涂', '自然媒介', 'impasto', 'bristle', 'oil-paint', 'webgl', 'shader'],
  },
  {
    repo: 'rough-js',
    tier: 2,
    roots: ['src'],
    exts: ['.ts'],
    maxComponents: 16,
    repoTags: ['物理笔触', '自然媒介', 'hand-drawn', 'sketch', 'hatching', 'rough'],
  },
  {
    repo: 'anisotropic-kuwahara',
    tier: 2,
    roots: ['shaders', '.'],
    exts: ['.glsl', '.cpp'],
    maxComponents: 14,
    repoTags: ['物理笔触', '油画厚涂', '自然媒介', 'kuwahara', 'painterly', 'shader', 'brushstroke'],
  },
];

function walkStats(dir) {
  let fileCount = 0;
  let totalBytes = 0;
  if (!fs.existsSync(dir)) return { fileCount, totalBytes };
  const stack = [dir];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name) || entry.name === '.DS_Store') continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else {
        fileCount++;
        try {
          totalBytes += fs.statSync(full).size;
        } catch {}
      }
    }
  }
  return { fileCount, totalBytes };
}

function collectFiles(rootDir, repoRoot, extsSet, out) {
  if (!fs.existsSync(rootDir)) return;
  const stack = [rootDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (!extsSet.has(ext)) continue;
        if (SKIP_FILE_RE.test(entry.name)) continue;
        const relInsideRepo = path.relative(repoRoot, full).split(path.sep).join('/');
        out.push({ full, relInsideRepo, ext, name: entry.name });
      }
    }
  }
}

function humanizeName(raw) {
  return raw
    .replace(/\.(tsx|jsx|ts|js|mjs|vue|css|html|mdx|md|frag|vert|glsl|cpp)$/i, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function deriveComponentName(relInsideRepo) {
  const parts = relInsideRepo.split('/');
  const base = parts[parts.length - 1].replace(/\.[^.]+$/, '');
  const parent = parts.length >= 2 ? parts[parts.length - 2] : '';
  const grand = parts.length >= 3 ? parts[parts.length - 3] : '';

  if (BOILERPLATE_BASENAMES.has(base.toLowerCase())) {
    if (parent && !BOILERPLATE_BASENAMES.has(parent.toLowerCase()) && !['ui', 'components', 'src', 'default', 'core', 'magicui', 'kokonutui'].includes(parent.toLowerCase())) {
      return humanizeName(parent);
    }
    if (grand) return humanizeName(grand);
  }
  if (/^comp-\d+$/i.test(base)) {
    return `Origin ${base.toUpperCase()}`;
  }
  return humanizeName(base);
}

function inferCategory(relPath, name) {
  const s = `${relPath} ${name}`.toLowerCase();
  if (/(chart|graph|bar-?chart|area-?chart|line-?chart|donut|pie|spark|gauge|radial|progress|tracker|metric|kpi|counter|count-?up|number|ticker|stat|analytics|candle|contribution)/i.test(s)) {
    return 'data';
  }
  if (/(background|aurora|beam|grid-?pattern|dot-?pattern|particle|meteor|stars|warp|ripple|mesh|wave|vortex|spotlight|globe|shader|liquid|fluid|galaxy|hyperspeed|balatro|dither|threads|silk|beams|squares|iridescence|orb|plasma|patterns\/)/i.test(s)) {
    return 'background';
  }
  if (/(text|title|heading|typing|typewriter|word|letter|marquee|morph|scramble|decrypted|glitch|highlight|quote|shiny|sparkle|blur-?text|split-?text|gradient-?text|flip-?words|rotating-?text)/i.test(s)) {
    return 'text';
  }
  if (/(iphone|ipad|mac|apple-|safari|terminal|code-?block|browser|window|dock|dynamic-?island|chat|message|notification|toast|alert|banner|tweet|email|calendar|gantt|kanban|editor|command|search|phone|android|device|os-)/i.test(s)) {
    return 'mockup';
  }
  if (/(card|bento|panel|feature|pricing|profile|credit-?card|ticket|tile|stack|deck|testimonial|showcase|comparison|versus|compare|dashboard)/i.test(s)) {
    return 'card';
  }
  if (/(button|toggle|switch|checkbox|radio|slider|tab|pill|badge|chip|cursor|pointer|magnetic|subscribe)/i.test(s)) {
    return 'control';
  }
  if (/(confetti|fireworks|border|glow|lens|tilt|orbit|shine|beam|trail|spring|motion|animate|bounce|flip|loader|spinner|skeleton|3d|pixel)/i.test(s)) {
    return 'fx';
  }
  return 'layout';
}

function extractTags(repo, relInsideRepo, name, category, repoTags) {
  const tags = new Set([category, ...repoTags.slice(0, 3)]);
  const tokens = `${name} ${relInsideRepo}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && w.length <= 18);
  const stop = new Set([
    'apps', 'www', 'src', 'packages', 'components', 'registry', 'default', 'bases', 'radix',
    'tsx', 'jsx', 'css', 'html', 'mdx', 'index', 'core', 'react', 'tailwind', 'examples',
    'ts', 'v2', 'v4', 'v1', 'web', 'content', 'componentcontent', 'kokonutui', 'magicui',
    'ui', 'theme', 'themes', 'file', 'demo', 'demos', 'primitives',
  ]);
  for (const tok of tokens) {
    if (stop.has(tok) || /^\d+$/.test(tok)) continue;
    tags.add(tok);
    if (tags.size >= 8) break;
  }
  return [...tags];
}

function scorePriority(relInsideRepo, repo) {
  const s = relInsideRepo.toLowerCase();
  let score = 0;
  if (/(chart|kpi|card|bento|apple|iphone|terminal|dock|island|chat|notification|toast|counter|number|beam|aurora|marquee|text|timeline|compare|kanban|dashboard|pricing|gauge|progress|spotlight|glow|badge|modal|dialog|command)/i.test(s)) {
    score += 30;
  }
  if (/\.tsx$/i.test(s)) score += 10;
  if (/\/ui\//i.test(s) || /\/core\//i.test(s) || /\/magicui\//i.test(s) || /\/kokonutui\//i.test(s)) score += 12;
  if (repo === 'origin-ui' && s.startsWith('packages/ui/')) score += 25;
  if (/^comp-\d+\.tsx$/i.test(path.basename(s))) score -= 10;
  return score;
}

function buildFolderStatsForLocalLib() {
  const folderStats = {};
  if (!fs.existsSync(LOCAL_LIB_JSON)) return folderStats;
  let localLib;
  try {
    localLib = JSON.parse(fs.readFileSync(LOCAL_LIB_JSON, 'utf8'));
  } catch {
    return folderStats;
  }

  const seenFolders = new Set();
  for (const item of localLib.items || []) {
    if (item.fileRel || !item.folderRel) continue;
    if (seenFolders.has(item.folderRel)) continue;
    seenFolders.add(item.folderRel);

    const absDir = path.resolve(LIBRARY_DIR, item.folderRel);
    if (!fs.existsSync(absDir)) continue;

    // Fast bounded walk to get count, totalBytes, and top 5 representative files
    let fileCount = 0;
    let totalBytes = 0;
    const topCandidates = [];

    const scoreFile = (rel) => {
      if (/^(index|preview)\.html$/i.test(rel)) return 0;
      if (/^SKILL\.md$/i.test(rel)) return 1;
      if (/^README(\.zh-CN)?\.md$/i.test(rel)) return 2;
      if (/\.(tsx|ts|jsx|js|css|html|py)$/i.test(rel) && !rel.endsWith('meta.json')) return 3;
      if (/\.(md|json)$/i.test(rel) && !rel.endsWith('meta.json')) return 4;
      return 5;
    };

    const stack = [absDir];
    while (stack.length > 0) {
      const cur = stack.pop();
      let entries;
      try {
        entries = fs.readdirSync(cur, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        if (IGNORE_DIRS.has(entry.name) || entry.name === '.DS_Store') continue;
        const full = path.join(cur, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else {
          fileCount++;
          let bytes = 0;
          try {
            bytes = fs.statSync(full).size;
          } catch {}
          totalBytes += bytes;
          const rel = path.relative(absDir, full).split(path.sep).join('/');
          const sc = scoreFile(rel);
          if (topCandidates.length < 24 || sc <= 3) {
            if (topCandidates.length < 40) {
              topCandidates.push({ rel, bytes, sc });
            } else if (sc < 3) {
              topCandidates.push({ rel, bytes, sc });
            }
          }
        }
      }
    }

    topCandidates.sort((a, b) => a.sc - b.sc || a.rel.length - b.rel.length);
    const topFiles = topCandidates.slice(0, 5).map(({ rel, bytes }) => ({ rel, bytes }));
    folderStats[item.folderRel] = {
      fileCount,
      totalBytes,
      primaryRel: topFiles[0]?.rel || null,
      files: topFiles,
    };
  }
  return folderStats;
}

function main() {
  const t0 = Date.now();
  const repoStats = {};
  const components = [];
  const usedIds = new Set();

  for (const spec of REPO_SPECS) {
    const repoDir = path.join(LOCAL_LIB_DIR, spec.repo);
    if (!fs.existsSync(repoDir)) {
      repoStats[spec.repo] = { fileCount: 0, totalBytes: 0, componentCount: 0, tier: spec.tier };
      continue;
    }

    const { fileCount, totalBytes } = walkStats(repoDir);
    const extsSet = new Set(spec.exts);
    const candidates = [];

    for (const rootRel of spec.roots) {
      const rootAbs = path.join(repoDir, rootRel);
      const bucket = [];
      collectFiles(rootAbs, repoDir, extsSet, bucket);
      const filtered = spec.includeFilter ? bucket.filter((f) => spec.includeFilter(f.relInsideRepo)) : bucket;
      if (spec.perRootCap && filtered.length > spec.perRootCap) {
        // Deterministic evenly-spaced pick across sorted files
        const step = filtered.length / spec.perRootCap;
        for (let i = 0; i < spec.perRootCap; i++) {
          candidates.push(filtered[Math.floor(i * step)]);
        }
      } else {
        candidates.push(...filtered);
      }
    }

    // Deduplicate by derived component name within the same repo (prefer .tsx over .css, shorter path)
    const byKey = new Map();
    for (const c of candidates) {
      const name = deriveComponentName(c.relInsideRepo);
      if (!name || name.length < 2) continue;
      const key = `${spec.repo}:${name.toLowerCase()}`;
      const existing = byKey.get(key);
      const cScore = scorePriority(c.relInsideRepo, spec.repo);
      if (
        !existing ||
        cScore > existing.score ||
        (cScore === existing.score && c.relInsideRepo.length < existing.relInsideRepo.length)
      ) {
        byKey.set(key, { ...c, name, score: cScore });
      }
    }

    const uniqueList = [...byKey.values()].sort(
      (a, b) => b.score - a.score || a.name.localeCompare(b.name)
    );
    const selected = uniqueList.slice(0, spec.maxComponents);

    for (const item of selected) {
      const baseSlug = item.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 44);
      let id = `uic-${spec.repo}-${baseSlug || 'comp'}`;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `uic-${spec.repo}-${baseSlug || 'comp'}-${suffix++}`;
      }
      usedIds.add(id);

      const relPath = `local-library/${spec.repo}/${item.relInsideRepo}`;
      const category = inferCategory(item.relInsideRepo, item.name);
      const tags = extractTags(spec.repo, item.relInsideRepo, item.name, category, spec.repoTags);

      components.push({
        id,
        name: item.name,
        repo: spec.repo,
        tier: spec.tier,
        category,
        relPath,
        tags,
      });
    }

    repoStats[spec.repo] = {
      fileCount,
      totalBytes,
      componentCount: selected.length,
      tier: spec.tier,
    };
  }

  const folderStats = buildFolderStatsForLocalLib();

  const payload = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    totalRepos: Object.keys(repoStats).length,
    totalComponents: components.length,
    repoStats,
    components,
    folderStats,
  };

  const jsonStr = JSON.stringify(payload);
  const tmpPath = `${OUTPUT_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, jsonStr + '\n', 'utf8');
  fs.renameSync(tmpPath, OUTPUT_PATH);

  const bytes = Buffer.byteLength(jsonStr, 'utf8');
  const elapsed = Date.now() - t0;
  console.log(
    `Built ${OUTPUT_PATH}\n` +
      `  Repos indexed: ${payload.totalRepos}\n` +
      `  Components curated: ${payload.totalComponents}\n` +
      `  Folder stats cached: ${Object.keys(folderStats).length}\n` +
      `  File size: ${(bytes / 1024).toFixed(1)} KB\n` +
      `  Elapsed: ${elapsed} ms`
  );
  console.log('\nPer-repo breakdown:');
  for (const [repo, st] of Object.entries(repoStats)) {
    console.log(
      `  [T${st.tier}] ${repo.padEnd(18)} components=${String(st.componentCount).padStart(4)}  files=${String(st.fileCount).padStart(5)}`
    );
  }
}

main();
