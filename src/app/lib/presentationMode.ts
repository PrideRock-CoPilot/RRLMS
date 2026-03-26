const PRESENTATION_MODE_STORAGE_KEY = "rrlms.presentation-mode";
const PRESENTATION_MODE_STORAGE_VALUE = "enabled";
const PRESENTATION_MODE_QUERY_KEY = "presentation";

export function enablePresentationMode() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(PRESENTATION_MODE_STORAGE_KEY, PRESENTATION_MODE_STORAGE_VALUE);
  } catch {
    // Ignore local storage failures for presentation mode.
  }
}

export function isPresentationModeEnabled() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get(PRESENTATION_MODE_QUERY_KEY) === "1") {
      return true;
    }

    return window.localStorage.getItem(PRESENTATION_MODE_STORAGE_KEY) === PRESENTATION_MODE_STORAGE_VALUE;
  } catch {
    return false;
  }
}

export {
  PRESENTATION_MODE_QUERY_KEY,
  PRESENTATION_MODE_STORAGE_KEY,
  PRESENTATION_MODE_STORAGE_VALUE,
};