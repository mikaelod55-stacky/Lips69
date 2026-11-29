// recorder.js — enregistrement par pistes (une fonction par passe, 5 à 30 s) et lecture en boucle
// Chaque piste boucle sur sa propre durée.

export const TRACKS = [
  { key: "vibe", label: "Vibration", max: 255 },
  { key: "rot", label: "Rotation", max: 255 },
  { key: "pump", label: "Pompe", max: 255 },
];

export const TICK_MS = 100;
export const MIN_S = 5;
export const MAX_S = 30;

const STORE = "telecommande-pistes-v3";
const PREF = "telecommande-duree";

export const tracks = load();

function load() {
  try {
    const t = JSON.parse(localStorage.getItem(STORE) || "{}");
    return { vibe: t.vibe || null, rot: t.rot || null, pump: t.pump || null };
  } catch { return { vibe: null, rot: null, pump: null }; }
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(tracks)); } catch {} }

export function getDuration() {
  try { const v = +localStorage.getItem(PREF); if (v >= MIN_S && v <= MAX_S) return v; } catch {}
  return 8;
}
export function setDuration(s) { try { localStorage.setItem(PREF, String(s)); } catch {} }

export const hasAny = () => TRACKS.some((t) => tracks[t.key]);
export const loopSteps = () => Math.max(0, ...TRACKS.map((t) => tracks[t.key]?.length || 0));
export const valueAt = (key, i) => { const d = tracks[key]; return d ? d[i % d.length] : null; };

export function clearTrack(key) { tracks[key] = null; save(); }
export function clearAll() { TRACKS.forEach((t) => (tracks[t.key] = null)); save(); }

let timer = null;
let mode = null; // "arm" | "rec" | "play" | null
let armed = null;
export const getMode = () => mode;
export const armedKey = () => (mode === "arm" || mode === "rec" ? armed?.key : null);

// Arme l'enregistrement : il démarre au premier trigger()
export function arm(key, seconds, handlers) {
  stop();
  mode = "arm";
  armed = { key, steps: Math.round((seconds * 1000) / TICK_MS), ...handlers };
}

let recData = null;

function finishRec() {
  const a = armed, data = recData;
  clearInterval(timer); timer = null; mode = null; armed = null; recData = null;
  if (data && data.length) { tracks[a.key] = data; save(); }
  a.onEnd?.(!!(data && data.length));
}

// Termine l'enregistrement avant la fin et garde ce qui a été enregistré
export function finish() {
  if (mode === "rec") finishRec();
  else if (mode === "arm") stop();
}

export function trigger() {
  if (mode !== "arm") return;
  mode = "rec";
  const a = armed, data = (recData = []);
  let i = 0;
  const step = () => {
    a.apply(i, a.key);
    data.push(a.sample());
    a.onTick?.(i, a.steps);
    i++;
    if (i >= a.steps) finishRec();
  };
  step();
  timer = setInterval(step, TICK_MS);
}

export function play({ apply, onTick }) {
  stop();
  if (!hasAny()) return;
  mode = "play";
  let i = 0;
  const step = () => { apply(i, null); onTick?.(i); i++; };
  step();
  timer = setInterval(step, TICK_MS);
}

export function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  const was = mode;
  mode = null; armed = null; recData = null;
  return was;
}
