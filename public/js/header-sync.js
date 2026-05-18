/**
 * Header / nav sync.
 *
 * The React bundle ships with a hard-coded primary nav. This script:
 *   1. Watches the DOM and rewrites the rendered nav from
 *      /api/menus/public so admin-panel changes show up live.
 *   2. Intercepts clicks on the rewritten links and uses SPA
 *      navigation (pushState + popstate) so React Router picks up
 *      the change without a full reload. Blog links go through the
 *      inline blog renderer (window.PanchangBlog.open).
 */
(function () {
  const KNOWN_LABELS = [
    "today's panchang", 'monthly calendar', 'muhurta', 'festivals',
    'planetary positions', 'planetary', 'blog',
    // Hindi
    'आज का पंचांग', 'मासिक कैलेंडर', 'मुहूर्त', 'त्योहार', 'ग्रह स्थिति', 'ब्लॉग',
    // Telugu
    'ఈ రోజు పంచాంగం', 'నెలవారీ క్యాలెండర్', 'ముహూర్తం', 'పండుగలు', 'గ్రహ స్థానాలు', 'బ్లాగ్',
    // Tamil
    'இன்றைய பஞ்சாங்கம்', 'மாதாந்திர நாட்காட்டி', 'முஹூர்த்தம்', 'திருவிழாக்கள்', 'கிரக நிலைகள்', 'வலைப்பதிவு',
    // Bengali
    'আজকের পঞ্জিকা', 'মাসিক ক্যালেন্ডার', 'মুহূর্ত', 'উৎসব', 'গ্রহের অবস্থান', 'ব্লগ',
    // Gujarati
    'આજનું પંચાંગ', 'માસિક કૅલેન્ડર', 'મુહૂર્ત', 'તહેવાર', 'ગ્રહ સ્થિતિ', 'બ્લોગ',
    // Marathi
    'आजचे पंचांग', 'मासिक कॅलेंडर', 'मुहूर्त', 'सण', 'ग्रह स्थिती', 'ब्लॉग',
    // Kannada
    'ಇಂದಿನ ಪಂಚಾಂಗ', 'ಮಾಸಿಕ ಕ್ಯಾಲೆಂಡರ್', 'ಮುಹೂರ್ತ', 'ಹಬ್ಬಗಳು', 'ಗ್ರಹ ಸ್ಥಾನಗಳು', 'ಬ್ಲಾಗ್',
    // Malayalam
    'ഇന്നത്തെ പഞ്ചാംഗം', 'മാസിക കലണ്ടർ', 'മുഹൂർത്തം', 'ഉത്സവങ്ങൾ', 'ഗ്രഹ നിലകൾ', 'ബ്ലോഗ്',
    // Punjabi
    'ਅੱਜ ਦਾ ਪੰਚਾਂਗ', 'ਮਾਸਿਕ ਕੈਲੰਡਰ', 'ਮੁਹੂਰਤ', 'ਤਿਉਹਾਰ', 'ਗ੍ਰਹਿ ਸਥਿਤੀ', 'ਬਲੌਗ',
    // Odia
    'ଆଜିର ପଞ୍ଚାଙ୍ଗ', 'ମାସିକ କ୍ୟାଲେଣ୍ଡର', 'ମୁହୂର୍ତ୍ତ', 'ପର୍ବପର୍ବାଣୀ', 'ଗ୍ରହ ସ୍ଥିତି', 'ବ୍ଲଗ୍',
  ];

  // Known route patterns — used as a language-agnostic fallback for nav detection.
  const KNOWN_HREFS = ['/muhurta', '/calendar', '/planets', '/festivals', '/blog'];

  // The React frontend uses URLs of the form /{lang}/{page} where
  // {lang} is one of these codes. We need to prepend the active
  // language to nav hrefs so React routes correctly.
  const LANG_CODES = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];

  function activeLangFromUrl() {
    const seg = (location.pathname.split('/')[1] || '').toLowerCase();
    return LANG_CODES.includes(seg) ? seg : null;
  }
  function withLangPrefix(href) {
    if (!href || /^https?:/i.test(href)) return href;
    if (!href.startsWith('/')) href = '/' + href;
    const first = href.split('/')[1] || '';
    if (LANG_CODES.includes(first.toLowerCase())) return href;
    const lang = activeLangFromUrl() || currentLang() || 'en';
    if (href === '/') return '/' + lang + '/';
    return '/' + lang + href;
  }

  let cachedItems = null;
  let inflight = null;

  function normalizeNode(n) {
    return {
      href: n.href,
      label: n.label,
      is_external: !!n.is_external,
      labels: n.labels || (n.labels_json ? safeParse(n.labels_json) : null),
      children: Array.isArray(n.children) ? n.children.filter((c) => c && c.href && c.label).map(normalizeNode) : [],
    };
  }
  function fetchMenus() {
    if (cachedItems) return Promise.resolve(cachedItems);
    if (inflight) return inflight;
    inflight = fetch('/api/menus/public', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((tree) => {
        cachedItems = (tree || [])
          .filter((n) => n && n.href && n.label)
          .map(normalizeNode);
        return cachedItems;
      })
      .catch(() => [])
      .finally(() => { inflight = null; });
    return inflight;
  }
  function safeParse(s) { try { return JSON.parse(s); } catch { return null; } }

  function looksLikeMainNav(el) {
    if (!el || el.dataset.ppSynced === '1') return false;
    // Never match our own injected elements (pp-nav-has-children, pp-nav-dropdown, etc.)
    if (/\bpp-nav\b/.test(el.className || '')) return false;
    // Never match anything that lives inside an already-synced nav
    if (el.closest('[data-pp-synced="1"]')) return false;
    // Count only direct/shallow links — `:scope a` would include dropdown children
    // from a previously-synced nav and inflate the count. Use a depth-2 selector.
    const links = el.querySelectorAll(':scope > a, :scope > button, :scope > * > a, :scope > * > button, :scope > * > * > a, :scope > * > * > button');
    if (links.length < 3 || links.length > 12) return false;
    let hits = 0;
    for (const a of links) {
      const t = (a.textContent || '').trim().toLowerCase();
      // Match by label text (any supported language)
      if (KNOWN_LABELS.some((k) => t === k || t.includes(k))) { hits++; continue; }
      // Language-agnostic fallback: match by EXACT top-level href only (not sub-routes)
      // Strip lang prefix, then check exact match against known top-level paths.
      const rawHref = (a.getAttribute('href') || '').replace(/^\/[a-z]{2}(\/|$)/, '/').replace(/\/+$/, '') || '/';
      if (KNOWN_HREFS.some((h) => rawHref === h) || rawHref === '/') hits++;
    }
    return hits >= 2;
  }

  function findNavCandidates(root) {
    const out = [];
    // Exclude `header [class*="nav" i]` — it also matches our injected pp-nav-* elements,
    // causing them to be re-processed and overwriting the dropdown with top-level items.
    const selectors = ['nav', 'header nav', '[role="navigation"]', 'header ul'];
    for (const sel of selectors) {
      root.querySelectorAll(sel).forEach((el) => {
        if (looksLikeMainNav(el)) out.push(el);
      });
    }
    return out;
  }

  function currentLang() {
    // Prefer the URL's language prefix when on a /:lang/... route.
    // This is what the user actually sees in the address bar, so the
    // header should match it (otherwise stale localStorage from a
    // previous session can leave the menu in the wrong language).
    const fromUrl = activeLangFromUrl();
    if (fromUrl) return fromUrl;
    try {
      const fromLs = localStorage.getItem('panchang-lang') ||
                     localStorage.getItem('panchang-language') ||
                     localStorage.getItem('lang');
      if (fromLs) return fromLs.toLowerCase().split('-')[0];
    } catch (e) {}
    const html = document.documentElement.getAttribute('lang');
    return (html || 'en').toLowerCase().split('-')[0];
  }
  function labelFor(item) {
    const lang = currentLang();
    if (item.labels && typeof item.labels === 'object' && item.labels[lang]) return item.labels[lang];
    return item.label;
  }

  // Pick the most common class string among existing links — that's
  // the inactive baseline. (The first link could be the active one,
  // which carries the active/red styling; copying that to every new
  // link was making every menu item appear active.)
  function pickBaseClass(links) {
    const counts = new Map();
    let best = '', bestN = 0;
    links.forEach((l) => {
      const c = l.getAttribute('class') || '';
      const n = (counts.get(c) || 0) + 1;
      counts.set(c, n);
      if (n > bestN) { bestN = n; best = c; }
    });
    if (bestN >= 2) return best;
    // Fall back: strip likely active utility classes from the first link.
    const fallback = (links[0] && links[0].getAttribute('class')) || '';
    return fallback
      .split(/\s+/)
      .filter((cls) => !/(?:^|[-:_])(active|current|selected)$/i.test(cls)
                    && !/text-(red|rose|amber|yellow)-/i.test(cls)
                    && !/^bg-(red|rose|amber|yellow)-/i.test(cls))
      .join(' ');
  }

  function pathsEqualish(a, b) {
    return a.replace(/\/+$/, '') === b.replace(/\/+$/, '');
  }

  function rewriteNav(navEl, items) {
    const oldLinks = navEl.querySelectorAll(':scope > a, :scope > button, :scope > * > a, :scope > * > button');
    const baseClass = pickBaseClass(oldLinks);

    const containers = new Set();
    oldLinks.forEach((l) => containers.add(l.parentElement));

    let host = navEl;
    let max = 0;
    containers.forEach((c) => {
      if (!c) return;
      const n = c.querySelectorAll(':scope > a, :scope > button').length;
      if (n > max) { max = n; host = c; }
    });

    while (host.firstChild) host.removeChild(host.firstChild);
    const path = window.location.pathname;
    items.forEach((it) => {
      const finalHref = it.is_external ? it.href : withLangPrefix(it.href);
      const isActive = pathsEqualish(path, finalHref) ||
        (it.children || []).some((c) => pathsEqualish(path, c.is_external ? c.href : withLangPrefix(c.href)));

      const a = document.createElement('a');
      a.setAttribute('href', finalHref);
      if (baseClass) a.setAttribute('class', baseClass);
      if (it.is_external) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
      if (isActive) a.setAttribute('aria-current', 'page');
      a.textContent = labelFor(it);
      a.dataset.ppNav = '1';
      a.dataset.ppRawHref = it.href;

      if (it.children && it.children.length) {
        // Wrap the trigger in a relative container that holds a dropdown.
        const wrap = document.createElement('div');
        wrap.className = 'pp-nav-has-children';
        wrap.appendChild(a);
        // Caret indicator
        const caret = document.createElement('span');
        caret.className = 'pp-nav-caret';
        caret.textContent = '▾';
        a.appendChild(caret);

        const drop = document.createElement('div');
        drop.className = 'pp-nav-dropdown';
        const n = it.children.length;
        const cols = n >= 13 ? 3 : n >= 7 ? 2 : 1;
        drop.style.setProperty('--pp-cols', String(cols));
        drop.setAttribute('data-cols', String(cols));
        if (cols >= 2) wrap.classList.add('pp-nav-wide');
        it.children.forEach((c) => {
          const cHref = c.is_external ? c.href : withLangPrefix(c.href);
          const ca = document.createElement('a');
          ca.setAttribute('href', cHref);
          ca.className = 'pp-nav-dropdown-link';
          ca.textContent = labelFor(c);
          if (pathsEqualish(path, cHref)) ca.setAttribute('aria-current', 'page');
          if (c.is_external) { ca.setAttribute('target', '_blank'); ca.setAttribute('rel', 'noopener'); }
          ca.dataset.ppNav = '1';
          ca.dataset.ppRawHref = c.href;
          drop.appendChild(ca);
        });
        wrap.appendChild(drop);
        host.appendChild(wrap);
      } else {
        host.appendChild(a);
      }
    });

    navEl.dataset.ppSynced = '1';
  }

  // Inject dropdown styles once.
  function ensureDropdownStyles() {
    if (document.getElementById('pp-nav-dropdown-style')) return;
    const s = document.createElement('style');
    s.id = 'pp-nav-dropdown-style';
    s.textContent = `
      .pp-nav-has-children { position: relative; display: inline-block; }
      .pp-nav-has-children > a { display: inline-flex; align-items: center; gap: 4px; }
      .pp-nav-caret { font-size: 0.7em; opacity: 0.7; }
      /* Invisible hover-bridge: closes the visual gap between trigger and
         dropdown so moving the mouse down doesn't break :hover. */
      .pp-nav-has-children::after {
        content: ''; position: absolute; left: 0; right: 0; top: 100%;
        height: 14px; background: transparent; pointer-events: none;
      }
      .pp-nav-has-children:hover::after,
      .pp-nav-has-children.is-open::after { pointer-events: auto; }
      .pp-nav-dropdown {
        position: absolute; top: calc(100% + 10px); left: 0;
        background: #fff; color: #15151A;
        border: 1px solid rgba(0,0,0,0.08);
        border-radius: 10px;
        box-shadow: 0 12px 30px rgba(0,0,0,0.12);
        padding: 8px;
        display: none; z-index: 9999;
        max-height: calc(100vh - 100px);
        overflow-y: auto;
        grid-template-columns: repeat(var(--pp-cols, 1), minmax(180px, 1fr));
        gap: 2px 6px;
      }
      .pp-nav-dropdown[data-cols="2"] { min-width: 380px; }
      .pp-nav-dropdown[data-cols="3"] { min-width: 560px; }
      .pp-nav-has-children:hover > .pp-nav-dropdown,
      .pp-nav-has-children:focus-within > .pp-nav-dropdown,
      .pp-nav-has-children.is-open > .pp-nav-dropdown { display: grid; }
      /* Right-edge protection: anchor wide dropdowns to the trigger's right */
      .pp-nav-has-children.pp-nav-flip > .pp-nav-dropdown { left: auto; right: 0; }
      @media (max-width: 720px) {
        .pp-nav-dropdown { grid-template-columns: 1fr !important; min-width: 0 !important; }
      }
      .pp-nav-dropdown-link {
        display: block; padding: 8px 12px; border-radius: 6px;
        color: #15151A; text-decoration: none; font-size: 14px; font-weight: 500;
        white-space: nowrap;
        cursor: pointer;
        pointer-events: auto;
      }
      .pp-nav-dropdown-link:hover { background: #FFF5B0; color: #15151A; }
      .pp-nav-dropdown-link[aria-current="page"] { background: #15151A; color: #FEDC0B; }
      html.dark .pp-nav-dropdown {
        background: #22222A; color: #f4f4f6;
        border-color: rgba(255,255,255,0.1);
      }
      html.dark .pp-nav-dropdown-link { color: #f4f4f6; }
      html.dark .pp-nav-dropdown-link:hover { background: #2A2A33; }
      html.dark .pp-nav-dropdown-link[aria-current="page"] { background: #FEDC0B; color: #15151A; }
    `;
    document.head.appendChild(s);
  }
  ensureDropdownStyles();

  // JS-managed open state — adds a 220ms close delay so the user can move
  // the mouse from the trigger into the dropdown without it collapsing,
  // and supports tap-to-open on touch devices.
  function bindDropdownInteractivity() {
    if (document._ppNavBound) return;
    document._ppNavBound = true;

    const closeTimers = new WeakMap();
    function open(wrap) {
      const t = closeTimers.get(wrap);
      if (t) { clearTimeout(t); closeTimers.delete(wrap); }
      document.querySelectorAll('.pp-nav-has-children.is-open').forEach((w) => {
        if (w !== wrap) w.classList.remove('is-open');
      });
      wrap.classList.add('is-open');
    }
    function scheduleClose(wrap) {
      const t = setTimeout(() => wrap.classList.remove('is-open'), 220);
      closeTimers.set(wrap, t);
    }

    document.addEventListener('mouseover', (e) => {
      const wrap = e.target.closest('.pp-nav-has-children');
      if (wrap) open(wrap);
    });
    document.addEventListener('mouseout', (e) => {
      const wrap = e.target.closest('.pp-nav-has-children');
      if (!wrap) return;
      const to = e.relatedTarget;
      if (to && wrap.contains(to)) return;
      scheduleClose(wrap);
    });
    // Touch / click on trigger toggles open without navigating immediately.
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.pp-nav-has-children > a');
      if (!trigger) {
        // Click outside any dropdown closes all.
        if (!e.target.closest('.pp-nav-has-children')) {
          document.querySelectorAll('.pp-nav-has-children.is-open').forEach((w) => w.classList.remove('is-open'));
        }
        return;
      }
      const wrap = trigger.parentElement;
      // On touch: first tap opens, second tap navigates.
      const isTouch = matchMedia('(hover: none)').matches;
      if (isTouch && !wrap.classList.contains('is-open')) {
        e.preventDefault();
        e.stopPropagation();
        open(wrap);
      }
    }, true);
    // Esc closes everything
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.pp-nav-has-children.is-open').forEach((w) => w.classList.remove('is-open'));
      }
    });
  }
  bindDropdownInteractivity();

  function flipIfOverflowing() {
    document.querySelectorAll('.pp-nav-has-children.pp-nav-wide').forEach((wrap) => {
      const drop = wrap.querySelector(':scope > .pp-nav-dropdown');
      if (!drop) return;
      // Temporarily make it visible to measure.
      const prevDisplay = drop.style.display;
      drop.style.display = 'grid';
      drop.style.visibility = 'hidden';
      const rect = wrap.getBoundingClientRect();
      const needed = parseInt(getComputedStyle(drop).minWidth) || drop.offsetWidth;
      const overflowsRight = rect.left + needed > window.innerWidth - 12;
      wrap.classList.toggle('pp-nav-flip', overflowsRight);
      drop.style.display = prevDisplay;
      drop.style.visibility = '';
    });
  }

  async function syncAll() {
    const navs = findNavCandidates(document);
    if (navs.length === 0) return;
    const items = await fetchMenus();
    if (!items || items.length === 0) return;
    navs.forEach((n) => { try { rewriteNav(n, items); } catch (e) {} });
    flipIfOverflowing();
  }
  window.addEventListener('resize', () => { try { flipIfOverflowing(); } catch (e) {} });

  // ---- Click interception ----
  // The React bundle doesn't subscribe to `popstate`, so SPA-style
  // pushState navigation has no effect. We use a full page load
  // (location.assign) for normal links so React reroutes correctly.
  // Blog links are special-cased to render inline without a reload.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-pp-nav="1"]');
    if (!a) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const raw = a.dataset.ppRawHref || href;
    // Blog links render inline (no reload).
    if (/^\/blog(\/.*)?$/.test(raw)) {
      e.preventDefault();
      e.stopPropagation();
      const slug = (raw.match(/^\/blog\/([^?#]+)/) || [])[1] || null;
      if (window.PanchangBlog && typeof window.PanchangBlog.open === 'function') {
        window.PanchangBlog.open(slug ? decodeURIComponent(slug) : null);
        return;
      }
      // fall through to full nav if blog renderer not loaded
    }
    if (location.pathname + location.search === href) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    location.assign(href);
  }, true);

  function start() {
    syncAll();
    const obs = new MutationObserver(() => {
      if (start._pending) return;
      start._pending = true;
      requestAnimationFrame(() => { start._pending = false; syncAll(); });
    });
    obs.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('storage', (e) => {
      if (!e.key) return;
      if (['panchang-lang', 'panchang-language', 'lang'].includes(e.key)) {
        document.querySelectorAll('[data-pp-synced="1"]').forEach((n) => { delete n.dataset.ppSynced; });
        syncAll();
      }
    });

    // Same-tab language change watcher — `storage` events only fire
    // across tabs, so we poll currentLang() (which now also reflects
    // the URL prefix) and re-render the header when it changes.
    let __lastLang = currentLang();
    setInterval(() => {
      const cur = currentLang();
      if (cur !== __lastLang) {
        __lastLang = cur;
        document.querySelectorAll('[data-pp-synced="1"]').forEach((n) => { delete n.dataset.ppSynced; });
        syncAll();
      }
    }, 800);

    // Custom event other scripts (overlay, language switcher) can fire
    // to force an immediate header re-sync after writing the new lang.
    window.addEventListener('pp-lang-change', () => {
      __lastLang = currentLang();
      document.querySelectorAll('[data-pp-synced="1"]').forEach((n) => { delete n.dataset.ppSynced; });
      syncAll();
    });

    window.addEventListener('popstate', () => {
      // Update aria-current on synced nav after route change.
      document.querySelectorAll('a[data-pp-nav="1"]').forEach((a) => {
        const href = a.getAttribute('href');
        const active = pathsEqualish(href || '', location.pathname);
        if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
