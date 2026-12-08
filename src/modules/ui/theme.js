import { getSettings, subscribe } from "../core/store.js";

/** Apply the stored theme to the document root. */
export function applyTheme() {
  const mode = getSettings().theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

/** Apply preferences now and keep them in sync with the store. */
export function initTheme() {
  applyTheme();
  subscribe(applyTheme);
}
