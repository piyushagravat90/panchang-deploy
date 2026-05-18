/**
 * Monthly Calendar Redesign — Drikpanchang-inspired  v13
 * -------------------------------------------------------
 * • Warm cream/amber cells, crimson weekday header bar
 * • Color-coded Ekadashi/Amavasya/Purnima/Today cells
 * • "Today's Panchang" summary banner
 * • Location title: "Monthly Panchang for City, State, Country"
 * • Auto-fetch geolocation on page load (Nominatim reverse geocoding)
 * • Dark-mode support
 */
(function () {
  'use strict';

  var STYLE_ID    = 'pp-cal-skin';
  var WRAP_CLS    = 'pp-cal-on';
  var GEO_KEY      = 'pp-geo-v1';
  var GEO_TTL      = 3600000;          /* 1 hour */
  var SITE_LOC_KEY = 'panchang_location_v2';
  var LOC_TITLE_ID = 'pp-cal-loc-title';

  /* ── Geo cache helpers ─────────────────────────────────────────── */
  function readGeoCache() {
    try {
      var raw = localStorage.getItem(GEO_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.ts || (Date.now() - d.ts) > GEO_TTL) return null;
      return d;
    } catch (e) { return null; }
  }

  function writeGeoCache(data) {
    try {
      localStorage.setItem(GEO_KEY, JSON.stringify(
        Object.assign({}, data, { ts: Date.now() })
      ));
    } catch (e) {}
  }

  /* ── Read location from the React page DOM ─────────────────────── */
  function readLocFromDOM() {
    /* React subtitle: "Auspicious days for <City>" or "Date • City" */
    var pEls = document.querySelectorAll('main p, main [class*="muted-foreground"]');
    for (var i = 0; i < pEls.length; i++) {
      var txt = (pEls[i].textContent || '').trim();
      /* Format: "something • City, State" */
      var m = txt.match(/[•·]\s*([^•·\d][^•·]{2,50})$/);
      if (m) {
        var loc = m[1].trim();
        if (loc.length > 2 && loc.length < 60) return { name: loc };
      }
    }
    return null;
  }

  /* ── Site location picker reader (panchang_location_v2) ────────── */
  function readSiteLoc() {
    try {
      var raw = localStorage.getItem(SITE_LOC_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      return (d && d.name) ? d : null;
    } catch (e) { return null; }
  }

  /* ── Build location string for the title ──────────────────────── */
  /*
   * Priority:
   *  1. panchang_location_v2.name  — user picked from site dropdown
   *  2. pp-geo-v1 city/state/country — browser GPS auto-detect
   *  Returns '' if neither is available → generic title shown instead.
   */
  function buildLocLabel() {
    var site = readSiteLoc();
    if (site && site.name) return site.name;
    var geo = readGeoCache();
    if (geo && geo.city) {
      return [geo.city, geo.state, geo.country].filter(Boolean).join(', ');
    }
    /* DOM fallback removed — React page shows a hardcoded server default
       (Mangrol Taluka) which is not the user's real location. Without a real
       GPS fix or a site-picker choice, show the generic title instead. */
    return '';
  }

  /* ── Watch for location changes (same-tab picker + geo ready) ─── */
  function watchLocChanges() {
    /* Intercept localStorage.setItem for same-tab picker changes */
    var _orig = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(key, val) {
      _orig(key, val);
      if (key === SITE_LOC_KEY || key === GEO_KEY) {
        setTimeout(injectLocTitle, 80);
      }
    };
    /* Cross-tab */
    window.addEventListener('storage', function(e) {
      if (e.key === SITE_LOC_KEY || e.key === GEO_KEY) injectLocTitle();
    });
    /* From GPS fetch in this file */
    window.addEventListener('pp-geo-ready', injectLocTitle);
  }

  /* ── Inject / refresh the location title under h1 ─────────────── */
  function injectLocTitle() {
    if (!isCalRoute()) return;
    var h1El = document.querySelector('main h1');
    if (!h1El) return;

    var ym      = getPageMonthYear();
    var locStr  = buildLocLabel();
    var monthStr = ym ? MONTH_LONG[ym.month - 1] + ' ' + ym.year : '';

    var titleText = locStr
      ? 'Monthly Panchang for ' + locStr
      : 'Monthly Hindu Panchang' + (monthStr ? ' \u2014 ' + monthStr : '');

    var existing = document.getElementById(LOC_TITLE_ID);
    if (existing) {
      existing.textContent = titleText;
      return;
    }

    var el = document.createElement('p');
    el.id        = LOC_TITLE_ID;
    el.className = 'pp-cal-loc-title';
    el.textContent = titleText;
    h1El.parentNode.insertBefore(el, h1El.nextSibling);
  }

  /* ── Auto-fetch geolocation (runs on every page load) ─────────── */
  function fetchGeo() {
    if (!navigator.geolocation) return;
    if (readGeoCache()) {
      /* Already have fresh cached location — just update title */
      injectLocTitle();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var lat = pos.coords.latitude.toFixed(6);
        var lon = pos.coords.longitude.toFixed(6);
        fetch(
          'https://nominatim.openstreetmap.org/reverse' +
          '?lat=' + lat + '&lon=' + lon + '&format=json&zoom=10',
          { headers: { 'Accept-Language': 'en' },
            signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined }
        )
          .then(function (r) { return r.json(); })
          .then(function (data) {
            var addr    = (data && data.address) || {};
            var city    = addr.city || addr.town || addr.village ||
                          addr.county || addr.municipality || '';
            var state   = addr.state || addr.region || '';
            var country = addr.country || '';
            var geo = { city: city, state: state, country: country,
                        lat: parseFloat(lat), lon: parseFloat(lon) };
            writeGeoCache(geo);
            injectLocTitle();
            /* Notify pp-page-ui.js so it can update the heading title */
            try { window.dispatchEvent(new CustomEvent('pp-geo-ready', { detail: geo })); } catch(e) {}
          })
          .catch(function () {});
      },
      function () { /* user denied / error — silent */ },
      { timeout: 8000, maximumAge: 600000, enableHighAccuracy: false }
    );
  }

  /* ── Route helpers ────────────────────────────────────────────── */
  function isCalRoute() {
    return /^(?:\/[a-z]{2})?\/calendar\/?$/i.test(location.pathname);
  }

  /* ── Styles ───────────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = `
/* === PAGE BACKGROUND === */
html.pp-cal-on main { background:#FFF8EC !important; }
html.dark.pp-cal-on main { background:#18140D !important; }

/* === CSS VARIABLE OVERRIDES — match sidebar palette exactly === */
/* Primary → crimson (same as sidebar heading / close button) */
html.pp-cal-on .pp-cal-grid { --primary: 347 68% 35% !important; }
html.dark.pp-cal-on .pp-cal-grid { --primary: 27 85% 65% !important; }
/* Card background → warm cream */
html.pp-cal-on .pp-cal-grid-wrap { --card: 48 100% 97% !important; }
html.dark.pp-cal-on .pp-cal-grid-wrap { --card: 36 44% 9% !important; }

/* === CALENDAR OUTER WRAPPER — same card styling as sidebar === */
html.pp-cal-on .pp-cal-grid-wrap {
  background:#FFFBF0 !important;
  border:1px solid rgba(180,130,0,.22) !important;
  border-radius:14px !important;
  overflow:hidden !important;
  box-shadow:0 4px 24px rgba(20,10,0,.1), 0 1px 4px rgba(20,10,0,.05) !important;
}
html.dark.pp-cal-on .pp-cal-grid-wrap {
  background:#22190A !important;
  border-color:rgba(255,200,100,.1) !important;
  box-shadow:0 4px 24px rgba(0,0,0,.45) !important;
}

/* === WEEKDAY HEADER === */
html.pp-cal-on .pp-cal-wday-row {
  background:linear-gradient(90deg,#9E1226 0%,#B5172E 100%) !important;
}
html.pp-cal-on .pp-cal-wday-row > * {
  color:#fff !important;
  font-weight:800 !important;
  font-size:11.5px !important;
  letter-spacing:.08em !important;
  padding:9px 4px !important;
  text-align:center !important;
  background:transparent !important;
  border-color:rgba(255,255,255,.15) !important;
}
html.pp-cal-on .pp-cal-wday-row > *:first-child { color:#FFD0A0 !important; }
html.pp-cal-on .pp-cal-wday-row > *:last-child  { color:#C4D4FF !important; }
html.dark.pp-cal-on .pp-cal-wday-row {
  background:linear-gradient(90deg,#1e080e,#2a0f16) !important;
}

/* === DAY CELLS — base === */
html.pp-cal-on .pp-cal-grid > * {
  background:#FFFBF0 !important;
  border-color:rgba(180,130,0,.18) !important;
  transition:background .12s ease !important;
  min-height:130px !important;
  position:relative !important;
  padding:6px 8px !important;
}
html.pp-cal-on .pp-cal-grid > *:hover { background:#FFF0C8 !important; }
html.dark.pp-cal-on .pp-cal-grid > * {
  background:#22190A !important;
  border-color:rgba(255,200,100,.08) !important;
}
html.dark.pp-cal-on .pp-cal-grid > *:hover { background:#2E2212 !important; }

/* padding/empty cells */
html.pp-cal-on .pp-cal-grid > [class*="bg-muted"] {
  background:#F8F0DC !important;
}
html.dark.pp-cal-on .pp-cal-grid > [class*="bg-muted"] {
  background:#1A1409 !important;
}

/* Sunday tint */
html.pp-cal-on .pp-cal-grid > *:nth-child(7n+1) { background:#FFF5F3 !important; }
html.dark.pp-cal-on .pp-cal-grid > *:nth-child(7n+1) { background:#221510 !important; }

/* Saturday tint */
html.pp-cal-on .pp-cal-grid > *:nth-child(7n) { background:#F6F5FF !important; }
html.dark.pp-cal-on .pp-cal-grid > *:nth-child(7n) { background:#121220 !important; }

/* === SPECIAL CELLS === */
html.pp-cal-on .pp-day-today {
  background:#FFF0CF !important;
  box-shadow:inset 0 0 0 2.5px #C8380A !important;
}
html.dark.pp-cal-on .pp-day-today {
  background:#2A1A08 !important;
  box-shadow:inset 0 0 0 2.5px #C8380A !important;
}
html.pp-cal-on .pp-day-ekadashi {
  background:#EDFAED !important;
  box-shadow:inset 3px 0 0 #2E9A58 !important;
}
html.dark.pp-cal-on .pp-day-ekadashi {
  background:#0C1E10 !important;
  box-shadow:inset 3px 0 0 #2E9A58 !important;
}
html.pp-cal-on .pp-day-amavasya {
  background:#F0EEFA !important;
  box-shadow:inset 3px 0 0 #6B4EA0 !important;
}
html.dark.pp-cal-on .pp-day-amavasya {
  background:#130E1E !important;
  box-shadow:inset 3px 0 0 #8060B8 !important;
}
html.pp-cal-on .pp-day-purnima {
  background:#FFFAE5 !important;
  box-shadow:inset 3px 0 0 #C8940A !important;
}
html.dark.pp-cal-on .pp-day-purnima {
  background:#1E1A06 !important;
  box-shadow:inset 3px 0 0 #C8940A !important;
}

/* === DAY NUMBERS — target ONLY the bold day-number span === */
/* Regular weekdays: dark warm slate */
html.pp-cal-on .pp-cal-grid > * span.font-mono.font-bold {
  color:#2C2016 !important;
  font-size:1.15rem !important;
  font-weight:800 !important;
  line-height:1 !important;
}
/* All other font-mono (times etc.) — keep compact */
html.pp-cal-on .pp-cal-grid > * span.font-mono:not(.font-bold) {
  font-size:10.5px !important;
  font-weight:600 !important;
  line-height:1.2 !important;
}
/* Sunday date: crimson */
html.pp-cal-on .pp-cal-grid > *:nth-child(7n+1) span.font-mono.font-bold { color:#B5172E !important; }
/* Saturday date: navy */
html.pp-cal-on .pp-cal-grid > *:nth-child(7n) span.font-mono.font-bold   { color:#2E4FA0 !important; }
/* Today date: crimson bold */
html.pp-cal-on .pp-day-today span.font-mono.font-bold { color:#C8380A !important; font-weight:900 !important; }
/* Dark mode day numbers */
html.dark.pp-cal-on .pp-cal-grid > * span.font-mono.font-bold { color:#F0D89A !important; }
html.dark.pp-cal-on .pp-cal-grid > *:nth-child(7n+1) span.font-mono.font-bold { color:#F4906A !important; }
html.dark.pp-cal-on .pp-cal-grid > *:nth-child(7n) span.font-mono.font-bold   { color:#90A8E0 !important; }
html.dark.pp-cal-on .pp-day-today span.font-mono.font-bold { color:#F4906A !important; }

/* === ALL TEXT INSIDE CELLS — override React muted/tiny text === */
/* 1. Override the CSS variable used by Tailwind muted-foreground */
html.pp-cal-on .pp-cal-grid {
  --muted-foreground: 20 45% 22% !important;
}
html.dark.pp-cal-on .pp-cal-grid {
  --muted-foreground: 36 60% 68% !important;
}
/* 2. Explicit class-name overrides as backup */
html.pp-cal-on .pp-cal-grid > * [class*="text-muted"],
html.pp-cal-on .pp-cal-grid > * [class*="muted-foreground"] {
  color:#2E1A08 !important;
  font-weight:650 !important;
}
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-muted"],
html.dark.pp-cal-on .pp-cal-grid > * [class*="muted-foreground"] {
  color:rgba(242,208,150,.85) !important;
  font-weight:600 !important;
}
/* Tithi names — crimson to match sidebar heading exactly */
html.pp-cal-on .pp-cal-grid > * [class*="text-primary"] {
  color:#9E1226 !important;
  font-size:12px !important;
  font-weight:700 !important;
  line-height:1.3 !important;
}
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-primary"] {
  color:#F4906A !important;
}
html.pp-cal-on .pp-cal-grid > * [class*="text-orange"],
html.pp-cal-on .pp-cal-grid > * [class*="text-amber"],
html.pp-cal-on .pp-cal-grid > * [class*="text-destructive"] {
  color:#B5500A !important;
  font-size:12px !important;
  font-weight:700 !important;
  line-height:1.3 !important;
}
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-orange"],
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-amber"],
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-destructive"] {
  color:#F4906A !important;
}
/* All small text inside cells — enforce min readable size */
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"] {
  font-size:11px !important;
  line-height:1.35 !important;
}
html.pp-cal-on .pp-cal-grid > * [class*="text-sm"] {
  font-size:12px !important;
  line-height:1.35 !important;
}
/* Nakshatra/yoga icon + text rows */
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"] [class*="text-blue"],
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"] [class*="text-indigo"],
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"] [class*="text-violet"] {
  color:#2E4FA0 !important;
  font-weight:600 !important;
}
/* Sunrise / Sunset time rows — orange and blue */
html.pp-cal-on .pp-cal-grid > * [class*="text-orange-"] {
  color:#B5500A !important;
  font-size:11px !important;
  font-weight:700 !important;
}
html.pp-cal-on .pp-cal-grid > * [class*="text-blue-"],
html.pp-cal-on .pp-cal-grid > * [class*="text-sky-"],
html.pp-cal-on .pp-cal-grid > * [class*="text-cyan-"] {
  color:#1A4FA0 !important;
  font-size:11px !important;
  font-weight:700 !important;
}
/* Dark mode text */
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-orange-"] { color:#F4906A !important; }
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-blue-"],
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-sky-"]  { color:#90B8F0 !important; }

/* === LUNAR BADGE === */
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"][class*="rounded"],
html.pp-cal-on .pp-cal-grid > * [class*="text-xs"][class*="rounded-sm"] {
  background:rgba(158,18,38,.12) !important;
  color:#9E1226 !important;
  border-color:rgba(158,18,38,.22) !important;
  font-weight:700 !important;
  font-size:10px !important;
  padding:1px 5px !important;
}
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-xs"][class*="rounded"],
html.dark.pp-cal-on .pp-cal-grid > * [class*="text-xs"][class*="rounded-sm"] {
  background:rgba(200,56,10,.22) !important;
  color:#F4906A !important;
  border-color:rgba(200,56,10,.3) !important;
}

/* === TODAY BAR === */
.pp-cal-today-bar {
  background:linear-gradient(135deg,#9E1226 0%,#B5172E 55%,#C8380A 100%);
  border-radius:12px;
  padding:12px 18px;
  margin-bottom:14px;
  display:flex;
  align-items:center;
  gap:10px 14px;
  flex-wrap:wrap;
  color:#fff;
}
.pp-cal-today-bar-title {
  font-family:Georgia,"Times New Roman",serif;
  font-size:14px;
  font-weight:700;
  color:#FFE0A0;
  flex:0 0 auto;
  white-space:nowrap;
  border-right:1px solid rgba(255,255,255,.25);
  padding-right:14px;
  margin-right:2px;
}
.pp-cal-today-bar-chip {
  display:inline-flex;
  flex-direction:column;
  align-items:flex-start;
  gap:1px;
  background:rgba(255,255,255,.14);
  border:1px solid rgba(255,255,255,.2);
  border-radius:7px;
  padding:4px 10px;
}
.pp-cal-today-bar-lbl {
  font-size:8px;
  letter-spacing:.18em;
  text-transform:uppercase;
  font-weight:800;
  line-height:1;
}
.pp-cal-today-bar-val {
  font-size:12px;
  font-weight:700;
  line-height:1.35;
  white-space:nowrap;
}
html.dark .pp-cal-today-bar {
  background:linear-gradient(135deg,#1e080e 0%,#2a0f16 100%);
}

/* === LEGEND === */
.pp-cal-legend {
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:6px 14px;
  padding:8px 14px;
  background:#FFF3E0;
  border:1px solid rgba(180,130,0,.2);
  border-radius:8px;
  margin-bottom:12px;
  font-size:11px;
  font-weight:600;
  color:#3a2a10;
}
.pp-cal-legend-item { display:inline-flex; align-items:center; gap:5px; }
.pp-cal-legend-dot  { width:10px; height:10px; border-radius:50%; flex:0 0 10px; }
html.dark .pp-cal-legend {
  background:#1e1609;
  border-color:rgba(255,255,255,.07);
  color:rgba(255,230,180,.7);
}

/* === MONTH HEADER BOX — same card look as sidebar === */
html.pp-cal-on .pp-cal-header-wrap {
  background:#FFFBF0;
  border:1px solid rgba(180,130,0,.22);
  border-radius:14px;
  padding:14px 18px;
  margin-bottom:14px;
  box-shadow:0 4px 24px rgba(20,10,0,.08), 0 1px 4px rgba(20,10,0,.04);
}
html.dark.pp-cal-on .pp-cal-header-wrap {
  background:#22190A;
  border-color:rgba(255,200,100,.1);
  box-shadow:0 4px 24px rgba(0,0,0,.4);
}
html.pp-cal-on main h1[class*="font-serif"] {
  font-size:clamp(20px,3vw,34px) !important;
  font-weight:800 !important;
}

/* === GO TO TODAY BUTTON === */
html.pp-cal-on main button[class*="outline"] {
  border-color:#B5172E !important;
  color:#B5172E !important;
  font-weight:700 !important;
}
html.pp-cal-on main button[class*="outline"]:hover {
  background:rgba(181,23,46,.08) !important;
}

/* === DETAIL PANEL === */
html.pp-cal-on .animate-in.slide-in-from-bottom-2 {
  background:#FFFBF0 !important;
  border:1px solid rgba(180,130,0,.2) !important;
  border-radius:12px !important;
  box-shadow:0 4px 16px rgba(20,10,0,.08) !important;
}
html.dark.pp-cal-on .animate-in.slide-in-from-bottom-2 {
  background:#22190A !important;
  border-color:rgba(255,255,255,.07) !important;
}

/* === LOCATION TITLE === */
.pp-cal-loc-title {
  font-family:Georgia,"Times New Roman",serif;
  font-size:16px;
  font-weight:700;
  color:#7A2420;
  margin:2px 0 14px;
  line-height:1.4;
  display:flex;
  align-items:center;
  gap:7px;
}
.pp-cal-loc-title::before {
  content:'📍';
  font-size:13px;
  opacity:.75;
  flex:0 0 auto;
}
html.dark .pp-cal-loc-title {
  color:rgba(240,190,130,.82);
}

@media (max-width:640px) {
  .pp-cal-today-bar { padding:9px 12px; gap:5px 10px; }
  .pp-cal-today-bar-title { border-right:none; padding-right:0; font-size:12px; width:100%; }
  .pp-cal-legend { font-size:10px; gap:4px 10px; padding:7px 11px; }
  .pp-cal-loc-title { font-size:13px; }
}
    `;
    document.head.appendChild(s);
  }

  /* ── Helpers ──────────────────────────────────────────────────── */
  var MONTH_NAMES = ['january','february','march','april','may','june','july',
                     'august','september','october','november','december'];
  var MONTH_LONG  = ['January','February','March','April','May','June','July',
                     'August','September','October','November','December'];
  var DAY_NAMES   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function getPageMonthYear() {
    var main = document.querySelector('main') || document.body;
    var heads = main.querySelectorAll('h1,h2');
    for (var i = 0; i < heads.length; i++) {
      var t = (heads[i].textContent || '').trim();
      var ym = t.match(/\b(20\d{2})\b/);
      if (!ym) continue;
      var lower = t.toLowerCase();
      for (var j = 0; j < MONTH_NAMES.length; j++) {
        if (lower.indexOf(MONTH_NAMES[j]) !== -1) {
          return { year: parseInt(ym[1], 10), month: j + 1 };
        }
      }
    }
    return null;
  }

  function findGrid() {
    return document.querySelector(
      '.grid.grid-cols-7.divide-x.divide-y, .grid.grid-cols-7.divide-y.divide-x'
    );
  }

  function findWdayRow(grid) {
    if (!grid) return null;
    var el = grid.previousElementSibling;
    while (el) {
      var cn = el.className || '';
      if (cn.indexOf('grid-cols-7') !== -1 &&
          cn.indexOf('divide-x') === -1 &&
          cn.indexOf('divide-y') === -1) return el;
      el = el.previousElementSibling;
    }
    var parent = grid.parentElement;
    if (!parent) return null;
    var siblings = parent.querySelectorAll('.grid.grid-cols-7');
    for (var i = 0; i < siblings.length; i++) {
      if (siblings[i] !== grid) return siblings[i];
    }
    return null;
  }

  /* ── Extract panchang data from any day cell ───────────────────── */
  function extractCell(cell) {
    var numSpan = cell.querySelector('span.font-mono.font-bold');
    if (!numSpan) return null;
    var dayNum = parseInt(numSpan.textContent.trim(), 10);
    if (!Number.isFinite(dayNum) || dayNum < 1 || dayNum > 31) return null;

    var rawText = cell.textContent || '';

    // Lunar badge
    var lunarBadge = '';
    var spans = cell.querySelectorAll('span');
    for (var j = 0; j < spans.length; j++) {
      var bt = (spans[j].textContent || '').trim();
      if (/^[SK]\d{1,2}$/.test(bt)) { lunarBadge = bt; break; }
    }

    // Clone, strip noise, collect meaningful tokens
    var clone = cell.cloneNode(true);
    clone.querySelectorAll('[data-pp-festival],[data-pp-festival-detail]').forEach(function(e){ e.remove(); });
    var clNum = clone.querySelector('span.font-mono.font-bold');
    if (clNum) clNum.remove();
    clone.querySelectorAll('span').forEach(function(sp) {
      if (/^[SK]\d{1,2}$/.test((sp.textContent||'').trim())) sp.remove();
    });

    var tokens = [];
    (function collect(el) {
      for (var c = 0; c < el.childNodes.length; c++) {
        var n = el.childNodes[c];
        if (n.nodeType === 3) {
          var tv = (n.textContent||'').trim();
          if (tv) tokens.push(tv);
        } else if (n.nodeType === 1) collect(n);
      }
    })(clone);

    var meaningful = tokens.filter(function(t) {
      if (t.length < 2) return false;
      if (/^[\d\s:APM↑↓⬆⬇•·,›»⟩>+\-*]+$/.test(t) && t.length < 15) return false;
      return true;
    }).map(function(t) {
      return t.replace(/^[\s›»⟩>+\-*•·◦◈⊕✦♦▸▹►◄⋄☀🌙🌟⬆⬇↑↓]+\s*/u, '').trim();
    }).filter(function(t){ return t.length > 1; });

    var tithi     = meaningful[0] || '';
    var nakshatra = meaningful[1] || '';
    var yoga      = meaningful[2] || '';

    // Sunrise/Sunset
    var srM = rawText.match(/↑\s*(\d{1,2}:\d{2}\s*[AP]M)/i);
    var ssM = rawText.match(/↓\s*(\d{1,2}:\d{2}\s*[AP]M)/i);
    if (!srM || !ssM) {
      var times = rawText.match(/(\d{1,2}:\d{2}\s*[AP]M)/gi) || [];
      if (!srM && times[0]) srM = [null, times[0]];
      if (!ssM && times[1]) ssM = [null, times[1]];
    }

    // Festivals (from our pills)
    var festivals = [];
    cell.querySelectorAll('[data-pp-festival]').forEach(function(p) {
      var ft = (p.textContent||'').trim();
      if (ft && !/^\+\d+$/.test(ft)) festivals.push(ft);
    });

    return {
      day:        dayNum,
      lunarBadge: lunarBadge,
      tithi:      tithi,
      nakshatra:  nakshatra,
      yoga:       yoga,
      sunrise:    srM ? srM[1] : '',
      sunset:     ssM ? ssM[1] : '',
      festivals:  festivals
    };
  }

  /* ── Classify cells ────────────────────────────────────────────── */
  function classifyCells(grid) {
    if (!grid) return;
    var today   = new Date();
    var tDay    = today.getDate();
    var tMonth  = today.getMonth() + 1;
    var tYear   = today.getFullYear();
    var pageYM  = getPageMonthYear();

    var cells = grid.children;
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      cell.classList.remove('pp-day-today','pp-day-ekadashi','pp-day-amavasya','pp-day-purnima','pp-day-festival');

      var ns = cell.querySelector('span.font-mono.font-bold');
      if (!ns) continue;
      var dn = parseInt(ns.textContent.trim(), 10);
      if (!Number.isFinite(dn)) continue;

      var text = (cell.textContent || '').toLowerCase();

      if (pageYM && pageYM.year === tYear && pageYM.month === tMonth && dn === tDay) {
        cell.classList.add('pp-day-today');
      }
      if (text.indexOf('ekadashi') !== -1 || text.indexOf('ekadasi') !== -1) {
        cell.classList.add('pp-day-ekadashi');
      } else if (text.indexOf('amavasya') !== -1 || text.indexOf('amavasi') !== -1 || text.indexOf('amavasai') !== -1) {
        cell.classList.add('pp-day-amavasya');
      } else if (text.indexOf('purnima') !== -1 || text.indexOf('purnami') !== -1 || text.indexOf('poornima') !== -1) {
        cell.classList.add('pp-day-purnima');
      }
      if (cell.querySelector('[data-pp-festival]')) {
        cell.classList.add('pp-day-festival');
      }
    }
  }

  /* ── Today bar ──────────────────────────────────────────────────── */
  function buildTodayBar(grid) {
    var pageYM = getPageMonthYear();
    var today  = new Date();
    if (!pageYM || pageYM.year !== today.getFullYear() || pageYM.month !== today.getMonth() + 1) return null;

    // Find today's cell
    var tDay = today.getDate();
    var todayCell = null;
    var cells = grid.children;
    for (var i = 0; i < cells.length; i++) {
      if (!cells[i].classList.contains('pp-day-today')) continue;
      var ns = cells[i].querySelector('span.font-mono.font-bold');
      if (ns && parseInt(ns.textContent.trim(), 10) === tDay) { todayCell = cells[i]; break; }
    }
    if (!todayCell) return null;

    var data = extractCell(todayCell);
    if (!data) return null;

    var label = DAY_NAMES[today.getDay()] + ', ' + MONTH_LONG[today.getMonth()] + ' ' + today.getDate() + ', ' + today.getFullYear();

    function chip(lbl, val) {
      if (!val) return '';
      return '<span class="pp-cal-today-bar-chip">' +
             '<span class="pp-cal-today-bar-lbl">' + lbl + '</span>' +
             '<span class="pp-cal-today-bar-val">' + val + '</span>' +
             '</span>';
    }

    var bar = document.createElement('div');
    bar.className = 'pp-cal-today-bar';
    bar.setAttribute('data-pp-today-bar', '1');
    bar.innerHTML =
      '<span class="pp-cal-today-bar-title">Today · ' + label + '</span>' +
      chip('Tithi',     data.tithi)     +
      chip('Nakshatra', data.nakshatra) +
      chip('Yoga',      data.yoga)      +
      (data.sunrise ? chip('Sunrise', '↑ ' + data.sunrise) : '') +
      (data.sunset  ? chip('Sunset',  '↓ ' + data.sunset)  : '');
    return bar;
  }

  /* ── Legend ──────────────────────────────────────────────────────── */
  function buildLegend() {
    var div = document.createElement('div');
    div.className = 'pp-cal-legend';
    div.setAttribute('data-pp-legend', '1');
    function item(c, l) {
      return '<span class="pp-cal-legend-item"><span class="pp-cal-legend-dot" style="background:' + c + '"></span>' + l + '</span>';
    }
    div.innerHTML =
      item('#C8380A', 'Today')     +
      item('#2E9A58', 'Ekadashi')  +
      item('#6B4EA0', 'Amavasya')  +
      item('#C8940A', 'Purnima')   +
      item('#E87230', 'Festival')  +
      item('rgba(200,56,10,.45)', 'Sunday') +
      item('rgba(74,95,160,.45)', 'Saturday') +
      '';
    return div;
  }

  /* ── Mount ───────────────────────────────────────────────────────── */
  var lastRoute = '';

  function mount() {
    if (!isCalRoute()) {
      document.documentElement.classList.remove(WRAP_CLS);
      lastRoute = '';
      return;
    }

    var grid = findGrid();
    if (!grid) return;

    injectStyles();
    document.documentElement.classList.add(WRAP_CLS);

    // Always re-apply helper classes (React re-renders clear them)
    grid.classList.add('pp-cal-grid');

    var wdayRow = findWdayRow(grid);
    if (wdayRow) wdayRow.classList.add('pp-cal-wday-row');

    var wrapper = grid.parentElement;
    if (wrapper) {
      if (wdayRow && wdayRow.parentElement === wrapper) {
        wrapper.classList.add('pp-cal-grid-wrap');
      } else {
        grid.classList.add('pp-cal-grid-wrap');
      }
    }

    // Style h1 header container
    var h1El = document.querySelector('main h1');
    if (h1El) {
      var headerParent = h1El.closest('div');
      if (headerParent) headerParent.classList.add('pp-cal-header-wrap');
    }

    // Classify cells
    classifyCells(grid);

    // Inject / refresh location subtitle under h1
    injectLocTitle();

    // Inject today-bar + legend once per route visit
    var route = location.pathname;
    if (route !== lastRoute) {
      document.querySelectorAll('[data-pp-today-bar],[data-pp-legend]')
        .forEach(function(e){ e.remove(); });

      var insertPoint = wrapper && wrapper.parentElement ? wrapper : grid.parentElement;
      if (insertPoint && insertPoint.parentElement) {
        var parent = insertPoint.parentElement;
        var legend = buildLegend();
        parent.insertBefore(legend, insertPoint);
        var bar = buildTodayBar(grid);
        if (bar) parent.insertBefore(bar, legend);
      }

      lastRoute = route;
    }
  }

  /* ── Observer & lifecycle ─────────────────────────────────────────── */
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function() {
      pending = false;
      mount();
    });
  }

  function start() {
    /* Kick off geolocation fetch on every page load — silent, cached */
    fetchGeo();
    /* Watch for location picker changes → refresh loc title card */
    watchLocChanges();
    mount();
    var obs = new MutationObserver(function(muts) {
      // Ignore mutations we caused (attribute changes to our own classes)
      var allOurs = muts.every(function(m) {
        return m.type === 'attributes' && m.target &&
               (m.target.classList && (
                 m.target.classList.contains('pp-day-today') ||
                 m.target.classList.contains('pp-cal-grid') ||
                 m.target.classList.contains('pp-cal-on') ||
                 m.target === document.documentElement
               ));
      });
      if (!allOurs) schedule();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('popstate', function() { lastRoute = ''; schedule(); });
    ['pushState', 'replaceState'].forEach(function(m) {
      var orig = history[m];
      history[m] = function() {
        var r = orig.apply(this, arguments);
        lastRoute = '';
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
