export function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export function isLowPowerDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  return cores <= 4 || saveData;
}

export function scenePixelRatio(): number {
  if (typeof window === "undefined") return 1;
  const cap = isLowPowerDevice() ? 1 : 1.75;
  return Math.min(window.devicePixelRatio || 1, cap);
}
