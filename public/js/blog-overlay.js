/**
 * Blog Inline View
 * -------------------------------------------------------------------
 * Renders the blog list (/blog) and individual posts (/blog/:slug)
 * inline inside the React app's <main> element instead of as a
 * floating popup. The React-rendered children of <main> are hidden
 * via the `main.pp-blog-active > *:not(.pp-blog-inline)` CSS rule
 * while the blog is showing.
 *
 * Posts come from /api/posts/public, categories from
 * /api/categories/public, languages from /api/languages/public.
 */
(function () {
  const LANG_KEYS = ['panchang-blog-lang', 'panchang-language', 'panchang-lang', 'i18nextLng', 'lang'];
  const DEFAULT_LANG = 'en';

  const state = {
    view: 'list',     // 'list' | 'post'
    posts: [],
    total: 0,
    offset: 0,
    limit: 9,
    category: '',
    q: '',
    categories: [],
    languages: [],
    lang: readLang(),
    currentSlug: null,
    currentPost: null,
    mounted: false,
  };

  function readLang() {
    try {
      for (const k of LANG_KEYS) {
        const v = localStorage.getItem(k);
        if (v) return v.toLowerCase().slice(0, 5);
      }
    } catch {}
    return DEFAULT_LANG;
  }
  function writeLang(code) {
    try { LANG_KEYS.forEach((k) => localStorage.setItem(k, code)); } catch {}
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  // ------------------ Container management ------------------
  function findMain() {
    return document.querySelector('main')
        || document.querySelector('[role="main"]')
        || document.querySelector('#root > div');
  }

  function ensureContainer() {
    let host = findMain();
    if (!host) return null;
    let el = host.querySelector(':scope > .pp-blog-inline');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'pp-blog-inline';
    el.innerHTML = `
      <header class="pp-blog-head">
        <button class="pp-blog-back" type="button" data-back="1" style="display:none">← Back to list</button>
        <h2 class="pp-blog-title">Blog</h2>
      </header>
      <div class="pp-blog-toolbar">
        <input class="pp-blog-search" type="search" placeholder="Search posts..." />
        <div class="pp-blog-cats"></div>
      </div>
      <div class="pp-blog-body"></div>
    `;
    host.appendChild(el);
    host.classList.add('pp-blog-active');

    el.addEventListener('click', (e) => {
      const back = e.target.closest('[data-back]');
      if (back) {
        history.pushState(null, '', blogUrl());
        showList();
      }
    });
    el.querySelector('.pp-blog-search').addEventListener('input', debounce((ev) => {
      state.q = ev.target.value.trim();
      state.offset = 0;
      loadList();
    }, 250));

    return el;
  }

  // Watch for language changes coming from the site's own header
  // language switcher (it writes to localStorage). When it changes,
  // re-fetch categories and the current view.
  function watchLanguage() {
    let last = readLang();
    setInterval(() => {
      const cur = readLang();
      if (cur !== last) {
        last = cur;
        state.lang = cur;
        loadCategories();
        if (state.view === 'post' && state.currentSlug) loadPost(state.currentSlug);
        else if (state.view === 'list' && state.mounted) loadList();
      }
    }, 800);
    window.addEventListener('storage', (e) => {
      if (!e.key || !LANG_KEYS.includes(e.key)) return;
      const cur = readLang();
      if (cur !== state.lang) {
        state.lang = cur;
        loadCategories();
        if (state.view === 'post' && state.currentSlug) loadPost(state.currentSlug);
        else if (state.mounted) loadList();
      }
    });
  }
  watchLanguage();

  function debounce(fn, ms) {
    let t = null;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  // ------------------ Data ------------------
  async function loadLanguages() {
    try {
      const r = await fetch('/api/languages/public');
      if (r.ok) state.languages = await r.json();
    } catch {}
    if (!state.languages.length) state.languages = [{ code: 'en', name: 'English', native_name: 'English' }];
    if (!state.languages.some((l) => l.code === state.lang)) state.lang = 'en';
  }
  async function loadCategories() {
    try {
      const r = await fetch(`/api/categories/public?lang=${encodeURIComponent(state.lang)}`);
      if (r.ok) state.categories = await r.json();
    } catch {}
    renderCategories();
  }
  async function loadList() {
    const params = new URLSearchParams({
      lang: state.lang,
      limit: String(state.limit),
      offset: String(state.offset),
    });
    if (state.category) params.set('category', state.category);
    if (state.q) params.set('q', state.q);
    setBody(`<div class="pp-blog-loading">Loading…</div>`);
    try {
      const r = await fetch(`/api/posts/public?${params.toString()}`);
      const data = await r.json();
      state.posts = data.posts || [];
      state.total = data.total || 0;
    } catch (err) {
      setBody(`<div class="pp-blog-empty"><h3>Failed to load</h3><p>Please try again.</p></div>`);
      return;
    }
    renderList();
  }
  async function loadPost(slug) {
    state.view = 'post';
    state.currentSlug = slug;
    setBody(`<div class="pp-blog-loading">Loading…</div>`);
    updateChrome();
    try {
      const r = await fetch(`/api/posts/public/${encodeURIComponent(slug)}?lang=${encodeURIComponent(state.lang)}`);
      if (!r.ok) throw new Error('Not found');
      state.currentPost = await r.json();
    } catch (err) {
      setBody(`<div class="pp-blog-empty"><h3>Post not found</h3><p>The article you requested doesn't exist or isn't published.</p></div>`);
      return;
    }
    renderPost();
  }

  // ------------------ Rendering ------------------
  function setBody(html) {
    const el = ensureContainer();
    if (!el) return;
    el.querySelector('.pp-blog-body').innerHTML = html;
  }
  function updateChrome() {
    const el = ensureContainer();
    if (!el) return;
    el.querySelector('.pp-blog-back').style.display = state.view === 'post' ? '' : 'none';
    el.querySelector('.pp-blog-toolbar').style.display = state.view === 'list' ? '' : 'none';
    el.querySelector('.pp-blog-title').textContent = state.view === 'list' ? 'Blog' : 'Article';
  }
  function renderCategories() {
    const el = ensureContainer();
    if (!el) return;
    const wrap = el.querySelector('.pp-blog-cats');
    const flat = flattenCats(state.categories);
    wrap.innerHTML =
      `<button class="pp-chip ${state.category === '' ? 'active' : ''}" data-cat="">All</button>` +
      flat.map((c) => `<button class="pp-chip ${state.category === c.slug ? 'active' : ''}" data-cat="${escapeHtml(c.slug)}">${escapeHtml(c.label)}</button>`).join('');
    wrap.querySelectorAll('.pp-chip').forEach((b) => {
      b.addEventListener('click', () => {
        state.category = b.dataset.cat;
        state.offset = 0;
        loadList();
      });
    });
  }
  function flattenCats(tree, depth = 0, out = []) {
    (tree || []).forEach((n) => {
      out.push({ slug: n.slug, label: (depth ? '— ' : '') + n.name });
      if (n.children) flattenCats(n.children, depth + 1, out);
    });
    return out;
  }
  function renderList() {
    state.view = 'list';
    updateChrome();
    if (!state.posts.length) {
      setBody(`<div class="pp-blog-empty"><h3>No posts found</h3><p>Try a different search or category.</p></div>`);
      return;
    }
    const cards = state.posts.map((p) => `
      <article class="pp-card" data-slug="${escapeHtml(p.slug)}">
        ${p.featured_image ? `<div class="pp-card-img" style="background-image:url('${escapeHtml(p.featured_image)}')"></div>` : `<div class="pp-card-img pp-card-img-empty">ॐ</div>`}
        <div class="pp-card-body">
          ${p.category_name ? `<div class="pp-card-cat">${escapeHtml(p.category_name)}</div>` : ''}
          <h3 class="pp-card-title">${escapeHtml(p.title)}</h3>
          ${p.excerpt ? `<p class="pp-card-excerpt">${escapeHtml(p.excerpt)}</p>` : ''}
          <div class="pp-card-meta">
            ${p.published_at ? `<time>${new Date(p.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</time>` : ''}
            <span class="pp-card-read">Read →</span>
          </div>
        </div>
      </article>
    `).join('');
    const totalPages = Math.max(1, Math.ceil(state.total / state.limit));
    const currentPage = Math.floor(state.offset / state.limit) + 1;
    const pager = totalPages > 1 ? `
      <nav class="pp-pager">
        <button data-page="prev" ${currentPage === 1 ? 'disabled' : ''}>← Prev</button>
        <span>Page ${currentPage} of ${totalPages}</span>
        <button data-page="next" ${currentPage === totalPages ? 'disabled' : ''}>Next →</button>
      </nav>` : '';
    setBody(`<div class="pp-grid">${cards}</div>${pager}`);
    const el = ensureContainer();
    el.querySelectorAll('.pp-card').forEach((c) =>
      c.addEventListener('click', () => {
        const slug = c.dataset.slug;
        history.pushState(null, '', blogUrl(slug));
        loadPost(slug);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );
    el.querySelectorAll('.pp-pager button[data-page]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.page === 'prev') state.offset = Math.max(0, state.offset - state.limit);
        else state.offset = state.offset + state.limit;
        loadList();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );
  }
  function renderPost() {
    const p = state.currentPost;
    if (!p) return;
    const date = p.published_at ? new Date(p.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const langBadges = (p.available_languages || []).filter((c) => c !== 'en').map((c) =>
      `<button class="pp-lang-pill ${c === state.lang ? 'active' : ''}" data-set-lang="${escapeHtml(c)}">${escapeHtml(c.toUpperCase())}</button>`
    ).join('');
    setBody(`
      <article class="pp-article">
        ${p.featured_image ? `<div class="pp-article-hero" style="background-image:url('${escapeHtml(p.featured_image)}')"></div>` : ''}
        <div class="pp-article-body">
          ${p.category_name ? `<div class="pp-article-cat">${escapeHtml(p.category_name)}</div>` : ''}
          <h1>${escapeHtml(p.title)}</h1>
          <div class="pp-article-meta">${date}${langBadges ? ` · <span class="pp-lang-pills"><button class="pp-lang-pill ${state.lang === 'en' ? 'active' : ''}" data-set-lang="en">EN</button>${langBadges}</span>` : ''}</div>
          <div class="pp-article-content">${p.content || '<p><em>No content.</em></p>'}</div>
        </div>
      </article>
    `);
    const el = ensureContainer();
    el.querySelectorAll('[data-set-lang]').forEach((b) =>
      b.addEventListener('click', () => {
        state.lang = b.dataset.setLang;
        writeLang(state.lang);
        loadPost(state.currentSlug);
      })
    );
  }

  // ------------------ Mount / unmount ------------------
  async function mount(slug) {
    if (!ensureContainer()) {
      // <main> not yet rendered by React — try again shortly.
      setTimeout(() => mount(slug), 80);
      return;
    }
    state.mounted = true;
    if (!state.languages.length) await loadLanguages();
    if (slug) {
      await Promise.all([loadCategories(), loadPost(slug)]);
    } else {
      state.view = 'list';
      await Promise.all([loadCategories(), loadList()]);
    }
  }

  function unmount() {
    const main = findMain();
    if (main) {
      main.classList.remove('pp-blog-active');
      const el = main.querySelector(':scope > .pp-blog-inline');
      if (el) el.remove();
    }
    state.mounted = false;
  }

  function showList() {
    state.view = 'list';
    state.currentSlug = null;
    updateChrome();
    loadList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------------------ Routing helpers ------------------
  // The site uses URLs of the form /{lang}/blog or /{lang}/blog/:slug
  // (and also accepts the bare /blog form). Match both.
  const LANG_CODES = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
  function activeLangFromUrl() {
    const seg = (location.pathname.split('/')[1] || '').toLowerCase();
    return LANG_CODES.includes(seg) ? seg : null;
  }
  function isBlogPath(p) {
    return /^\/(?:[a-z]{2}\/)?blog(\/.*)?$/i.test(p);
  }
  function slugFromPath(p) {
    const m = p.match(/^\/(?:[a-z]{2}\/)?blog\/([^?#]+)/i);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function blogUrl(slug) {
    const lang = activeLangFromUrl();
    const prefix = lang ? '/' + lang : '';
    return prefix + '/blog' + (slug ? '/' + slug : '');
  }

  function syncWithLocation() {
    const p = location.pathname;
    if (isBlogPath(p)) {
      const slug = slugFromPath(p);
      if (state.mounted) {
        if (slug) loadPost(slug);
        else showList();
      } else {
        mount(slug);
      }
    } else if (state.mounted) {
      unmount();
    }
  }

  window.addEventListener('popstate', syncWithLocation);

  // The React shell navigates with pushState/replaceState (no reload,
  // no popstate). Without hooking these the blog stays mounted while
  // the URL changes to a non-blog page — leaking blog content onto
  // /, /muhurta, etc. Patch them so syncWithLocation runs on every
  // SPA navigation, which calls unmount() when the new path is no
  // longer a blog path.
  (function patchHistory() {
    const _push = history.pushState;
    history.pushState = function () {
      const r = _push.apply(this, arguments);
      setTimeout(syncWithLocation, 0);
      return r;
    };
    const _replace = history.replaceState;
    history.replaceState = function () {
      const r = _replace.apply(this, arguments);
      setTimeout(syncWithLocation, 0);
      return r;
    };
  })();

  // Re-mount blog if React unmounts our container during a route change
  // back to /blog. Also unmount immediately if the current path is no
  // longer a blog path but our inline DOM is still present (defence in
  // depth against the same SPA-navigation race condition above).
  const obs = new MutationObserver(() => {
    if (isBlogPath(location.pathname)) {
      if (!document.querySelector('.pp-blog-inline')) {
        state.mounted = false;
        syncWithLocation();
      }
    } else if (state.mounted || document.querySelector('.pp-blog-inline')) {
      unmount();
    }
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncWithLocation);
  } else {
    syncWithLocation();
  }

  // Expose programmatic control.
  window.PanchangBlog = {
    open: (slug) => {
      const url = blogUrl(slug);
      if (location.pathname !== url) history.pushState(null, '', url);
      syncWithLocation();
    },
    close: () => {
      if (isBlogPath(location.pathname)) {
        history.pushState(null, '', '/');
        unmount();
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    },
  };
})();
