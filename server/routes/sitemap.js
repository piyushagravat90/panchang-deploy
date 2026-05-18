'use strict';
const express = require('express');
const { query } = require('../db');
const router = express.Router();

const SITE_URL = (process.env.SITE_URL || 'https://panchang.pro').replace(/\/+$/, '');

const LANG_CODES = ['en', 'hi', 'te', 'ta', 'bn', 'gu', 'mr', 'kn', 'ml', 'pa', 'or'];

const DOSHA_SLUGS = [
  'kala-sarpa-dosha', 'manglik-dosha', 'pitru-dosha',
  'guru-chandala-dosha', 'kalathra-dosha', 'ganda-moola-dosha',
  'ghata-dosha', 'shrapit-dosha',
];

const CALC_SLUGS = [
  'moon-sign', 'sun-sign', 'janma-nakshatra',
  'rudraksh-calculator', 'gemstone-calculator', 'shani-sade-sati',
];

const MUHURTA_SLUGS = [
  'choghadiya', 'hora', 'jain-pachchakkhaan', 'gowri-panchangam',
  'panchaka-rahita', 'rahu-kalam', 'pancha-pakshi',
  'vivah-muhurat', 'griha-pravesh', 'vehicle-purchase', 'property-purchase',
];

function prefix(lang) { return lang === 'en' ? '' : `/${lang}`; }
function today() { return new Date().toISOString().slice(0, 10); }

function calendarMonths(count = 12) {
  const months = [];
  const d = new Date();
  for (let i = 0; i < count; i++) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    months.push(`${y}/${m}`);
    d.setMonth(d.getMonth() + 1);
  }
  return months;
}

function urlEntry(loc, lastmod, changefreq, priority) {
  return [
    '  <url>',
    `    <loc>${loc}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

function sendXml(res, body) {
  res.set('Content-Type', 'text/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600');
  res.set('Access-Control-Allow-Origin', '*');
  res.send(body);
}

async function buildLangEntries(lang) {
  const p   = prefix(lang);
  const now = today();
  const isEn = lang === 'en';
  const entries = [];

  entries.push(urlEntry(`${SITE_URL}${p}/`,                   now, 'daily',   isEn ? '1.0' : '0.9'));
  entries.push(urlEntry(`${SITE_URL}${p}/blog`,                now, 'daily',   isEn ? '0.8' : '0.7'));
  entries.push(urlEntry(`${SITE_URL}${p}/planets`,             now, 'daily',   isEn ? '0.7' : '0.6'));
  entries.push(urlEntry(`${SITE_URL}${p}/planets/solar-eclipse`, now, 'monthly', isEn ? '0.8' : '0.7'));
  entries.push(urlEntry(`${SITE_URL}${p}/planets/lunar-eclipse`, now, 'monthly', isEn ? '0.8' : '0.7'));

  /* Monthly Panchang calendar — base page + current month and next 11 months */
  entries.push(urlEntry(`${SITE_URL}${p}/calendar`,            now, 'daily',   isEn ? '0.8' : '0.7'));
  for (const ym of calendarMonths(12))
    entries.push(urlEntry(`${SITE_URL}${p}/calendar/${ym}`,    now, 'monthly', isEn ? '0.7' : '0.6'));

  entries.push(urlEntry(`${SITE_URL}${p}/astrology`,           now, 'weekly',  isEn ? '0.9' : '0.8'));
  entries.push(urlEntry(`${SITE_URL}${p}/astrology/utilities`, now, 'weekly',  isEn ? '0.8' : '0.7'));

  for (const slug of DOSHA_SLUGS)
    entries.push(urlEntry(`${SITE_URL}${p}/astrology/dosha/${slug}`, now, 'monthly', isEn ? '0.8' : '0.7'));

  for (const slug of CALC_SLUGS)
    entries.push(urlEntry(`${SITE_URL}${p}/astrology/calc/${slug}`,  now, 'monthly', isEn ? '0.8' : '0.7'));

  for (const slug of MUHURTA_SLUGS)
    entries.push(urlEntry(`${SITE_URL}${p}/muhurta/${slug}`, now, 'daily', isEn ? '0.8' : '0.7'));

  try {
    const posts = await query(
      `SELECT slug, published_at, updated_at FROM posts
       WHERE status = 'published' ORDER BY published_at DESC`
    );
    for (const post of posts) {
      const lastmod = (post.updated_at || post.published_at || now).slice(0, 10);
      entries.push(urlEntry(`${SITE_URL}${p}/blog/${post.slug}`, lastmod, 'monthly', isEn ? '0.7' : '0.6'));
    }
  } catch (_) {}

  try {
    const cats = await query(
      `SELECT slug, updated_at FROM categories ORDER BY sort_order ASC, name ASC`
    );
    for (const cat of cats) {
      const lastmod = (cat.updated_at || now).slice(0, 10);
      entries.push(urlEntry(`${SITE_URL}${p}/blog/category/${cat.slug}`, lastmod, 'weekly', isEn ? '0.6' : '0.5'));
    }
  } catch (_) {}

  return entries;
}

// ── Shared CSS ────────────────────────────────────────────────────────────────
const CSS = `
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#f5f6fa;color:#1a1a2e;font-size:14px;line-height:1.6}
  .hdr{background:linear-gradient(135deg,#b8740a 0%,#e6a817 55%,#f5c842 100%);padding:26px 40px 22px;box-shadow:0 3px 14px rgba(0,0,0,.2)}
  .hdr-inner{max-width:1080px;margin:0 auto}
  .hdr-logo{display:flex;align-items:center;gap:12px;margin-bottom:4px}
  .hdr-icon{width:42px;height:42px;border-radius:10px;background:rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
  .hdr-name{font-size:22px;font-weight:800;color:#fff;letter-spacing:.3px}
  .hdr-sub{display:block;font-size:13px;font-weight:400;opacity:.88}
  .hdr-bc{font-size:13px;color:rgba(255,255,255,.82);margin-top:2px}
  .hdr-bc a{color:rgba(255,255,255,.92);text-decoration:none}
  .hdr-bc a:hover{text-decoration:underline}
  .main{max-width:1080px;margin:30px auto 60px;padding:0 20px}
  .info-bar{background:#fff;border-radius:12px;padding:16px 22px;box-shadow:0 1px 4px rgba(0,0,0,.07);margin-bottom:22px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
  .info-item{display:flex;align-items:center;gap:5px;font-size:13px;color:#555}
  .info-item b{color:#1a1a2e}
  .info-sep{width:1px;height:18px;background:#dde}
  .badge{margin-left:auto;background:#e8f5e9;color:#2e7d32;border-radius:20px;padding:3px 13px;font-size:12px;font-weight:700}
  .card{background:#fff;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,.07);overflow:hidden;margin-bottom:22px}
  .card-head{background:#fafbfd;border-bottom:2px solid #eef0f4;padding:14px 22px;display:flex;align-items:center;gap:10px}
  .card-head h2{font-size:15px;font-weight:700;color:#222}
  .cnt{margin-left:auto;background:#f0f2f5;border-radius:20px;padding:2px 11px;font-size:12px;font-weight:600;color:#777}
  table{width:100%;border-collapse:collapse}
  thead tr{background:#f7f8fb}
  th{padding:10px 20px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#888;border-bottom:2px solid #eef0f4}
  td{padding:10px 20px;border-bottom:1px solid #f0f2f5;vertical-align:middle}
  tr:last-child td{border-bottom:none}
  tbody tr:hover td{background:#fafbff}
  td a{color:#b07a08;text-decoration:none;font-size:13px;word-break:break-all;font-weight:500}
  td a:hover{text-decoration:underline;color:#8a5e04}
  .num{color:#bbb;font-size:12px;width:48px;text-align:center}
  .date{color:#999;font-size:12px;white-space:nowrap}
  .freq{font-size:12px;color:#666;text-transform:capitalize}
  .pri-hi{color:#16a34a;font-weight:700;font-size:13px}
  .pri-md{color:#ca8a04;font-weight:700;font-size:13px}
  .pri-lo{color:#6b7280;font-size:13px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;padding:20px}
  .g-item{border:1.5px solid #eef0f4;border-radius:10px;padding:16px 18px;display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit;transition:box-shadow .15s,border-color .15s;background:#fff}
  .g-item:hover{box-shadow:0 4px 16px rgba(0,0,0,.10);border-color:#e6a817}
  .g-icon{width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#fff3cd,#ffe082);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
  .g-lang{font-size:15px;font-weight:700;color:#1a1a2e}
  .g-url{font-size:11px;color:#b07a08;margin-top:3px;word-break:break-all}
  .g-arrow{margin-left:auto;color:#ccc;font-size:20px}
  footer{text-align:center;padding:28px;color:#bbb;font-size:12px}
  footer a{color:#b07a08;text-decoration:none}
`.trim();

const LANG_NAMES = {
  en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil',
  bn: 'Bengali', gu: 'Gujarati', mr: 'Marathi', kn: 'Kannada',
  ml: 'Malayalam', pa: 'Punjabi', or: 'Odia',
};

// ── XSL stylesheet (flat templates, no RTF params, relative hrefs) ─────────────
const XSL = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9"
  exclude-result-prefixes="sm">
  <xsl:output method="html" version="4.01" encoding="UTF-8" indent="yes"/>

  <!-- ═══════════ SITEMAP INDEX ═══════════ -->
  <xsl:template match="/sm:sitemapindex">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
        <title>Sitemap Index - Panchang.pro</title>
        <style><xsl:value-of select="''" disable-output-escaping="yes"/>/*<![CDATA[*/
${CSS}
        /*]]>*/</style>
      </head>
      <body>
        <div class="hdr">
          <div class="hdr-inner">
            <div class="hdr-logo">
              <div class="hdr-icon">&#9737;</div>
              <div class="hdr-name">Panchang.pro <span class="hdr-sub">XML Sitemap - Google Sitemap Protocol</span></div>
            </div>
            <div class="hdr-bc"><a href="/">panchang.pro</a> &#8250; Sitemap Index</div>
          </div>
        </div>
        <div class="main">
          <div class="info-bar">
            <div class="info-item">&#128506; <b><xsl:value-of select="count(sm:sitemap)"/></b> Language Sitemaps</div>
            <div class="info-sep"/>
            <div class="info-item">&#127760; 11 Indian Languages</div>
            <div class="info-sep"/>
            <div class="info-item">&#128197; Updated: <b><xsl:value-of select="sm:sitemap[1]/sm:lastmod"/></b></div>
            <span class="badge">&#10003; Google Compliant</span>
          </div>
          <div class="card">
            <div class="card-head">
              <h2>&#127760; Language Sitemaps</h2>
              <span class="cnt"><xsl:value-of select="count(sm:sitemap)"/> files</span>
            </div>
            <div class="grid">
              <xsl:for-each select="sm:sitemap">
                <xsl:variable name="fname" select="substring-after(sm:loc, '/sitemap/')"/>
                <xsl:variable name="relpath" select="concat('/sitemap/', $fname)"/>
                <a class="g-item" href="{$relpath}">
                  <div class="g-icon">&#127758;</div>
                  <div>
                    <div class="g-lang">
                      <xsl:choose>
                        <xsl:when test="$fname = 'en.xml'">English</xsl:when>
                        <xsl:when test="$fname = 'hi.xml'">Hindi</xsl:when>
                        <xsl:when test="$fname = 'te.xml'">Telugu</xsl:when>
                        <xsl:when test="$fname = 'ta.xml'">Tamil</xsl:when>
                        <xsl:when test="$fname = 'bn.xml'">Bengali</xsl:when>
                        <xsl:when test="$fname = 'gu.xml'">Gujarati</xsl:when>
                        <xsl:when test="$fname = 'mr.xml'">Marathi</xsl:when>
                        <xsl:when test="$fname = 'kn.xml'">Kannada</xsl:when>
                        <xsl:when test="$fname = 'ml.xml'">Malayalam</xsl:when>
                        <xsl:when test="$fname = 'pa.xml'">Punjabi</xsl:when>
                        <xsl:when test="$fname = 'or.xml'">Odia</xsl:when>
                        <xsl:otherwise><xsl:value-of select="$fname"/></xsl:otherwise>
                      </xsl:choose>
                    </div>
                    <div class="g-url"><xsl:value-of select="sm:loc"/></div>
                  </div>
                  <div class="g-arrow">&#8250;</div>
                </a>
              </xsl:for-each>
            </div>
          </div>
        </div>
        <footer>
          Panchang.pro &#8226;
          Follows <a href="https://www.sitemaps.org/protocol.html" target="_blank">sitemaps.org protocol</a> &#8226;
          Submit via <a href="https://search.google.com/search-console" target="_blank">Google Search Console</a>
        </footer>
      </body>
    </html>
  </xsl:template>

  <!-- ═══════════ URL SET ═══════════ -->
  <xsl:template match="/sm:urlset">
    <xsl:variable name="firstloc" select="sm:url[1]/sm:loc"/>
    <xsl:variable name="langname">
      <xsl:choose>
        <xsl:when test="contains($firstloc,'.pro/hi/')">Hindi</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/te/')">Telugu</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/ta/')">Tamil</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/bn/')">Bengali</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/gu/')">Gujarati</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/mr/')">Marathi</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/kn/')">Kannada</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/ml/')">Malayalam</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/pa/')">Punjabi</xsl:when>
        <xsl:when test="contains($firstloc,'.pro/or/')">Odia</xsl:when>
        <xsl:otherwise>English</xsl:otherwise>
      </xsl:choose>
    </xsl:variable>
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
        <title><xsl:value-of select="$langname"/> Sitemap - Panchang.pro</title>
        <style><xsl:value-of select="''" disable-output-escaping="yes"/>/*<![CDATA[*/
${CSS}
        /*]]>*/</style>
      </head>
      <body>
        <div class="hdr">
          <div class="hdr-inner">
            <div class="hdr-logo">
              <div class="hdr-icon">&#9737;</div>
              <div class="hdr-name">Panchang.pro <span class="hdr-sub">XML Sitemap - Google Sitemap Protocol</span></div>
            </div>
            <div class="hdr-bc">
              <a href="/">panchang.pro</a> &#8250;
              <a href="/sitemap.xml">Sitemap Index</a> &#8250;
              <xsl:value-of select="$langname"/> Sitemap
            </div>
          </div>
        </div>
        <div class="main">
          <div class="info-bar">
            <div class="info-item">&#127760; Language: <b><xsl:value-of select="$langname"/></b></div>
            <div class="info-sep"/>
            <div class="info-item">&#128279; <b><xsl:value-of select="count(sm:url)"/></b> URLs</div>
            <div class="info-sep"/>
            <div class="info-item">&#128197; Updated: <b><xsl:value-of select="sm:url[1]/sm:lastmod"/></b></div>
            <span class="badge">&#10003; Google Compliant</span>
          </div>
          <div class="card">
            <div class="card-head">
              <h2>&#128279; All URLs &#8212; <xsl:value-of select="$langname"/></h2>
              <span class="cnt"><xsl:value-of select="count(sm:url)"/> URLs</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>URL</th>
                  <th>Last Modified</th>
                  <th>Change Freq</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="sm:url">
                  <tr>
                    <td class="num"><xsl:value-of select="position()"/></td>
                    <td><a href="{sm:loc}" target="_blank" rel="noopener"><xsl:value-of select="sm:loc"/></a></td>
                    <td class="date"><xsl:value-of select="sm:lastmod"/></td>
                    <td class="freq"><xsl:value-of select="sm:changefreq"/></td>
                    <td>
                      <xsl:choose>
                        <xsl:when test="sm:priority &gt;= 0.8"><span class="pri-hi"><xsl:value-of select="sm:priority"/></span></xsl:when>
                        <xsl:when test="sm:priority &gt;= 0.6"><span class="pri-md"><xsl:value-of select="sm:priority"/></span></xsl:when>
                        <xsl:otherwise><span class="pri-lo"><xsl:value-of select="sm:priority"/></span></xsl:otherwise>
                      </xsl:choose>
                    </td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>
        </div>
        <footer>
          Panchang.pro &#8226;
          Follows <a href="https://www.sitemaps.org/protocol.html" target="_blank">sitemaps.org protocol</a> &#8226;
          Submit via <a href="https://search.google.com/search-console" target="_blank">Google Search Console</a>
        </footer>
      </body>
    </html>
  </xsl:template>

</xsl:stylesheet>`;

// ── Routes ────────────────────────────────────────────────────────────────────

router.get('/sitemap/sitemap.xsl', (req, res) => {
  res.set('Content-Type', 'text/xsl; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=86400');
  res.set('Access-Control-Allow-Origin', '*');
  res.send(XSL);
});

router.get('/sitemap.xml', (req, res) => {
  const now = today();
  const sitemaps = LANG_CODES.map((lang) =>
    `  <sitemap>\n    <loc>${SITE_URL}/sitemap/${lang}.xml</loc>\n    <lastmod>${now}</lastmod>\n  </sitemap>`
  ).join('\n');
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap/sitemap.xsl"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    sitemaps,
    '</sitemapindex>',
  ].join('\n');
  sendXml(res, body);
});

router.get('/sitemap/:lang.xml', async (req, res) => {
  const lang = (req.params.lang || '').toLowerCase();
  if (!LANG_CODES.includes(lang)) {
    return res.status(404).type('text/plain').send('Not found');
  }
  try {
    const entries = await buildLangEntries(lang);
    const body = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<?xml-stylesheet type="text/xsl" href="/sitemap/sitemap.xsl"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries,
      '</urlset>',
    ].join('\n');
    sendXml(res, body);
  } catch (err) {
    console.error(`[sitemap] ${lang}.xml error:`, err.message);
    res.status(500).type('text/plain').send('Sitemap generation failed');
  }
});

module.exports = router;
