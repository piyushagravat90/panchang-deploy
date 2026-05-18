'use strict';
const express = require('express');
const path    = require('path');
const fs      = require('fs');
const router  = express.Router();

const DOSHA_SLUGS = [
  'kala-sarpa-dosha',
  'manglik-dosha',
  'pitru-dosha',
  'guru-chandala-dosha',
  'kalathra-dosha',
  'ganda-moola-dosha',
  'ghata-dosha',
  'shrapit-dosha',
];

const CALC_SLUGS = [
  'moon-sign',
  'sun-sign',
  'janma-nakshatra',
  'rudraksh-calculator',
  'gemstone-calculator',
  'shani-sade-sati',
];

const LANG_CODES  = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
const REACT_SHELL = path.join(__dirname, '..', '..', 'public', 'index.html');
const SITE_URL    = (process.env.SITE_URL || 'https://panchang.pro').replace(/\/+$/, '');

// ── Page metadata for structured data injection ───────────────────────────────

const DOSHA_META = {
  'kala-sarpa-dosha': {
    name: 'Kala Sarpa Dosha Calculator',
    description: 'Check if all planets are hemmed between Rahu and Ketu in your Vedic birth chart. Free online Kala Sarpa Dosha calculator with remedies.',
    keywords: 'kala sarpa dosha, kaal sarp dosh check free, kalsarpa dosha calculator 2025, do i have kala sarpa dosha, kaal sarp dosh remedies 2025, kaal sarpa yoga, anant kalsarpa dosha, shankhpal kalsarpa dosha, padma kalsarpa dosha, kala sarpa dosha in kundali free, rahu ketu dosha check, all planets between rahu ketu, kaal sarp dosh puja, kala sarpa dosha effects on life',
  },
  'manglik-dosha': {
    name: 'Manglik Dosha Calculator',
    description: 'Find if Mars afflicts your 1st, 4th, 7th, 8th or 12th house. Free Manglik Dosha (Mangal Dosha) calculator with detailed analysis and remedies.',
    keywords: 'am i manglik free check, manglik dosha calculator 2025, mangal dosha check free, mangal dosh in kundali, am i manglik or not, kuja dosha check, chevvai dosham calculator, manglik dosha effects on marriage, manglik cancel conditions, manglik boy girl match, mangal dosha remedies 2025, mars dosha vedic astrology, manglik dosha in 7th house',
  },
  'pitru-dosha': {
    name: 'Pitru Dosha Calculator',
    description: 'Identify ancestral afflictions (Pitra Dosha) caused by Sun, Moon, Rahu or Ketu in your Vedic birth chart. Get free Pitru Dosha analysis and remedies.',
    keywords: 'pitru dosh check free, pitra dosha calculator 2025, pitra dosh in kundali, pitru dosha symptoms signs, ancestor dosha astrology, pitru dosha remedies 2025, shradh pitra dosh, pitra dosha lagna chart, pitru dosha shanti puja, do i have pitru dosha, ancestral curse vedic astrology, pitru paksha dosha',
  },
  'guru-chandala-dosha': {
    name: 'Guru Chandal Dosha Calculator',
    description: 'Check Jupiter–Rahu or Jupiter–Ketu conjunction (Guru Chandal Dosha) in your birth chart. Free online calculator with remedies.',
    keywords: 'guru chandal yoga 2025, guru chandal dosha calculator free, jupiter rahu conjunction 2025, chandal dosha check free, guru chandal yoga effects on life, jupiter ketu conjunction dosha, chandal yoga in kundali, guru chandal remedies 2025, guru chandal dosha marriage, jupiter affliction chart',
  },
  'kalathra-dosha': {
    name: 'Kalathra Dosha Calculator',
    description: 'Check marriage afflictions from Venus and 7th house lords in your Vedic birth chart. Free Kalathra Dosha calculator with remedies.',
    keywords: 'kalathra dosha calculator free, kalatra dosha check 2025, 7th house dosha marriage, spouse problems astrology, venus affliction marriage chart, marriage dosha kundali, 7th lord afflicted, kalathra dosha remedies, delayed marriage dosha check, vivah dosha calculator, marriage problem jyotish',
  },
  'ganda-moola-dosha': {
    name: 'Ganda Moola Dosha Calculator',
    description: 'Check if your Moon nakshatra falls at a Ganda Moola junction — the six critical nakshatra junctions in Vedic astrology. Free calculator with remedies.',
    keywords: 'ganda moola nakshatra 2025, ganda moola dosha baby, ganda moola child born, moola dosha calculator free, ashwini nakshatra moola dosha, jyeshtha nakshatra dosha, revati nakshatra ganda moola, magha nakshatra dosha, moola nakshatra baby remedies, ganda moola shanti puja, nakshatra junction dosha check',
  },
  'ghata-dosha': {
    name: 'Ghata Dosha Calculator',
    description: 'Identify harmful planetary combinations and Ghata Chakra afflictions in your Vedic birth chart. Free Ghata Dosha calculator with analysis.',
    keywords: 'ghata dosha calculator free, ghata chakra dosha 2025, ghata dosha in kundali, harmful yoga kundali check, ghata dosha remedies, planetary affliction birth chart, ghata chakra vedic astrology, inauspicious yoga checker, ghata dosha effects, bad yoga in horoscope',
  },
  'shrapit-dosha': {
    name: 'Shrapit Dosha Calculator',
    description: 'Check Saturn–Rahu conjunction (Shrapit Dosha) indicating karmic debt from past lives in your birth chart. Free calculator with remedies.',
    keywords: 'shrapit dosh check free, shrapit dosha calculator 2025, saturn rahu conjunction effects, shrapit yoga in kundali, karmic debt dosha past life, shrapit dosha remedies 2025, saturn rahu dosha marriage, shrapit yoga effects career, shani rahu conjunction chart, past life karma dosha astrology',
  },
};

const CALC_META = {
  'moon-sign': {
    name: 'Moon Sign Calculator (Chandra Rashi)',
    description: 'Find your Vedic Moon sign (Chandra Rashi) and birth nakshatra from your date, time and place of birth. Free online Janma Rashi calculator.',
    keywords: 'what is my rashi, my moon sign free, chandra rashi calculator 2025, rashi by date of birth, which rashi am i, moon rashi calculator free, janma rashi finder, chandra rashi 2025, vedic moon sign calculator, rashi kya hai mera, moon sign by birthdate, rashi chakra calculator, rashi phal 2025',
  },
  'sun-sign': {
    name: 'Sun Sign Calculator (Surya Rashi)',
    description: 'Find your Vedic Sun sign (Surya Rashi) based on your birth date using Lahiri ayanamsha. Free online Vedic sun sign calculator.',
    keywords: 'vedic sun sign calculator 2025, surya rashi calculator, what is my vedic sun sign, solar rashi by date of birth, sun sign vedic astrology free, surya rashi 2025, sidereal sun sign calculator, lahiri ayanamsha sun sign, sun rashi finder, vedic zodiac calculator, surya rashi by birthday',
  },
  'janma-nakshatra': {
    name: 'Janma Nakshatra Calculator',
    description: 'Find your birth star (Janma Nakshatra) and pada from your date, time and place of birth. Free online nakshatra finder with full analysis.',
    keywords: 'janma nakshatra calculator 2025, my birth star finder, nakshatra by date of birth, 27 nakshatra calculator free, birth star chart online, janma tara calculator, nakshatra pada finder, birth nakshatra and rashi, which nakshatra am i, star sign vedic astrology, janma nakshatra phal, nakshatra compatibility check',
  },
  'rudraksh-calculator': {
    name: 'Rudraksha Recommendation Calculator',
    description: 'Get your ideal Rudraksha bead mukhi recommendation based on your Vedic birth chart, lagna and planetary positions. Free Rudraksha calculator.',
    keywords: 'which rudraksha to wear free, rudraksha by date of birth, best rudraksha for me 2025, mukhi rudraksha recommendation, rudraksha by rashi 2025, 1 mukhi rudraksha benefit, 5 mukhi rudraksha who should wear, rudraksha for shani, rudraksha for rahu ketu, rudraksha calculator free online, konsa rudraksha pahne, rudraksha by lagna',
  },
  'gemstone-calculator': {
    name: 'Gemstone Recommendation Calculator',
    description: 'Find your lucky gemstone (ratna) based on your Vedic birth chart and ascendant lord. Free online gemstone recommendation calculator.',
    keywords: 'which gemstone should i wear free, lucky gemstone by date of birth 2025, rashi ratna calculator, birthstone vedic astrology, ratna by lagna free, gemstone by kundali, which stone to wear astrology, lucky stone by rashi 2025, ruby emerald sapphire which to wear, neelam manik panna konsa pahne, gemstone recommendation online free',
  },
  'shani-sade-sati': {
    name: 'Shani Sade Sati Calculator',
    description: 'Check if you are currently under Saturn\'s 7.5-year Sade Sati transit, see your phase timeline with exact start/end dates, and get Shani remedies.',
    keywords: 'sade sati 2025 2026, am i in sade sati now, shani sade sati check free, saturn sade sati 2025 which rashi, sade sati end date 2025, shani transit 2025, shani dhaiya 2025, sade sati for mesh rashi, sade sati for kanya rashi, sade sati for mithun rashi, shani ki sade sati kab khatam hogi, saturn 7.5 year transit calculator, sade sati current phase',
  },
};

// ── FAQ data for structured data (FAQPage schema) ────────────────────────────

const DOSHA_FAQ = {
  'kala-sarpa-dosha': [
    { q: 'What is Kala Sarpa Dosha?', a: 'Kala Sarpa Dosha occurs when all seven planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn) are hemmed between Rahu and Ketu in a Vedic birth chart. It is said to create obstacles, delays and karmic challenges in life, though its effects vary widely based on the specific houses and signs involved.' },
    { q: 'How do I check if I have Kala Sarpa Dosha?', a: 'Enter your date, time and place of birth in the Kala Sarpa Dosha calculator. The tool will plot your Vedic birth chart, check whether all planets fall between Rahu and Ketu, identify the specific type of Kala Sarpa Dosha, and provide tailored remedies.' },
    { q: 'What are the remedies for Kala Sarpa Dosha?', a: 'Common remedies include Kala Sarpa Dosha puja at temples like Trimbakeshwar or Kalahasti, chanting the Rahu-Ketu mantra, performing Naga Puja on Nag Panchami, wearing a silver snake ring, and reciting Maha Mrityunjaya mantra regularly.' },
    { q: 'Does Kala Sarpa Dosha always give bad results?', a: 'No. Many famous scientists, politicians and artists have Kala Sarpa Dosha in their charts. The dosha can also confer sharp focus, spiritual depth and extraordinary achievements. Results depend on the type of Kala Sarpa, the planets involved and the overall chart strength.' },
  ],
  'manglik-dosha': [
    { q: 'What is Manglik Dosha?', a: 'Manglik Dosha (also called Mangal Dosha or Kuja Dosha) occurs when Mars is placed in the 1st, 4th, 7th, 8th or 12th house of the Vedic birth chart. It is traditionally believed to create challenges in marriage, including delays, conflicts or loss of spouse, though modern astrologers assess it with nuance.' },
    { q: 'How do I know if I am Manglik?', a: 'Enter your birth date, time and place in the Manglik Dosha calculator. The tool will check Mars\'s position in your Vedic birth chart across all relevant houses and tell you whether you have Manglik Dosha, its intensity (partial or full), and applicable cancellations.' },
    { q: 'Can Manglik Dosha be cancelled?', a: 'Yes. Manglik Dosha is cancelled (neutralised) in several conditions: when Mars is in its own sign (Aries, Scorpio) or exaltation (Capricorn); when benefic planets aspect Mars; when both partners are Manglik; or when certain other planetary combinations are present. The calculator checks all cancellations.' },
    { q: 'What are the remedies for Manglik Dosha?', a: 'Common remedies include marrying another Manglik, performing Kumbh Vivah (symbolic marriage to a tree or vessel), conducting Mars-specific pujas, wearing red coral (Moonga) after consulting an astrologer, chanting Hanuman Chalisa, and fasting on Tuesdays.' },
  ],
  'pitru-dosha': [
    { q: 'What is Pitru Dosha?', a: 'Pitru Dosha (ancestral affliction) is believed to arise from unsatisfied souls of deceased ancestors. In Vedic astrology, it is indicated by the Sun, Moon, Rahu or Ketu\'s affliction in the 9th house (or other specific combinations). It can cause repeated family problems, health issues and blocked progress across generations.' },
    { q: 'How to check Pitru Dosha in birth chart?', a: 'The Pitru Dosha calculator analyses your Vedic birth chart for Sun, Moon, Rahu and Ketu placements and their aspects on the 9th house (house of father and ancestors). Enter your birth details to get a complete Pitru Dosha analysis and personalised remedies.' },
    { q: 'What are the remedies for Pitru Dosha?', a: 'Key remedies include performing Pitru Tarpan (water offering) on Amavasya (new moon), conducting Shradh rites during Pitru Paksha (the 16-day ancestral period), feeding crows, Brahmins and cows, performing Pind Daan at Gaya or Kashi, and chanting Pitru Stotram.' },
  ],
  'shani-sade-sati': [
    { q: 'What is Shani Sade Sati?', a: 'Shani Sade Sati is Saturn\'s 7.5-year transit across the three signs adjacent to your natal Moon sign — the sign before, the sign of the Moon, and the sign after. It is traditionally considered a challenging period of hard work, discipline, delays and transformation, but also a time of deep learning and karmic resolution.' },
    { q: 'How do I know if I am under Sade Sati?', a: 'Enter your date of birth in the Sade Sati calculator to find your Moon sign (Chandra Rashi). The calculator then checks Saturn\'s current transit position against your Moon sign to determine if you are in Sade Sati, which phase (rising, peak or setting), and when it will end.' },
    { q: 'What are the remedies for Sade Sati?', a: 'Common remedies include chanting the Shani mantra (Om Sham Shanicharaya Namah) 108 times on Saturdays, offering mustard oil and black sesame to Shani, fasting on Saturdays, donating black items, worshipping Hanuman or Bhairav, wearing blue sapphire (Neelam) after proper consultation, and performing charitable acts.' },
  ],
};

const CALC_FAQ = {
  'moon-sign': [
    { q: 'What is Moon sign in Vedic astrology?', a: 'In Vedic (Jyotish) astrology, the Moon sign (Chandra Rashi) is the zodiac sign in which the Moon was placed at the time of your birth. Unlike Western astrology which uses the Sun sign, Vedic astrology gives primary importance to the Moon sign for personality, emotions, relationships and predictive timing (Dasha system).' },
    { q: 'How is Vedic Moon sign different from Western Sun sign?', a: 'Vedic Moon sign is calculated from the Moon\'s actual position in the sky using the sidereal zodiac (with Lahiri ayanamsha correction), while the Western Sun sign uses the tropical zodiac and is based on the Sun\'s position. Your Vedic Moon sign and Western Sun sign are almost always different.' },
    { q: 'How to calculate my Moon sign?', a: 'Enter your date, time and place of birth in the Moon Sign Calculator. The tool uses the Lahiri ayanamsha sidereal zodiac to compute the Moon\'s longitude at your birth moment and identify which of the 12 rashis (Aries/Mesha through Pisces/Meena) it falls in.' },
  ],
  'janma-nakshatra': [
    { q: 'What is Janma Nakshatra?', a: 'Janma Nakshatra is the lunar mansion (one of 27 nakshatras) in which the Moon was placed at the time of birth. Each nakshatra spans 13°20\' of the sidereal zodiac. Your Janma Nakshatra determines your birth star, Pada (quarter), ruling deity, and plays a key role in naming traditions, marriage compatibility (Nakshatra matching) and Vedic timing systems.' },
    { q: 'How to find my Janma Nakshatra?', a: 'Enter your exact date, time and place of birth in the Janma Nakshatra calculator. The tool computes the Moon\'s sidereal longitude, identifies which of the 27 nakshatras it falls in, and also tells you the Pada (1–4), ruling planet (Nakshatra lord), and nakshatra deity.' },
    { q: 'What is Nakshatra Pada?', a: 'Each Nakshatra is divided into four equal quarters called Padas (each 3°20\'). The Pada at birth determines the syllable used for naming in Hindu tradition (naming ceremony / Namakarana). For example, Ashwini Nakshatra\'s four Padas correspond to syllables Chu, Che, Cho, La.' },
  ],
  'shani-sade-sati': [
    { q: 'What is Shani Sade Sati?', a: 'Shani Sade Sati is Saturn\'s 7.5-year transit across the three signs adjacent to your natal Moon sign — the sign before, the sign of the Moon, and the sign after. It is traditionally considered a challenging period of hard work, discipline, delays and transformation, but also a time of deep learning and karmic resolution.' },
    { q: 'How do I know if I am under Sade Sati?', a: 'Enter your date of birth in the Sade Sati calculator to find your Moon sign (Chandra Rashi). The calculator then checks Saturn\'s current transit position against your Moon sign to determine if you are in Sade Sati, which phase (rising, peak or setting), and when it will end.' },
    { q: 'What is Shani Dhaiya?', a: 'Shani Dhaiya (also called Kantaka Shani or Ashtama Shani) is Saturn\'s 2.5-year transit over the 4th or 8th house from your Moon sign — a shorter but still significant Shani period that can bring challenges in home, property, career or health depending on your chart.' },
  ],
};

// ── HTML shell cache ──────────────────────────────────────────────────────────

let _shellHtml = null;
function getShellHtml() {
  if (!_shellHtml) {
    if (!fs.existsSync(REACT_SHELL)) return null;
    _shellHtml = fs.readFileSync(REACT_SHELL, 'utf8');
  }
  return _shellHtml;
}

// ── JSON-LD builders ──────────────────────────────────────────────────────────

function escapeJson(s) {
  return String(s).replace(/[\\<>&"]/g, (c) =>
    ({ '\\': '\\\\', '<': '\\u003C', '>': '\\u003E', '&': '\\u0026', '"': '\\"' }[c])
  );
}

function langPrefix(lang) {
  return lang === 'en' ? '' : `/${lang}`;
}

function buildAlternates(canonicalPath) {
  return LANG_CODES.map((l) => ({
    '@type': 'LinkRole',
    url: `${SITE_URL}${langPrefix(l)}${canonicalPath}`,
    inLanguage: l,
    linkRelationship: 'alternate',
  }));
}

function breadcrumbList(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

function webAppSchema(slug, meta, canonicalUrl, type) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: escapeJson(meta.name) + ' | Panchang.pro',
    description: escapeJson(meta.description),
    url: canonicalUrl,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    provider: {
      '@type': 'Organization',
      name: 'Panchang.pro',
      url: SITE_URL,
    },
    keywords: meta.keywords,
  };
}

function buildJsonLd(pageType, slug, lang, meta) {
  const lp = langPrefix(lang);
  const schemas = [];

  if (pageType === 'hub') {
    const url = `${SITE_URL}${lp}/astrology`;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Vedic Astrology Calculators & Dosha Checker | Panchang.pro',
      description: 'Free Vedic astrology calculators: check Kala Sarpa Dosha, Manglik Dosha, Sade Sati, Moon Sign, Nakshatra, Gemstone and more — in 11 Indian languages.',
      url,
      isPartOf: { '@type': 'WebSite', url: SITE_URL, name: 'Panchang.pro' },
    });
    schemas.push(breadcrumbList([
      { name: 'Home', url: `${SITE_URL}${lp}/` },
      { name: 'Astrology', url },
    ]));
  } else if (pageType === 'utilities') {
    const url = `${SITE_URL}${lp}/astrology/utilities`;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Vedic Astrology Utilities & Tools | Panchang.pro',
      description: 'Browse all free Vedic astrology tools: dosha calculators, birth chart calculators, gemstone recommenders, Sade Sati checker and more.',
      url,
      isPartOf: { '@type': 'WebSite', url: SITE_URL, name: 'Panchang.pro' },
    });
    schemas.push(breadcrumbList([
      { name: 'Home', url: `${SITE_URL}${lp}/` },
      { name: 'Astrology', url: `${SITE_URL}${lp}/astrology` },
      { name: 'Utilities', url },
    ]));
  } else if (pageType === 'dosha') {
    const url = `${SITE_URL}${lp}/astrology/dosha/${slug}`;
    schemas.push(webAppSchema(slug, meta, url, 'dosha'));
    schemas.push(breadcrumbList([
      { name: 'Home', url: `${SITE_URL}${lp}/` },
      { name: 'Astrology', url: `${SITE_URL}${lp}/astrology` },
      { name: 'Dosha Calculators', url: `${SITE_URL}${lp}/astrology/utilities` },
      { name: meta.name, url },
    ]));
    // FAQ schema for dosha pages — targets People Also Ask / Featured Snippets
    const doshaFaqs = DOSHA_FAQ[slug];
    if (doshaFaqs) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: doshaFaqs.map((q) => ({
          '@type': 'Question',
          name: q.q,
          acceptedAnswer: { '@type': 'Answer', text: q.a },
        })),
      });
    }
  } else if (pageType === 'calc') {
    const url = `${SITE_URL}${lp}/astrology/calc/${slug}`;
    schemas.push(webAppSchema(slug, meta, url, 'calc'));
    schemas.push(breadcrumbList([
      { name: 'Home', url: `${SITE_URL}${lp}/` },
      { name: 'Astrology', url: `${SITE_URL}${lp}/astrology` },
      { name: 'Calculators', url: `${SITE_URL}${lp}/astrology/utilities` },
      { name: meta.name, url },
    ]));
    // FAQ schema for calc pages
    const calcFaqs = CALC_FAQ[slug];
    if (calcFaqs) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: calcFaqs.map((q) => ({
          '@type': 'Question',
          name: q.q,
          acceptedAnswer: { '@type': 'Answer', text: q.a },
        })),
      });
    }
  }

  return schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n    ');
}

// ── Serve HTML shell with injected structured data ────────────────────────────

function serveShell(req, res, next, pageType, slug) {
  const html = getShellHtml();
  if (!html) return next();

  const lang = (req.params.lang || 'en').toLowerCase();

  // Pick metadata
  let meta = null;
  let title       = 'Vedic Astrology | Panchang.pro';
  let description = 'Free Vedic astrology tools — dosha calculators, birth chart analysis, Moon sign, nakshatra, Sade Sati and gemstone recommendations in 11 Indian languages.';
  let keywords    = 'vedic astrology, jyotish, astrology calculators free, dosha calculator, kala sarpa dosha check, manglik dosha calculator, sade sati check, vedic birth chart, janma kundali free, free astrology online india, astrology in hindi, astrology in telugu';
  let canonicalPath = '/astrology';

  if (pageType === 'utilities') {
    title       = 'Vedic Astrology Utilities & Calculators | Panchang.pro';
    description = 'Browse all free Vedic astrology tools: Kala Sarpa Dosha, Manglik Dosha, Sade Sati, Moon Sign, Nakshatra, Gemstone calculator and more.';
    keywords    = 'astrology utilities, free astrology tools online, dosha checker, vedic birth chart calculator, moon sign calculator, nakshatra calculator, gemstone recommendation, rudraksha calculator, sade sati calculator, manglik dosha checker, kala sarpa dosha calculator';
    canonicalPath = '/astrology/utilities';
  } else if (pageType === 'dosha' && slug) {
    meta = DOSHA_META[slug];
    if (meta) {
      title         = meta.name + ' | Panchang.pro';
      description   = meta.description;
      keywords      = meta.keywords;
      canonicalPath = `/astrology/dosha/${slug}`;
    }
  } else if (pageType === 'calc' && slug) {
    meta = CALC_META[slug];
    if (meta) {
      title         = meta.name + ' | Panchang.pro';
      description   = meta.description;
      keywords      = meta.keywords;
      canonicalPath = `/astrology/calc/${slug}`;
    }
  }

  const lp = langPrefix(lang);
  const canonicalUrl = `${SITE_URL}${lp}${canonicalPath}`;

  // Build hreflang alternates
  const hreflangs = LANG_CODES
    .map((l) => `    <link rel="alternate" hreflang="${l}" href="${SITE_URL}${langPrefix(l)}${canonicalPath}"/>`)
    .join('\n');
  const hreflangXDefault = `    <link rel="alternate" hreflang="x-default" href="${SITE_URL}${canonicalPath}"/>`;

  // Build JSON-LD
  const jsonLd = buildJsonLd(pageType, slug, lang, meta);

  const titleEncoded  = title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const descEncoded   = description.replace(/"/g, '&quot;');
  const titleOgEncoded = title.replace(/"/g, '&quot;');

  const kwEncoded = keywords.replace(/"/g, '&quot;');

  // Inject into <head> — replace existing title, description, keywords, canonical, hreflangs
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
    // Dynamic OG tag injection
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
    // Dynamic Twitter tag injection
    .replace(
      /(<meta name="twitter:title"\s+content=")[^"]*(")/,
      `$1${titleOgEncoded}$2`
    )
    .replace(
      /(<meta name="twitter:description"\s+content=")[^"]*(")/,
      `$1${descEncoded}$2`
    );

  // Replace the hreflang block (from x-default to last alternate)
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

// ── Language detection from Accept-Language header ───────────────────────────
function detectLang(req) {
  const al = req.headers['accept-language'] || '';
  const preferred = al.split(',')[0].split('-')[0].toLowerCase().trim();
  return LANG_CODES.includes(preferred) ? preferred : 'en';
}

// ── Non-lang-prefixed routes → redirect to browser-language equivalent ───────

router.get('/astrology', (req, res) => {
  res.redirect(302, '/' + detectLang(req) + '/astrology');
});

router.get('/astrology/utilities', (req, res) => {
  res.redirect(302, '/' + detectLang(req) + '/astrology/utilities');
});

router.get('/astrology/dosha/:slug', (req, res, next) => {
  const slug = (req.params.slug || '').toLowerCase();
  if (!DOSHA_SLUGS.includes(slug)) return next();
  res.redirect(302, '/' + detectLang(req) + '/astrology/dosha/' + slug);
});

router.get('/astrology/calc/:slug', (req, res, next) => {
  const slug = (req.params.slug || '').toLowerCase();
  if (!CALC_SLUGS.includes(slug)) return next();
  res.redirect(302, '/' + detectLang(req) + '/astrology/calc/' + slug);
});

// ── Language-prefixed routes → serve the React shell with injected meta ───────

router.get('/:lang/astrology', (req, res, next) => {
  if (!LANG_CODES.includes((req.params.lang || '').toLowerCase())) return next();
  serveShell(req, res, next, 'hub', null);
});

router.get('/:lang/astrology/utilities', (req, res, next) => {
  if (!LANG_CODES.includes((req.params.lang || '').toLowerCase())) return next();
  serveShell(req, res, next, 'utilities', null);
});

router.get('/:lang/astrology/dosha/:slug', (req, res, next) => {
  const lang = (req.params.lang || '').toLowerCase();
  const slug = (req.params.slug || '').toLowerCase();
  if (!LANG_CODES.includes(lang)) return next();
  if (!DOSHA_SLUGS.includes(slug)) return next();
  serveShell(req, res, next, 'dosha', slug);
});

router.get('/:lang/astrology/calc/:slug', (req, res, next) => {
  const lang = (req.params.lang || '').toLowerCase();
  const slug = (req.params.slug || '').toLowerCase();
  if (!LANG_CODES.includes(lang)) return next();
  if (!CALC_SLUGS.includes(slug)) return next();
  serveShell(req, res, next, 'calc', slug);
});

router.DOSHA_SLUGS = DOSHA_SLUGS;
router.CALC_SLUGS  = CALC_SLUGS;
module.exports = router;
