const routes = [];
let outlet = null;
let cleanup = null;

export function registerRoute(pattern, handler) {
  const segments = pattern.split('/').filter(Boolean);
  routes.push({ segments, handler });
}

function matchRoute(path) {
  const segments = path.split('/').filter(Boolean);
  for (const route of routes) {
    if (route.segments.length !== segments.length) continue;
    const params = {};
    const matched = route.segments.every((seg, i) => {
      if (seg.startsWith(':')) {
        params[seg.slice(1)] = decodeURIComponent(segments[i]);
        return true;
      }
      return seg === segments[i];
    });
    if (matched) return { handler: route.handler, params };
  }
  return null;
}

let firstRender = true;

function render() {
  if (!outlet) return;
  const canTransition = !firstRender && typeof document.startViewTransition === 'function';
  firstRender = false;
  // Animate route changes with the View Transitions API when available.
  if (canTransition) {
    document.startViewTransition(renderNow);
  } else {
    renderNow();
  }
}

function renderNow() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  outlet.className = '';

  const path = location.hash.slice(1) || '/';
  const match = matchRoute(path);

  outlet.innerHTML = '';
  if (match) {
    cleanup = match.handler(outlet, match.params);
  } else {
    outlet.innerHTML = `
      <section class="empty-state">
        <h1>Página no encontrada</h1>
        <p>La ruta <code>${path}</code> no existe.</p>
        <p><a class="btn" href="#/">Volver al inicio</a></p>
      </section>`;
  }

  updateActiveNav(path);
  const heading = outlet.querySelector('h1, h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: false });
  }
}

function updateActiveNav(path) {
  const links = document.querySelectorAll('[data-nav]');
  for (const link of links) {
    const target = link.dataset.nav;
    const isActive = target === '/' ? path === '/' : path.startsWith(target);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

export function initRouter(element) {
  outlet = element;
  window.addEventListener('hashchange', render);
  render();
}

export function navigate(path) {
  if (location.hash === `#${path}`) {
    // Same route (e.g. "play again"): force a re-render manually.
    render();
  } else {
    location.hash = path;
  }
}
