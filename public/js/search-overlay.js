/**
 * Panchang.pro — Global Search Overlay
 * Injects a search icon button into the existing header (right side),
 * opens a full-screen modal on click, fetches from /api/search.
 * Fully responsive + dark-mode compatible.
 */
(function () {
  'use strict';

  // ── Styles ──────────────────────────────────────────────────────────────────
  var CSS = `
#pp-srch-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px; height: 36px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  background: transparent;
  color: inherit;
  padding: 0;
  flex-shrink: 0;
  transition: background 0.15s;
  vertical-align: middle;
  position: relative;
  z-index: 1;
}
#pp-srch-btn:hover { background: rgba(0,0,0,0.07); }
html.dark #pp-srch-btn:hover { background: rgba(255,255,255,0.1); }
#pp-srch-btn svg { display: block; }

/* Backdrop */
#pp-srch-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(10,10,20,0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 99998;
  align-items: flex-start;
  justify-content: center;
  padding-top: 60px;
}
#pp-srch-backdrop.pp-srch-open {
  display: flex;
  animation: ppSrchFadeIn 0.15s ease;
}
@keyframes ppSrchFadeIn { from { opacity: 0; } to { opacity: 1; } }

/* Modal */
#pp-srch-modal {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.22), 0 4px 16px rgba(0,0,0,0.1);
  width: min(680px, calc(100vw - 32px));
  max-height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ppSrchSlideIn 0.18s cubic-bezier(0.4,0,0.2,1);
}
html.dark #pp-srch-modal {
  background: #1c1c24;
  box-shadow: 0 24px 64px rgba(0,0,0,0.6);
}
@keyframes ppSrchSlideIn {
  from { transform: translateY(-16px); opacity: 0; }
  to   { transform: translateY(0);     opacity: 1; }
}

/* Search input row */
#pp-srch-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1.5px solid #f0f0f4;
}
html.dark #pp-srch-input-row { border-bottom-color: rgba(255,255,255,0.1); }
#pp-srch-input-row svg { flex-shrink: 0; color: #888; }
html.dark #pp-srch-input-row svg { color: #888; }

#pp-srch-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 16px;
  font-family: inherit;
  background: transparent;
  color: #15151a;
  line-height: 1.4;
}
html.dark #pp-srch-input { color: #f0f0f6; }
#pp-srch-input::placeholder { color: #aaa; }

#pp-srch-clear {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  color: #aaa;
  padding: 4px;
  border-radius: 6px;
  line-height: 1;
  font-size: 18px;
  flex-shrink: 0;
}
#pp-srch-clear:hover { color: #555; background: #f0f0f4; }
html.dark #pp-srch-clear:hover { background: rgba(255,255,255,0.1); color: #ccc; }
#pp-srch-input:not(:placeholder-shown) ~ #pp-srch-clear { display: block; }

#pp-srch-kbd {
  flex-shrink: 0;
  font-size: 11px;
  color: #aaa;
  padding: 3px 7px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-family: monospace;
  white-space: nowrap;
}
html.dark #pp-srch-kbd { border-color: rgba(255,255,255,0.15); color: #666; }

/* Results area */
#pp-srch-results {
  overflow-y: auto;
  flex: 1;
  padding: 8px 0 12px;
  min-height: 60px;
  max-height: calc(100vh - 220px);
  scrollbar-width: thin;
  scrollbar-color: rgba(0,0,0,0.12) transparent;
}

/* Status messages */
.pp-srch-msg {
  text-align: center;
  padding: 32px 20px;
  color: #aaa;
  font-size: 14px;
}
.pp-srch-msg span { font-size: 28px; display: block; margin-bottom: 8px; }

/* Section heading */
.pp-srch-section-head {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #aaa;
  padding: 10px 18px 4px;
}
html.dark .pp-srch-section-head { color: #555; }

/* Result item */
.pp-srch-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
  border-radius: 0;
  transition: background 0.1s;
  outline: none;
}
.pp-srch-item:hover,
.pp-srch-item:focus,
.pp-srch-item.pp-srch-active {
  background: #FFF7DC;
}
html.dark .pp-srch-item:hover,
html.dark .pp-srch-item:focus,
html.dark .pp-srch-item.pp-srch-active {
  background: rgba(254,220,11,0.1);
}

.pp-srch-item-icon {
  width: 36px; height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  background: #f5f5fa;
}
html.dark .pp-srch-item-icon { background: rgba(255,255,255,0.08); }
.pp-srch-item-icon.pp-srch-blog-img {
  background: none;
  overflow: hidden;
}
.pp-srch-item-icon.pp-srch-blog-img img {
  width: 36px; height: 36px;
  object-fit: cover;
  border-radius: 8px;
}

.pp-srch-item-body { flex: 1; min-width: 0; }
.pp-srch-item-title {
  font-size: 14px;
  font-weight: 600;
  color: #15151a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}
html.dark .pp-srch-item-title { color: #f0f0f6; }
.pp-srch-item-sub {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pp-srch-item-arrow {
  flex-shrink: 0;
  color: #ccc;
  font-size: 16px;
}
html.dark .pp-srch-item-arrow { color: #444; }

/* Footer hint */
#pp-srch-footer {
  border-top: 1.5px solid #f0f0f4;
  padding: 9px 18px;
  display: flex;
  gap: 14px;
  font-size: 11px;
  color: #bbb;
  flex-wrap: wrap;
}
html.dark #pp-srch-footer { border-top-color: rgba(255,255,255,0.08); }
.pp-srch-hint {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.pp-srch-hint kbd {
  font-family: monospace;
  font-size: 10px;
  background: #f5f5fa;
  border: 1px solid #e0e0e8;
  border-radius: 4px;
  padding: 1px 5px;
  color: #888;
}
html.dark .pp-srch-hint kbd { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.12); }

/* Mobile adjustments */
@media (max-width: 600px) {
  #pp-srch-backdrop { padding-top: 12px; align-items: flex-start; }
  #pp-srch-modal {
    width: 100vw;
    border-radius: 0 0 16px 16px;
    max-height: 92vh;
  }
  #pp-srch-kbd { display: none; }
  #pp-srch-footer .pp-srch-hint:not(:first-child) { display: none; }
}
`;

  // ── DOM helpers ──────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('pp-srch-styles')) return;
    var s = document.createElement('style');
    s.id = 'pp-srch-styles';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function buildModal() {
    if (document.getElementById('pp-srch-backdrop')) return;
    var bd = document.createElement('div');
    bd.id = 'pp-srch-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', 'Search');
    bd.innerHTML = `
      <div id="pp-srch-modal">
        <div id="pp-srch-input-row">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="pp-srch-input" type="search" placeholder="Search pages, blogs, muhurta…" autocomplete="off" spellcheck="false" aria-label="Search"/>
          <button id="pp-srch-clear" aria-label="Clear search" title="Clear">&#x2715;</button>
          <span id="pp-srch-kbd">ESC</span>
        </div>
        <div id="pp-srch-results" role="listbox">
          <div class="pp-srch-msg"><span>&#128269;</span>Search across the entire website</div>
        </div>
        <div id="pp-srch-footer">
          <span class="pp-srch-hint"><kbd>&#8593;</kbd><kbd>&#8595;</kbd> Navigate</span>
          <span class="pp-srch-hint"><kbd>&#9166;</kbd> Open</span>
          <span class="pp-srch-hint"><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    // Close on backdrop click
    bd.addEventListener('click', function (e) {
      if (e.target === bd) closeSearch();
    });
  }

  // ── Search button ────────────────────────────────────────────────────────────
  function buildBtn() {
    var btn = document.createElement('button');
    btn.id = 'pp-srch-btn';
    btn.type = 'button';
    btn.title = 'Search';
    btn.setAttribute('aria-label', 'Search');
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
    btn.addEventListener('click', openSearch);
    return btn;
  }

  // Inject button into the header. Strategy:
  // Look for a group of icon buttons (theme toggle / language selector / mobile menu)
  // and insert the search button just before or among them.
  function injectSearchBtn() {
    if (document.getElementById('pp-srch-btn')) return true;
    var header = document.querySelector('header');
    if (!header) return false;

    var btn = buildBtn();

    // Strategy 1 (primary): target the dark-mode toggle by its data-testid attribute
    // (the React bundle uses data-testid="btn-dark-mode", not a CSS class).
    var darkBtn = header.querySelector('[data-testid="btn-dark-mode"]');
    if (darkBtn) {
      darkBtn.parentNode.insertBefore(btn, darkBtn);
      return true;
    }

    // Strategy 2: find any icon-only button in the header and insert before it
    var candidates = header.querySelectorAll('button');
    var iconBtns = [];
    candidates.forEach(function (b) {
      if (b.id === 'pp-srch-btn') return;
      var txt = (b.textContent || '').trim();
      var hasSvg = b.querySelector('svg');
      if ((hasSvg || txt.length < 4) && b.offsetWidth < 100) {
        iconBtns.push(b);
      }
    });
    if (iconBtns.length > 0) {
      var target = iconBtns[0];
      target.parentNode.insertBefore(btn, target);
      return true;
    }

    // Strategy 3: append to header's last flex child
    var lastChild = header.children[header.children.length - 1];
    if (lastChild) {
      lastChild.insertBefore(btn, lastChild.firstChild);
      return true;
    }

    header.appendChild(btn);
    return true;
  }

  // ── Open / Close ─────────────────────────────────────────────────────────────
  function openSearch() {
    var bd = document.getElementById('pp-srch-backdrop');
    if (!bd) return;
    bd.classList.add('pp-srch-open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () {
      var inp = document.getElementById('pp-srch-input');
      if (inp) { inp.focus(); inp.select(); }
    }, 60);
  }

  function closeSearch() {
    var bd = document.getElementById('pp-srch-backdrop');
    if (!bd) return;
    bd.classList.remove('pp-srch-open');
    document.body.style.overflow = '';
    clearResults();
    var inp = document.getElementById('pp-srch-input');
    if (inp) inp.value = '';
    var clear = document.getElementById('pp-srch-clear');
    if (clear) clear.style.display = '';
  }

  function clearResults() {
    var box = document.getElementById('pp-srch-results');
    if (box) box.innerHTML = '<div class="pp-srch-msg"><span>&#128269;</span>Search across the entire website</div>';
    activeIdx = -1;
  }

  // ── Search logic ─────────────────────────────────────────────────────────────
  var debounceTimer = null;
  var lastQuery = '';
  var activeIdx = -1;

  function onInput() {
    var inp = document.getElementById('pp-srch-input');
    var q = (inp ? inp.value : '').trim();

    var clear = document.getElementById('pp-srch-clear');
    if (clear) clear.style.display = q ? 'block' : '';

    if (!q) { clearResults(); return; }
    if (q === lastQuery) return;

    clearTimeout(debounceTimer);
    showLoading();

    debounceTimer = setTimeout(function () {
      doSearch(q);
    }, 260);
  }

  function showLoading() {
    var box = document.getElementById('pp-srch-results');
    if (!box) return;
    box.innerHTML = '<div class="pp-srch-msg" style="padding:20px"><span style="font-size:22px;animation:ppSrchFadeIn 0.3s infinite alternate">&#9881;</span>Searching…</div>';
  }

  function doSearch(q) {
    lastQuery = q;
    // Detect current language prefix from URL
    var langSeg = (location.pathname.split('/')[1] || '').toLowerCase();
    var LANG_CODES = ['hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
    var langPrefix = LANG_CODES.includes(langSeg) ? '/' + langSeg : '';

    fetch('/api/search?q=' + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        // Check the input hasn't changed while we were fetching
        var inp = document.getElementById('pp-srch-input');
        if (!inp || inp.value.trim() !== q) return;
        renderResults(data.results || [], q, langPrefix);
      })
      .catch(function () {
        var box = document.getElementById('pp-srch-results');
        if (box) box.innerHTML = '<div class="pp-srch-msg"><span>&#9888;</span>Search failed. Please try again.</div>';
      });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function highlight(text, q) {
    if (!q) return esc(text);
    var safe = esc(text);
    try {
      var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      return safe.replace(re, '<mark style="background:#FEDC0B;color:#15151a;border-radius:2px;padding:0 1px">$1</mark>');
    } catch (e) { return safe; }
  }

  var PAGE_ICONS = {
    '/': '&#9737;', '/calendar': '&#128197;', '/festivals': '&#127878;',
    '/planets': '&#127775;', '/blog': '&#128221;', '/astrology': '&#11088;',
    '/astrology/utilities': '&#128296;',
  };
  function pageIcon(url) {
    if (PAGE_ICONS[url]) return PAGE_ICONS[url];
    if (url.includes('/muhurta')) return '&#9728;';
    if (url.includes('/dosha')) return '&#9654;';
    if (url.includes('/calc')) return '&#129518;';
    return '&#128279;';
  }

  function renderResults(results, q, langPrefix) {
    var box = document.getElementById('pp-srch-results');
    if (!box) return;
    activeIdx = -1;

    if (!results.length) {
      box.innerHTML = '<div class="pp-srch-msg"><span>&#128579;</span>No results found for "<strong>' + esc(q) + '</strong>"</div>';
      return;
    }

    var pages = results.filter(function (r) { return r.type === 'page'; });
    var blogs = results.filter(function (r) { return r.type === 'blog'; });
    var html = '';

    if (pages.length) {
      html += '<div class="pp-srch-section-head">Pages</div>';
      pages.forEach(function (r) {
        var url = langPrefix + r.url;
        html += '<a class="pp-srch-item" href="' + esc(url) + '" role="option" tabindex="-1">'
          + '<div class="pp-srch-item-icon">' + pageIcon(r.url) + '</div>'
          + '<div class="pp-srch-item-body">'
          +   '<div class="pp-srch-item-title">' + highlight(r.title, q) + '</div>'
          +   '<div class="pp-srch-item-sub">' + highlight((r.excerpt || '').slice(0, 90), q) + '</div>'
          + '</div>'
          + '<div class="pp-srch-item-arrow">&#8250;</div>'
          + '</a>';
      });
    }

    if (blogs.length) {
      html += '<div class="pp-srch-section-head">Blog Posts</div>';
      blogs.forEach(function (r) {
        var url = langPrefix + r.url;
        var iconHtml = r.image
          ? '<div class="pp-srch-item-icon pp-srch-blog-img"><img src="' + esc(r.image) + '" alt="" loading="lazy"/></div>'
          : '<div class="pp-srch-item-icon">&#128221;</div>';
        var sub = (r.category ? r.category + ' · ' : '') + (r.date || '');
        html += '<a class="pp-srch-item" href="' + esc(url) + '" role="option" tabindex="-1">'
          + iconHtml
          + '<div class="pp-srch-item-body">'
          +   '<div class="pp-srch-item-title">' + highlight(r.title, q) + '</div>'
          +   '<div class="pp-srch-item-sub">' + (sub ? esc(sub) : highlight((r.excerpt || '').slice(0, 80), q)) + '</div>'
          + '</div>'
          + '<div class="pp-srch-item-arrow">&#8250;</div>'
          + '</a>';
      });
    }

    box.innerHTML = html;

    // Attach click handlers for blog links (use PanchangBlog.open if available)
    box.querySelectorAll('.pp-srch-item').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        // Strip lang prefix to get raw path
        var raw = href.replace(/^\/[a-z]{2}(\/|$)/, '/');
        var blogMatch = raw.match(/^\/blog\/([^?#]+)/);
        if (blogMatch && window.PanchangBlog && typeof window.PanchangBlog.open === 'function') {
          e.preventDefault();
          closeSearch();
          window.PanchangBlog.open(decodeURIComponent(blogMatch[1]));
        } else {
          closeSearch();
        }
      });
    });
  }

  // ── Keyboard navigation ───────────────────────────────────────────────────────
  function getItems() {
    var box = document.getElementById('pp-srch-results');
    return box ? [].slice.call(box.querySelectorAll('.pp-srch-item')) : [];
  }

  function setActive(idx) {
    var items = getItems();
    items.forEach(function (it, i) {
      it.classList.toggle('pp-srch-active', i === idx);
    });
    if (items[idx]) {
      items[idx].scrollIntoView({ block: 'nearest' });
    }
    activeIdx = idx;
  }

  function onKeyDown(e) {
    var bd = document.getElementById('pp-srch-backdrop');
    if (!bd || !bd.classList.contains('pp-srch-open')) return;

    if (e.key === 'Escape') { e.preventDefault(); closeSearch(); return; }

    var items = getItems();
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(activeIdx < items.length - 1 ? activeIdx + 1 : 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(activeIdx > 0 ? activeIdx - 1 : items.length - 1);
    } else if (e.key === 'Enter' && activeIdx >= 0 && items[activeIdx]) {
      e.preventDefault();
      items[activeIdx].click();
    }
  }

  // Ctrl+K / Cmd+K shortcut to open search
  function onGlobalKey(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      var bd = document.getElementById('pp-srch-backdrop');
      if (bd && bd.classList.contains('pp-srch-open')) {
        closeSearch();
      } else {
        openSearch();
      }
    }
    onKeyDown(e);
  }

  // ── Init ──────────────────────────────────────────────────────────────────────
  function init() {
    injectStyles();
    buildModal();

    // Wire up input events
    var inp = document.getElementById('pp-srch-input');
    if (inp) {
      inp.addEventListener('input', onInput);
      inp.addEventListener('search', onInput); // fires on clear (x) click in Chrome
    }
    var clearBtn = document.getElementById('pp-srch-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        var i = document.getElementById('pp-srch-input');
        if (i) { i.value = ''; i.focus(); }
        clearResults();
        clearBtn.style.display = '';
      });
    }

    document.addEventListener('keydown', onGlobalKey);

    // Inject button — try immediately then watch for header
    if (!injectSearchBtn()) {
      var obs = new MutationObserver(function () {
        if (document.getElementById('pp-srch-btn')) { obs.disconnect(); return; }
        injectSearchBtn();
      });
      obs.observe(document.body, { childList: true, subtree: true });
      // Fallback timers for lazy-rendered headers
      setTimeout(injectSearchBtn, 300);
      setTimeout(injectSearchBtn, 800);
      setTimeout(function () { obs.disconnect(); injectSearchBtn(); }, 2000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
