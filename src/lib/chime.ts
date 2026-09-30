let ctx: AudioContext | null = null;

/** Soft two-partial bell. Synthesised so there's no audio asset to load. */
export function playChime() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    for (const [freq, gain] of [
      [528, 0.18],
      [792, 0.08],
    ] as const) {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(amp).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    }
  } catch {
    // Audio unavailable. The visual cue still fires.
  }
}

/** Must be called from a user gesture so later chimes are allowed to play. */
export function primeAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* noop */
  }
}
