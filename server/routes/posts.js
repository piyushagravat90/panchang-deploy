const express = require('express');
const slugify = require('slugify');
const { query, queryOne } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function safeJson(s) {
  try { return JSON.parse(s) || {}; } catch { return {}; }
}

function applyTranslation(post, lang) {
  if (!post || !lang || lang === 'en') return post;
  const t = safeJson(post.translations_json)[lang];
  if (!t) return post;
  const out = { ...post };
  for (const k of ['title', 'excerpt', 'content', 'meta_title', 'meta_description', 'meta_keywords']) {
    if (t[k]) out[k] = t[k];
  }
  return out;
}

async function uniqueSlug(base, excludeId = null) {
  let slug = slugify(base, { lower: true, strict: true });
  if (!slug) slug = 'post';
  let candidate = slug;
  let i = 1;
  while (true) {
    const row = await queryOne(
      'SELECT id FROM posts WHERE slug = ? AND id <> ?',
      [candidate, excludeId || 0]
    );
    if (!row) return candidate;
    i += 1;
    candidate = `${slug}-${i}`;
  }
}

// PUBLIC: list published posts
router.get('/public', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);
  const offset = Math.max(parseInt(req.query.offset) || 0, 0);
  const lang = (req.query.lang || 'en').toLowerCase();
  const params = [];
  let where = "p.status = 'published'";
  if (req.query.category) {
    where += ' AND c.slug = ?';
    params.push(req.query.category);
  }
  if (req.query.q) {
    where += ' AND (LOWER(p.title) LIKE ? OR LOWER(p.excerpt) LIKE ? OR LOWER(p.translations_json) LIKE ?)';
    const q = `%${String(req.query.q).toLowerCase()}%`;
    params.push(q, q, q);
  }
  const rows = await query(
    `SELECT p.id, p.title, p.slug, p.excerpt, p.featured_image, p.published_at, p.translations_json,
            c.name AS category_name, c.slug AS category_slug, c.translations_json AS category_translations
     FROM posts p LEFT JOIN categories c ON c.id = p.category_id
     WHERE ${where}
     ORDER BY p.published_at DESC, p.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const totalRow = await queryOne(
    `SELECT COUNT(*) AS total FROM posts p LEFT JOIN categories c ON c.id = p.category_id WHERE ${where}`,
    params
  );
  const posts = rows.map((r) => {
    const localized = applyTranslation(r, lang);
    let category_name = r.category_name;
    if (r.category_translations && lang !== 'en') {
      const ct = safeJson(r.category_translations)[lang];
      if (ct?.name) category_name = ct.name;
    }
    delete localized.translations_json;
    delete localized.category_translations;
    return { ...localized, category_name };
  });
  res.json({ posts, total: totalRow.total, limit, offset, lang });
});

router.get('/public/:slug', async (req, res) => {
  const lang = (req.query.lang || 'en').toLowerCase();
  const post = await queryOne(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.translations_json AS category_translations
     FROM posts p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.slug = ? AND p.status = 'published'`,
    [req.params.slug]
  );
  if (!post) return res.status(404).json({ error: 'Not found' });
  const localized = applyTranslation(post, lang);
  if (post.category_translations && lang !== 'en') {
    const ct = safeJson(post.category_translations)[lang];
    if (ct?.name) localized.category_name = ct.name;
  }
  delete localized.category_translations;
  // Provide translations summary so the frontend can build a per-post language switcher
  localized.available_languages = Object.keys(safeJson(post.translations_json) || {});
  delete localized.translations_json;
  res.json(localized);
});

// ADMIN
router.get('/', requireAuth, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const offset = Math.max(parseInt(req.query.offset) || 0, 0);
  const status = req.query.status;
  const params = [];
  let where = '1=1';
  if (status === 'draft' || status === 'published') {
    where += ' AND p.status = ?';
    params.push(status);
  }
  const rows = await query(
    `SELECT p.id, p.title, p.slug, p.status, p.featured_image, p.published_at, p.updated_at,
            c.name AS category_name
     FROM posts p LEFT JOIN categories c ON c.id = p.category_id
     WHERE ${where}
     ORDER BY p.updated_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const totalRow = await queryOne(`SELECT COUNT(*) AS total FROM posts p WHERE ${where}`, params);
  res.json({ posts: rows, total: totalRow.total });
});

router.get('/:id', requireAuth, async (req, res) => {
  const post = await queryOne('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  if (!post) return res.status(404).json({ error: 'Not found' });
  res.json(post);
});

router.post('/', requireAuth, async (req, res) => {
  const b = req.body || {};
  if (!b.title) return res.status(400).json({ error: 'title required' });
  const slug = await uniqueSlug(b.slug || b.title);
  const status = b.status === 'published' ? 'published' : 'draft';
  const translations = b.translations_json
    ? (typeof b.translations_json === 'string' ? b.translations_json : JSON.stringify(b.translations_json))
    : null;
  const r = await query(
    `INSERT INTO posts
      (title, slug, excerpt, content, featured_image, status, category_id, author_id,
       meta_title, meta_description, meta_keywords, meta_image, canonical_url, translations_json, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      b.title,
      slug,
      b.excerpt || null,
      b.content || null,
      b.featured_image || null,
      status,
      b.category_id || null,
      req.user.id,
      b.meta_title || null,
      b.meta_description || null,
      b.meta_keywords || null,
      b.meta_image || null,
      b.canonical_url || null,
      translations,
      status === 'published' ? new Date() : null,
    ]
  );
  const created = await queryOne('SELECT * FROM posts WHERE id = ?', [r.insertId]);
  res.status(201).json(created);
});

router.put('/:id', requireAuth, async (req, res) => {
  const b = req.body || {};
  const existing = await queryOne('SELECT status, published_at FROM posts WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  let slug = b.slug;
  if (slug) slug = await uniqueSlug(slug, req.params.id);
  const status = b.status === 'published' ? 'published' : 'draft';
  let publishedAt = existing.published_at;
  if (status === 'published' && !publishedAt) publishedAt = new Date();
  const translations = b.translations_json
    ? (typeof b.translations_json === 'string' ? b.translations_json : JSON.stringify(b.translations_json))
    : null;
  await query(
    `UPDATE posts SET title=?, slug=?, excerpt=?, content=?, featured_image=?, status=?,
       category_id=?, meta_title=?, meta_description=?, meta_keywords=?, meta_image=?,
       canonical_url=?, translations_json=?, published_at=?, updated_at=CURRENT_TIMESTAMP WHERE id = ?`,
    [
      b.title,
      slug || null,
      b.excerpt || null,
      b.content || null,
      b.featured_image || null,
      status,
      b.category_id || null,
      b.meta_title || null,
      b.meta_description || null,
      b.meta_keywords || null,
      b.meta_image || null,
      b.canonical_url || null,
      translations,
      publishedAt,
      req.params.id,
    ]
  );
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, async (req, res) => {
  await query('DELETE FROM posts WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
