/**
 * Shared modal built on the native <dialog> element.
 * showModal({ title, bodyHtml, actions }) → Promise resolving with the action value.
 */
const dialog = document.getElementById('app-modal');

export function showModal({ title, bodyHtml = '', actions = [] }) {
  return new Promise((resolve) => {
    dialog.innerHTML = `
      <div class="app-modal__card">
        <h2 id="modal-title">${title}</h2>
        <div>${bodyHtml}</div>
        <div class="app-modal__actions">
          ${actions
            .map(
              (action, index) =>
                `<button type="button" class="btn ${action.variant ?? ''}" data-modal-action="${index}">${action.label}</button>`,
            )
            .join('')}
        </div>
      </div>`;

    dialog.querySelectorAll('[data-modal-action]').forEach((button) => {
      button.addEventListener('click', () => {
        dialog.close();
        resolve(actions[Number(button.dataset.modalAction)].value);
      });
    });

    dialog.addEventListener(
      'close',
      () => resolve(null),
      { once: true },
    );

    dialog.showModal();
    dialog.querySelector('#modal-title')?.focus?.();
  });
}
