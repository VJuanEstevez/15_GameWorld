import { sfx } from './sound.js';

const region = document.getElementById('toast-region');

export function showToast(message, { icon = '⭐', tone = 'info', duration = 3500 } = {}) {
  const toast = document.createElement('p');
  toast.className = `toast toast--${tone}`;
  toast.innerHTML = `<span aria-hidden="true">${icon}</span><span>${message}</span>`;
  region.append(toast);
  setTimeout(() => toast.remove(), duration);
}

/** Celebration toast for a newly unlocked achievement. */
export function showBadgeToast(achievement) {
  sfx.badge();
  showToast(`Insignia desbloqueada: <strong>${achievement.title}</strong>`, {
    icon: achievement.icon,
    tone: 'badge',
    duration: 4500,
  });
}
