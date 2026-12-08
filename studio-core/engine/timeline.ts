import {
  compileTimeline as compileTimelineCore,
  parseSrt as parseSrtCore,
  parseSrtTime as parseSrtTimeCore,
  resolveActiveSceneAt as resolveActiveSceneAtCore,
  sampleEnergyAt as sampleEnergyAtCore,
} from './timeline-core.mjs';
import type {
  CompiledScene,
  CompiledTimeline,
  PacingTemplate,
  SfxCatalogItem,
  SrtCue,
  StoryboardDocument,
  StyleKit,
  UiStyleItem,
} from './types';

export interface CompileTimelineOptions {
  styleKits?: StyleKit[];
  uiStyles?: UiStyleItem[];
  sfxById?: Record<string, SfxCatalogItem>;
  sfxRoot?: string;
  srtCues?: SrtCue[];
}

export function parseSrtTime(ts: string): number {
  return parseSrtTimeCore(ts);
}

export function parseSrt(srtText: string): SrtCue[] {
  return parseSrtCore(srtText) as SrtCue[];
}

export function compileTimeline(
  doc: StoryboardDocument,
  options: CompileTimelineOptions = {}
): CompiledTimeline {
  return compileTimelineCore(doc, options) as CompiledTimeline;
}

export function resolveActiveSceneAt(
  timeline: CompiledTimeline,
  t: number
): {
  active: CompiledScene | null;
  previous: CompiledScene | null;
  transitionProgress: number;
} {
  return resolveActiveSceneAtCore(timeline, t) as {
    active: CompiledScene | null;
    previous: CompiledScene | null;
    transitionProgress: number;
  };
}

export function sampleEnergyAt(
  doc: StoryboardDocument,
  timeline: CompiledTimeline,
  t: number,
  pacingTemplate?: PacingTemplate | null
): number {
  return sampleEnergyAtCore(doc, timeline, t, pacingTemplate ?? null) as number;
}
