export type ThemeRole = 'primary' | 'accent' | 'secondary';

export type TransitionType =
  | 'cut'
  | 'flash-cut'
  | 'zoom-punch'
  | 'zoom-through'
  | 'whip-pan-up'
  | 'whip-pan-down'
  | 'whip-pan-left'
  | 'whip-pan-right'
  | 'diagonal-slash'
  | 'split-curtain-v'
  | 'split-curtain-h'
  | 'spin-whip'
  | 'perspective-flip'
  | 'shutter-blinds'
  | 'fade-blur'
  | 'iris-wipe';

export interface SceneClockState {
  globalT: number;
  localT: number;
  duration: number;
  progress: number;
  frame: number;
  localFrame: number;
  fps: number;
  bpm: number;
  beat: number;
  beatPhase: number;
  beatPulse: number;
  energy: number;
  width: number;
  height: number;
  isExporting: boolean;
}

export interface UiStyleDesignSpec {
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

export interface ResolvedStyleTokens {
  role: ThemeRole;
  uiStyleId: string;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceElevated: string;
  fg: string;
  muted: string;
  accent: string;
  accentSoft: string;
  border: string;
  radius: number;
  shadow: string;
  fontDisplay: string;
  fontMono: string;
  uiArchetype?: string;
  designSpec?: UiStyleDesignSpec;
  pattern?: string;
  accent2?: string;
  borderWidth?: number;
  shadowOffset?: number;
}

export type SceneTiming =
  | { mode: 'beats'; count: number }
  | { mode: 'seconds'; duration: number }
  | {
      mode: 'srt';
      cueIds?: number[];
      startSec?: number;
      endSec?: number;
      duration?: number;
    };

export interface LocalSfxCue {
  id?: string;
  atLocalBeat?: number;
  atLocalSec?: number;
  role?: 'whoosh' | 'pop' | 'impact' | 'click' | 'data' | string;
  sfxId?: string;
  file?: string;
  gainDb?: number;
  label?: string;
  note?: string;
}

export interface SceneTransitionSpec {
  type: TransitionType;
  durationSec?: number;
  durSec?: number;
}

export interface StoryboardScene {
  id: string;
  title?: string;
  name?: string;
  chapter?: string;
  type: string; // registry scene type OR "custom:./scenes/Foo.tsx"
  themeRole?: ThemeRole;
  uiStyleId?: string; // optional per-scene override
  l0Backdrop?: string;
  l0Props?: Record<string, unknown>;
  timing?: SceneTiming;
  // Backward-compatible shorthand fields
  beats?: number;
  durationSec?: number;
  transition?: TransitionType | SceneTransitionSpec;
  transitionOut?: TransitionType | SceneTransitionSpec;
  props?: Record<string, unknown>;
  localSfx?: LocalSfxCue[];
  notes?: string;
}

export interface StoryboardAudioConfig {
  bpm: number;
  beatOffsetSec?: number;
  bgmPath?: string;
  bgm?: string;
  bgmStartSec?: number;
  sliceStartSec?: number;
  bgmGainDb?: number;
  sfxGainDb?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  srtPath?: string;
  voiceoverPath?: string;
  voiceoverGainDb?: number;
  energyCurve?: number[];
  energyWindowSec?: number;
  drops?: number[];
}

export interface StoryboardCanvasConfig {
  width: number;
  height: number;
  fps: number;
}

export interface StoryboardDocument {
  version?: string;
  title: string;
  slug?: string;
  description?: string;
  copy?: string;
  styleKitId: string;
  pacingId?: string;
  canvas: StoryboardCanvasConfig;
  audio: StoryboardAudioConfig;
  subtitles?: {
    enabled?: boolean;
    srtPath?: string;
    srtContent?: string;
    positionY?: number;
  };
  scenes: StoryboardScene[];
  meta?: Record<string, unknown>;
}

export interface CompiledScene {
  index: number;
  id: string;
  title: string;
  chapter: string;
  type: string;
  themeRole: ThemeRole;
  uiStyleIdOverride?: string;
  l0Backdrop?: string;
  l0Props: Record<string, unknown>;
  timing: SceneTiming;
  startSec: number;
  endSec: number;
  durationSec: number;
  startBeat: number;
  endBeat: number;
  beatCount: number;
  transitionIn: {
    type: TransitionType;
    durationSec: number;
  };
  props: Record<string, unknown>;
  localSfx: LocalSfxCue[];
  raw: StoryboardScene;
}

export interface ResolvedSfxCue {
  id: string;
  sceneId: string;
  sceneIndex: number;
  atSec: number;
  localSec: number;
  role: string;
  sfxId: string;
  fileRel: string;
  absPath: string;
  gainDb: number;
  syncOffsetSec: number;
  label: string;
}

export interface CompiledChapter {
  index: number;
  title: string;
  startSec: number;
  endSec: number;
  sceneIds: string[];
}

export interface ContactSheetShot {
  sceneIndex: number;
  sceneId: string;
  sceneTitle: string;
  slot: 'start' | 'mid' | 'end';
  t: number;
  localT: number;
  label: string;
}

export interface CompiledTimeline {
  fps: number;
  bpm: number;
  secPerBeat: number;
  beatOffsetSec: number;
  width: number;
  height: number;
  durationSec: number;
  totalFrames: number;
  totalBeats: number;
  scenes: CompiledScene[];
  resolvedSfx: ResolvedSfxCue[];
  chapters: CompiledChapter[];
  contactSheetShots: ContactSheetShot[];
}

export interface StyleKitRole {
  role: ThemeRole;
  label: string;
  ratio: string;
  uiStyleId: string;
  note?: string;
}

export interface StyleKit {
  id: string;
  name: string;
  mode: 'single' | 'palette' | string;
  description: string;
  roles: StyleKitRole[];
  sfxPalette: Record<string, string>;
  defaultPacingId?: string;
  recommendedBpm?: { min: number; ideal: number; max: number } | [number, number] | number;
  suitableCopyTags?: string[];
  appleTokens?: Record<string, unknown>;
}

export interface UiStyleTokensRaw {
  mode: 'light' | 'dark' | string;
  bg: string;
  bg2?: string;
  pattern?: string;
  surface: string;
  surfaceSolid?: string;
  border: string;
  borderWidth?: number;
  radius: number;
  shadow: string;
  shadowOffset?: number;
  text: string;
  textMuted: string;
  accent: string;
  accent2?: string;
  danger?: string;
  success?: string;
  fontHeading: string;
  fontMono: string;
}

export interface UiStyleItem {
  id: string;
  name: string;
  enName?: string;
  category?: string;
  subGroup?: string;
  origin?: string;
  cardVariant?: string;
  sfxMood?: string;
  description?: string;
  uiArchetype?: string;
  designSpec?: UiStyleDesignSpec;
  tags?: string[];
  tokens: UiStyleTokensRaw;
  recommendedSfx?: Record<string, string>;
}

export interface PacingSegment {
  label: string;
  sec: number;
  energy: number;
  color: string;
  note?: string;
}

export interface PacingTemplate {
  id: string;
  name: string;
  category?: string;
  bpm?: number;
  cutInterval?: string;
  idealDuration?: string;
  description?: string;
  segments?: PacingSegment[];
}

export interface SfxCatalogItem {
  id: string;
  name: string;
  enName?: string;
  category?: string;
  durationSec?: number;
  underVoiceoverDb?: number;
  syncHint?: { at?: number; meets?: string; how?: string };
  fileRel: string;
  peaks?: number[];
}

export interface LibraryBundle {
  styleKits: StyleKit[];
  uiStyles: UiStyleItem[];
  pacing: PacingTemplate[];
  sfxById: Record<string, SfxCatalogItem>;
  sfxRoot: string;
}

export type MarkerTool = 'point' | 'box' | 'freehand';

export interface StudioMarker {
  id: string;
  number: number;
  tool: MarkerTool;
  sceneId: string;
  sceneTitle?: string;
  sceneType?: string;
  globalT: number;
  localT: number;
  componentHint?: string;
  // Normalized coordinates (0..1) relative to stage width/height
  x: number;
  y: number;
  w?: number;
  h?: number;
  points?: Array<{ x: number; y: number }>;
  note: string;
  status: 'open' | 'resolved';
  screenshotRel?: string;
  screenshotAbs?: string;
  createdAt: string;
}

export interface StudioCheckpoint {
  id: string;
  label: string;
  createdAt: string;
  sceneCount: number;
  durationSec: number;
  styleKitId: string;
  fileRel: string;
}

export interface SrtCue {
  id: number;
  startSec: number;
  endSec: number;
  text: string;
}

export interface SceneFieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'boolean' | 'color' | 'array' | 'json' | 'string' | 'list';
  options?: Array<string | { label: string; value: string }>;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  description?: string;
}
