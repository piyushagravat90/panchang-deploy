const express = require('express');
const { query, queryOne } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public: get menu tree (optionally localized)
router.get('/public', async (req, res) => {
  const lang = (req.query.lang || '').toLowerCase();
  const items = await query(
    `SELECT id, parent_id, label, labels_json, href, icon, sort_order, visible, is_external
     FROM nav_items WHERE visible = 1 ORDER BY sort_order ASC, id ASC`
  );
  const parsed = items.map((it) => {
    const labels = it.labels_json ? safeParse(it.labels_json) : {};
    const localizedLabel = lang && labels[lang] ? labels[lang] : it.label;
    return { ...it, label: localizedLabel, labels };
  });
  res.json(buildTree(parsed));
});

// Admin: list all
router.get('/', requireAuth, async (req, res) => {
  const items = await query(
    `SELECT id, parent_id, label, labels_json, href, icon, sort_order, visible, is_external,
            created_at, updated_at
     FROM nav_items ORDER BY sort_order ASC, id ASC`
  );
  res.json(items);
});

router.get('/:id', requireAuth, async (req, res) => {
  const item = await queryOne('SELECT * FROM nav_items WHERE id = ?', [req.params.id]);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

router.post('/', requireAuth, async (req, res) => {
  const { parent_id, label, labels_json, href, icon, sort_order, visible, is_external } = req.body || {};
  if (!label || !href) return res.status(400).json({ error: 'label and href required' });
  const result = await query(
    `INSERT INTO nav_items (parent_id, label, labels_json, href, icon, sort_order, visible, is_external)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      parent_id || null,
      label,
      typeof labels_json === 'string' ? labels_json : JSON.stringify(labels_json || {}),
      href,
      icon || '',
      Number(sort_order) || 0,
      visible == null ? 1 : (visible ? 1 : 0),
      is_external ? 1 : 0,
    ]
  );
  const created = await queryOne('SELECT * FROM nav_items WHERE id = ?', [result.insertId]);
  res.status(201).json(created);
});

router.put('/:id', requireAuth, async (req, res) => {
  const { parent_id, label, labels_json, href, icon, sort_order, visible, is_external } = req.body || {};
  await query(
    `UPDATE nav_items SET parent_id=?, label=?, labels_json=?, href=?, icon=?,
       sort_order=?, visible=?, is_external=?, updated_at=CURRENT_TIMESTAMP WHERE id = ?`,
    [
      parent_id || null,
      label,
      typeof labels_json === 'string' ? labels_json : JSON.stringify(labels_json || {}),
      href,
      icon || '',
      Number(sort_order) || 0,
      visible ? 1 : 0,
      is_external ? 1 : 0,
      req.params.id,
    ]
  );
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, async (req, res) => {
  await query('UPDATE nav_items SET parent_id = NULL WHERE parent_id = ?', [req.params.id]);
  await query('DELETE FROM nav_items WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

function safeParse(s) { try { return JSON.parse(s); } catch { return {}; } }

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
