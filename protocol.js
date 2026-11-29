// protocol.js — traduction paramètres ↔ octets (JoyHub Lips / J-VortexTongue2)
// Ne change pas entre la PWA et l'APK.

export const UUID = {
  service: "0000ffa0-0000-1000-8000-00805f9b34fb",
  tx: "0000ffa1-0000-1000-8000-00805f9b34fb",
};

export const NAME_PREFIX = "J-";

// pump = valeur analogique 0–255 (interface) ; pumpLevel = niveau réel envoyé (0–3)
export const state = { vibe: 0, rot: 0, pump: 0, pumpLevel: 0 };

// Nombre de niveaux de pompe envoyés (3 = officiel ; 8 = essai de niveaux intermédiaires)
export const pumpCfg = { levels: 3 };
export const PUMP_PERIOD_MS = 1500;

const clamp = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)));

// Vibration + rotation : même trame, 0–255 chacune
export function motorsFrame(vibe = state.vibe, rot = state.rot) {
  return new Uint8Array([0xa0, 0x03, clamp(vibe, 0, 255), clamp(rot, 0, 255), 0x00, 0x00, 0xaa]);
}

// Pompe à air : niveau 0–3
export function pumpFrame(level = state.pumpLevel) {
  return new Uint8Array([0xa0, 0x0d, 0x00, 0x00, clamp(level, 0, pumpCfg.levels), 0xff]);
}

// Simule une valeur analogique 0–255 en alternant deux niveaux voisins (modulation sur PUMP_PERIOD_MS)
// ex. 128 → 1,5 → moitié du temps niveau 1, moitié niveau 2
export function pumpLevelAt(analog, tMs) {
  const n = pumpCfg.levels;
  const x = (clamp(analog, 0, 255) / 255) * n;
  const lo = Math.floor(x), frac = x - lo;
  if (lo >= n || frac < 0.05) return Math.min(lo, n);
  if (frac > 0.95) return lo + 1;
  return (tMs % PUMP_PERIOD_MS) / PUMP_PERIOD_MS < frac ? lo + 1 : lo;
}

export function stopFrames() {
  return [motorsFrame(0, 0), pumpFrame(0)];
}

export const toHex = (bytes) =>
  [...bytes].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
