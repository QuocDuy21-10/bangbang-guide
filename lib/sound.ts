"use client";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Subtle high-tech tick when hovering interactive game cards or nav links.
 */
export function playHoverSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(860, now + 0.03);

  gain.gain.setValueAtTime(0.025, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Crisp arcade button click sound.
 */
export function playClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.055);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.065);
}

/**
 * Bright two-note chime when selecting a Tank or switching tabs.
 */
export function playSelectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25]; // C5 -> E5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.05;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.07, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.12);
  });
}

/**
 * Energetic power-up sweep when launching the game ("Chơi Ngay").
 */
export function playLaunchSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);

  sub.type = "triangle";
  sub.frequency.setValueAtTime(120, now);
  sub.frequency.exponentialRampToValueAtTime(440, now + 0.18);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  sub.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  sub.start(now);
  osc.stop(now + 0.23);
  sub.stop(now + 0.23);
}

/** A recording in public/sounds, named wheel-<name>.mp3. */
export type FileSound = "music" | "tick" | "result";

const recordings = new Map<FileSound, Promise<AudioBuffer>>();
const playing = new Set<() => void>();

function load(ctx: AudioContext, name: FileSound): Promise<AudioBuffer> {
  let recording = recordings.get(name);
  if (!recording) {
    recording = fetch(`/sounds/wheel-${name}.mp3`)
      .then((res) => {
        if (!res.ok) throw new Error(`sound ${name}: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data));
    // A failed download is tried again next time.
    recording.catch(() => recordings.delete(name));
    recordings.set(name, recording);
  }
  return recording;
}

/** Call from a click, which is also what lets the browser play sound later. */
export function loadFileSounds(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  for (const name of ["music", "tick", "result"] as const)
    load(ctx, name).catch(() => {});
}

/** Returns what stops it, even before it has loaded. */
export function playFileSound(name: FileSound): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};
  let source: AudioBufferSourceNode | null = null;
  let stopped = false;
  const stop = () => {
    stopped = true;
    source?.stop();
    playing.delete(stop);
  };
  playing.add(stop);
  load(ctx, name)
    .then((buffer) => {
      if (stopped) return;
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => playing.delete(stop);
      source.start();
    })
    .catch(() => playing.delete(stop));
  return stop;
}

export function stopFileSounds(): void {
  playing.forEach((stop) => stop());
}
