// Loads the header navigation from /api/menus/public
(async function () {
  const nav = document.getElementById('pp-nav');
  const toggle = document.getElementById('pp-nav-toggle');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }
  if (!nav) return;

  const fallback = [
    { href: '/', label: "Today's Panchang" },
    { href: '/calendar', label: 'Monthly Calendar' },
    { href: '/muhurta', label: 'Muhurta' },
    { href: '/festivals', label: 'Festivals' },
    { href: '/planets', label: 'Planetary Positions' },
    { href: '/blog', label: 'Blog' },
  ];

  let items;
  try {
    const r = await fetch('/api/menus/public');
    if (r.ok) {
      const tree = await r.json();
      items = tree.map((n) => ({ href: n.href, label: n.label, is_external: n.is_external }));
    }
  } catch {}
  if (!items || items.length === 0) items = fallback;

  const path = window.location.pathname;
  nav.innerHTML = items
    .map((it) => {
      const active = path === it.href || (it.href !== '/' && path.startsWith(it.href)) ? ' class="active"' : '';
      const target = it.is_external ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${it.href}"${active}${target}>${escapeHtml(it.label)}</a>`;
    })
    .join('');
})();

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
