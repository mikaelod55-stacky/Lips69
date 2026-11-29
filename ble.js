// ble.js — transport Bluetooth (version PWA / Web Bluetooth)
// Pour l'APK : remplacer ce fichier par une version @capacitor-community/bluetooth-le
// qui exporte les mêmes fonctions.

let device = null;
let tx = null;
let queue = Promise.resolve();

export const isSupported = () => !!navigator.bluetooth;

export async function connect({ service, tx: txUuid, namePrefix, onDisconnect }) {
  device = await navigator.bluetooth.requestDevice({
    filters: [{ namePrefix }],
    optionalServices: [service],
  });
  device.addEventListener("gattserverdisconnected", () => {
    tx = null;
    onDisconnect?.();
  });
  const server = await device.gatt.connect();
  const svc = await server.getPrimaryService(service);
  tx = await svc.getCharacteristic(txUuid);
  return device.name;
}

// Écritures en file pour éviter « GATT operation already in progress »
export function send(bytes) {
  if (!tx) return Promise.resolve();
  queue = queue
    .then(() => (tx.writeValueWithoutResponse ? tx.writeValueWithoutResponse(bytes) : tx.writeValue(bytes)))
    .catch((e) => console.warn("Écriture BLE échouée", e));
  return queue;
}

export async function disconnect() {
  if (device?.gatt?.connected) device.gatt.disconnect();
}

export const isConnected = () => !!tx;
