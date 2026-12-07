import { initRouter, registerRoute } from './modules/core/router.js';
import { subscribe, getProfile } from './modules/core/store.js';
import { mountHome } from './modules/views/home.js';
import { mountGame } from './modules/views/game.js';
import { mountPanel } from './modules/views/panel.js';
import { mountLeaderboard } from './modules/views/leaderboard.js';
import { initNavDrawer } from './modules/ui/nav-drawer.js';

const outlet = document.getElementById('main');

registerRoute('/', mountHome);
registerRoute('/game/:id', mountGame);
registerRoute('/panel', mountPanel);
registerRoute('/leaderboard', mountLeaderboard);

initRouter(outlet);
initNavDrawer();

// Header profile chip, kept in sync with the store.
const chip = document.getElementById('profile-chip');
function renderChip() {
  const { name, avatar } = getProfile();
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = avatar;
  const label = document.createElement('span');
  label.textContent = name;
  chip.replaceChildren(icon, label);
}
subscribe(renderChip);
renderChip();
