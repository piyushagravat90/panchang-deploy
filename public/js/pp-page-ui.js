/**
 * pp-page-ui.js  v7
 * ─────────────────────────────────────────────────────────────────
 * Shared breadcrumb + heading injector for:
 *   • Monthly Calendar     (/calendar)
 *   • Planetary Positions  (/planets)
 *   • Muhurta              (/muhurta, /muhurta/:slug)
 *   • Festivals            (/festivals)
 *
 * Reads geo cache written by monthly-calendar-redesign.js (pp-geo-v1)
 * Works as SPA-aware overlay — respects pushState / popState.
 */
(function () {
  'use strict';

  var STYLE_ID     = 'pp-ui-skin';
  var ATTR         = 'data-pp-ui';
  var GEO_KEY      = 'pp-geo-v1';
  var GEO_TTL      = 3600000;  /* 1 hour */
  var SITE_LOC_KEY = 'panchang_location_v2';  /* React app's location picker key */

  /* ── Site location picker (panchang_location_v2) ───────────────── */
  function readSiteLoc() {
    try {
      var raw = localStorage.getItem(SITE_LOC_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      return (d && d.name) ? d : null;
    } catch (e) { return null; }
  }

  /* ── Browser geo cache (pp-geo-v1) ────────────────────────────── */
  function readGeo() {
    try {
      var raw = localStorage.getItem(GEO_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.ts || (Date.now() - d.ts) > GEO_TTL) return null;
      return d;
    } catch (e) { return null; }
  }

  /*
   * locLabel() — priority:
   *   1. panchang_location_v2.name  (user explicitly picked from site picker)
   *   2. pp-geo-v1  city/state/country  (auto-detected from browser GPS)
   */
  function locLabel() {
    var site = readSiteLoc();
    if (site && site.name) return site.name;
    var geo = readGeo();
    if (!geo || !geo.city) return '';
    return [geo.city, geo.state, geo.country].filter(Boolean).join(', ');
  }

  /* ── Language prefix ───────────────────────────────────────────── */
  function langBase() {
    var seg = (location.pathname.split('/')[1] || '').toLowerCase();
    return seg.length === 2 ? '/' + seg : '';
  }

  /* ── Month helpers (for calendar route) ────────────────────────── */
  var MONTH_NAMES_SHORT = ['january','february','march','april','may','june',
                           'july','august','september','october','november','december'];
  var MONTH_LONG = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];

  function getPageMonthYear() {
    var main  = document.querySelector('main') || document.body;
    var heads = main.querySelectorAll('h1,h2');
    for (var i = 0; i < heads.length; i++) {
      var t  = (heads[i].textContent || '').trim();
      var ym = t.match(/\b(20\d{2})\b/);
      if (!ym) continue;
      var lower = t.toLowerCase();
      for (var j = 0; j < MONTH_NAMES_SHORT.length; j++) {
        if (lower.indexOf(MONTH_NAMES_SHORT[j]) !== -1)
          return { year: parseInt(ym[1], 10), month: j + 1 };
      }
    }
    return null;
  }

  /* ── Planets i18n ──────────────────────────────────────────────── */
  var PLANETS_LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
  var PLANETS_I18N = {
    title:   { en:'Planetary Positions (Graha Sthiti)', hi:'ग्रह स्थिति (Graha Sthiti)',   te:'గ్రహ స్థితులు (Graha Sthiti)',   ta:'கிரக நிலை (Graha Sthiti)',   bn:'গ্রহ স্থিতি (Graha Sthiti)',   gu:'ગ્રહ સ્થિતિ (Graha Sthiti)',   mr:'ग्रह स्थिती (Graha Sthiti)',  kn:'ಗ್ರಹ ಸ್ಥಿತಿ (Graha Sthiti)',  ml:'ഗ്രഹ സ്ഥിതി (Graha Sthiti)',  pa:'ਗ੍ਰਹਿ ਸਥਿਤੀ (Graha Sthiti)', or:'ଗ୍ରହ ସ୍ଥିତି (Graha Sthiti)' },
    sub:     { en:'Navagraha Positions',               hi:'नवग्रह स्थिति',                 te:'నవగ్రహ స్థితులు',                ta:'நவகிரக நிலை',                bn:'নবগ্রহ স্থিতি',                gu:'નવગ્રહ સ્થિતિ',                mr:'नवग्रह स्थिती',               kn:'ನವಗ್ರಹ ಸ್ಥಿತಿ',               ml:'നവഗ്രഹ സ്ഥിതി',               pa:'ਨਵਗ੍ਰਹਿ ਸਥਿਤੀ',              or:'ନବଗ୍ରହ ସ୍ଥିତି' },
    home:    { en:'Home',                              hi:'होम',                            te:'హోమ్',                          ta:'முகப்பு',                    bn:'হোম',                          gu:'હોમ',                          mr:'मुख्यपृष्ठ',                  kn:'ಮುಖಪುಟ',                      ml:'ഹോം',                          pa:'ਮੁੱਖ',                        or:'ହୋମ୍' },
    planets: { en:'Planetary Positions',               hi:'ग्रह स्थिति',                   te:'గ్రహ స్థితులు',                  ta:'கிரக நிலை',                  bn:'গ্রহ স্থিতি',                  gu:'ગ્રહ સ્થિતિ',                  mr:'ग्रह स्थिती',                 kn:'ಗ್ರಹ ಸ್ಥಿತಿ',                 ml:'ഗ്രഹ സ്ഥിതി',                 pa:'ਗ੍ਰਹਿ ਸਥਿਤੀ',               or:'ଗ୍ରହ ସ୍ଥିତି' },
  };
  function pI18n(lang, key) {
    var obj = PLANETS_I18N[key];
    if (!obj) return '';
    return obj[lang] || obj['en'] || '';
  }

  /* ── Route detector ────────────────────────────────────────────── */
  var MUHURTA_LABELS = {
    'choghadiya':        'Choghadiya',
    'hora':              'Hora',
    'jain-pachchakkhaan':'Jain Pachchakkhaan',
    'gowri-panchangam':  'Gowri Panchangam',
    'panchaka-rahita':   'Panchaka Rahita',
    'rahu-kalam':        'Rahu Kalam',
    'udaya-lagna':       'Udaya Lagna',
    'pancha-pakshi':     'Pancha Pakshi',
    'vivah-muhurat':     'Vivah Muhurat',
    'griha-pravesh':     'Griha Pravesh',
    'vehicle-purchase':  'Vehicle Purchase',
    'property-purchase': 'Property Purchase',
  };

  function getRouteConfig() {
    var p   = location.pathname;
    var b   = langBase();
    var loc = locLabel();

    /* ── Monthly Calendar ── */
    if (/^(?:\/[a-z]{2})?\/calendar\/?$/i.test(p)) {
      var ym   = getPageMonthYear();
      var year = ym ? ym.year : new Date().getFullYear();
      var monthStr = ym ? MONTH_LONG[ym.month - 1] + ' ' + year : String(year);

      /* Title: "2026 Hindu Calendar for New Delhi, NCT, India" */
      var mainTitle = year + ' Hindu Calendar' + (loc ? ' for ' + loc : '');
      /* Sub-line: month name when known */
      var subLine   = ym ? MONTH_LONG[ym.month - 1] + ' ' + year + ' Panchang' : (year + ' Panchang');

      return {
        title:  mainTitle,
        sub:    subLine,
        crumbs: [
          { label: 'Home',           href: b + '/' },
          { label: 'Hindu Calendar', href: b + '/calendar' },
          { label: monthStr }
        ]
      };
    }

    /* ── Planets ── */
    if (/^(?:\/[a-z]{2})?\/planets\/?$/i.test(p)) {
      var pLang = (b ? b.slice(1) : 'en');
      if (PLANETS_LANGS.indexOf(pLang) === -1) pLang = 'en';
      return {
        title:   pI18n(pLang, 'title'),
        sub:     loc ? '📍 ' + loc : pI18n(pLang, 'sub'),
        crumbs: [
          { label: pI18n(pLang, 'home'),    href: b + '/' },
          { label: pI18n(pLang, 'planets') }
        ]
      };
    }

    /* ── Muhurta ── */
    var muMatch = p.match(/^(?:\/[a-z]{2})?\/muhurta\/?([a-z0-9-]+)?\/?$/i);
    if (muMatch) {
      var slug      = (muMatch[1] || '').toLowerCase();
      var slugLabel = slug ? (MUHURTA_LABELS[slug] || capitalize(slug.replace(/-/g,' '))) : '';
      return {
        title:   slugLabel ? slugLabel + ' Muhurta' : 'Muhurta & Auspicious Times',
        sub:     loc ? '📍 ' + loc : 'Auspicious time calculator',
        crumbs: slugLabel
          ? [{ label:'Home', href:b+'/'}, { label:'Muhurta', href:b+'/muhurta'}, { label:slugLabel }]
          : [{ label:'Home', href:b+'/'}, { label:'Muhurta' }]
      };
    }

    return null;
  }

  function capitalize(s) {
    return s.replace(/\b\w/g, function(c){ return c.toUpperCase(); });
  }

  /* ── CSS ───────────────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = `
/* === PP-PAGE-UI: breadcrumb + heading === */
.pp-ui-wrap {
  /* Match the site's container mx-auto max-w-7xl px-3 sm:px-4 layout */
  max-width: 80rem;
  margin: 0 auto 20px;
  padding: 20px 1rem 18px;
  border-bottom: 1px solid rgba(180,130,0,.15);
  box-sizing: border-box;
  width: 100%;
}
html.dark .pp-ui-wrap {
  border-bottom-color: rgba(255,200,100,.1);
}

/* breadcrumb */
.pp-ui-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px 5px;
  font-size: 12px;
  font-weight: 600;
  color: #7A5C2A;
  margin-bottom: 12px;
  padding: 6px 10px;
  background: rgba(255,248,230,.7);
  border: 1px solid rgba(180,130,0,.14);
  border-radius: 7px;
  width: fit-content;
}
.pp-ui-breadcrumb a {
  color: #9E1226;
  text-decoration: none;
  transition: color .15s;
}
.pp-ui-breadcrumb a:hover { color: #C8380A; text-decoration: underline; }
.pp-ui-breadcrumb-sep {
  color: #C8A060;
  font-size: 11px;
  margin: 0 1px;
  user-select: none;
}
.pp-ui-breadcrumb-cur { color: #4A2E12; font-weight: 700; }
html.dark .pp-ui-breadcrumb {
  background: rgba(34,25,10,.6);
  border-color: rgba(255,200,100,.1);
}

/* heading */
.pp-ui-heading { display: flex; flex-direction: column; gap: 5px; }
.pp-ui-heading-title {
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(22px, 3.5vw, 32px);
  font-weight: 800;
  color: #1E0D04;
  line-height: 1.2;
  margin: 0;
  letter-spacing: -.01em;
}
.pp-ui-heading-sub {
  font-size: 13.5px;
  font-weight: 600;
  color: #7A5C2A;
  margin: 0;
  letter-spacing: .01em;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.pp-ui-heading-sub::before {
  content: '📅';
  font-size: 13px;
  opacity: .8;
}

/* dark */
html.dark .pp-ui-breadcrumb          { color: rgba(220,180,100,.6); }
html.dark .pp-ui-breadcrumb a        { color: #F4906A; }
html.dark .pp-ui-breadcrumb a:hover  { color: #FFB880; }
html.dark .pp-ui-breadcrumb-sep      { color: rgba(220,180,100,.35); }
html.dark .pp-ui-breadcrumb-cur      { color: rgba(240,210,150,.85); }
html.dark .pp-ui-heading-title       { color: #F5E6C8; }
html.dark .pp-ui-heading-sub         { color: rgba(220,180,100,.7); }

@media (max-width: 640px) {
  .pp-ui-breadcrumb    { font-size: 11px; padding: 5px 8px; }
  .pp-ui-heading-title { font-size: 20px; }
  .pp-ui-heading-sub   { font-size: 12px; }
}
    `;
    document.head.appendChild(s);
  }

  /* ── Build DOM ─────────────────────────────────────────────────── */
  function buildUI(cfg) {
    var wrap = document.createElement('div');
    wrap.className = 'pp-ui-wrap';
    wrap.setAttribute(ATTR, '1');

    /* breadcrumb */
    var nav = document.createElement('nav');
    nav.className = 'pp-ui-breadcrumb';
    nav.setAttribute('aria-label', 'Breadcrumb');

    var crumbHtml = cfg.crumbs.map(function(c, i) {
      var sep = i > 0
        ? '<span class="pp-ui-breadcrumb-sep" aria-hidden="true">›</span>'
        : '';
      if (c.href) {
        return sep + '<a href="' + c.href + '">' + escHtml(c.label) + '</a>';
      }
      return sep + '<span class="pp-ui-breadcrumb-cur">' + escHtml(c.label) + '</span>';
    }).join('');
    nav.innerHTML = crumbHtml;

    /* heading */
    var hdg = document.createElement('div');
    hdg.className = 'pp-ui-heading';

    var title = document.createElement('h2');
    title.className   = 'pp-ui-heading-title';
    title.textContent = cfg.title;

    hdg.appendChild(title);

    if (cfg.sub) {
      var sub = document.createElement('p');
      sub.className   = 'pp-ui-heading-sub';
      sub.textContent = cfg.sub;
      hdg.appendChild(sub);
    }

    wrap.appendChild(nav);
    wrap.appendChild(hdg);
    return wrap;
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Find best insertion anchor in <main> ──────────────────────── */
  function findAnchor() {
    var main = document.querySelector('main');
    if (!main) return null;
    /* Find first direct child that has meaningful content */
    var children = main.children;
    for (var i = 0; i < children.length; i++) {
      var c = children[i];
      /* Skip our own elements */
      if (c.hasAttribute(ATTR)) continue;
      /* Skip invisible / utility elements */
      var style = window.getComputedStyle(c);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      return { parent: main, before: c };
    }
    return null;
  }

  /* ── Mount ─────────────────────────────────────────────────────── */
  var lastPath = '';

  function mount() {
    var cfg = getRouteConfig();

    /* Remove old UI if route changed or no longer applicable */
    if (location.pathname !== lastPath) {
      document.querySelectorAll('[' + ATTR + ']').forEach(function(el){ el.remove(); });
    }

    if (!cfg) { lastPath = location.pathname; return; }

    /* Already injected on this path — refresh title + sub if geo just arrived */
    if (location.pathname === lastPath && document.querySelector('[' + ATTR + ']')) {
      var existingTitle = document.querySelector('.pp-ui-heading-title');
      if (existingTitle && cfg.title) existingTitle.textContent = cfg.title;
      var existingSub = document.querySelector('.pp-ui-heading-sub');
      if (existingSub && cfg.sub) existingSub.textContent = cfg.sub;
      return;
    }

    var anchor = findAnchor();
    if (!anchor) return;

    injectStyles();
    var ui = buildUI(cfg);
    anchor.parent.insertBefore(ui, anchor.before);
    lastPath = location.pathname;
  }

  /* ── SPA lifecycle ─────────────────────────────────────────────── */
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function() {
      pending = false;
      mount();
    });
  }

  /* ── Location watcher ─────────────────────────────────────────── */
  function watchLocation() {
    /* A. Intercept localStorage.setItem to catch same-tab site picker changes */
    var _origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(key, value) {
      _origSet(key, value);
      if (key === SITE_LOC_KEY || key === GEO_KEY) {
        /* Small delay so React state settles before we re-read */
        setTimeout(function() { mount(); }, 80);
      }
    };

    /* B. Cross-tab: standard storage event */
    window.addEventListener('storage', function(e) {
      if (e.key === SITE_LOC_KEY || e.key === GEO_KEY) mount();
    });

    /* C. pp-geo-ready event from monthly-calendar-redesign.js */
    window.addEventListener('pp-geo-ready', function() { mount(); });

    /* D. Fallback poll — covers cases where geo loads before we patch setItem */
    if (!locLabel()) {
      var attempts = 0;
      var poller = setInterval(function() {
        attempts++;
        if (locLabel()) { clearInterval(poller); mount(); }
        else if (attempts >= 20) clearInterval(poller);
      }, 600);
    }
  }

  function start() {
    mount();
    watchLocation();

    /* Re-run on DOM changes (React re-renders) */
    var obs = new MutationObserver(function(muts) {
      var ours = muts.every(function(m) {
        return m.type === 'attributes' && m.target &&
               m.target.hasAttribute && m.target.hasAttribute(ATTR);
      });
      if (!ours) schedule();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('popstate', function() { lastPath = ''; schedule(); });
    ['pushState', 'replaceState'].forEach(function(m) {
      var orig = history[m];
      history[m] = function() {
        var r = orig.apply(this, arguments);
        lastPath = '';
        schedule();
        return r;
      };
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
