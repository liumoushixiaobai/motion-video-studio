export function parseSrtTime(ts: string): number;
export function parseSrt(srtText: string): Array<{
  id: number;
  startSec: number;
  endSec: number;
  text: string;
}>;
export function compileTimeline(doc: any, options?: any): any;
export function resolveActiveSceneAt(timeline: any, t: number): {
  active: any;
  previous: any;
  transitionProgress: number;
};
export function sampleEnergyAt(
  doc: any,
  timeline: any,
  t: number,
  pacingTemplate?: any
): number;
