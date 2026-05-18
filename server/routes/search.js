'use strict';
const express = require('express');
const { query } = require('../db');
const router = express.Router();

const STATIC_PAGES = [
  { title: "Today's Panchang", excerpt: 'View today\'s Hindu Panchang with Tithi, Nakshatra, Yoga, Karana, Sunrise, Sunset and more.', url: '/', type: 'page' },
  { title: 'Monthly Calendar', excerpt: 'Hindu monthly calendar with festivals, Tithi, Nakshatra and Panchang details for every day.', url: '/calendar', type: 'page' },
  { title: 'Choghadiya Muhurat', excerpt: 'Auspicious Choghadiya time periods for day and night based on Hindu Panchang.', url: '/muhurta/choghadiya', type: 'page' },
  { title: 'Shubh Hora', excerpt: 'Planetary hours (Hora) for selecting the best time for important activities.', url: '/muhurta/hora', type: 'page' },
  { title: 'Rahu Kalam', excerpt: 'Inauspicious Rahu Kalam timings today. Avoid starting new work during Rahu Kalam.', url: '/muhurta/rahu-kalam', type: 'page' },
  { title: 'Gowri Panchangam', excerpt: 'Daily Gowri Panchangam timings for auspicious activities in Tamil tradition.', url: '/muhurta/gowri-panchangam', type: 'page' },
  { title: 'Jain Pachchakkhaan', excerpt: 'Daily Jain Pachchakkhaan vow timings for Pratikraman and Swadhyay.', url: '/muhurta/jain-pachchakkhaan', type: 'page' },
  { title: 'Panchaka Rahita Muhurat', excerpt: 'Auspicious Muhurat free from Panchaka dosha for important ceremonies.', url: '/muhurta/panchaka-rahita', type: 'page' },
  { title: 'Udaya Lagna', excerpt: 'Daily Udaya Lagna (rising sign) timings for auspicious planning.', url: '/muhurta/udaya-lagna', type: 'page' },
  { title: 'Pancha Pakshi', excerpt: 'Pancha Pakshi (Five Bird) system for selecting auspicious activities.', url: '/muhurta/pancha-pakshi', type: 'page' },
  { title: 'Vivah Muhurat', excerpt: 'Auspicious Hindu wedding dates and marriage Muhurat for the year.', url: '/muhurta/vivah-muhurat', type: 'page' },
  { title: 'Griha Pravesh Muhurat', excerpt: 'Auspicious house warming (Griha Pravesh) dates and timings.', url: '/muhurta/griha-pravesh', type: 'page' },
  { title: 'Vehicle Purchase Muhurat', excerpt: 'Best auspicious dates for purchasing a new vehicle according to Hindu calendar.', url: '/muhurta/vehicle-purchase', type: 'page' },
  { title: 'Property Purchase Muhurat', excerpt: 'Shubh Muhurat for buying property or land according to Hindu Panchang.', url: '/muhurta/property-purchase', type: 'page' },
  { title: 'Hindu Festivals', excerpt: 'List of all Hindu festivals, Ekadashi, Purnima, Amavasya, Navratri and more.', url: '/festivals', type: 'page' },
  { title: 'Planetary Positions', excerpt: 'Current positions of all planets (Navagraha) in the zodiac — live Vedic astrology data.', url: '/planets', type: 'page' },
  { title: 'Astrology Hub', excerpt: 'Vedic astrology tools including Dosha calculators and birth chart utilities.', url: '/astrology', type: 'page' },
  { title: 'Astrology Utilities', excerpt: 'Moon Sign, Sun Sign, Nakshatra, Rudraksh, Gemstone and Shani Sade Sati calculators.', url: '/astrology/utilities', type: 'page' },
  { title: 'Kala Sarpa Dosha', excerpt: 'Check Kala Sarpa Dosha in your birth chart and its effects and remedies.', url: '/astrology/dosha/kala-sarpa-dosha', type: 'page' },
  { title: 'Manglik Dosha (Mangal Dosha)', excerpt: 'Manglik Dosha analysis, effects on marriage and remedies.', url: '/astrology/dosha/manglik-dosha', type: 'page' },
  { title: 'Pitru Dosha', excerpt: 'Pitru Dosha in horoscope: causes, effects and remedies for ancestral karma.', url: '/astrology/dosha/pitru-dosha', type: 'page' },
  { title: 'Guru Chandala Dosha', excerpt: 'Guru Chandala Dosha: effects when Jupiter conjuncts Rahu or Ketu.', url: '/astrology/dosha/guru-chandala-dosha', type: 'page' },
  { title: 'Kalathra Dosha', excerpt: 'Kalathra Dosha effects on marriage and partnership in Vedic astrology.', url: '/astrology/dosha/kalathra-dosha', type: 'page' },
  { title: 'Ganda Moola Dosha', excerpt: 'Ganda Moola Nakshatra Dosha: birth remedies and effects.', url: '/astrology/dosha/ganda-moola-dosha', type: 'page' },
  { title: 'Ghata Dosha', excerpt: 'Ghata Dosha in Panchang: unfavourable combinations and their effects.', url: '/astrology/dosha/ghata-dosha', type: 'page' },
  { title: 'Shrapit Dosha', excerpt: 'Shrapit Dosha from Saturn-Rahu conjunction: effects and remedies.', url: '/astrology/dosha/shrapit-dosha', type: 'page' },
  { title: 'Moon Sign Calculator', excerpt: 'Find your Vedic Moon Sign (Rashi) based on your date of birth.', url: '/astrology/calc/moon-sign', type: 'page' },
  { title: 'Sun Sign Calculator', excerpt: 'Calculate your Vedic Sun Sign (Surya Rashi) from your birth date.', url: '/astrology/calc/sun-sign', type: 'page' },
  { title: 'Janma Nakshatra Calculator', excerpt: 'Find your birth Nakshatra (birth star) based on your date of birth.', url: '/astrology/calc/janma-nakshatra', type: 'page' },
  { title: 'Rudraksh Calculator', excerpt: 'Find the right Rudraksha bead for you based on your birth details.', url: '/astrology/calc/rudraksh-calculator', type: 'page' },
  { title: 'Gemstone Calculator', excerpt: 'Find your lucky gemstone based on your Vedic birth chart analysis.', url: '/astrology/calc/gemstone-calculator', type: 'page' },
  { title: 'Shani Sade Sati Calculator', excerpt: 'Check if you are under Shani Sade Sati and its current phase.', url: '/astrology/calc/shani-sade-sati', type: 'page' },
  { title: 'Blog', excerpt: 'Astrology, Panchang, Hindu festivals and Vedic wisdom articles.', url: '/blog', type: 'page' },
];

router.get('/', async (req, res) => {
  const raw = String(req.query.q || '').trim();
  if (!raw || raw.length < 2) return res.json({ results: [], query: raw });

  const q = raw.toLowerCase();
  const results = [];

  // 1. Static pages (instant, no DB)
  for (const page of STATIC_PAGES) {
    const haystack = `${page.title} ${page.excerpt}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: 'page',
        title: page.title,
        excerpt: page.excerpt,
        url: page.url,
      });
    }
  }

  // 2. Blog posts from DB
  try {
    const like = `%${q}%`;
    const posts = await query(
      `SELECT p.title, p.slug, p.excerpt, p.featured_image, p.published_at,
              c.name AS category_name, c.slug AS category_slug
       FROM posts p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.status = 'published'
         AND (LOWER(p.title) LIKE ? OR LOWER(p.excerpt) LIKE ? OR LOWER(p.content) LIKE ?)
       ORDER BY p.published_at DESC
       LIMIT 20`,
      [like, like, like]
    );
    for (const post of posts) {
      results.push({
        type: 'blog',
        title: post.title,
        excerpt: (post.excerpt || '').slice(0, 120),
        url: `/blog/${post.slug}`,
        image: post.featured_image || null,
        category: post.category_name || null,
        date: post.published_at ? String(post.published_at).slice(0, 10) : null,
      });
    }
  } catch (e) {
    console.error('[search] DB error:', e.message);
  }

  res.json({ results, query: raw });
});

module.exports = router;
