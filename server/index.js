require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { migrate } = require('./migrate');

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menus');
const langRoutes = require('./routes/languages');
const catRoutes = require('./routes/categories');
const postRoutes = require('./routes/posts');
const uploadRoutes = require('./routes/upload');
const muhurtaRoutes  = require('./routes/muhurta');
const astrologyRoutes = require('./routes/astrology');
const doshaApiRoutes  = require('./routes/dosha-api');
const calcApiRoutes   = require('./routes/calc-api');
const sitemapRoutes   = require('./routes/sitemap');
const searchRoutes    = require('./routes/search');
const festivalRoutes  = require('./routes/festivals');

const app = express();
const PORT = parseInt(process.env.PORT) || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/languages', langRoutes);
app.use('/api/categories', catRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/upload', uploadRoutes);

// Festivals API
app.use('/api/festivals', festivalRoutes);

// Global search API
app.use('/api/search', searchRoutes);

// Dosha calculator API
app.use('/api/dosha', doshaApiRoutes);

// Astrology utility calculators API
app.use('/api/calc', calcApiRoutes);

// Sitemap index at /sitemap.xml and per-language files at /sitemap/:lang.xml
app.use('/', sitemapRoutes);

// robots.txt
const SITE_URL = (process.env.SITE_URL || 'https://panchang.pro').replace(/\/+$/, '');
app.get('/robots.txt', (req, res) => {
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.send([
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /uploads/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n'));
});

// Astrology/dosha pages — served before SPA fallback
app.use('/', astrologyRoutes);

// Muhurta sub-pages — served BEFORE the SPA fallback so /muhurta/:slug
// (and /:lang/muhurta/:slug) render their dedicated HTML.
app.use('/', muhurtaRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Static: admin panel and public assets
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));
app.use(express.static(path.join(__dirname, '..', 'public')));

// SPA fallback: send the existing frontend index.html for non-API routes
app.get(/^(?!\/api|\/admin|\/uploads).*/, (req, res) => {
  const indexPath = path.join(__dirname, '..', 'public', 'index.html');
  if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
  res.status(404).send('Not found');
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

async function start() {
  try {
    await migrate();
  } catch (err) {
    console.error('[startup] Migration failed:', err.message);
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[startup] Panchang.pro backend listening on port ${PORT}`);
    console.log(`[startup] Site:        http://localhost:${PORT}/`);
    console.log(`[startup] Admin panel: http://localhost:${PORT}/admin/`);
  });
}

start();
