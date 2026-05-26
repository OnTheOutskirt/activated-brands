import { DEFAULT_LISTING } from "./defaults.js";

const STORAGE_KEY = "amazonListingMock_v10_pookie_brand_simple";

export function loadListing() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_LISTING);
    const parsed = JSON.parse(raw);
    return deepMerge(structuredClone(DEFAULT_LISTING), parsed);
  } catch {
    return structuredClone(DEFAULT_LISTING);
  }
}

export function saveListing(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetListing() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(DEFAULT_LISTING);
}

function deepMerge(base, override) {
  if (override === null || override === undefined) return base;
  if (Array.isArray(override)) return override.length ? override : base;
  if (typeof override !== "object") return override;
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val && typeof val === "object" && !Array.isArray(val) && typeof base[key] === "object") {
      base[key] = deepMerge(base[key] ?? {}, val);
    } else if (val !== undefined && val !== "") {
      base[key] = val;
    }
  }
  return base;
}

/** Read file as data URL for image/video preview & persistence */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
