/**
 * Panchang.pro Admin Panel
 * Vanilla JS single-page admin with login, dashboard, posts (with multi-language
 * translations), categories, menus, and languages.
 */
(function () {
  const API = '';
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...children) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v);
    }
    children.flat().forEach((c) => {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  };
  const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const state = {
    user: null,
    languages: [],
    activeView: 'dashboard',
    toast: null,
  };

  // ---------- API helpers ----------
  async function api(path, opts = {}) {
    const res = await fetch(API + path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
      body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body,
    });
    if (res.status === 401) {
      state.user = null;
      renderApp();
      throw new Error('Unauthorized');
    }
    if (!res.ok) {
      let msg;
      try { msg = (await res.json()).error; } catch { msg = res.statusText; }
      throw new Error(msg || 'Request failed');
    }
    if (res.status === 204) return null;
    return res.json();
  }

  function toast(msg, kind = 'success') {
    const t = el('div', { class: `pa-toast pa-toast-${kind}` }, msg);
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  // ---------- Login ----------
  function renderLogin() {
    const root = $('#app');
    root.innerHTML = '';
    const form = el('form', {
      class: 'pa-login',
      onsubmit: async (e) => {
        e.preventDefault();
        const data = { email: form.email.value, password: form.password.value };
        try {
          const r = await api('/api/auth/login', { method: 'POST', body: data });
          state.user = r.user;
          renderApp();
        } catch (err) {
          toast(err.message || 'Login failed', 'error');
        }
      },
    },
      el('div', { class: 'pa-login-box' },
        el('h1', {}, 'Panchang.pro Admin'),
        el('p', { class: 'pa-muted' }, 'Sign in to manage your site'),
        el('label', {}, 'Email', el('input', { name: 'email', type: 'email', required: 'required', placeholder: 'admin@yourdomain.com' })),
        el('label', {}, 'Password', el('input', { name: 'password', type: 'password', required: 'required', placeholder: '••••••••' })),
        el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Sign in'),
      )
    );
    root.appendChild(form);
  }

  // ---------- App shell ----------
  function renderApp() {
    if (!state.user) return renderLogin();
    const root = $('#app');
    root.innerHTML = '';
    const views = [
      ['dashboard', 'Dashboard', '◐'],
      ['festivals', 'Festivals', '🪔'],
      ['posts', 'Blog Posts', '✎'],
      ['categories', 'Categories', '☰'],
      ['menus', 'Menus', '☷'],
      ['languages', 'Languages', '🌐'],
      ['settings', 'Settings', '⚙'],
    ];

    const sidebar = el('aside', { class: 'pa-side' },
      el('div', { class: 'pa-brand' }, el('span', { class: 'pa-logo' }, 'ॐ'), el('span', {}, 'Panchang.pro')),
      el('nav', { class: 'pa-nav' },
        ...views.map(([id, label, icon]) =>
          el('a', {
            href: `#${id}`,
            class: 'pa-nav-link' + (state.activeView === id ? ' active' : ''),
            onclick: (e) => { e.preventDefault(); state.activeView = id; renderApp(); },
          }, el('span', { class: 'pa-nav-icon' }, icon), label)
        )
      ),
      el('div', { class: 'pa-side-foot' },
        el('div', { class: 'pa-user-name' }, state.user.name || state.user.email),
        el('button', {
          class: 'pa-btn pa-btn-ghost',
          onclick: async () => {
            await api('/api/auth/logout', { method: 'POST' });
            state.user = null;
            renderApp();
          },
        }, 'Sign out')
      )
    );

    const header = el('header', { class: 'pa-topbar' },
      el('div', { class: 'pa-topbar-title' }, viewTitle(state.activeView)),
      el('div', { class: 'pa-topbar-tools' },
        el('a', {
          href: '/',
          target: '_blank',
          rel: 'noopener',
          class: 'pa-btn pa-btn-secondary',
        }, '↗ Visit Website'),
        el('a', {
          href: '/#blog',
          target: '_blank',
          rel: 'noopener',
          class: 'pa-btn pa-btn-ghost',
        }, '📰 Open Blog'),
        el('button', {
          class: 'pa-btn pa-btn-ghost',
          onclick: () => location.reload(),
          title: 'Refresh',
        }, '⟳')
      )
    );

    const main = el('main', { class: 'pa-main' });
    const content = el('div', { class: 'pa-content', id: 'pa-content' });
    main.append(header, content);

    root.append(sidebar, main);
    renderView(state.activeView);
  }

  function viewTitle(v) {
    return ({
      dashboard: 'Dashboard',
      festivals: 'Festivals & Vrats',
      posts: 'Blog Posts',
      categories: 'Categories',
      menus: 'Site Menus',
      languages: 'Languages',
      settings: 'Settings',
    })[v] || v;
  }

  async function renderView(v) {
    const root = $('#pa-content');
    root.innerHTML = '<div class="pa-loading">Loading…</div>';
    try {
      if (v === 'dashboard') return renderDashboard(root);
      if (v === 'festivals') return renderFestivals(root);
      if (v === 'posts') return renderPosts(root);
      if (v === 'categories') return renderCategories(root);
      if (v === 'menus') return renderMenus(root);
      if (v === 'languages') return renderLanguages(root);
      if (v === 'settings') return renderSettings(root);
    } catch (err) {
      root.innerHTML = `<div class="pa-error">${escapeHtml(err.message)}</div>`;
    }
  }

  // ---------- Dashboard ----------
  async function renderDashboard(root) {
    const [posts, cats, langs, menus, festivals] = await Promise.all([
      api('/api/posts?limit=5'),
      api('/api/categories'),
      api('/api/languages'),
      api('/api/menus'),
      api('/api/festivals?limit=1'),
    ]);
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-stats' },
        statCard('Blog Posts', posts.total, 'posts'),
        statCard('Festivals', festivals.total, 'festivals'),
        statCard('Categories', cats.length, 'categories'),
        statCard('Languages', langs.filter((l) => l.enabled).length, 'languages'),
        statCard('Menu Items', menus.length, 'menus'),
      ),
      el('div', { class: 'pa-card' },
        el('h3', {}, 'Recent posts'),
        el('div', { class: 'pa-list' },
          ...(posts.posts.length ? posts.posts.map((p) =>
            el('div', { class: 'pa-list-item' },
              el('div', { class: 'pa-list-main' },
                el('div', { class: 'pa-list-title' }, p.title),
                el('div', { class: 'pa-list-meta' }, `${p.status}${p.category_name ? ' · ' + p.category_name : ''} · updated ${new Date(p.updated_at).toLocaleString()}`)
              ),
              el('button', {
                class: 'pa-btn pa-btn-ghost',
                onclick: () => { state.activeView = 'posts'; renderApp(); setTimeout(() => editPost(p.id), 50); },
              }, 'Edit')
            )
          ) : [el('div', { class: 'pa-empty' }, 'No posts yet. Create your first post!')])
        )
      )
    );
  }

  function statCard(label, value, key) {
    return el('div', { class: 'pa-stat', onclick: () => { state.activeView = key; renderApp(); } },
      el('div', { class: 'pa-stat-value' }, String(value)),
      el('div', { class: 'pa-stat-label' }, label),
    );
  }

  // ---------- Festivals ----------
  const FESTIVAL_TYPES = ['National','Hindu','Islamic','Christian','Parsi','Sikh','Modern','Jain','Tithi'];

  const TYPE_PILL_CSS = {
    National:  'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE',
    Hindu:     'background:#FFF7ED;color:#C2410C;border:1px solid #FED7AA',
    Islamic:   'background:#F0FDF4;color:#15803D;border:1px solid #BBF7D0',
    Christian: 'background:#FDF4FF;color:#7E22CE;border:1px solid #E9D5FF',
    Parsi:     'background:#FFFBEB;color:#92400E;border:1px solid #FDE68A',
    Sikh:      'background:#FFF1F2;color:#BE123C;border:1px solid #FECDD3',
    Modern:    'background:#F8FAFC;color:#334155;border:1px solid #CBD5E1',
    Jain:      'background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0',
    Tithi:     'background:#FEF9C3;color:#713F12;border:1px solid #FDE047',
  };

  function typePill(type) {
    const s = TYPE_PILL_CSS[type] || 'background:#f3f4f6;color:#374151';
    return el('span', {
      style: `font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;${s}`,
    }, type);
  }

  async function renderFestivals(root) {
    const data = await api('/api/festivals?limit=500');
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-toolbar' },
        el('h3', { class: 'pa-section-title' }, `Festivals & Vrats (${data.total})`),
        el('button', { class: 'pa-btn pa-btn-primary', onclick: () => editFestival(null) }, '+ New Festival')
      ),
      el('div', { class: 'pa-card' },
        el('p', { class: 'pa-hint' }, 'Add a festival with content to display a clickable detail page on the frontend. Festivals without content are shown as plain list entries.'),
        el('table', { class: 'pa-table' },
          el('thead', {},
            el('tr', {},
              el('th', {}, 'Name'),
              el('th', {}, 'Type'),
              el('th', {}, 'Date'),
              el('th', {}, 'Status'),
              el('th', {}, 'Content'),
              el('th', {}, '')
            )
          ),
          el('tbody', {},
            ...(data.festivals.length ? data.festivals.map((f) =>
              el('tr', {},
                el('td', {}, el('strong', {}, f.name), el('div', { class: 'pa-muted pa-small' }, '/festivals/' + f.slug)),
                el('td', {}, typePill(f.festival_type)),
                el('td', {}, f.date ? f.date.slice(0, 10) : '—'),
                el('td', {}, el('span', { class: `pa-pill pa-pill-${f.status}` }, f.status)),
                el('td', { class: 'pa-muted' }, '—'),
                el('td', { class: 'pa-row-actions' },
                  el('button', { class: 'pa-btn pa-btn-ghost pa-btn-sm', onclick: () => editFestival(f.id) }, 'Edit'),
                  el('button', {
                    class: 'pa-btn pa-btn-danger pa-btn-sm',
                    onclick: async () => {
                      if (!confirm(`Delete "${f.name}"?`)) return;
                      await api(`/api/festivals/${f.id}`, { method: 'DELETE' });
                      toast('Festival deleted');
                      renderView('festivals');
                    },
                  }, 'Delete')
                )
              )
            ) : [el('tr', {}, el('td', { colspan: '6' }, el('div', { class: 'pa-empty' }, 'No festivals yet. Add your first festival!')))])
          )
        )
      )
    );
  }

  async function editFestival(id) {
    const festival = id ? await api(`/api/festivals/${id}`) : { status: 'draft', festival_type: 'Hindu' };

    openModal(id ? 'Edit Festival' : 'New Festival', (close) => {
      const form = el('form', { class: 'pa-form pa-form-tall', onsubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const body = {
          name:             fd.get('name'),
          slug:             fd.get('slug'),
          date:             fd.get('date'),
          festival_type:    fd.get('festival_type'),
          excerpt:          fd.get('excerpt'),
          content:          fd.get('content'),
          featured_image:   fd.get('featured_image'),
          status:           fd.get('status'),
          sort_order:       fd.get('sort_order') || 0,
          meta_title:       fd.get('meta_title'),
          meta_description: fd.get('meta_description'),
          meta_keywords:    fd.get('meta_keywords'),
        };
        try {
          if (id) await api(`/api/festivals/${id}`, { method: 'PUT', body });
          else await api('/api/festivals', { method: 'POST', body });
          toast('Festival saved');
          close();
          renderView('festivals');
        } catch (err) {
          toast(err.message, 'error');
        }
      }});

      form.append(
        row('Name *', el('input', { name: 'name', required: 'required', value: festival.name || '', placeholder: 'e.g. Diwali, Eid ul-Fitr, Christmas…' })),
        row('Slug (auto if blank)', el('input', { name: 'slug', value: festival.slug || '', placeholder: 'diwali-2026' })),
        row('Date *',
          el('input', { name: 'date', type: 'date', required: 'required', value: festival.date ? festival.date.slice(0, 10) : '' })
        ),
        row('Festival Type *',
          el('select', { name: 'festival_type' },
            ...FESTIVAL_TYPES.map((t) =>
              el('option', { value: t, ...(festival.festival_type === t ? { selected: 'selected' } : {}) }, t)
            )
          )
        ),
        row('Status',
          el('select', { name: 'status' },
            el('option', { value: 'draft',     ...(festival.status !== 'published' ? { selected: 'selected' } : {}) }, 'Draft'),
            el('option', { value: 'published', ...(festival.status === 'published' ? { selected: 'selected' } : {}) }, 'Published')
          )
        ),
        row('Sort order', el('input', { name: 'sort_order', type: 'number', value: festival.sort_order || 0 })),
        row('Featured image (URL or upload)', imageField('featured_image', festival.featured_image)),
        row('Short description / Excerpt', el('textarea', { name: 'excerpt', rows: '3', placeholder: 'Brief one-line description shown in the list' }, festival.excerpt || '')),
        el('div', { class: 'pa-section-divider' }, 'Content (leave blank for list-only entry — add content to enable the detail page link)'),
        row('Content (HTML)', el('textarea', { name: 'content', rows: '14', class: 'pa-html' }, festival.content || '')),
        el('div', { class: 'pa-section-divider' }, 'SEO'),
        row('Meta title',       el('input', { name: 'meta_title',       value: festival.meta_title       || '' })),
        row('Meta description', el('textarea', { name: 'meta_description', rows: '2' }, festival.meta_description || '')),
        row('Meta keywords',    el('input', { name: 'meta_keywords',    value: festival.meta_keywords    || '' })),
        el('div', { class: 'pa-form-actions' },
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: close }, 'Cancel'),
          el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Save Festival')
        )
      );

      return form;
    });
  }

  // ---------- Posts ----------
  async function renderPosts(root) {
    const [data, cats] = await Promise.all([api('/api/posts?limit=200'), api('/api/categories')]);
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-toolbar' },
        el('h3', { class: 'pa-section-title' }, `Posts (${data.total})`),
        el('button', { class: 'pa-btn pa-btn-primary', onclick: () => editPost(null, cats) }, '+ New Post')
      ),
      el('div', { class: 'pa-card' },
        el('table', { class: 'pa-table' },
          el('thead', {},
            el('tr', {},
              el('th', {}, 'Title'),
              el('th', {}, 'Status'),
              el('th', {}, 'Category'),
              el('th', {}, 'Updated'),
              el('th', {}, '')
            )
          ),
          el('tbody', {},
            ...(data.posts.length ? data.posts.map((p) =>
              el('tr', {},
                el('td', {}, el('strong', {}, p.title), el('div', { class: 'pa-muted pa-small' }, '/' + p.slug)),
                el('td', {}, el('span', { class: `pa-pill pa-pill-${p.status}` }, p.status)),
                el('td', {}, p.category_name || '—'),
                el('td', {}, new Date(p.updated_at).toLocaleDateString()),
                el('td', { class: 'pa-row-actions' },
                  el('button', { class: 'pa-btn pa-btn-ghost pa-btn-sm', onclick: () => editPost(p.id, cats) }, 'Edit'),
                  el('button', {
                    class: 'pa-btn pa-btn-danger pa-btn-sm',
                    onclick: async () => {
                      if (!confirm(`Delete "${p.title}"?`)) return;
                      await api(`/api/posts/${p.id}`, { method: 'DELETE' });
                      toast('Post deleted');
                      renderView('posts');
                    },
                  }, 'Delete')
                )
              )
            ) : [el('tr', {}, el('td', { colspan: '5' }, el('div', { class: 'pa-empty' }, 'No posts yet')))])
          )
        )
      )
    );
  }

  async function editPost(id, cats) {
    if (!cats) cats = await api('/api/categories');
    const post = id ? await api(`/api/posts/${id}`) : { status: 'draft', translations_json: '{}' };
    const translations = (() => { try { return JSON.parse(post.translations_json || '{}'); } catch { return {}; } })();
    const otherLangs = state.languages.filter((l) => l.code !== 'en');
    let activeTab = 'en';

    const modal = openModal(id ? 'Edit post' : 'New post', (close) => {
      const form = el('form', { class: 'pa-form pa-form-tall', onsubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        // Read main (English) fields
        const body = {
          title: fd.get('title'),
          slug: fd.get('slug'),
          excerpt: fd.get('excerpt'),
          content: fd.get('content'),
          featured_image: fd.get('featured_image'),
          status: fd.get('status'),
          category_id: fd.get('category_id') ? Number(fd.get('category_id')) : null,
          meta_title: fd.get('meta_title'),
          meta_description: fd.get('meta_description'),
          meta_keywords: fd.get('meta_keywords'),
          translations_json: translations,
        };
        try {
          if (id) await api(`/api/posts/${id}`, { method: 'PUT', body });
          else await api('/api/posts', { method: 'POST', body });
          toast('Post saved');
          close();
          renderView('posts');
        } catch (err) {
          toast(err.message, 'error');
        }
      }});

      const tabBar = el('div', { class: 'pa-tabs' },
        el('button', {
          type: 'button',
          class: 'pa-tab' + (activeTab === 'en' ? ' active' : ''),
          onclick: () => switchTab('en'),
        }, 'EN — Default'),
        ...otherLangs.map((l) =>
          el('button', {
            type: 'button',
            class: 'pa-tab' + (activeTab === l.code ? ' active' : ''),
            onclick: () => switchTab(l.code),
          }, `${l.code.toUpperCase()} — ${l.native_name || l.name}${translations[l.code] ? ' ●' : ''}`)
        )
      );

      const panes = el('div', { class: 'pa-tab-panes' });

      function switchTab(code) {
        // Persist current tab values into translations object before switching
        if (activeTab !== 'en') {
          translations[activeTab] = readTransPane(activeTab);
        }
        activeTab = code;
        renderTabs();
      }

      function renderTabs() {
        Array.from(tabBar.children).forEach((b, idx) => {
          const code = idx === 0 ? 'en' : otherLangs[idx - 1].code;
          b.classList.toggle('active', code === activeTab);
        });
        panes.innerHTML = '';
        if (activeTab === 'en') panes.appendChild(enPane());
        else panes.appendChild(transPane(activeTab));
      }

      function enPane() {
        return el('div', { class: 'pa-pane' },
          row('Title *', el('input', { name: 'title', required: 'required', value: post.title || '' })),
          row('Slug (auto if blank)', el('input', { name: 'slug', value: post.slug || '', placeholder: 'my-post-slug' })),
          row('Status',
            el('select', { name: 'status' },
              el('option', { value: 'draft', ...(post.status !== 'published' ? { selected: 'selected' } : {}) }, 'Draft'),
              el('option', { value: 'published', ...(post.status === 'published' ? { selected: 'selected' } : {}) }, 'Published'),
            )
          ),
          row('Category',
            el('select', { name: 'category_id' },
              el('option', { value: '' }, '— None —'),
              ...cats.map((c) => el('option', { value: c.id, ...(c.id === post.category_id ? { selected: 'selected' } : {}) }, c.name))
            )
          ),
          row('Featured image (URL or upload)', imageField('featured_image', post.featured_image)),
          row('Excerpt', el('textarea', { name: 'excerpt', rows: '3' }, post.excerpt || '')),
          row('Content', el('textarea', { name: 'content', rows: '12', class: 'pa-html' }, post.content || '')),
          el('div', { class: 'pa-section-divider' }, 'SEO'),
          row('Meta title', el('input', { name: 'meta_title', value: post.meta_title || '' })),
          row('Meta description', el('textarea', { name: 'meta_description', rows: '2' }, post.meta_description || '')),
          row('Meta keywords', el('input', { name: 'meta_keywords', value: post.meta_keywords || '' })),
        );
      }

      function transPane(code) {
        const t = translations[code] || {};
        const pane = el('div', { class: 'pa-pane', 'data-trans-pane': code });
        pane.append(
          el('p', { class: 'pa-hint' }, `Translation overlay for ${code.toUpperCase()}. Leave fields blank to fall back to English.`),
          row('Title', el('input', { 'data-tk': 'title', value: t.title || '' })),
          row('Excerpt', el('textarea', { 'data-tk': 'excerpt', rows: '3' }, t.excerpt || '')),
          row('Content', el('textarea', { 'data-tk': 'content', rows: '12', class: 'pa-html' }, t.content || '')),
          el('div', { class: 'pa-section-divider' }, 'SEO (optional, this language)'),
          row('Meta title', el('input', { 'data-tk': 'meta_title', value: t.meta_title || '' })),
          row('Meta description', el('textarea', { 'data-tk': 'meta_description', rows: '2' }, t.meta_description || '')),
          row('Meta keywords', el('input', { 'data-tk': 'meta_keywords', value: t.meta_keywords || '' })),
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: () => {
            delete translations[code];
            renderTabs();
            // refresh tab labels
            Array.from(tabBar.children).forEach((b, idx) => {
              if (idx === 0) return;
              const lc = otherLangs[idx - 1].code;
              b.textContent = `${lc.toUpperCase()} — ${otherLangs[idx - 1].native_name || otherLangs[idx - 1].name}${translations[lc] ? ' ●' : ''}`;
            });
          } }, 'Clear this translation')
        );
        return pane;
      }

      function readTransPane(code) {
        const pane = panes.querySelector(`[data-trans-pane="${code}"]`);
        if (!pane) return translations[code] || {};
        const obj = {};
        pane.querySelectorAll('[data-tk]').forEach((inp) => {
          const v = inp.value.trim();
          if (v) obj[inp.dataset.tk] = inp.value;
        });
        return Object.keys(obj).length ? obj : undefined;
      }

      // Save translations on every input change so switching tabs / saving works
      panes.addEventListener('input', () => {
        if (activeTab !== 'en') {
          const data = readTransPane(activeTab);
          if (data) translations[activeTab] = data;
          else delete translations[activeTab];
          // update bullet on tab
          const idx = otherLangs.findIndex((l) => l.code === activeTab);
          if (idx >= 0) {
            const btn = tabBar.children[idx + 1];
            const l = otherLangs[idx];
            btn.textContent = `${l.code.toUpperCase()} — ${l.native_name || l.name}${translations[l.code] ? ' ●' : ''}`;
          }
        }
      });

      form.append(tabBar, panes,
        el('div', { class: 'pa-form-actions' },
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: close }, 'Cancel'),
          el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Save post')
        )
      );
      renderTabs();
      return form;
    });
  }

  // ---------- Categories ----------
  async function renderCategories(root) {
    const cats = await api('/api/categories');
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-toolbar' },
        el('h3', { class: 'pa-section-title' }, `Categories (${cats.length})`),
        el('button', { class: 'pa-btn pa-btn-primary', onclick: () => editCategory(null, cats) }, '+ New Category')
      ),
      el('div', { class: 'pa-card' },
        el('table', { class: 'pa-table' },
          el('thead', {}, el('tr', {},
            el('th', {}, 'Name'), el('th', {}, 'Slug'), el('th', {}, 'Parent'), el('th', {}, 'Order'), el('th', {}, '')
          )),
          el('tbody', {},
            ...(cats.length ? cats.map((c) =>
              el('tr', {},
                el('td', {}, el('strong', {}, c.name)),
                el('td', { class: 'pa-muted' }, c.slug),
                el('td', {}, c.parent_name || '—'),
                el('td', {}, String(c.sort_order || 0)),
                el('td', { class: 'pa-row-actions' },
                  el('button', { class: 'pa-btn pa-btn-ghost pa-btn-sm', onclick: () => editCategory(c.id, cats) }, 'Edit'),
                  el('button', {
                    class: 'pa-btn pa-btn-danger pa-btn-sm',
                    onclick: async () => {
                      if (!confirm(`Delete "${c.name}"?`)) return;
                      await api(`/api/categories/${c.id}`, { method: 'DELETE' });
                      toast('Category deleted');
                      renderView('categories');
                    },
                  }, 'Delete')
                )
              )
            ) : [el('tr', {}, el('td', { colspan: '5' }, el('div', { class: 'pa-empty' }, 'No categories')))])
          )
        )
      )
    );
  }

  async function editCategory(id, cats) {
    const cat = id ? await api(`/api/categories/${id}`) : {};
    const translations = (() => { try { return JSON.parse(cat.translations_json || '{}'); } catch { return {}; } })();
    const otherLangs = state.languages.filter((l) => l.code !== 'en');
    let activeTab = 'en';

    openModal(id ? 'Edit category' : 'New category', (close) => {
      const form = el('form', { class: 'pa-form', onsubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const body = {
          name: fd.get('name'),
          slug: fd.get('slug'),
          description: fd.get('description'),
          featured_image: fd.get('featured_image'),
          parent_id: fd.get('parent_id') ? Number(fd.get('parent_id')) : null,
          sort_order: Number(fd.get('sort_order') || 0),
          meta_title: fd.get('meta_title'),
          meta_description: fd.get('meta_description'),
          meta_keywords: fd.get('meta_keywords'),
          translations_json: translations,
        };
        try {
          if (id) await api(`/api/categories/${id}`, { method: 'PUT', body });
          else await api('/api/categories', { method: 'POST', body });
          toast('Category saved');
          close();
          renderView('categories');
        } catch (err) { toast(err.message, 'error'); }
      }});

      const tabs = el('div', { class: 'pa-tabs' },
        el('button', { type: 'button', class: 'pa-tab active', onclick: () => switchTab('en') }, 'EN — Default'),
        ...otherLangs.map((l) =>
          el('button', {
            type: 'button',
            class: 'pa-tab',
            onclick: () => switchTab(l.code),
          }, `${l.code.toUpperCase()}${translations[l.code] ? ' ●' : ''}`)
        )
      );
      const panes = el('div', { class: 'pa-tab-panes' });

      function readPane(code) {
        const pane = panes.querySelector(`[data-trans-pane="${code}"]`);
        if (!pane) return translations[code];
        const obj = {};
        pane.querySelectorAll('[data-tk]').forEach((inp) => {
          if (inp.value.trim()) obj[inp.dataset.tk] = inp.value;
        });
        return Object.keys(obj).length ? obj : undefined;
      }

      function switchTab(code) {
        if (activeTab !== 'en') {
          const v = readPane(activeTab);
          if (v) translations[activeTab] = v; else delete translations[activeTab];
        }
        activeTab = code;
        Array.from(tabs.children).forEach((b, i) => {
          const c = i === 0 ? 'en' : otherLangs[i - 1].code;
          b.classList.toggle('active', c === activeTab);
        });
        panes.innerHTML = '';
        panes.appendChild(activeTab === 'en' ? enPane() : transPane(activeTab));
      }

      function enPane() {
        return el('div', { class: 'pa-pane' },
          row('Name *', el('input', { name: 'name', required: 'required', value: cat.name || '' })),
          row('Slug (auto if blank)', el('input', { name: 'slug', value: cat.slug || '' })),
          row('Parent',
            el('select', { name: 'parent_id' },
              el('option', { value: '' }, '— None —'),
              ...cats.filter((c) => c.id !== id).map((c) =>
                el('option', { value: c.id, ...(c.id === cat.parent_id ? { selected: 'selected' } : {}) }, c.name)
              )
            )
          ),
          row('Sort order', el('input', { name: 'sort_order', type: 'number', value: cat.sort_order || 0 })),
          row('Description', el('textarea', { name: 'description', rows: '3' }, cat.description || '')),
          row('Featured image', imageField('featured_image', cat.featured_image)),
          el('div', { class: 'pa-section-divider' }, 'SEO'),
          row('Meta title', el('input', { name: 'meta_title', value: cat.meta_title || '' })),
          row('Meta description', el('textarea', { name: 'meta_description', rows: '2' }, cat.meta_description || '')),
          row('Meta keywords', el('input', { name: 'meta_keywords', value: cat.meta_keywords || '' })),
        );
      }

      function transPane(code) {
        const t = translations[code] || {};
        return el('div', { class: 'pa-pane', 'data-trans-pane': code },
          el('p', { class: 'pa-hint' }, `Translation for ${code.toUpperCase()}. Leave blank to fall back to English.`),
          row('Name', el('input', { 'data-tk': 'name', value: t.name || '' })),
          row('Description', el('textarea', { 'data-tk': 'description', rows: '3' }, t.description || '')),
          row('Meta title', el('input', { 'data-tk': 'meta_title', value: t.meta_title || '' })),
          row('Meta description', el('textarea', { 'data-tk': 'meta_description', rows: '2' }, t.meta_description || '')),
          row('Meta keywords', el('input', { 'data-tk': 'meta_keywords', value: t.meta_keywords || '' })),
        );
      }

      panes.addEventListener('input', () => {
        if (activeTab !== 'en') {
          const v = readPane(activeTab);
          if (v) translations[activeTab] = v; else delete translations[activeTab];
          const idx = otherLangs.findIndex((l) => l.code === activeTab);
          if (idx >= 0) {
            const btn = tabs.children[idx + 1];
            btn.textContent = `${activeTab.toUpperCase()}${translations[activeTab] ? ' ●' : ''}`;
          }
        }
      });

      switchTab('en');
      form.append(tabs, panes,
        el('div', { class: 'pa-form-actions' },
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: close }, 'Cancel'),
          el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Save category')
        )
      );
      return form;
    });
  }

  // ---------- Menus ----------
  // Sort flat menu list into a hierarchy so children are listed
  // immediately under their parent, indented.
  function flattenMenuTree(menus) {
    const byParent = new Map();
    menus.forEach((m) => {
      const k = m.parent_id || 0;
      if (!byParent.has(k)) byParent.set(k, []);
      byParent.get(k).push(m);
    });
    byParent.forEach((arr) => arr.sort((a, b) =>
      (a.sort_order - b.sort_order) || (a.id - b.id)));
    const out = [];
    function visit(parentId, depth) {
      (byParent.get(parentId) || []).forEach((m) => {
        out.push({ ...m, _depth: depth });
        visit(m.id, depth + 1);
      });
    }
    visit(0, 0);
    // Append any orphans whose parent doesn't exist (shouldn't happen)
    const seen = new Set(out.map((m) => m.id));
    menus.forEach((m) => { if (!seen.has(m.id)) out.push({ ...m, _depth: 0 }); });
    return out;
  }
  function menuById(menus, id) { return menus.find((m) => m.id === id); }

  async function renderMenus(root) {
    const menus = await api('/api/menus');
    const ordered = flattenMenuTree(menus);
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-toolbar' },
        el('h3', { class: 'pa-section-title' }, `Menu items (${menus.length})`),
        el('button', { class: 'pa-btn pa-btn-primary', onclick: () => editMenu(null, menus) }, '+ New Menu Item')
      ),
      el('div', { class: 'pa-card' },
        el('p', { class: 'pa-hint' }, 'Tip: use href "/blog" to open the in-page blog. Use any path like "/calendar" to navigate within the site. Add a Parent to make a sub-menu (shown as a dropdown on the site).'),
        el('table', { class: 'pa-table' },
          el('thead', {}, el('tr', {},
            el('th', {}, 'Label'), el('th', {}, 'Href'), el('th', {}, 'Parent'),
            el('th', {}, 'Order'), el('th', {}, 'Visible'), el('th', {}, '')
          )),
          el('tbody', {},
            ...(ordered.length ? ordered.map((m) => {
              const parent = m.parent_id ? menuById(menus, m.parent_id) : null;
              const indent = m._depth > 0 ? '— '.repeat(m._depth) : '';
              return el('tr', {},
                el('td', {}, el('span', { class: 'pa-muted' }, indent), el('strong', {}, m.label)),
                el('td', { class: 'pa-muted' }, m.href),
                el('td', { class: 'pa-muted' }, parent ? parent.label : '—'),
                el('td', {}, String(m.sort_order)),
                el('td', {}, m.visible ? '✓' : '—'),
                el('td', { class: 'pa-row-actions' },
                  el('button', { class: 'pa-btn pa-btn-ghost pa-btn-sm', onclick: () => editMenu(m.id, menus) }, 'Edit'),
                  el('button', {
                    class: 'pa-btn pa-btn-danger pa-btn-sm',
                    onclick: async () => {
                      if (!confirm(`Delete "${m.label}"?`)) return;
                      await api(`/api/menus/${m.id}`, { method: 'DELETE' });
                      toast('Menu item deleted');
                      renderView('menus');
                    },
                  }, 'Delete')
                )
              );
            }) : [el('tr', {}, el('td', { colspan: '6' }, el('div', { class: 'pa-empty' }, 'No menu items')))])
          )
        )
      )
    );
  }

  async function editMenu(id, menus) {
    const item = id ? await api(`/api/menus/${id}`) : { visible: 1, is_external: 0 };
    const labels = (() => { try { return JSON.parse(item.labels_json || '{}'); } catch { return {}; } })();
    const otherLangs = state.languages.filter((l) => l.code !== 'en');

    openModal(id ? 'Edit menu item' : 'New menu item', (close) => {
      const form = el('form', { class: 'pa-form', onsubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const labelsOut = {};
        otherLangs.forEach((l) => {
          const v = (fd.get(`label_${l.code}`) || '').trim();
          if (v) labelsOut[l.code] = v;
        });
        const body = {
          label: fd.get('label'),
          labels_json: labelsOut,
          href: fd.get('href'),
          icon: fd.get('icon'),
          parent_id: fd.get('parent_id') ? Number(fd.get('parent_id')) : null,
          sort_order: Number(fd.get('sort_order') || 0),
          visible: fd.get('visible') ? 1 : 0,
          is_external: fd.get('is_external') ? 1 : 0,
        };
        try {
          if (id) await api(`/api/menus/${id}`, { method: 'PUT', body });
          else await api('/api/menus', { method: 'POST', body });
          toast('Menu item saved');
          close();
          renderView('menus');
        } catch (err) { toast(err.message, 'error'); }
      }});
      form.append(
        row('Label (English) *', el('input', { name: 'label', required: 'required', value: item.label || '' })),
        row('Href *', el('input', { name: 'href', required: 'required', value: item.href || '', placeholder: '/calendar or #blog or https://...' })),
        row('Icon (Lucide name)', el('input', { name: 'icon', value: item.icon || '' })),
        row('Parent',
          el('select', { name: 'parent_id' },
            el('option', { value: '' }, '— None (top-level) —'),
            ...(() => {
              // Indent options by depth and exclude this item + its descendants
              // (would create a cycle).
              const ordered = flattenMenuTree(menus || []);
              const banned = new Set();
              if (id) {
                banned.add(id);
                let added = true;
                while (added) {
                  added = false;
                  ordered.forEach((m) => {
                    if (m.parent_id && banned.has(m.parent_id) && !banned.has(m.id)) {
                      banned.add(m.id); added = true;
                    }
                  });
                }
              }
              return ordered
                .filter((m) => !banned.has(m.id))
                .map((m) => {
                  const indent = m._depth > 0 ? '— '.repeat(m._depth) : '';
                  return el('option',
                    { value: m.id, ...(m.id === item.parent_id ? { selected: 'selected' } : {}) },
                    indent + m.label);
                });
            })()
          )
        ),
        row('Sort order', el('input', { name: 'sort_order', type: 'number', value: item.sort_order || 0 })),
        row('', el('label', { class: 'pa-checkbox' },
          el('input', { type: 'checkbox', name: 'visible', ...(item.visible ? { checked: 'checked' } : {}) }),
          ' Visible')),
        row('', el('label', { class: 'pa-checkbox' },
          el('input', { type: 'checkbox', name: 'is_external', ...(item.is_external ? { checked: 'checked' } : {}) }),
          ' External link')),
        el('div', { class: 'pa-section-divider' }, 'Translations'),
        ...otherLangs.map((l) =>
          row(`${l.code.toUpperCase()} — ${l.native_name || l.name}`,
            el('input', { name: `label_${l.code}`, value: labels[l.code] || '', placeholder: 'Translated label (optional)' })
          )
        ),
        el('div', { class: 'pa-form-actions' },
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: close }, 'Cancel'),
          el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Save')
        )
      );
      return form;
    });
  }

  // ---------- Languages ----------
  async function renderLanguages(root) {
    const langs = await api('/api/languages');
    root.innerHTML = '';
    root.append(
      el('div', { class: 'pa-toolbar' },
        el('h3', { class: 'pa-section-title' }, `Languages (${langs.length})`),
        el('button', { class: 'pa-btn pa-btn-primary', onclick: () => editLanguage(null) }, '+ Add Language')
      ),
      el('div', { class: 'pa-card' },
        el('table', { class: 'pa-table' },
          el('thead', {}, el('tr', {},
            el('th', {}, 'Code'), el('th', {}, 'Name'), el('th', {}, 'Native'), el('th', {}, 'Enabled'), el('th', {}, 'Order'), el('th', {}, '')
          )),
          el('tbody', {},
            ...langs.map((l) =>
              el('tr', {},
                el('td', {}, el('code', {}, l.code)),
                el('td', {}, l.name),
                el('td', {}, l.native_name || '—'),
                el('td', {}, l.enabled ? '✓' : '—'),
                el('td', {}, String(l.sort_order)),
                el('td', { class: 'pa-row-actions' },
                  el('button', { class: 'pa-btn pa-btn-ghost pa-btn-sm', onclick: () => editLanguage(l.id) }, 'Edit'),
                  el('button', {
                    class: 'pa-btn pa-btn-danger pa-btn-sm',
                    onclick: async () => {
                      if (!confirm(`Delete language "${l.name}"?`)) return;
                      await api(`/api/languages/${l.id}`, { method: 'DELETE' });
                      toast('Language deleted');
                      await loadLanguages();
                      renderView('languages');
                    },
                  }, 'Delete')
                )
              )
            )
          )
        )
      )
    );
  }

  async function editLanguage(id) {
    const l = id ? await api(`/api/languages/${id}`) : { enabled: 1 };
    openModal(id ? 'Edit language' : 'Add language', (close) => {
      const form = el('form', { class: 'pa-form', onsubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const body = {
          code: fd.get('code'),
          name: fd.get('name'),
          native_name: fd.get('native_name'),
          enabled: fd.get('enabled') ? 1 : 0,
          sort_order: Number(fd.get('sort_order') || 0),
        };
        try {
          if (id) await api(`/api/languages/${id}`, { method: 'PUT', body });
          else await api('/api/languages', { method: 'POST', body });
          toast('Language saved');
          close();
          await loadLanguages();
          renderView('languages');
        } catch (err) { toast(err.message, 'error'); }
      }});
      form.append(
        row('Code (e.g. en, hi) *', el('input', { name: 'code', required: 'required', maxlength: '5', value: l.code || '' })),
        row('Name *', el('input', { name: 'name', required: 'required', value: l.name || '' })),
        row('Native name', el('input', { name: 'native_name', value: l.native_name || '' })),
        row('Sort order', el('input', { name: 'sort_order', type: 'number', value: l.sort_order || 0 })),
        row('', el('label', { class: 'pa-checkbox' },
          el('input', { type: 'checkbox', name: 'enabled', ...(l.enabled ? { checked: 'checked' } : {}) }),
          ' Enabled')),
        el('div', { class: 'pa-form-actions' },
          el('button', { type: 'button', class: 'pa-btn pa-btn-ghost', onclick: close }, 'Cancel'),
          el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Save')
        )
      );
      return form;
    });
  }

  // ---------- Settings ----------
  async function renderSettings(root) {
    root.innerHTML = '';

    const errMsg = el('p', { class: 'pa-error', style: 'color:var(--destructive,#e53e3e);margin:0 0 8px;display:none' });
    const submitBtn = el('button', { type: 'submit', class: 'pa-btn pa-btn-primary' }, 'Change password');

    const form = el('form', { class: 'pa-form pa-form-narrow' },
      errMsg,
      row('Current password', el('input', { type: 'password', name: 'currentPassword', required: 'required', autocomplete: 'current-password' })),
      row('New password (min 6 chars)', el('input', { type: 'password', name: 'newPassword', required: 'required', minlength: '6', autocomplete: 'new-password' })),
      row('Confirm new password', el('input', { type: 'password', name: 'confirmPassword', required: 'required', minlength: '6', autocomplete: 'new-password' })),
      el('div', { class: 'pa-form-actions' }, submitBtn)
    );

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errMsg.style.display = 'none';
      errMsg.textContent = '';

      const currentPassword = form.querySelector('[name=currentPassword]').value;
      const newPassword     = form.querySelector('[name=newPassword]').value;
      const confirmPassword = form.querySelector('[name=confirmPassword]').value;

      if (newPassword !== confirmPassword) {
        errMsg.textContent = 'New passwords do not match.';
        errMsg.style.display = 'block';
        return;
      }
      if (newPassword.length < 6) {
        errMsg.textContent = 'New password must be at least 6 characters.';
        errMsg.style.display = 'block';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving…';
      try {
        await api('/api/auth/change-password', {
          method: 'POST',
          body: { currentPassword, newPassword },
        });
        toast('Password changed successfully');
        form.reset();
      } catch (err) {
        errMsg.textContent = err.message || 'Failed to change password. Please try again.';
        errMsg.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Change password';
      }
    });

    root.append(
      el('div', { class: 'pa-card' },
        el('h3', {}, 'Account'),
        el('p', { class: 'pa-muted' }, `Signed in as ${state.user.email}`),
        form
      ),
      el('div', { class: 'pa-card' },
        el('h3', {}, 'About'),
        el('p', {}, 'Panchang.pro Admin Panel — Express + MySQL backend.'),
        el('ul', { class: 'pa-muted' },
          el('li', {}, 'Database: MySQL / MariaDB (configured via .env)'),
          el('li', {}, 'Uploads folder: ./public/uploads/'),
          el('li', {}, 'Start: bash start.sh'),
        )
      )
    );
  }

  // ---------- Reusable bits ----------
  function row(label, control) {
    return el('label', { class: 'pa-field' },
      label ? el('span', { class: 'pa-field-label' }, label) : null,
      control
    );
  }

  function imageField(name, current) {
    const wrap = el('div', { class: 'pa-image-field' });
    const input = el('input', { name, type: 'url', value: current || '', placeholder: '/uploads/... or https://...' });
    const preview = el('div', { class: 'pa-image-preview' });
    const updatePreview = () => {
      preview.innerHTML = '';
      if (input.value) preview.appendChild(el('img', { src: input.value, alt: '' }));
    };
    input.addEventListener('input', updatePreview);
    updatePreview();
    const file = el('input', { type: 'file', accept: 'image/*', class: 'pa-file', onchange: async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const fd = new FormData();
      fd.append('file', f);
      try {
        const r = await fetch('/api/upload', { method: 'POST', credentials: 'include', body: fd });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'Upload failed');
        input.value = data.url;
        updatePreview();
        toast('Image uploaded');
      } catch (err) { toast(err.message, 'error'); }
    }});
    wrap.append(input, file, preview);
    return wrap;
  }

  function openModal(title, builder) {
    const back = el('div', { class: 'pa-modal-back' });
    const close = () => back.remove();
    const modal = el('div', { class: 'pa-modal' },
      el('div', { class: 'pa-modal-head' },
        el('h3', {}, title),
        el('button', { class: 'pa-modal-close', onclick: close, type: 'button' }, '×')
      ),
      el('div', { class: 'pa-modal-body' }, builder(close))
    );
    back.appendChild(modal);
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    document.body.appendChild(back);
    return modal;
  }

  // ---------- Bootstrap ----------
  async function loadLanguages() {
    try { state.languages = await api('/api/languages'); } catch { state.languages = []; }
  }

  async function init() {
    try {
      const me = await api('/api/auth/me');
      state.user = me.user;
      await loadLanguages();
    } catch {
      state.user = null;
    }
    renderApp();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
