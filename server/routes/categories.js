const express = require('express');
const slugify = require('slugify');
const { query, queryOne } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function safeJson(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }

function localizeCategory(cat, lang) {
  if (!cat || !lang || lang === 'en') return cat;
  const t = safeJson(cat.translations_json)[lang];
  if (!t) return cat;
  const out = { ...cat };
  for (const k of ['name', 'description', 'meta_title', 'meta_description', 'meta_keywords']) {
    if (t[k]) out[k] = t[k];
  }
  return out;
}

async function uniqueSlug(base, excludeId = null) {
  let slug = slugify(base, { lower: true, strict: true });
  if (!slug) slug = 'category';
  let candidate = slug;
  let i = 1;
  while (true) {
    const row = await queryOne(
      'SELECT id FROM categories WHERE slug = ? AND id <> ?',
      [candidate, excludeId || 0]
    );
    if (!row) return candidate;
    i += 1;
    candidate = `${slug}-${i}`;
  }
}

// Public
router.get('/public', async (req, res) => {
  const lang = (req.query.lang || 'en').toLowerCase();
  const cats = await query(
    `SELECT id, parent_id, name, slug, description, featured_image, sort_order, translations_json
     FROM categories ORDER BY sort_order ASC, name ASC`
  );
  const localized = cats.map((c) => {
    const x = localizeCategory(c, lang);
    delete x.translations_json;
    return x;
  });
  res.json(buildTree(localized));
});

router.get('/public/:slug', async (req, res) => {
  const lang = (req.query.lang || 'en').toLowerCase();
  const cat = await queryOne('SELECT * FROM categories WHERE slug = ?', [req.params.slug]);
  if (!cat) return res.status(404).json({ error: 'Not found' });
  const out = localizeCategory(cat, lang);
  delete out.translations_json;
  res.json(out);
});

// Admin
router.get('/', requireAuth, async (req, res) => {
  const cats = await query(
    `SELECT c.*, p.name AS parent_name
     FROM categories c LEFT JOIN categories p ON p.id = c.parent_id
     ORDER BY c.sort_order ASC, c.name ASC`
  );
  res.json(cats);
});

router.get('/:id', requireAuth, async (req, res) => {
  const cat = await queryOne('SELECT * FROM categories WHERE id = ?', [req.params.id]);
  if (!cat) return res.status(404).json({ error: 'Not found' });
  res.json(cat);
});

router.post('/', requireAuth, async (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(400).json({ error: 'name required' });
  const slug = b.slug ? await uniqueSlug(b.slug) : await uniqueSlug(b.name);
  const translations = b.translations_json
    ? (typeof b.translations_json === 'string' ? b.translations_json : JSON.stringify(b.translations_json))
    : null;
  const r = await query(
    `INSERT INTO categories
      (parent_id, name, slug, description, featured_image,
       meta_title, meta_description, meta_keywords, meta_image, canonical_url, translations_json, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      b.parent_id || null,
      b.name,
      slug,
      b.description || null,
      b.featured_image || null,
      b.meta_title || null,
      b.meta_description || null,
      b.meta_keywords || null,
      b.meta_image || null,
      b.canonical_url || null,
      translations,
      Number(b.sort_order) || 0,
    ]
  );
  const created = await queryOne('SELECT * FROM categories WHERE id = ?', [r.insertId]);
  res.status(201).json(created);
});

router.put('/:id', requireAuth, async (req, res) => {
  const b = req.body || {};
  let slug = b.slug;
  if (slug) slug = await uniqueSlug(slug, req.params.id);
  const translations = b.translations_json
    ? (typeof b.translations_json === 'string' ? b.translations_json : JSON.stringify(b.translations_json))
    : null;
  await query(
    `UPDATE categories SET parent_id=?, name=?, slug=?, description=?, featured_image=?,
       meta_title=?, meta_description=?, meta_keywords=?, meta_image=?, canonical_url=?,
       translations_json=?, sort_order=?, updated_at=CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      b.parent_id || null,
      b.name,
      slug,
      b.description || null,
      b.featured_image || null,
      b.meta_title || null,
      b.meta_description || null,
      b.meta_keywords || null,
      b.meta_image || null,
      b.canonical_url || null,
      translations,
      Number(b.sort_order) || 0,
      req.params.id,
    ]
  );
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, async (req, res) => {
  await query('UPDATE categories SET parent_id = NULL WHERE parent_id = ?', [req.params.id]);
  await query('UPDATE posts SET category_id = NULL WHERE category_id = ?', [req.params.id]);
  await query('DELETE FROM categories WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

function buildTree(items) {
  const byId = new Map();
  items.forEach((i) => byId.set(i.id, { ...i, children: [] }));
  const roots = [];
  byId.forEach((node) => {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id).children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

module.exports = router;
