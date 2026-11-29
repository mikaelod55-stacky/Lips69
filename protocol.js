// protocol.js — traduction paramètres ↔ octets (JoyHub Lips / J-VortexTongue2)
// Ne change pas entre la PWA et l'APK.

export const UUID = {
  service: "0000ffa0-0000-1000-8000-00805f9b34fb",
  tx: "0000ffa1-0000-1000-8000-00805f9b34fb",
};

export const NAME_PREFIX = "J-";

export const state = { vibe: 0, rot: 0, pump: 0 };

const clamp = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)));

// Vibration + rotation : même trame, 0–255 chacune
export function motorsFrame(vibe = state.vibe, rot = state.rot) {
  return new Uint8Array([0xa0, 0x03, clamp(vibe, 0, 255), clamp(rot, 0, 255), 0x00, 0x00, 0xaa]);
}

// Pompe à air : niveau 0–3
export function pumpFrame(level = state.pump) {
  return new Uint8Array([0xa0, 0x0d, 0x00, 0x00, clamp(level, 0, 3), 0xff]);
}

export function stopFrames() {
  return [motorsFrame(0, 0), pumpFrame(0)];
}

export const toHex = (bytes) =>
  [...bytes].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
