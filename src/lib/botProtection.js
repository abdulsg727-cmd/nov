// Lightweight client-side bot protection utilities.
// Honeypot: a hidden field that real users never fill; bots tend to populate all inputs.
// Timing: humans take time to fill a form; instant submissions are bot-like.
// Rate limiting: cap submissions per action within a time window (stored in localStorage).

const MIN_FILL_MS = 1500; // submissions faster than this are bot-like

export function now() {
  return Date.now();
}

// Honeypot field — render with <Honeypot /> component; validate with isHoneypotClean(value)
export function isHoneypotClean(value) {
  return !value || value.length === 0;
}

// Timing check — call markFormStart() on mount, then isHumanPaced(start) before submit
export function markFormStart() {
  return now();
}

export function isHumanPaced(start) {
  if (!start) return true;
  return now() - start >= MIN_FILL_MS;
}

// Rate limiting — returns true if the action is allowed, false if rate exceeded
const DEFAULT_WINDOW_MS = 60_000;

export function rateLimit(key, maxAttempts, windowMs = DEFAULT_WINDOW_MS) {
  const k = `novo_rl_${key}`;
  const t = now();
  try {
    const raw = localStorage.getItem(k);
    const entries = raw ? JSON.parse(raw) : [];
    const recent = entries.filter((ts) => t - ts < windowMs);
    if (recent.length >= maxAttempts) return false;
    recent.push(t);
    localStorage.setItem(k, JSON.stringify(recent));
    return true;
  } catch (e) {
    return true; // fail open — never block real users due to storage issues
  }
}