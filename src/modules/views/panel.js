import { getGameStats, getProfile, resetAll, setProfile, setSettings, getState } from '../core/store.js';
import { DIFFICULTIES, DIFFICULTY_KEYS } from '../features/difficulty.js';
import { GAMES } from '../data/games.js';
import { showModal } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';
import { formatDate } from '../core/utils.js';

const AVATARS = ['🦊', '🐼', '🐸', '🦄', '🐯', '🐙', '🚀', '⭐'];

export function mountPanel(outlet) {
  outlet.innerHTML = `
    <h1>Panel de control</h1>
    <div class="panel-grid">
      <section class="panel-card" aria-labelledby="panel-profile">
        <h2 id="panel-profile">👤 Perfil</h2>
        <div class="field">
          <label for="profile-name">Nombre del jugador</label>
          <input class="input" id="profile-name" type="text" maxlength="20" autocomplete="nickname" />
        </div>
        <fieldset>
          <legend>Avatar</legend>
          <div class="avatar-picker" role="radiogroup" aria-label="Elige tu avatar"></div>
        </fieldset>
        <button type="button" class="btn" id="save-profile">💾 Guardar perfil</button>
      </section>

      <section class="panel-card" aria-labelledby="panel-settings">
        <h2 id="panel-settings">⚙️ Ajustes</h2>
        <fieldset>
          <legend>Dificultad global</legend>
          <div class="difficulty-options"></div>
        </fieldset>
        <label class="switch">
          <input type="checkbox" id="sound-toggle" />
          <span>🔊 Efectos de sonido</span>
        </label>
        <button type="button" class="btn btn--danger" id="reset-data">🗑️ Borrar todos los datos</button>
      </section>

      <section class="panel-card" aria-labelledby="panel-stats">
        <h2 id="panel-stats">📊 Estadísticas</h2>
        <div data-stats></div>
      </section>
    </div>`;

  renderProfileSection(outlet);
  renderSettingsSection(outlet);
  renderStats(outlet);

  outlet.querySelector('#reset-data').addEventListener('click', async () => {
    const confirmed = await showModal({
      title: '¿Borrar todos los datos?',
      bodyHtml: '<p>Se perderán tu perfil, estadísticas, insignias y clasificación. Esta acción no se puede deshacer.</p>',
      actions: [
        { label: 'Sí, borrar todo', value: true, variant: 'btn--danger' },
        { label: 'Cancelar', value: false, variant: 'btn--secondary' },
      ],
    });
    if (confirmed) {
      resetAll();
      showToast('Datos borrados. ¡Empezamos de cero!', { icon: '🧹', tone: 'success' });
      mountPanel(outlet);
    }
  });
}

function renderProfileSection(outlet) {
  const profile = getProfile();
  const nameInput = outlet.querySelector('#profile-name');
  const picker = outlet.querySelector('.avatar-picker');
  nameInput.value = profile.name;

  for (const avatar of AVATARS) {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'avatar-picker__option';
    option.textContent = avatar;
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', String(avatar === profile.avatar));
    option.setAttribute('aria-label', `Avatar ${avatar}`);
    option.addEventListener('click', () => {
      picker.querySelectorAll('.avatar-picker__option').forEach((el) => el.setAttribute('aria-checked', 'false'));
      option.setAttribute('aria-checked', 'true');
    });
    picker.append(option);
  }

  outlet.querySelector('#save-profile').addEventListener('click', () => {
    const selectedAvatar = outlet.querySelector('.avatar-picker__option[aria-checked="true"]')?.textContent ?? profile.avatar;
    const name = nameInput.value.trim();
    setProfile({ name: name || profile.name, avatar: selectedAvatar });
    showToast('Perfil guardado', { icon: '✅', tone: 'success' });
  });
}

function renderSettingsSection(outlet) {
  const { sound, difficulty } = getState().settings;

  const options = outlet.querySelector('.difficulty-options');
  for (const key of DIFFICULTY_KEYS) {
    const definition = DIFFICULTIES[key];
    const label = document.createElement('label');
    label.className = 'difficulty-option';
    label.innerHTML = `
      <input type="radio" name="difficulty" value="${key}" ${key === difficulty ? 'checked' : ''} />
      <span><strong>${definition.label}</strong><br /><small>${definition.description}</small></span>`;
    options.append(label);
  }
  options.addEventListener('change', (event) => {
    setSettings({ difficulty: event.target.value });
    showToast(`Dificultad cambiada a ${DIFFICULTIES[event.target.value].label}`, { icon: '🎚️', tone: 'success' });
  });

  const soundToggle = outlet.querySelector('#sound-toggle');
  soundToggle.checked = sound;
  soundToggle.addEventListener('change', () => setSettings({ sound: soundToggle.checked }));
}

function renderStats(outlet) {
  const state = getState();
  const container = outlet.querySelector('[data-stats]');

  const rows = GAMES.filter((game) => game.engine !== 'wip')
    .map((game) => {
      const stats = getGameStats(game.id);
      return `
        <tr>
          <th scope="row">${game.icon} ${game.name}</th>
          <td>${stats.played}</td>
          <td>${stats.wins}</td>
          <td>${stats.best.toLocaleString('es-ES')}</td>
          <td>${stats.lastPlayed ? formatDate(stats.lastPlayed) : '—'}</td>
        </tr>`;
    })
    .join('');

  container.innerHTML = `
    <p>🏆 Mejor puntuación total: ${Object.values(state.stats).reduce((sum, stats) => sum + stats.best, 0).toLocaleString('es-ES')}</p>
    <table class="stats-table">
      <thead>
        <tr><th scope="col">Juego</th><th scope="col">Partidas</th><th scope="col">Victorias</th><th scope="col">Récord</th><th scope="col">Última</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}
