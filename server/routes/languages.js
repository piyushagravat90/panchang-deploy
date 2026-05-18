const express = require('express');
const { query, queryOne } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/public', async (req, res) => {
  const langs = await query(
    'SELECT code, name, native_name FROM languages WHERE enabled = 1 ORDER BY sort_order ASC, id ASC'
  );
  res.json(langs);
});

router.get('/', requireAuth, async (req, res) => {
  const langs = await query('SELECT * FROM languages ORDER BY sort_order ASC, id ASC');
  res.json(langs);
});

router.get('/:id', requireAuth, async (req, res) => {
  const lang = await queryOne('SELECT * FROM languages WHERE id = ?', [req.params.id]);
  if (!lang) return res.status(404).json({ error: 'Not found' });
  res.json(lang);
});

router.post('/', requireAuth, async (req, res) => {
  const { code, name, native_name, enabled, sort_order } = req.body || {};
  if (!code || !name) return res.status(400).json({ error: 'code and name required' });
  try {
    const r = await query(
      'INSERT INTO languages (code, name, native_name, enabled, sort_order) VALUES (?, ?, ?, ?, ?)',
      [code, name, native_name || name, enabled == null ? 1 : (enabled ? 1 : 0), Number(sort_order) || 0]
    );
    const created = await queryOne('SELECT * FROM languages WHERE id = ?', [r.insertId]);
    res.status(201).json(created);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || /duplicate/i.test(err.message)) {
      return res.status(409).json({ error: 'Language code already exists' });
    }
    throw err;
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const { code, name, native_name, enabled, sort_order } = req.body || {};
  await query(
    'UPDATE languages SET code=?, name=?, native_name=?, enabled=?, sort_order=?, updated_at=CURRENT_TIMESTAMP WHERE id = ?',
    [code, name, native_name || name, enabled ? 1 : 0, Number(sort_order) || 0, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, async (req, res) => {
  await query('DELETE FROM languages WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
