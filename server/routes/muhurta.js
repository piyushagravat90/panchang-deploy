'use strict';
const express = require('express');
const path    = require('path');
const fs      = require('fs');

const router = express.Router();

const SLUGS = [
  'choghadiya',
  'hora',
  'jain-pachchakkhaan',
  'gowri-panchangam',
  'panchaka-rahita',
  'rahu-kalam',
  'pancha-pakshi',
  'vivah-muhurat',
  'griha-pravesh',
  'vehicle-purchase',
  'property-purchase',
];

const LANG_CODES = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];

const REACT_SHELL = path.join(__dirname, '..', '..', 'public', 'index.html');
const SITE_URL    = (process.env.SITE_URL || 'https://panchang.pro').replace(/\/+$/, '');

// ── Per-page SEO metadata ─────────────────────────────────────────────────────

const MUHURTA_META = {
  'choghadiya': {
    title: 'Choghadiya Muhurat Today — Auspicious Time Periods | Panchang.pro',
    description: 'Today\'s Choghadiya Muhurat table for day and night. Find Amrit, Shubh, Labh and Char Choghadiyas for your city. Updated daily with accurate sunrise/sunset times.',
    keywords: 'aaj ka choghadiya, choghadiya today 2025, choghadiya muhurat today, amrit choghadiya today timing, shubh choghadiya today, best time today for work, choghadiya tomorrow, evening choghadiya today, chaughadiya 2025, today auspicious time india, shubh muhurat today timing, choghadiya by city, daily choghadiya table, choghadiya time now',
    schemaName: 'Choghadiya Muhurat Calculator',
    schemaDesc: 'Daily Choghadiya Muhurat — auspicious and inauspicious time periods of the day and night based on sunrise, sunset and Vedic astrology principles.',
  },
  'hora': {
    title: 'Hora Calculator Today — Planetary Hours | Panchang.pro',
    description: 'Find today\'s Hora (planetary hour) for your city. Each Hora is ruled by a planet — select the best Hora for travel, finance, health and other activities.',
    keywords: 'hora today timing, hora calculator 2025, today planetary hour, best hora today, hora timing now, shubh hora today, hora for business today, planetary hora table, hora chart today, hora for money today, hora timing india, current hora now, hora by city today, hora astrology 2025',
    schemaName: 'Hora (Planetary Hour) Calculator',
    schemaDesc: 'Today\'s Hora table — planetary hours of the day and night governed by the seven classical planets, used to select auspicious times for specific activities.',
  },
  'jain-pachchakkhaan': {
    title: 'Jain Pachchakkhaan Timings Today | Panchang.pro',
    description: 'Today\'s Jain Pachchakkhaan (Pratikraman) timings for your city. Accurate Muhpatti and Samayik timings based on local sunrise and sunset.',
    keywords: 'jain pachchakkhaan today 2025, jain pratikraman time today, jain muhurat today, jain samayik timing today, jain religious timing 2025, navkar mantra time, jain panchang today, muhpatti time today, jain pachchakkhaan calculator, jain calendar 2025, jain tithi today, jain paryushana 2025, jain festival timings',
    schemaName: 'Jain Pachchakkhaan Timings',
    schemaDesc: 'Daily Jain Pachchakkhaan timings — Muhpatti and Samayik timings calculated from local sunrise for Jain religious observances.',
  },
  'gowri-panchangam': {
    title: 'Gowri Panchangam Today — Nalla Neram Tamil Muhurat | Panchang.pro',
    description: 'Today\'s Gowri Panchangam (Nalla Neram) for your city. Find auspicious and inauspicious time segments for the day — widely used in South Indian Tamil tradition.',
    keywords: 'nalla neram today 2025, gowri panchangam today, gowri nalla neram today timing, best time today tamil, nalla neram tomorrow, auspicious time today tamil, gowri panchangam 2025, nalla neram chart today, good time today south india, gowri panchangam by city, panchangam today tamil, nalla neram calculator, today panchangam timings',
    schemaName: 'Gowri Panchangam (Nalla Neram)',
    schemaDesc: 'Daily Gowri Panchangam — auspicious (Nalla Neram) and inauspicious time segments for the day and night in South Indian Tamil tradition.',
  },
  'panchaka-rahita': {
    title: 'Panchaka Rahita Muhurat — Panchaka-Free Times | Panchang.pro',
    description: 'Find today\'s Panchaka Rahita (Panchaka-free) Muhurat for your city. Avoid the five inauspicious Panchaka periods and plan auspicious activities accordingly.',
    keywords: 'panchaka today 2025, panchaka rahita muhurat 2025, panchaka nakshatra today, avoid panchaka timing, panchaka free time today, panchaka dosha check, when is panchaka today, panchaka rahita calendar 2025, panchaka nakshatras list, panchaka dosha remedies, is today panchaka, panchaka timing by city',
    schemaName: 'Panchaka Rahita Muhurat Calculator',
    schemaDesc: 'Daily Panchaka Rahita Muhurat — identifies Panchaka-free time windows by checking when the Moon transits the five Panchaka nakshatras.',
  },
  'rahu-kalam': {
    title: 'Rahu Kalam Today — Yamaganda & Gulika Kalam Timings | Panchang.pro',
    description: 'Today\'s Rahu Kalam, Yamaganda Kalam and Gulika Kalam timings for your city. Avoid these inauspicious periods for starting new activities or ceremonies.',
    keywords: 'rahu kalam today timing, rahu kaal today time, today rahu kalam, rahu kalam tomorrow, avoid rahu kalam, yamaganda kalam today, gulika kalam today, rahu kaal by city 2025, rahu kalam calculator 2025, rahu kalam monday tuesday, inauspicious time today india, rahu kalam for all cities, today rahu kal time, rahu kalam weekly chart',
    schemaName: 'Rahu Kalam & Inauspicious Timings Calculator',
    schemaDesc: 'Daily Rahu Kalam, Yamaganda Kalam and Gulika Kalam timings — three inauspicious planetary time periods to avoid for new ventures and ceremonies.',
  },
  'pancha-pakshi': {
    title: 'Pancha Pakshi Shastra — Five Bird Activity Cycles Today | Panchang.pro',
    description: 'Today\'s Pancha Pakshi (Five Bird) activity cycle timings for your birth star and weekday. An ancient Tamil Siddha system for selecting auspicious activity windows.',
    keywords: 'pancha pakshi today 2025, five bird timing today, pancha pakshi shastra calculator, bird cycle today, pancha pakshi by nakshatra, pancha pakshi activity chart, pancha paksha timing today, five bird astrology today, pancha pakshi auspicious time, pancha pakshi siddha system, vulture cock crow hen peacock cycle, pancha pakshi for my star',
    schemaName: 'Pancha Pakshi Shastra Calculator',
    schemaDesc: 'Daily Pancha Pakshi (Five Bird) activity cycle — ancient Tamil Siddha system assigning ruling bird energies to each time window of the day and night.',
  },
  'vivah-muhurat': {
    title: 'Vivah Muhurat 2025 2026 — Shubh Hindu Wedding Dates | Panchang.pro',
    description: 'Find auspicious Hindu wedding (Vivah) Muhurat dates for 2025. All Shubh Vivah Muhurat dates filtered by Tithi, Nakshatra, Yoga and Lagna for marriage ceremonies.',
    keywords: 'vivah muhurat 2025 2026, shubh wedding dates 2025, auspicious marriage dates 2025, marriage muhurat 2025 list, best wedding days 2025, vivah lagna 2025, shadi ka shubh muhurat 2025, hindu wedding muhurat 2025, good marriage dates 2025 india, vivah muhurat november 2025, vivah muhurat december 2025, marriage date 2025 panchang, shaadi muhurat 2025',
    schemaName: 'Vivah Muhurat (Hindu Wedding Auspicious Dates)',
    schemaDesc: 'Auspicious Hindu wedding (Vivah) Muhurat dates — filtered by Tithi, Nakshatra, Yoga and Lagna to identify the best days for marriage ceremonies.',
  },
  'griha-pravesh': {
    title: 'Griha Pravesh Muhurat 2025 2026 — House Warming Dates | Panchang.pro',
    description: 'Find auspicious Griha Pravesh (house warming) Muhurat dates for 2025. Shubh Griha Pravesh dates calculated by Tithi, Nakshatra and Lagna for entering a new home.',
    keywords: 'griha pravesh muhurat 2025 2026, house warming date 2025, new home entry muhurat 2025, griha pravesh calendar 2025, shubh griha pravesh date, ghar pravesh muhurat 2025, griha pravesh muhurat november 2025, griha pravesh muhurat december 2025, best day for house warming 2025, grihapravesh nakshatra 2025, new flat entry muhurat, vastu griha pravesh muhurat',
    schemaName: 'Griha Pravesh Muhurat (House Warming Dates)',
    schemaDesc: 'Auspicious Griha Pravesh (house warming / home entry) Muhurat dates — calculated by Tithi, Nakshatra and Lagna for entering a new home with blessings.',
  },
  'vehicle-purchase': {
    title: 'Vehicle Purchase Muhurat 2025 2026 — Best Days to Buy | Panchang.pro',
    description: 'Find the best Muhurat to buy a new vehicle in 2025. Auspicious vehicle purchase dates filtered by Tithi, Nakshatra and Vara for buying a car, bike or truck.',
    keywords: 'car purchase muhurat 2025, best day to buy car 2025, new vehicle shubh muhurat 2025, bike purchase muhurat 2025, vehicle muhurat calendar 2025, gaadi kharidne ka shubh muhurat, auto purchase auspicious date, dhanteras car buying 2025, new car delivery muhurat, vehicle registration muhurat 2025, best day to buy two wheeler 2025, truck purchase muhurat',
    schemaName: 'Vehicle Purchase Muhurat',
    schemaDesc: 'Auspicious dates for purchasing a new vehicle — calculated from Tithi, Nakshatra and Vara to find the most favourable days for vehicle acquisition.',
  },
  'property-purchase': {
    title: 'Property Purchase Muhurat 2025 2026 — Best Days to Buy | Panchang.pro',
    description: 'Find the best Muhurat to buy property or land in 2025. Auspicious property purchase dates filtered by Tithi, Nakshatra and Lagna for real estate transactions.',
    keywords: 'property purchase muhurat 2025, best day to buy property 2025, land registration muhurat 2025, ghar kharidne ka shubh muhurat, real estate muhurat 2025, plot purchase muhurat, flat purchase auspicious date 2025, property registration muhurat 2025, zameen kharidne ka muhurat, best day to buy house 2025, property deal muhurat, akshaya tritiya property purchase 2025',
    schemaName: 'Property Purchase Muhurat',
    schemaDesc: 'Auspicious dates for property and land purchase — Tithi, Nakshatra and Lagna-based Muhurat for entering into real estate transactions with cosmic support.',
  },
};

// ── Shell HTML cache ───────────────────────────────────────────────────────────

let _shellHtml = null;
function getShellHtml() {
  if (!_shellHtml) {
    if (!fs.existsSync(REACT_SHELL)) return null;
    _shellHtml = fs.readFileSync(REACT_SHELL, 'utf8');
  }
  return _shellHtml;
}

function langPrefix(lang) {
  return lang === 'en' ? '' : `/${lang}`;
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escAttr(s) {
  return String(s).replace(/"/g, '&quot;');
}

// ── JSON-LD builder ───────────────────────────────────────────────────────────

function buildJsonLd(slug, lang, meta, canonicalUrl) {
  const lp = langPrefix(lang);
  const schemas = [];

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: meta.schemaName + ' | Panchang.pro',
    description: meta.schemaDesc,
    url: canonicalUrl,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    inLanguage: lang,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    provider: { '@type': 'Organization', name: 'Panchang.pro', url: SITE_URL },
  });

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}${lp}/` },
      { '@type': 'ListItem', position: 2, name: 'Muhurat', item: `${SITE_URL}${lp}/muhurta/choghadiya` },
      { '@type': 'ListItem', position: 3, name: meta.schemaName, item: canonicalUrl },
    ],
  });

  return schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n    ');
}

// ── Full meta injection ───────────────────────────────────────────────────────

function serveMuhurta(req, res, next) {
  const slug = (req.params.slug || '').toLowerCase();
  if (!SLUGS.includes(slug)) return next();

  const html = getShellHtml();
  if (!html) return next();

  const lang = (req.params.lang || 'en').toLowerCase();
  const lp   = langPrefix(lang);

  const meta        = MUHURTA_META[slug];
  const title       = meta ? meta.title       : 'Muhurat Today | Panchang.pro';
  const description = meta ? meta.description : 'Hindu Muhurat calculator — Choghadiya, Hora, Rahu Kalam and more.';
  const keywords    = meta ? meta.keywords    : 'muhurat, choghadiya, hora, rahu kalam, shubh muhurat';
  const canonicalPath = `/muhurta/${slug}`;
  const canonicalUrl  = `${SITE_URL}${lp}${canonicalPath}`;

  // Build hreflang alternates
  const hreflangs = LANG_CODES
    .map((l) => `    <link rel="alternate" hreflang="${l}" href="${SITE_URL}${langPrefix(l)}${canonicalPath}"/>`)
    .join('\n');
  const hreflangXDefault = `    <link rel="alternate" hreflang="x-default" href="${SITE_URL}${canonicalPath}"/>`;

  const jsonLd = meta ? buildJsonLd(slug, lang, meta, canonicalUrl) : '';

  const titleEncoded   = escHtml(title);
  const descEncoded    = escAttr(description);
  const titleOgEncoded = escAttr(title);
  const kwEncoded      = escAttr(keywords);

  let out = html
    .replace(
      /<title>[^<]*<\/title>/,
      `<title>${titleEncoded}</title>`
    )
    .replace(
      /<meta name="description"[^>]*>/,
      `<meta name="description" content="${descEncoded}"/>`
    )
    .replace(
      /<meta name="keywords"[^>]*>/,
      `<meta name="keywords" content="${kwEncoded}"/>`
    )
    .replace(
      /<link rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${canonicalUrl}"/>`
    )
    .replace(
      /(<meta property="og:url"\s+content=")[^"]*(")/,
      `$1${canonicalUrl}$2`
    )
    .replace(
      /(<meta property="og:title"\s+content=")[^"]*(")/,
      `$1${titleOgEncoded}$2`
    )
    .replace(
      /(<meta property="og:description"\s+content=")[^"]*(")/,
      `$1${descEncoded}$2`
    )
    .replace(
      /(<meta name="twitter:title"\s+content=")[^"]*(")/,
      `$1${titleOgEncoded}$2`
    )
    .replace(
      /(<meta name="twitter:description"\s+content=")[^"]*(")/,
      `$1${descEncoded}$2`
    );

  // Replace the hreflang block
  out = out.replace(
    /(\s*<link rel="alternate" hreflang="x-default"[^>]*>)(\s*<link rel="alternate" hreflang="[^"]*"[^>]*>)*/,
    `\n    ${hreflangXDefault}\n${hreflangs}`
  );

  // Inject JSON-LD just before </head>
  if (jsonLd) {
    out = out.replace('</head>', `    ${jsonLd}\n  </head>`);
  }

  res.set('Content-Type', 'text/html; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=300');
  res.send(out);
}

router.get('/muhurta/:slug', serveMuhurta);
router.get('/:lang/muhurta/:slug', (req, res, next) => {
  if (!LANG_CODES.includes((req.params.lang || '').toLowerCase())) return next();
  serveMuhurta(req, res, next);
});

router.SLUGS = SLUGS;
module.exports = router;
