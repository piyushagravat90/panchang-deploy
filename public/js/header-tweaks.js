(function () {
  /* ─── 1. Inject CSS ──────────────────────────────────────────── */
  var css = `
    /* ── Custom tooltips ── */
    [data-pp-tip] { position: relative; }
    [data-pp-tip]::after {
      content: attr(data-pp-tip);
      position: absolute;
      top: calc(100% + 7px);
      left: 50%;
      transform: translateX(-50%);
      background: #111827;
      color: #f9fafb;
      border-radius: 5px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.14s ease;
      z-index: 10001;
      box-shadow: 0 2px 10px rgba(0,0,0,0.25);
    }
    [data-pp-tip]:hover::after { opacity: 1; }
    .dark [data-pp-tip]::after,
    html.dark [data-pp-tip]::after {
      background: #f1f5f9;
      color: #0f172a;
    }

    /* ── Location: icon-only ── */
    .pp-loc-wrap {
      position: relative;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s;
      cursor: pointer;
    }
    .pp-loc-wrap:hover { background: rgba(0,0,0,0.07); }
    .dark .pp-loc-wrap:hover,
    html.dark .pp-loc-wrap:hover { background: rgba(255,255,255,0.1); }

    /* MapPin svg inside wrapper stays visible */
    .pp-loc-wrap > svg {
      width: 14px !important;
      height: 14px !important;
      pointer-events: none;
      position: relative;
      z-index: 1;
      color: hsl(var(--muted-foreground, 220 8.9% 46.1%));
      flex-shrink: 0;
    }

    /* SelectTrigger button becomes transparent clickable overlay */
    .pp-loc-wrap > [data-testid="location-selector"],
    .pp-loc-wrap [data-testid="location-selector"] {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      opacity: 0 !important;
      cursor: pointer !important;
      border: none !important;
      background: transparent !important;
      padding: 0 !important;
      z-index: 2;
    }

    /* Search button tooltip override (it has its own title attr) */
    #pp-srch-btn { position: relative; }
  `;

  if (!document.getElementById('pp-tweaks-css')) {
    var styleEl = document.createElement('style');
    styleEl.id = 'pp-tweaks-css';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  /* ─── 2. Language-aware tooltip labels ───────────────────────── */
  var TIPS = {
    en: { loc: 'Select Location', lang: 'Language',      search: 'Search  Ctrl+K', dark: 'Toggle Theme'    },
    hi: { loc: 'स्थान चुनें',     lang: 'भाषा',          search: 'खोज  Ctrl+K',    dark: 'थीम बदलें'      },
    te: { loc: 'స్థానం',          lang: 'భాష',           search: 'వెతుకు  Ctrl+K', dark: 'థీమ్ మార్చు'     },
    ta: { loc: 'இடம் தேர்ந்தெடு', lang: 'மொழி',          search: 'தேடு  Ctrl+K',   dark: 'தீம் மாற்று'     },
    bn: { loc: 'স্থান নির্বাচন',   lang: 'ভাষা',          search: 'অনুসন্ধান',      dark: 'থিম পরিবর্তন'    },
    gu: { loc: 'સ્થાન પસંદ',       lang: 'ભાષા',          search: 'શોધ  Ctrl+K',    dark: 'થીમ બદલો'        },
    mr: { loc: 'स्थान निवडा',       lang: 'भाषा',          search: 'शोध  Ctrl+K',    dark: 'थीम बदला'        },
    kn: { loc: 'ಸ್ಥಳ ಆಯ್ಕೆ',         lang: 'ಭಾಷೆ',          search: 'ಹುಡುಕು',         dark: 'ಥೀಮ್ ಬದಲಿಸಿ'     },
    ml: { loc: 'സ്ഥലം',            lang: 'ഭാഷ',           search: 'തിരയുക',         dark: 'തീം മാറ്റുക'      },
    pa: { loc: 'ਸਥਾਨ ਚੁਣੋ',         lang: 'ਭਾਸ਼ਾ',         search: 'ਖੋਜ  Ctrl+K',   dark: 'ਥੀਮ ਬਦਲੋ'       },
    or: { loc: 'ସ୍ଥାନ ବାଛନ୍ତୁ',     lang: 'ଭାଷା',          search: 'ଖୋଜ  Ctrl+K',   dark: 'ଥିମ ବଦଳ'        },
  };

  function getLang() {
    var seg = (window.location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
    return TIPS[seg] ? seg : 'en';
  }

  /* ─── 3. Core tweak logic ─────────────────────────────────────── */
  function applyTweaks() {
    var locTrigger = document.querySelector('[data-testid="location-selector"]');
    var darkBtn    = document.querySelector('[data-testid="btn-dark-mode"]');
    var langBtn    = document.querySelector('[data-testid="language-switcher"]');
    var searchBtn  = document.getElementById('pp-srch-btn');

    if (!locTrigger || !darkBtn || !langBtn) return false;

    var tips = TIPS[getLang()] || TIPS.en;

    /* ── Location: icon-only wrapper ── */
    var locDirectParent = locTrigger.parentElement;
    if (locDirectParent && !locDirectParent.classList.contains('pp-loc-wrap')) {
      locDirectParent.classList.add('pp-loc-wrap');
    }
    if (locDirectParent && !locDirectParent.hasAttribute('data-pp-tip')) {
      locDirectParent.setAttribute('data-pp-tip', tips.loc);
    }

    /* ── Move location to immediately before dark mode ── */
    // Walk up from locDirectParent until we find the element whose parent
    // is the same as darkBtn's parent (both are in the same header flex row).
    var toMove = locDirectParent;
    var safetyLimit = 6;
    while (toMove && toMove.parentElement !== darkBtn.parentElement && safetyLimit-- > 0) {
      toMove = toMove.parentElement;
    }
    if (toMove && toMove.parentElement === darkBtn.parentElement && toMove !== darkBtn) {
      if (toMove.nextElementSibling !== darkBtn) {
        darkBtn.parentElement.insertBefore(toMove, darkBtn);
      }
    }

    /* ── Tooltips ── */
    if (!langBtn.hasAttribute('data-pp-tip'))   langBtn.setAttribute('data-pp-tip', tips.lang);
    if (!darkBtn.hasAttribute('data-pp-tip'))   darkBtn.setAttribute('data-pp-tip', tips.dark);
    if (searchBtn && !searchBtn.hasAttribute('data-pp-tip')) {
      searchBtn.removeAttribute('title');
      searchBtn.setAttribute('data-pp-tip', tips.search);
    }

    return true;
  }

  /* ─── 4. Boot ─────────────────────────────────────────────────── */
  var obs = new MutationObserver(function () { applyTweaks(); });

  function start() {
    applyTweaks();
    [200, 600, 1200, 2500].forEach(function (ms) { setTimeout(applyTweaks, ms); });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
