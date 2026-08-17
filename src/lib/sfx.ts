/**
 * Ultra-light UI sound effects generated with the Web Audio API — no asset
 * downloads, no autoplay of media. Muted state is persisted in localStorage.
 */
export type SfxName = "click" | "toggle" | "success" | "open";

const KEY = "explorejo-sfx-enabled";

let ctx: AudioContext | null = null;
/** Sound effects are OFF until the traveller opts in (stored preference). */
let enabled = false;

export function sfxEnabled(): boolean {
  return enabled;
}

export function loadSfxPreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(KEY);
    enabled = raw === "1";
  } catch {
    enabled = false;
  }
  return enabled;
}

export function setSfxEnabled(next: boolean) {
  enabled = next;
  try {
    window.localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
}

const recipes: Record<SfxName, { freq: number; to: number; ms: number; gain: number; type: OscillatorType }> = {
  click: { freq: 620, to: 420, ms: 55, gain: 0.05, type: "triangle" },
  toggle: { freq: 380, to: 700, ms: 80, gain: 0.045, type: "sine" },
  success: { freq: 540, to: 880, ms: 160, gain: 0.05, type: "sine" },
  open: { freq: 300, to: 520, ms: 110, gain: 0.04, type: "sine" },
};

/** Plays a soft, short blip. Silently no-ops when muted or unsupported. */
export function playSfx(name: SfxName = "click") {
  if (!enabled || typeof window === "undefined") return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = ctx ?? new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    const r = recipes[name];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = r.type;
    osc.frequency.setValueAtTime(r.freq, now);
    osc.frequency.exponentialRampToValueAtTime(r.to, now + r.ms / 1000);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(r.gain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + r.ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + r.ms / 1000 + 0.02);
  } catch {
    /* audio unavailable — stay silent */
  }
}
