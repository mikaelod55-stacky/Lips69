// recorder.js — enregistrement par pistes de 8 s (une fonction par passe) et lecture en boucle

export const TRACKS = [
  { key: "vibe", label: "Vibration", max: 255 },
  { key: "rot", label: "Rotation", max: 255 },
  { key: "pump", label: "Pompe", max: 3 },
];

export const DURATION_MS = 8000;
export const TICK_MS = 100;
export const STEPS = DURATION_MS / TICK_MS; // 80 échantillons

const STORE = "telecommande-pistes-v1";

export const tracks = load();

function load() {
  try {
    const t = JSON.parse(localStorage.getItem(STORE) || "{}");
    return { vibe: t.vibe || null, rot: t.rot || null, pump: t.pump || null };
  } catch { return { vibe: null, rot: null, pump: null }; }
}

function save() {
  try { localStorage.setItem(STORE, JSON.stringify(tracks)); } catch {}
}

export const hasAny = () => TRACKS.some((t) => tracks[t.key]);

export function clearTrack(key) { tracks[key] = null; save(); }
export function clearAll() { TRACKS.forEach((t) => (tracks[t.key] = null)); save(); }

let timer = null;
let mode = null; // "rec" | "play" | "count" | null
export const getMode = () => mode;

// apply(i, recKey) : applique les pistes enregistrées à l'index i (sauf la piste en cours d'enregistrement)
// sample() : renvoie la valeur actuelle de la fonction enregistrée
// onTick(i, mode), onEnd(mode)

export function record(key, { sample, apply, onTick, onEnd, onCount }) {
  stop();
  mode = "count";
  let n = 3;
  onCount?.(n);
  timer = setInterval(() => {
    n--;
    if (n > 0) return onCount?.(n);
    clearInterval(timer);
    mode = "rec";
    const data = [];
    let i = 0;
    const step = () => {
      apply(i, key);
      data.push(sample());
      onTick?.(i, mode);
      i++;
      if (i >= STEPS) {
        clearInterval(timer); timer = null; mode = null;
        tracks[key] = data; save();
        onEnd?.("rec");
      }
    };
    step();
    timer = setInterval(step, TICK_MS);
  }, 1000);
}

export function play({ apply, onTick }) {
  stop();
  if (!hasAny()) return;
  mode = "play";
  let i = 0;
  const step = () => { apply(i, null); onTick?.(i, mode); i = (i + 1) % STEPS; };
  step();
  timer = setInterval(step, TICK_MS);
}

export function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  const was = mode;
  mode = null;
  return was;
}
