import { subscribe, setSettings } from '../core/store.js';
import { DIFFICULTIES, DIFFICULTY_KEYS, getDifficultyKey } from '../features/difficulty.js';

/**
 * Collapsible navigation drawer backed by the native <dialog> element:
 * focus trap, Escape and modal semantics come for free.
 * Also owns the global difficulty selector shown inside the drawer.
 */
export function initNavDrawer() {
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('nav-drawer');
  const closeButton = document.getElementById('nav-drawer-close');

  if (!toggle || !drawer || !closeButton) return;

  const open = () => {
    if (drawer.open) return;
    drawer.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    drawer.querySelector('.nav-list a')?.focus();
  };

  const close = () => {
    if (!drawer.open) return;
    drawer.close();
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => (drawer.open ? close() : open()));
  closeButton.addEventListener('click', close);

  // Click on the backdrop (the dialog box itself, outside its content).
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) close();
  });

  // Escape closes the dialog natively: keep the toggle state in sync.
  drawer.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));

  // Navigating (or tapping the current link) must close the drawer.
  drawer.querySelector('.nav-list').addEventListener('click', (event) => {
    if (event.target.closest('a')) close();
  });
  window.addEventListener('hashchange', close);

  initDifficultySelect(drawer);
}

/** Global difficulty selector living in the drawer (kept in sync with the store). */
function initDifficultySelect(drawer) {
  const select = drawer.querySelector('#drawer-difficulty');
  if (!select) return;

  for (const key of DIFFICULTY_KEYS) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = DIFFICULTIES[key].label;
    select.append(option);
  }

  const sync = () => {
    select.value = getDifficultyKey();
  };
  sync();
  subscribe(sync);

  select.addEventListener('change', () => {
    if (DIFFICULTY_KEYS.includes(select.value)) setSettings({ difficulty: select.value });
  });
}
