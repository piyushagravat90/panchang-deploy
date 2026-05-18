/**
 * Muhurta Inline View
 * -------------------------------------------------------------------
 * Detects /muhurta/:slug (and /:lang/muhurta/:slug) routes and renders
 * the muhurta page inside the React app's <main> element using the
 * existing computation engine in /muhurta/app.js. The React-rendered
 * children of <main> are hidden via the
 * `main.pp-muhurta-active > *:not(.pp-muhurta-inline)` rule in
 * /muhurta/overlay.css while a muhurta page is showing.
 *
 * No standalone HTML chrome — the React shell still provides the
 * site header / footer / language switcher, so the muhurta pages
 * look and feel like a native part of the site.
 */
(function () {
  const SLUGS = [
    'choghadiya','hora','jain-pachchakkhaan','gowri-panchangam','panchaka-rahita',
    'rahu-kalam','udaya-lagna','pancha-pakshi','vivah-muhurat','griha-pravesh',
    'vehicle-purchase','property-purchase',
  ];
  const LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];

  function pathInfo() {
    const m = location.pathname.match(/^(?:\/([a-z]{2}))?\/muhurta\/?(?:([a-z0-9-]+)\/?)?$/i);
    if (!m) return null;
    const lang = m[1] && LANGS.includes(m[1].toLowerCase()) ? m[1].toLowerCase() : null;
    const slug = m[2] ? m[2].toLowerCase() : '__index__';
    if (slug !== '__index__' && !SLUGS.includes(slug)) return null;
    return { lang, slug };
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      // De-dupe — if the same src is already in the DOM, don't add again.
      const existing = document.querySelector('script[data-pp-mu="' + src + '"]');
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.ppMu = src;
      s.async = false;
      s.onload = () => { s.dataset.loaded = '1'; resolve(); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function loadCss(href) {
    if (document.querySelector('link[data-pp-mu-css="' + href + '"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.ppMuCss = href;
    document.head.appendChild(link);
  }

  let scriptsReady = null;
  function ensureAssets() {
    if (scriptsReady) return scriptsReady;
    loadCss('/muhurta/overlay.css?v=12');
    scriptsReady = (async () => {
      // i18n + content tables → app (which depends on both)
      await loadScript('/muhurta/i18n.js?v=12');
      await loadScript('/muhurta/content.js?v=12');
      await loadScript('/muhurta/app.js?v=12');
    })().catch((err) => {
      console.error('[muhurta-overlay] failed to load assets', err);
      scriptsReady = null;
    });
    return scriptsReady;
  }

  function findMain() {
    return document.querySelector('main')
        || document.querySelector('[role="main"]')
        || document.querySelector('#root > div > div')
        || document.querySelector('#root > div')
        || document.getElementById('root');
  }

  function ensureContainer() {
    const host = findMain();
    if (!host) return null;
    let el = host.querySelector(':scope > .pp-muhurta-inline');
    if (!el) {
      el = document.createElement('div');
      el.className = 'pp-muhurta-inline';
      host.appendChild(el);
    }
    host.classList.add('pp-muhurta-active');
    return el;
  }

  function deactivate() {
    document.querySelectorAll('main.pp-muhurta-active, [role="main"].pp-muhurta-active')
      .forEach((m) => m.classList.remove('pp-muhurta-active'));
    document.querySelectorAll('.pp-muhurta-inline').forEach((el) => el.remove());
  }

  let lastSlug = null;
  let pending = false;

  async function update() {
    const info = pathInfo();
    // Keep the early-hide class in sync for SPA-style navigation.
    if (info) document.documentElement.classList.add('pp-muhurta-route');
    else document.documentElement.classList.remove('pp-muhurta-route');
    if (!info) {
      if (lastSlug !== null) { deactivate(); lastSlug = null; }
      return;
    }
    if (pending) return;
    pending = true;
    try {
      await ensureAssets();
      // Wait for React to mount <main> if it hasn't yet.
      let host = findMain();
      let attempts = 0;
      while (!host && attempts < 30) {
        await new Promise((r) => setTimeout(r, 100));
        host = findMain();
        attempts++;
      }
      const container = ensureContainer();
      if (!container) return;
      if (!window.PanchangMuhurta || !window.PanchangMuhurta.renderInto) return;
      // Re-render whenever slug changes OR container is empty (React may have
      // wiped the host element on a route change).
      if (info.slug !== lastSlug || !container.firstChild) {
        window.PanchangMuhurta.renderInto(container, { slug: info.slug, lang: info.lang || undefined });
        lastSlug = info.slug;
        try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
      }
    } finally {
      pending = false;
    }
  }

  // Watch React mount/unmount cycles. We only re-mount the container —
  // never re-fetch the assets on each mutation.
  const obs = new MutationObserver(() => {
    const info = pathInfo();
    if (!info) return;
    const host = findMain();
    if (!host) return;
    if (!host.classList.contains('pp-muhurta-active') ||
        !host.querySelector(':scope > .pp-muhurta-inline')) {
      lastSlug = null; // force re-render
      update();
    }
  });

  function start() {
    update();
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('popstate', update);
    // Patch pushState/replaceState to trigger an update — the React
    // bundle may navigate without firing popstate.
    const _ps = history.pushState;
    history.pushState = function () {
      const r = _ps.apply(this, arguments);
      setTimeout(update, 0);
      return r;
    };
    const _rs = history.replaceState;
    history.replaceState = function () {
      const r = _rs.apply(this, arguments);
      setTimeout(update, 0);
      return r;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
