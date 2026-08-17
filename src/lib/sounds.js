let audioCtx = null;
let soundEnabled = false;

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(enabled) {
  soundEnabled = !!enabled;
  try { localStorage.setItem("dash_sound", soundEnabled ? "1" : "0"); } catch {}
  if (soundEnabled) {
    const ctx = getCtx();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }
}

export function initSoundPref() {
  try { soundEnabled = localStorage.getItem("dash_sound") === "1"; } catch { soundEnabled = false; }
}

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, startOffset, duration, type = "sine", gain = 0.18) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g);
  g.connect(ctx.destination);
  const t = ctx.currentTime + startOffset;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

// Soft two-note chime for new visitors
export function playVisitorSound() {
  if (!soundEnabled) return;
  try {
    tone(659.25, 0, 0.18, "sine", 0.18);
    tone(987.77, 0.16, 0.25, "sine", 0.18);
  } catch (e) {}
}

// Sharper three-beep alert for new card submissions
export function playCardSound() {
  if (!soundEnabled) return;
  try {
    tone(523.25, 0, 0.12, "triangle", 0.2);
    tone(523.25, 0.16, 0.12, "triangle", 0.2);
    tone(783.99, 0.32, 0.22, "triangle", 0.2);
  } catch (e) {}
}