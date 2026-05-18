const express = require('express');
const slugify = require('slugify');
const { query, queryOne } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const FESTIVAL_TYPES = ['National','Hindu','Islamic','Christian','Parsi','Sikh','Modern','Jain','Tithi'];

async function uniqueSlug(base, excludeId = null) {
  let slug = slugify(base, { lower: true, strict: true });
  if (!slug) slug = 'festival';
  let candidate = slug;
  let i = 1;
  while (true) {
    const row = await queryOne(
      'SELECT id FROM festivals WHERE slug = ? AND id <> ?',
      [candidate, excludeId || 0]
    );
    if (!row) return candidate;
    candidate = `${slug}-${++i}`;
  }
}

/* ── PUBLIC: list published festivals ─────────────────────────── */
router.get('/public', async (req, res) => {
  try {
    const type   = req.query.type   || null;
    const year   = parseInt(req.query.year)  || null;
    const month  = parseInt(req.query.month) || null;
    const limit  = Math.min(parseInt(req.query.limit) || 200, 500);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    const params = [];
    let where = "status = 'published'";
    if (type)  { where += ' AND festival_type = ?'; params.push(type); }
    if (year)  { where += ' AND YEAR(date) = ?';    params.push(year); }
    if (month) { where += ' AND MONTH(date) = ?';   params.push(month); }

    const rows = await query(
      `SELECT id, name, slug, date, festival_type, excerpt, featured_image,
              CASE WHEN content IS NOT NULL AND content <> '' THEN 1 ELSE 0 END AS has_content
       FROM festivals
       WHERE ${where}
       ORDER BY date ASC, sort_order ASC, id ASC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({ festivals: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── PUBLIC: single festival by slug ──────────────────────────── */
router.get('/public/:slug', async (req, res) => {
  try {
    const row = await queryOne(
      `SELECT id, name, slug, date, festival_type, excerpt, content, featured_image,
              meta_title, meta_description, meta_keywords
       FROM festivals WHERE slug = ? AND status = 'published'`,
      [req.params.slug]
    );
    if (!row) return res.status(404).json({ error: 'Festival not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── ADMIN: list all festivals ────────────────────────────────── */
router.get('/', requireAuth, async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit) || 200, 500);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);
    const rows = await query(
      `SELECT id, name, slug, date, festival_type, status, sort_order, created_at, updated_at
       FROM festivals ORDER BY date ASC, sort_order ASC, id ASC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    const total = (await queryOne('SELECT COUNT(*) AS n FROM festivals')).n;
    res.json({ festivals: rows, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── ADMIN: single festival ───────────────────────────────────── */
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const row = await queryOne('SELECT * FROM festivals WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── ADMIN: create festival ───────────────────────────────────── */
router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      name, slug: rawSlug, date, festival_type, excerpt, content,
      featured_image, status, sort_order,
      meta_title, meta_description, meta_keywords,
    } = req.body;

    if (!name) return res.status(400).json({ error: 'Name is required' });
    if (!date) return res.status(400).json({ error: 'Date is required' });
    if (!festival_type || !FESTIVAL_TYPES.includes(festival_type))
      return res.status(400).json({ error: `festival_type must be one of: ${FESTIVAL_TYPES.join(', ')}` });

    const slug = await uniqueSlug(rawSlug || name);
    const r = await query(
      `INSERT INTO festivals
         (name, slug, date, festival_type, excerpt, content, featured_image, status, sort_order,
          meta_title, meta_description, meta_keywords)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, date, festival_type,
        excerpt || null, content || null, featured_image || null,
        status === 'published' ? 'published' : 'draft',
        parseInt(sort_order) || 0,
        meta_title || null, meta_description || null, meta_keywords || null,
      ]
    );
    res.status(201).json({ id: r.insertId, slug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: err.message });
  }
});

/* ── ADMIN: update festival ───────────────────────────────────── */
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const existing = await queryOne('SELECT id, slug FROM festivals WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const {
      name, slug: rawSlug, date, festival_type, excerpt, content,
      featured_image, status, sort_order,
      meta_title, meta_description, meta_keywords,
    } = req.body;

    if (!name) return res.status(400).json({ error: 'Name is required' });
    if (!date) return res.status(400).json({ error: 'Date is required' });
    if (!festival_type || !FESTIVAL_TYPES.includes(festival_type))
      return res.status(400).json({ error: `festival_type must be one of: ${FESTIVAL_TYPES.join(', ')}` });

    const slug = rawSlug
      ? await uniqueSlug(rawSlug, existing.id)
      : existing.slug;

    await query(
      `UPDATE festivals SET
         name=?, slug=?, date=?, festival_type=?, excerpt=?, content=?, featured_image=?,
         status=?, sort_order=?, meta_title=?, meta_description=?, meta_keywords=?,
         updated_at=NOW()
       WHERE id=?`,
      [
        name, slug, date, festival_type,
        excerpt || null, content || null, featured_image || null,
        status === 'published' ? 'published' : 'draft',
        parseInt(sort_order) || 0,
        meta_title || null, meta_description || null, meta_keywords || null,
        existing.id,
      ]
    );
    res.json({ id: existing.id, slug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: err.message });
  }
});

/* ── ADMIN: delete festival ───────────────────────────────────── */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const existing = await queryOne('SELECT id FROM festivals WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    await query('DELETE FROM festivals WHERE id = ?', [existing.id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
