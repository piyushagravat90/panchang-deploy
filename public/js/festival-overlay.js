/**
 * festival-overlay.js  v2
 * ─────────────────────────────────────────────────────────────────
 * Renders Festivals & Vrats pages from the backend API.
 *
 * Fixes in v2:
 *  - Uses `.pp-festivals-inline` class (consistent with muhurta/astrology pattern)
 *  - Container prepended to <main> (not appended at the bottom)
 *  - Early-hide CSS lives in index.html (no flash of React content)
 *  - Includes own breadcrumb (pp-page-ui no longer handles /festivals)
 *  - No runtime hide-rule injection (avoids double patching / race)
 */
(function () {
  'use strict';

  var FESTIVAL_TYPES = ['All','National','Hindu','Islamic','Christian','Parsi','Sikh','Modern','Jain','Tithi'];

  var TYPE_COLORS = {
    National:  { bg: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8' },
    Hindu:     { bg: '#FFF7ED', border: '#FED7AA', text: '#C2410C' },
    Islamic:   { bg: '#F0FDF4', border: '#BBF7D0', text: '#15803D' },
    Christian: { bg: '#FDF4FF', border: '#E9D5FF', text: '#7E22CE' },
    Parsi:     { bg: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
    Sikh:      { bg: '#FFF1F2', border: '#FECDD3', text: '#BE123C' },
    Modern:    { bg: '#F8FAFC', border: '#CBD5E1', text: '#334155' },
    Jain:      { bg: '#ECFDF5', border: '#A7F3D0', text: '#065F46' },
    Tithi:     { bg: '#FEF9C3', border: '#FDE047', text: '#713F12' },
  };

  var MONTH_NAMES = ['January','February','March','April','May','June',
                     'July','August','September','October','November','December'];

  /* ── State ─────────────────────────────────────────────────────── */
  var _currentType = 'All';
  var _currentYear = new Date().getFullYear();
  var _lastPath    = null;

  /* ── Route helpers ──────────────────────────────────────────────── */
  function langBase() {
    var seg = (location.pathname.split('/')[1] || '').toLowerCase();
    return (seg.length === 2 && seg !== 'en') ? '/' + seg : '';
  }

  function isFestivalsIndex(path) {
    return /^(?:\/[a-z]{2})?\/festivals\/?$/i.test(path);
  }

  function festivalSlug(path) {
    var m = path.match(/^(?:\/[a-z]{2})?\/festivals\/([a-z0-9-]+)\/?$/i);
    return m ? m[1] : null;
  }

  /* ── DOM helpers ────────────────────────────────────────────────── */
  function mk(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'cls')      { e.className = v; }
        else if (k === 'html')  { e.innerHTML = v; }
        else if (k === 'text')  { e.textContent = v; }
        else if (k === 'style') { e.style.cssText = v; }
        else if (k.startsWith('on') && typeof v === 'function') { e.addEventListener(k.slice(2), v); }
        else { e.setAttribute(k, v); }
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c == null) return;
        e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return e;
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c];
    });
  }

  function fmtDate(ds) {
    if (!ds) return '';
    var d = new Date(ds + 'T00:00:00');
    return isNaN(d) ? ds : d.getDate() + ' ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ── Styles (injected once) ─────────────────────────────────────── */
  var _stylesInjected = false;
  function injectStyles() {
    if (_stylesInjected) return;
    _stylesInjected = true;
    var s = document.createElement('style');
    s.id = 'pp-fst-style';
    s.textContent = [
      /* wrapper */
      '.pp-festivals-inline{width:100%;box-sizing:border-box}',

      /* page header (breadcrumb + title) */
      '.pp-fst-hdr{max-width:80rem;margin:0 auto 0;padding:20px 1rem 16px;border-bottom:1px solid rgba(180,130,0,.15)}',
      '.dark .pp-fst-hdr{border-bottom-color:rgba(255,200,100,.1)}',
      '.pp-fst-crumb{display:flex;align-items:center;flex-wrap:wrap;gap:3px 5px;font-size:12px;font-weight:600;color:#7A5C2A;margin-bottom:12px;padding:6px 10px;background:rgba(255,248,230,.7);border:1px solid rgba(180,130,0,.14);border-radius:7px;width:fit-content}',
      '.dark .pp-fst-crumb{background:rgba(34,25,10,.6);border-color:rgba(255,200,100,.1);color:rgba(220,180,100,.6)}',
      '.pp-fst-crumb a{color:#9E1226;text-decoration:none}.pp-fst-crumb a:hover{color:#C8380A;text-decoration:underline}',
      '.dark .pp-fst-crumb a{color:#F4906A}.dark .pp-fst-crumb a:hover{color:#FFB880}',
      '.pp-fst-crumb-sep{color:#C8A060;font-size:11px;margin:0 1px;user-select:none}',
      '.dark .pp-fst-crumb-sep{color:rgba(220,180,100,.35)}',
      '.pp-fst-crumb-cur{color:#4A2E12;font-weight:700}.dark .pp-fst-crumb-cur{color:rgba(240,210,150,.85)}',
      '.pp-fst-title{font-family:Georgia,"Times New Roman",serif;font-size:clamp(22px,3.5vw,32px);font-weight:800;color:#1E0D04;line-height:1.2;margin:0 0 4px;letter-spacing:-.01em}',
      '.dark .pp-fst-title{color:#F5E6C8}',
      '.pp-fst-sub{font-size:13.5px;font-weight:600;color:#7A5C2A;margin:0;letter-spacing:.01em}',
      '.dark .pp-fst-sub{color:rgba(220,180,100,.7)}',

      /* body container */
      '.pp-fst-body{max-width:80rem;margin:0 auto;padding:20px 1rem 60px;box-sizing:border-box}',

      /* filter bar */
      '.pp-fst-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:20px}',
      '.pp-fst-btn{padding:5px 13px;border-radius:999px;border:1.5px solid #e5e7eb;background:#fff;font-size:.78rem;font-weight:700;cursor:pointer;color:#374151;transition:all .15s;white-space:nowrap}',
      '.dark .pp-fst-btn{background:#1f2937;border-color:#374151;color:#d1d5db}',
      '.pp-fst-btn:hover,.pp-fst-btn.active{border-color:#C8380A;background:#FFF7ED;color:#9E1226}',
      '.dark .pp-fst-btn:hover,.dark .pp-fst-btn.active{background:#2c1405;border-color:#C8380A;color:#F4906A}',
      '.pp-fst-year{margin-left:auto;padding:5px 10px;border-radius:8px;border:1.5px solid #e5e7eb;background:#fff;font-size:.82rem;font-weight:600;cursor:pointer;color:#374151}',
      '.dark .pp-fst-year{background:#1f2937;border-color:#374151;color:#d1d5db}',

      /* month group */
      '.pp-fst-month{margin-bottom:28px}',
      '.pp-fst-mhead{font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#9ca3af;margin:0 0 10px;padding-bottom:7px;border-bottom:1.5px solid #f3f4f6}',
      '.dark .pp-fst-mhead{color:#6b7280;border-color:#1f2937}',

      /* cards grid */
      '.pp-fst-cards{display:grid;gap:8px}',

      /* single card */
      '.pp-fst-card{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:10px;border:1px solid #f3f4f6;background:#fff;transition:box-shadow .15s,border-color .15s}',
      '.dark .pp-fst-card{background:#161b22;border-color:#21262d}',
      '.pp-fst-card.pp-fst-has-link{cursor:pointer}',
      '.pp-fst-card.pp-fst-has-link:hover{box-shadow:0 3px 14px rgba(0,0,0,.07);border-color:#C8380A}',
      '.dark .pp-fst-card.pp-fst-has-link:hover{box-shadow:0 3px 14px rgba(0,0,0,.4);border-color:#C8380A}',

      /* date box */
      '.pp-fst-datebox{flex-shrink:0;text-align:center;width:42px}',
      '.pp-fst-dday{font-size:1.35rem;font-weight:900;line-height:1;color:#1E0D04}',
      '.dark .pp-fst-dday{color:#F5E6C8}',
      '.pp-fst-dmon{font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#9ca3af}',

      /* card body */
      '.pp-fst-cbody{flex:1;min-width:0}',
      '.pp-fst-ctop{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:2px}',
      '.pp-fst-name{font-weight:700;font-size:.93rem;color:#111827}',
      '.dark .pp-fst-name{color:#e5e7eb}',
      '.pp-fst-excerpt{font-size:.8rem;color:#6b7280;margin-top:2px;line-height:1.5}',
      '.dark .pp-fst-excerpt{color:#9ca3af}',
      '.pp-fst-readmore{display:inline-flex;align-items:center;gap:3px;margin-top:5px;font-size:.76rem;font-weight:700;color:#9E1226;text-decoration:none}',
      '.pp-fst-readmore:hover{text-decoration:underline}',
      '.dark .pp-fst-readmore{color:#F4906A}',

      /* badge */
      '.pp-fst-badge{display:inline-block;font-size:.65rem;font-weight:700;padding:2px 7px;border-radius:999px;border:1px solid;white-space:nowrap}',

      /* empty / error */
      '.pp-fst-empty{text-align:center;padding:60px 0;color:#9ca3af;font-size:.9rem}',

      /* loading */
      '.pp-fst-loader{display:flex;justify-content:center;align-items:center;padding:80px 0}',
      '.pp-fst-spin{width:30px;height:30px;border-radius:50%;border:3px solid rgba(0,0,0,.1);border-top-color:#C8380A;animation:pp-fst-spin .8s linear infinite}',
      '.dark .pp-fst-spin{border-color:rgba(255,255,255,.12);border-top-color:#FEDC0B}',
      '@keyframes pp-fst-spin{to{transform:rotate(360deg)}}',

      /* ── detail page ── */
      '.pp-fst-detail-wrap{max-width:52rem;margin:0 auto;padding:24px 1rem 80px;box-sizing:border-box}',
      '.pp-fst-back{display:inline-flex;align-items:center;gap:5px;font-size:.83rem;font-weight:700;color:#7A5C2A;text-decoration:none;margin-bottom:18px;cursor:pointer;border:none;background:none;padding:0}',
      '.pp-fst-back:hover{color:#9E1226}',
      '.dark .pp-fst-back{color:rgba(220,180,100,.7)}.dark .pp-fst-back:hover{color:#F4906A}',
      '.pp-fst-d-type{margin-bottom:10px}',
      '.pp-fst-d-title{font-family:Georgia,"Times New Roman",serif;font-size:clamp(24px,4vw,36px);font-weight:900;color:#1E0D04;margin:0 0 6px;line-height:1.2}',
      '.dark .pp-fst-d-title{color:#F5E6C8}',
      '.pp-fst-d-date{font-size:.88rem;font-weight:600;color:#7A5C2A;margin-bottom:18px}',
      '.dark .pp-fst-d-date{color:rgba(220,180,100,.7)}',
      '.pp-fst-hero{width:100%;max-height:360px;object-fit:cover;border-radius:12px;margin-bottom:20px}',
      '.pp-fst-d-excerpt{font-size:1rem;font-weight:500;color:#374151;margin-bottom:20px;padding:14px 16px;background:#FFF7ED;border-left:4px solid #C8380A;border-radius:0 8px 8px 0;line-height:1.65}',
      '.dark .pp-fst-d-excerpt{background:#1c0a05;color:#d1d5db;border-left-color:#C8380A}',
      '.pp-fst-d-content{font-size:.96rem;line-height:1.8;color:#374151}',
      '.dark .pp-fst-d-content{color:#d1d5db}',
      '.pp-fst-d-content h2{font-size:1.25rem;font-weight:800;margin:1.4em 0 .5em;color:#1E0D04}',
      '.dark .pp-fst-d-content h2{color:#F5E6C8}',
      '.pp-fst-d-content h3{font-size:1.05rem;font-weight:700;margin:1.1em 0 .4em;color:#1E0D04}',
      '.dark .pp-fst-d-content h3{color:#e5e7eb}',
      '.pp-fst-d-content ul,.pp-fst-d-content ol{padding-left:1.4em;margin:.5em 0}',
      '.pp-fst-d-content li{margin:.3em 0}',
      '.pp-fst-d-content p{margin:.65em 0}',
      '.pp-fst-d-content strong{font-weight:700}',
      '.pp-fst-d-content a{color:#9E1226;text-decoration:underline}',
      '.pp-fst-d-content em{font-style:italic}',

      /* responsive */
      '@media(max-width:640px){',
        '.pp-fst-hdr{padding:14px .75rem 12px}',
        '.pp-fst-body{padding:14px .75rem 40px}',
        '.pp-fst-title{font-size:20px}',
        '.pp-fst-detail-wrap{padding:14px .75rem 60px}',
        '.pp-fst-d-title{font-size:22px}',
      '}',
    ].join('');
    document.head.appendChild(s);
  }

  /* ── Badge element ──────────────────────────────────────────────── */
  function badge(type) {
    var c = TYPE_COLORS[type] || { bg:'#f3f4f6', border:'#d1d5db', text:'#374151' };
    return mk('span', {
      cls: 'pp-fst-badge',
      text: type,
      style: 'background:'+c.bg+';border-color:'+c.border+';color:'+c.text,
    });
  }

  /* ── Breadcrumb builder ─────────────────────────────────────────── */
  function buildBreadcrumb(crumbs) {
    var nav = mk('nav', { cls: 'pp-fst-crumb', 'aria-label': 'Breadcrumb' });
    crumbs.forEach(function (c, i) {
      if (i > 0) nav.appendChild(mk('span', { cls: 'pp-fst-crumb-sep', 'aria-hidden': 'true', text: '›' }));
      if (c.href) {
        var a = mk('a', { href: c.href, text: c.label });
        a.addEventListener('click', function (e) {
          e.preventDefault();
          history.pushState(null, '', c.href);
          renderCurrentPage();
        });
        nav.appendChild(a);
      } else {
        nav.appendChild(mk('span', { cls: 'pp-fst-crumb-cur', text: c.label }));
      }
    });
    return nav;
  }

  /* ── Page header (breadcrumb + title/sub) ───────────────────────── */
  function buildPageHeader(title, sub, crumbs) {
    var lb = langBase();
    var hdr = mk('div', { cls: 'pp-fst-hdr' });
    hdr.appendChild(buildBreadcrumb(crumbs));
    hdr.appendChild(mk('h1', { cls: 'pp-fst-title', text: title }));
    if (sub) hdr.appendChild(mk('p', { cls: 'pp-fst-sub', text: sub }));
    return hdr;
  }

  /* ── Spinner ────────────────────────────────────────────────────── */
  function spinner() {
    return mk('div', { cls: 'pp-fst-loader' }, [mk('div', { cls: 'pp-fst-spin' })]);
  }

  /* ── Render festival list ───────────────────────────────────────── */
  function renderList(container, festivals, activeType, activeYear) {
    container.innerHTML = '';
    var lb = langBase();
    var yearOptions = [activeYear - 1, activeYear, activeYear + 1, activeYear + 2];

    /* Page header */
    container.appendChild(buildPageHeader(
      'Festivals & Vrats ' + activeYear,
      'Complete list of festivals, vrats and holidays in India',
      [{ label: 'Home', href: lb + '/' }, { label: 'Festivals & Vrats' }]
    ));

    /* Body */
    var body = mk('div', { cls: 'pp-fst-body' });

    /* Filter bar */
    var bar = mk('div', { cls: 'pp-fst-bar' });
    FESTIVAL_TYPES.forEach(function (t) {
      var btn = mk('button', {
        cls: 'pp-fst-btn' + (activeType === t ? ' active' : ''),
        text: t,
        type: 'button',
        onclick: function () { _currentType = t; fetchList(container, t, activeYear); },
      });
      bar.appendChild(btn);
    });

    var yearSel = mk('select', { cls: 'pp-fst-year' });
    yearOptions.forEach(function (y) {
      var opt = mk('option', { value: y, text: String(y) });
      if (y === activeYear) opt.selected = true;
      yearSel.appendChild(opt);
    });
    yearSel.addEventListener('change', function () {
      _currentYear = parseInt(yearSel.value);
      fetchList(container, activeType, _currentYear);
    });
    bar.appendChild(yearSel);
    body.appendChild(bar);

    if (!festivals.length) {
      body.appendChild(mk('div', { cls: 'pp-fst-empty' }, [
        mk('p', { text: 'No festivals found for this selection.' })
      ]));
      container.appendChild(body);
      return;
    }

    /* Group by month */
    var byMonth = {};
    festivals.forEach(function (f) {
      var d = new Date(f.date + 'T00:00:00');
      var mon = d.getMonth();
      if (!byMonth[mon]) byMonth[mon] = [];
      byMonth[mon].push({ f: f, d: d });
    });
    var months = Object.keys(byMonth).map(Number).sort(function (a, b) { return a - b; });

    months.forEach(function (mon) {
      var grp = mk('div', { cls: 'pp-fst-month' });
      grp.appendChild(mk('div', { cls: 'pp-fst-mhead', text: MONTH_NAMES[mon] + ' ' + activeYear }));

      var cards = mk('div', { cls: 'pp-fst-cards' });
      byMonth[mon].forEach(function (item) {
        var f = item.f, d = item.d;
        var hasLink = !!f.has_content;
        var href = lb + '/festivals/' + f.slug;

        var dateBox = mk('div', { cls: 'pp-fst-datebox' }, [
          mk('div', { cls: 'pp-fst-dday', text: String(d.getDate()) }),
          mk('div', { cls: 'pp-fst-dmon', text: MONTH_NAMES[d.getMonth()].slice(0, 3) }),
        ]);

        var top = mk('div', { cls: 'pp-fst-ctop' }, [
          mk('span', { cls: 'pp-fst-name', text: f.name }),
          badge(f.festival_type),
        ]);

        var cbody = mk('div', { cls: 'pp-fst-cbody' }, [top]);

        if (f.excerpt) {
          cbody.appendChild(mk('div', { cls: 'pp-fst-excerpt', text: f.excerpt }));
        }

        if (hasLink) {
          var rm = mk('a', { cls: 'pp-fst-readmore', href: href });
          rm.innerHTML = 'Read More &#8594;';
          rm.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            _lastPath = null;
            history.pushState(null, '', href);
            renderCurrentPage();
          });
          cbody.appendChild(rm);
        }

        var card = mk('div', {
          cls: 'pp-fst-card' + (hasLink ? ' pp-fst-has-link' : ''),
        }, [dateBox, cbody]);

        if (hasLink) {
          card.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') return;
            _lastPath = null;
            history.pushState(null, '', href);
            renderCurrentPage();
          });
        }

        cards.appendChild(card);
      });

      grp.appendChild(cards);
      body.appendChild(grp);
    });

    container.appendChild(body);
  }

  /* ── Render detail ──────────────────────────────────────────────── */
  function renderDetail(container, festival) {
    container.innerHTML = '';
    var lb = langBase();

    /* Page header */
    container.appendChild(buildPageHeader(
      festival.name,
      fmtDate(festival.date) + (festival.festival_type ? ' · ' + festival.festival_type : ''),
      [
        { label: 'Home',              href: lb + '/' },
        { label: 'Festivals & Vrats', href: lb + '/festivals' },
        { label: festival.name },
      ]
    ));

    /* Detail body */
    var wrap = mk('div', { cls: 'pp-fst-detail-wrap' });

    if (festival.featured_image) {
      wrap.appendChild(mk('img', { cls: 'pp-fst-hero', src: festival.featured_image, alt: esc(festival.name) }));
    }

    if (festival.festival_type) {
      wrap.appendChild(mk('div', { cls: 'pp-fst-d-type' }, [badge(festival.festival_type)]));
    }

    wrap.appendChild(mk('h2', { cls: 'pp-fst-d-title', text: festival.name }));
    wrap.appendChild(mk('div', { cls: 'pp-fst-d-date', text: fmtDate(festival.date) }));

    if (festival.excerpt) {
      wrap.appendChild(mk('div', { cls: 'pp-fst-d-excerpt', text: festival.excerpt }));
    }

    if (festival.content) {
      var content = mk('div', { cls: 'pp-fst-d-content' });
      content.innerHTML = festival.content;
      wrap.appendChild(content);
    }

    container.appendChild(wrap);

    /* Update <title> and meta */
    document.title = (festival.meta_title || festival.name) + ' | Panchang.pro';
    var dm = document.querySelector('meta[name="description"]');
    if (dm && festival.meta_description) dm.setAttribute('content', festival.meta_description);
    var km = document.querySelector('meta[name="keywords"]');
    if (km && festival.meta_keywords) km.setAttribute('content', festival.meta_keywords);
  }

  /* ── Fetch list ─────────────────────────────────────────────────── */
  function fetchList(container, type, year) {
    container.innerHTML = '';
    container.appendChild(spinner());

    var url = '/api/festivals/public?year=' + year + '&limit=400';
    if (type && type !== 'All') url += '&type=' + encodeURIComponent(type);

    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) { renderList(container, data.festivals || [], type, year); })
      .catch(function () {
        container.innerHTML = '<div class="pp-fst-empty"><p>Failed to load festivals. Please try again.</p></div>';
      });
  }

  /* ── Fetch detail ───────────────────────────────────────────────── */
  function fetchDetail(container, slug) {
    container.innerHTML = '';
    container.appendChild(spinner());

    fetch('/api/festivals/public/' + encodeURIComponent(slug))
      .then(function (r) {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then(function (festival) { renderDetail(container, festival); })
      .catch(function () {
        container.innerHTML = '<div class="pp-fst-empty"><p>Festival not found.</p></div>';
      });
  }

  /* ── Container management ───────────────────────────────────────── */
  function ensureContainer() {
    var main = document.querySelector('main') || document.body;
    var existing = main.querySelector(':scope > .pp-festivals-inline');
    if (existing) return existing;
    var c = document.createElement('div');
    c.className = 'pp-festivals-inline';
    /* Prepend so it's the first child of <main> */
    if (main.firstChild) main.insertBefore(c, main.firstChild);
    else main.appendChild(c);
    return c;
  }

  function removeContainer() {
    var main = document.querySelector('main') || document.body;
    var c = main.querySelector(':scope > .pp-festivals-inline');
    if (c) c.remove();
    _lastPath = null;
  }

  /* ── Main router ────────────────────────────────────────────────── */
  function renderCurrentPage() {
    var path = location.pathname;

    if (isFestivalsIndex(path)) {
      document.documentElement.classList.add('pp-fst-route');
      injectStyles();
      var c = ensureContainer();
      if (_lastPath === path) return;
      _lastPath = path;
      fetchList(c, _currentType, _currentYear);
      return;
    }

    var slug = festivalSlug(path);
    if (slug) {
      document.documentElement.classList.add('pp-fst-route');
      injectStyles();
      var dc = ensureContainer();
      if (_lastPath === path) return;
      _lastPath = path;
      fetchDetail(dc, slug);
      return;
    }

    /* Not a festival route — clean up */
    document.documentElement.classList.remove('pp-fst-route');
    removeContainer();
  }

  /* ── Bootstrap ──────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderCurrentPage);
  } else {
    renderCurrentPage();
  }

  /* ── SPA navigation (careful not to double-patch) ───────────────── */
  window.addEventListener('popstate', function () {
    _lastPath = null;
    renderCurrentPage();
  });

  (function patchHistory(methods) {
    methods.forEach(function (m) {
      var orig = history[m];
      if (orig && !orig.__ppFst) {
        var wrapped = function () {
          var r = orig.apply(history, arguments);
          setTimeout(function () { _lastPath = null; renderCurrentPage(); }, 10);
          return r;
        };
        wrapped.__ppFst = true;
        history[m] = wrapped;
      }
    });
  })(['pushState', 'replaceState']);

})();
