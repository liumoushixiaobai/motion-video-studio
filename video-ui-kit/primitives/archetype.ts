import type { ResolvedStyleTokens } from '@core/clock';

export type UiArchetype =
  | 'ukiyo-cartouche'
  | 'ink-scroll'
  | 'oil-impasto-frame'
  | 'klimt-mosaic-frame'
  | 'mucha-arch-poster'
  | 'mondrian-grid-ui'
  | 'bauhaus-poster'
  | 'pop-comic-panel'
  | 'basquiat-neo-brutal'
  | 'rothko-colorfield'
  | 'anime-cinema-hud'
  | 'chrome-y2k-capsule'
  | 'octopath-rpg-plaque'
  | 'persona-jagged-ui'
  | 'zelda-sheikah-slate'
  | 'cyber-chamfer-hud'
  | 'souls-epic-banner'
  | 'cuphead-vintage-card'
  | 'monument-iso-card'
  | 'apple-bento-glass'
  | 'hardware-knob-panel'
  | 'nothing-dotmatrix'
  | 'linear-command-palette'
  | 'retro-os-window'
  | 'bloomberg-terminal'
  | 'art-deco-ziggurat'
  | 'risograph-zine'
  | 'editorial-magazine';

export interface StyleDesignSpec {
  containerShape?: string;
  layoutGrammar?: string;
  ornaments?: string[];
  typographyRule?: string;
  motionSignature?: string;
  componentExamples?: string[];
  previewCaption?: string;
  microMotif?: string;
  microDetails?: string[];
}

export interface ArchetypeTokenView {
  uiStyleId?: string;
  uiArchetype?: string;
  designSpec?: StyleDesignSpec;
}

const VALID_ARCHETYPES = new Set<string>([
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

/**
 * Resolve the structural UI archetype from style tokens, with intelligent fallback
 * inference from `uiStyleId` when `uiArchetype` is omitted.
 */
export function resolveUiArchetype(tokens: ResolvedStyleTokens): UiArchetype {
  const ext = tokens as unknown as ArchetypeTokenView;
  if (ext.uiArchetype && VALID_ARCHETYPES.has(ext.uiArchetype)) {
    return ext.uiArchetype as UiArchetype;
  }

  const id = (tokens.uiStyleId || '').toLowerCase();
  if (!id) return 'apple-bento-glass';

  if (id.includes('ukiyo') || id.includes('hokusai') || id.includes('hiroshige')) return 'ukiyo-cartouche';
  if (id.includes('ink') || id.includes('qibaishi') || id.includes('zhangdaqian') || id.includes('xubeihong') || id.includes('wuguanzhong') || id.includes('wangximeng') || id.includes('okami') || id.includes('tsushima') || id.includes('celadon') || id.includes('porcelain')) return 'ink-scroll';
  if (id.includes('klimt') || id.includes('dunhuang') || id.includes('stained-glass') || id.includes('lacquer')) return 'klimt-mosaic-frame';
  if (id.includes('mucha') || id.includes('art-nouveau') || id.includes('amano')) return 'mucha-arch-poster';
  if (id.includes('mondrian') || id.includes('de-stijl') || id.includes('klee')) return 'mondrian-grid-ui';
  if (id.includes('bauhaus') || id.includes('kandinsky') || id.includes('memphis') || id.includes('pentagram') || id.includes('spotify')) return 'bauhaus-poster';
  if (id.includes('warhol') || id.includes('lichtenstein') || id.includes('kusama') || id.includes('murakami') || id.includes('splatoon') || id.includes('mario')) return 'pop-comic-panel';
  if (id.includes('basquiat') || id.includes('haring') || id.includes('nara') || id.includes('neobrutal') || id.includes('brutal') || id.includes('gumroad')) return 'basquiat-neo-brutal';
  if (id.includes('persona') || id.includes('valorant') || id.includes('zzz') || id.includes('akira') || id.includes('otomo')) return 'persona-jagged-ui';
  if (id.includes('octopath') || id.includes('stardew') || id.includes('celeste') || id.includes('pixel-arcade') || id.includes('final-fantasy')) return 'octopath-rpg-plaque';
  if (id.includes('zelda') || id.includes('sheikah') || id.includes('hollow-knight') || id.includes('hades') || id.includes('destiny')) return 'zelda-sheikah-slate';
  if (id.includes('cyber') || id.includes('death-stranding') || id.includes('arknights') || id.includes('nier') || id.includes('palantir') || id.includes('hud')) return 'cyber-chamfer-hud';
  if (id.includes('wukong') || id.includes('elden') || id.includes('black-gold') || id.includes('souls')) return 'souls-epic-banner';
  if (id.includes('cuphead') || id.includes('reverse-1999') || id.includes('animal-crossing')) return 'cuphead-vintage-card';
  if (id.includes('monument') || id.includes('origami') || id.includes('minecraft') || id.includes('picasso') || id.includes('matisse')) return 'monument-iso-card';
  if (id.includes('teenage') || id.includes('dieter') || id.includes('leica') || id.includes('watch')) return 'hardware-knob-panel';
  if (id.includes('nothing') || id.includes('gameboy')) return 'nothing-dotmatrix';
  if (id.includes('pixel-mac') || id.includes('win95') || id.includes('platinum') || id.includes('classic-mac')) return 'retro-os-window';
  if (id.includes('bloomberg') || id.includes('terminal')) return 'bloomberg-terminal';
  if (id.includes('art-deco') || id.includes('bioshock')) return 'art-deco-ziggurat';
  if (id.includes('risograph') || id.includes('zine') || id.includes('cyanotype') || id.includes('woodcut')) return 'risograph-zine';
  if (id.includes('sorayama') || id.includes('y2k') || id.includes('vaporwave') || id.includes('acid') || id.includes('lusion')) return 'chrome-y2k-capsule';
  if (id.includes('ghibli') || id.includes('miyazaki') || id.includes('shinkai') || id.includes('star-rail') || id.includes('blue-archive') || id.includes('wong') || id.includes('wes-anderson') || id.includes('kodak')) return 'anime-cinema-hud';
  if (id.includes('vangogh') || id.includes('monet') || id.includes('rembrandt') || id.includes('vermeer') || id.includes('morandi') || id.includes('munch') || id.includes('arcane') || id.includes('disco')) return 'oil-impasto-frame';
  if (id.includes('rothko') || id.includes('klein') || id.includes('sugimoto') || id.includes('hopper') || id.includes('magritte') || id.includes('dali') || id.includes('wabi') || id.includes('ando')) return 'rothko-colorfield';
  if (id.includes('linear') || id.includes('vercel') || id.includes('raycast') || id.includes('stripe') || id.includes('framer') || id.includes('figma') || id.includes('github') || id.includes('shadcn')) return 'linear-command-palette';
  if (id.includes('editorial') || id.includes('swiss') || id.includes('notion') || id.includes('monocle') || id.includes('aesop') || id.includes('muji')) return 'editorial-magazine';

  return 'apple-bento-glass';
}

export function getDesignSpec(tokens: ResolvedStyleTokens): StyleDesignSpec | undefined {
  return (tokens as unknown as ArchetypeTokenView).designSpec;
}

/**
 * Resolve the fine-grained `microMotif` identifier from `tokens.designSpec.microMotif`,
 * falling back cleanly to `uiStyleId` or `uiArchetype` inference.
 */
export function resolveMicroMotif(tokens: ResolvedStyleTokens, archetype: UiArchetype): string {
  const spec = getDesignSpec(tokens);
  if (spec?.microMotif && typeof spec.microMotif === 'string') {
    return spec.microMotif.trim().toLowerCase();
  }

  const id = (tokens.uiStyleId || '').toLowerCase();
  if (id.includes('hokusai')) return 'great-wave-fuji';
  if (id.includes('hiroshige')) return 'rain-bridge';
  if (id.includes('qibaishi') || id.includes('xubeihong')) return 'ink-lotus-seal';
  if (id.includes('zhangdaqian')) return 'mineral-splash-gold';
  if (id.includes('wangximeng')) return 'silk-peaks';
  if (id.includes('vangogh') || id.includes('starry')) return 'starry-swirl';
  if (id.includes('monet')) return 'water-lilies';
  if (id.includes('kusama')) return 'infinity-dots';
  if (id.includes('warhol')) return 'warhol-quad';
  if (id.includes('lichtenstein')) return 'benday-boom';
  if (id.includes('klimt') || id.includes('dunhuang')) return 'gold-tiles';
  if (id.includes('mucha')) return 'mucha-halo';
  if (id.includes('mondrian')) return 'mondrian-blocks';
  if (id.includes('basquiat')) return 'crown-graffiti';
  if (id.includes('octopath')) return 'octopath-bp-filigree';
  if (id.includes('stardew')) return 'stardew-wood';
  if (id.includes('persona')) return 'p5-ransom-star';
  if (id.includes('valorant')) return 'valorant-slash';
  if (id.includes('zelda') || id.includes('sheikah')) return 'sheikah-runes';
  if (id.includes('cyber')) return 'cyber-glitch-ram';
  if (id.includes('teenage')) return 'te-knobs-lcd';
  if (id.includes('leica')) return 'leica-red-dot';
  if (id.includes('nothing')) return 'nothing-glyph';
  if (id.includes('apple')) return 'apple-island-bento';
  if (id.includes('pixel-mac') || id.includes('platinum') || id.includes('win95')) return 'classic-pinstripe';
  if (id.includes('art-deco') || id.includes('bioshock')) return 'deco-sunburst';
  if (id.includes('risograph') || id.includes('zine')) return 'riso-offset';

  switch (archetype) {
    case 'ukiyo-cartouche': return 'great-wave-fuji';
    case 'ink-scroll': return 'ink-lotus-seal';
    case 'oil-impasto-frame': return 'starry-swirl';
    case 'klimt-mosaic-frame': return 'gold-tiles';
    case 'mucha-arch-poster': return 'mucha-halo';
    case 'mondrian-grid-ui': return 'mondrian-blocks';
    case 'pop-comic-panel': return 'benday-boom';
    case 'basquiat-neo-brutal': return 'crown-graffiti';
    case 'octopath-rpg-plaque': return 'octopath-bp-filigree';
    case 'persona-jagged-ui': return 'p5-ransom-star';
    case 'zelda-sheikah-slate': return 'sheikah-runes';
    case 'cyber-chamfer-hud': return 'cyber-glitch-ram';
    case 'hardware-knob-panel': return 'te-knobs-lcd';
    case 'nothing-dotmatrix': return 'nothing-glyph';
    case 'retro-os-window': return 'classic-pinstripe';
    case 'art-deco-ziggurat': return 'deco-sunburst';
    case 'risograph-zine': return 'riso-offset';
    case 'apple-bento-glass': return 'apple-island-bento';
    default: return archetype;
  }
}

export type SurfaceTextureKind =
  | 'none'
  | 'paper-grain'
  | 'canvas-weave'
  | 'brushed-metal'
  | 'dot-matrix'
  | 'crt-scanlines'
  | 'wood-plank';

export function resolveSurfaceTexture(
  archetype: UiArchetype,
  microMotif: string
): SurfaceTextureKind {
  if (microMotif.includes('wood') || microMotif.includes('stardew')) return 'wood-plank';
  if (microMotif.includes('leica') || microMotif.includes('te-knob') || microMotif.includes('chrome')) {
    return 'brushed-metal';
  }
  if (microMotif.includes('nothing') || microMotif.includes('glyph') || archetype === 'nothing-dotmatrix') {
    return 'dot-matrix';
  }
  if (
    microMotif.includes('cyber') ||
    microMotif.includes('glitch') ||
    archetype === 'cyber-chamfer-hud' ||
    archetype === 'bloomberg-terminal'
  ) {
    return 'crt-scanlines';
  }
  if (
    archetype === 'oil-impasto-frame' ||
    microMotif.includes('starry') ||
    microMotif.includes('lilies') ||
    microMotif.includes('silk')
  ) {
    return 'canvas-weave';
  }
  if (
    archetype === 'ukiyo-cartouche' ||
    archetype === 'ink-scroll' ||
    archetype === 'risograph-zine' ||
    archetype === 'editorial-magazine' ||
    archetype === 'cuphead-vintage-card' ||
    archetype === 'mucha-arch-poster'
  ) {
    return 'paper-grain';
  }
  if (archetype === 'hardware-knob-panel' || archetype === 'chrome-y2k-capsule') {
    return 'brushed-metal';
  }
  return 'none';
}
