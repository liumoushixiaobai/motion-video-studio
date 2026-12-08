import type { ResolvedSfxCue } from './types';

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

export interface AudioPreviewStatus {
  bgmLoaded: boolean;
  bgmDurationSec: number;
  sfxLoadedCount: number;
  sfxTotalCount: number;
  peaks: number[];
  error?: string;
}

/**
 * Browser WebAudio real-time mixer for Apple Silver-White Studio.
 * Plays project BGM (sliced from bgmStartSec) + all compiled resolvedSfx WAVs
 * in tight sample-accurate sync on Play / Pause / Scrub, and computes waveform peaks
 * for the bottom timeline dock.
 */
export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSourcePath: string | null = null;
  private bgmStartSec = 0;
  private bgmGainDb = -3;
  private sfxGainDb = 0;
  private sfxBuffers = new Map<string, AudioBuffer>();
  private sfxCues: ResolvedSfxCue[] = [];
  private activeNodes: AudioNode[] = [];
  private muted = false;
  private playing = false;
  private playStartedCtxTime = 0;
  private playStartedVideoSec = 0;
  private timelineDurationSec = 10;
  private peaks: number[] = [];

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.playing) {
      const cur = this.getCurrentTime();
      this.stopNodes();
      if (!muted) {
        this.scheduleFrom(cur);
      }
    }
  }

  public getPeaks(): number[] {
    return this.peaks;
  }

  public getCurrentTime(): number {
    if (!this.playing || !this.ctx) {
      return this.playStartedVideoSec;
    }
    const elapsed = Math.max(0, this.ctx.currentTime - this.playStartedCtxTime);
    return Math.min(this.timelineDurationSec, this.playStartedVideoSec + elapsed);
  }

  private computePeaks(buffer: AudioBuffer, startSec: number, durationSec: number, buckets = 480): number[] {
    const sr = buffer.sampleRate;
    const ch0 = buffer.getChannelData(0);
    const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;
    const startSample = Math.max(0, Math.floor(startSec * sr));
    const totalSamples = Math.max(1, Math.floor(durationSec * sr));
    const samplesPerBucket = Math.max(1, Math.floor(totalSamples / buckets));
    const raw: number[] = [];
    let maxPeak = 0.001;

    for (let b = 0; b < buckets; b++) {
      const bStart = startSample + b * samplesPerBucket;
      const bEnd = Math.min(ch0.length, bStart + samplesPerBucket);
      if (bStart >= ch0.length) {
        raw.push(0.04);
        continue;
      }
      const stride = Math.max(1, Math.floor((bEnd - bStart) / 64));
      let peak = 0;
      for (let i = bStart; i < bEnd; i += stride) {
        const v0 = Math.abs(ch0[i] || 0);
        const v1 = ch1 ? Math.abs(ch1[i] || 0) : v0;
        const v = (v0 + v1) * 0.5;
        if (v > peak) peak = v;
      }
      if (peak > maxPeak) maxPeak = peak;
      raw.push(peak);
    }

    return raw.map((v) => Math.max(0.04, Math.min(1, v / maxPeak)));
  }

  public async syncAssets(params: {
    bgmPath?: string;
    bgmStartSec?: number;
    bgmGainDb?: number;
    sfxGainDb?: number;
    durationSec: number;
    resolvedSfx: ResolvedSfxCue[];
  }): Promise<AudioPreviewStatus> {
    const {
      bgmPath,
      bgmStartSec = 0,
      bgmGainDb = -3,
      sfxGainDb = 0,
      durationSec,
      resolvedSfx,
    } = params;

    this.bgmStartSec = Math.max(0, bgmStartSec);
    this.bgmGainDb = bgmGainDb;
    this.sfxGainDb = sfxGainDb;
    this.timelineDurationSec = Math.max(0.1, durationSec);
    this.sfxCues = resolvedSfx;

    let error: string | undefined;

    // Decode BGM if changed
    if (bgmPath && bgmPath !== this.bgmSourcePath) {
      try {
        const ctx = this.ensureContext();
        const url = `/api/file?path=${encodeURIComponent(bgmPath)}`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arr = await resp.arrayBuffer();
        this.bgmBuffer = await ctx.decodeAudioData(arr);
        this.bgmSourcePath = bgmPath;
      } catch (e) {
        error = `BGM load failed: ${e instanceof Error ? e.message : String(e)}`;
        this.bgmBuffer = null;
        this.bgmSourcePath = null;
      }
    } else if (!bgmPath) {
      this.bgmBuffer = null;
      this.bgmSourcePath = null;
    }

    if (this.bgmBuffer) {
      this.peaks = this.computePeaks(this.bgmBuffer, this.bgmStartSec, this.timelineDurationSec, 480);
    } else {
      this.peaks = [];
    }

    // Load unique SFX WAV files in parallel
    const uniquePaths = Array.from(new Set(resolvedSfx.map((c) => c.absPath).filter(Boolean)));
    const ctx = this.ctx || (uniquePaths.length > 0 ? this.ensureContext() : null);
    if (ctx && uniquePaths.length > 0) {
      await Promise.all(
        uniquePaths.map(async (absPath) => {
          if (this.sfxBuffers.has(absPath)) return;
          try {
            const url = `/api/file?path=${encodeURIComponent(absPath)}`;
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arr);
            this.sfxBuffers.set(absPath, decoded);
          } catch {
            // Skip unreadable SFX without failing timeline playback
          }
        })
      );
    }

    return {
      bgmLoaded: Boolean(this.bgmBuffer),
      bgmDurationSec: this.bgmBuffer?.duration ?? 0,
      sfxLoadedCount: uniquePaths.filter((p) => this.sfxBuffers.has(p)).length,
      sfxTotalCount: uniquePaths.length,
      peaks: this.peaks,
      error,
    };
  }

  private stopNodes(): void {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes = [];
  }

  private scheduleFrom(fromSec: number): void {
    this.stopNodes();
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime + 0.015;
    this.playStartedCtxTime = now;
    this.playStartedVideoSec = fromSec;

    const remaining = Math.max(0, this.timelineDurationSec - fromSec);
    if (remaining <= 0.01) return;

    // 1. Schedule BGM
    if (this.bgmBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.bgmBuffer;
      const gain = ctx.createGain();
      gain.gain.value = dbToGain(this.bgmGainDb);
      src.connect(gain);
      gain.connect(ctx.destination);

      const offset = this.bgmStartSec + fromSec;
      if (offset < this.bgmBuffer.duration) {
        const playDur = Math.min(remaining, this.bgmBuffer.duration - offset);
        src.start(now, offset, playDur);
        this.activeNodes.push(src, gain);
      }
    }

    // 2. Schedule all SFX cues from `fromSec` onward
    for (const cue of this.sfxCues) {
      const buf = this.sfxBuffers.get(cue.absPath);
      if (!buf) continue;
      if (cue.atSec + buf.duration < fromSec) continue;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = dbToGain((cue.gainDb ?? -6) + this.sfxGainDb);
      src.connect(gain);
      gain.connect(ctx.destination);

      if (cue.atSec >= fromSec) {
        const delay = cue.atSec - fromSec;
        src.start(now + delay);
      } else {
        const skip = fromSec - cue.atSec;
        if (skip < buf.duration) {
          src.start(now, skip);
        }
      }
      this.activeNodes.push(src, gain);
    }
  }

  public play(fromSec: number): void {
    const ctx = this.ensureContext();
    this.playing = true;
    this.playStartedVideoSec = Math.max(0, Math.min(this.timelineDurationSec, fromSec));
    this.playStartedCtxTime = ctx.currentTime + 0.015;
    if (!this.muted) {
      this.scheduleFrom(this.playStartedVideoSec);
    }
  }

  public pause(): number {
    const cur = this.getCurrentTime();
    this.playing = false;
    this.playStartedVideoSec = cur;
    this.stopNodes();
    return cur;
  }

  public seek(sec: number): void {
    const clamped = Math.max(0, Math.min(this.timelineDurationSec, sec));
    this.playStartedVideoSec = clamped;
    if (this.playing) {
      this.scheduleFrom(clamped);
    }
  }

  /** Play a single SFX cue preview immediately when user clicks a diamond marker */
  public previewSfx(absPath: string, gainDb = -4): void {
    if (this.muted) return;
    const buf = this.sfxBuffers.get(absPath);
    if (!buf) return;
    const ctx = this.ensureContext();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = dbToGain(gainDb + this.sfxGainDb);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(ctx.currentTime);
  }

  public dispose(): void {
    this.playing = false;
    this.stopNodes();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
