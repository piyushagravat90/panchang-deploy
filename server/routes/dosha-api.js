'use strict';
const express = require('express');
const router = express.Router();
const { getBirthChart } = require('../lib/ephemeris');

const NAKSHATRA_NAMES = [
  'Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra',
  'Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni',
  'Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha',
  'Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha',
  'Purva Bhadrapada','Uttara Bhadrapada','Revati',
];

// Ganda Moola nakshatra indices (0-based)
const GANDA_MOOLA_IDX = [0, 8, 9, 17, 18, 26]; // Ashwini,Ashlesha,Magha,Jyeshtha,Moola,Revati

// Kala Sarpa type names keyed by Rahu's rashi (0-11)
const KS_TYPES = ['Ananta','Kulika','Vasuki','Shankhapala','Padma','Mahapadma',
                  'Takshaka','Karkotak','Shankhanaad','Patak','Vishakata','Seshanaga'];

function buildPlanetMap(positions) {
  const map = {};
  for (const [id, [sign, degree]] of positions) {
    map[id] = { sign, degree };
  }
  return map;
}

function getHouse(planetSign, lagnaSign) {
  return ((planetSign - lagnaSign + 12) % 12) + 1;
}

function conjunct(p1, p2) {
  return p1 && p2 && p1.sign === p2.sign;
}

function ordinal(n) {
  const s = ['th','st','nd','rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

function checkKalaSarpa(pm) {
  const rahu = pm[7];
  const ketu = pm[8];
  if (!rahu || !ketu) return false;
  const classicalIds = [0, 1, 2, 3, 4, 5, 6];
  const rahuSign = rahu.sign;
  return classicalIds.every(id => {
    const p = pm[id];
    if (!p) return false;
    const dist = (p.sign - rahuSign + 12) % 12;
    return dist > 0 && dist < 6;
  });
}

/**
 * Core dosha calculations.
 * Returns an object keyed by camelCase dosha name — matching what doshaResultHtml() expects.
 */
function getDoshaDetails(positions, moonSid, nakshatraIdx) {
  const pm = buildPlanetMap(positions);
  const lagna   = pm['L'];
  const lagnaSign = lagna ? lagna.sign : 0;

  const mars    = pm[2];
  const sun     = pm[0];
  const moon    = pm[1];
  const mercury = pm[3];
  const jupiter = pm[4];
  const venus   = pm[5];
  const saturn  = pm[6];
  const rahu    = pm[7];
  const ketu    = pm[8];

  // ── 1. Mangal Dosha (Kuja Dosha) ─────────────────────────────────────────
  // Classical rule: Mars in houses 1,2,4,7,8,12 from Lagna, Moon, OR Venus
  const MANGAL_HOUSES = [1, 2, 4, 7, 8, 12];
  let hasMangal = false;
  let marsHouseL = null, marsHouseM = null, marsHouseV = null;
  const exIndices = [];

  if (mars) {
    marsHouseL = getHouse(mars.sign, lagnaSign);
    marsHouseM = moon   ? getHouse(mars.sign, moon.sign)   : null;
    marsHouseV = venus  ? getHouse(mars.sign, venus.sign)  : null;

    const fromLagna  = MANGAL_HOUSES.includes(marsHouseL);
    const fromMoon   = marsHouseM !== null && MANGAL_HOUSES.includes(marsHouseM);
    const fromVenus  = marsHouseV !== null && MANGAL_HOUSES.includes(marsHouseV);
    hasMangal = fromLagna || fromMoon || fromVenus;

    if (hasMangal) {
      // Exception 1: Mars in its own sign (Aries=0, Scorpio=7) or exaltation (Capricorn=9)
      if ([0, 7, 9].includes(mars.sign)) exIndices.push(1);
      // Exception 2: Lagna is Aries or Scorpio (Mars-ruled ascendant)
      if ([0, 7].includes(lagnaSign)) exIndices.push(2);
      // Exception 3: Mars in 1st house conjunct with the Lagna itself — Aries/Scorpio lagna
      if (marsHouseL === 1 && [0, 7].includes(lagnaSign)) exIndices.push(3);
      // Exception 4: Mars conjunct or aspected by Jupiter (benefic protection)
      if (conjunct(mars, jupiter)) exIndices.push(4);
      // Exception 5: Moon is in Aries or Scorpio (Mars sign) — mitigates
      if (moon && [0, 7].includes(moon.sign)) exIndices.push(5);
    }
  }

  const mangalSources = [];
  if (mars) {
    if (MANGAL_HOUSES.includes(marsHouseL))  mangalSources.push(`house ${marsHouseL} from Lagna`);
    if (marsHouseM !== null && MANGAL_HOUSES.includes(marsHouseM)) mangalSources.push(`house ${marsHouseM} from Moon`);
    if (marsHouseV !== null && MANGAL_HOUSES.includes(marsHouseV)) mangalSources.push(`house ${marsHouseV} from Venus`);
  }

  const manglik = {
    hasDosha: hasMangal,
    hasExceptions: exIndices.length > 0,
    exceptionIndices: exIndices,
    marsHouseFromLagna: marsHouseL,
    marsHouseFromMoon:  marsHouseM,
    marsHouseFromVenus: marsHouseV,
    message: mars
      ? (hasMangal
          ? `Mars is in ${mangalSources.join(', ')} — Manglik Dosha is present.` +
            (exIndices.length ? ' (Exceptions apply — dosha may be mitigated.)' : '')
          : `Mars is in house ${marsHouseL} from Lagna, house ${marsHouseM||'?'} from Moon — no Manglik Dosha.`)
      : 'Mars position could not be determined.',
  };

  // ── 2. Kala Sarpa Dosha ──────────────────────────────────────────────────
  const hasKS = checkKalaSarpa(pm);
  const ksRahuHouse = (rahu && hasKS) ? getHouse(rahu.sign, lagnaSign) : null;
  const ksType = (rahu && hasKS) ? (KS_TYPES[rahu.sign] || 'Ananta') : null;
  const kalaSarpa = {
    hasDosha: hasKS,
    hasExceptions: false,
    type: ksType,
    rahuHouse: ksRahuHouse,
    message: hasKS
      ? `All planets are hemmed between Rahu and Ketu — ${ksType} Kala Sarpa Dosha (Rahu in house ${ksRahuHouse} from Lagna).`
      : 'Planets are not all hemmed between Rahu and Ketu — no Kala Sarpa Dosha.',
  };

  // ── 3. Pitru Dosha ───────────────────────────────────────────────────────
  // Sun conjunct Rahu/Ketu, or Saturn in 9th, or afflicted 9th house
  const condIndices = [];
  if (sun && conjunct(sun, rahu))  condIndices.push(1);
  if (sun && conjunct(sun, ketu))  condIndices.push(2);
  if (saturn && getHouse(saturn.sign, lagnaSign) === 9)  condIndices.push(3);
  if (rahu   && getHouse(rahu.sign,   lagnaSign) === 9)  condIndices.push(4);
  if (ketu   && getHouse(ketu.sign,   lagnaSign) === 9)  condIndices.push(5);
  const hasPitru = condIndices.length > 0;
  const pitru = {
    hasDosha: hasPitru,
    hasExceptions: false,
    conditionIndices: condIndices,
    message: hasPitru
      ? `${condIndices.length} Pitru Dosha condition(s) found in the chart (affliction to Sun / 9th house).`
      : 'No Pitru Dosha conditions found in the chart.',
  };

  // ── 4. Guru Chandala Dosha ───────────────────────────────────────────────
  const hasGC = jupiter && (conjunct(jupiter, rahu) || conjunct(jupiter, ketu));
  const gcWith = hasGC ? (conjunct(jupiter, rahu) ? 'Rahu' : 'Ketu') : null;
  // Jupiter stronger if it has more degrees (simplified)
  const jupStronger = hasGC && jupiter && jupiter.degree > 20;
  const guruChandala = {
    hasDosha: hasGC,
    hasExceptions: jupStronger ? true : false,
    exceptionIndices: jupStronger ? [1] : [],
    conjunctWith: gcWith,
    jupiterIsStronger: jupStronger,
    message: hasGC
      ? `Jupiter is conjunct with ${gcWith} — Guru Chandala Dosha present.` +
        (jupStronger ? ' Jupiter is stronger, effects may be mitigated.' : '')
      : 'Jupiter is not conjunct with Rahu or Ketu — no Guru Chandala Dosha.',
  };

  // ── 5. Kalathra Dosha ───────────────────────────────────────────────────
  // 7th house afflicted by Mars, Saturn, Rahu, or Ketu
  const seventhSign = (lagnaSign + 6) % 12;
  const kalaAff = [mars, saturn, rahu, ketu].filter(p => p && p.sign === seventhSign);
  const hasKalathra = kalaAff.length > 0;
  const kalathra = {
    hasDosha: hasKalathra,
    hasExceptions: false,
    message: hasKalathra
      ? `The 7th house is occupied by malefic planet(s) — Kalathra Dosha present.`
      : 'The 7th house is not afflicted by major malefics — no Kalathra Dosha.',
  };

  // ── 6. Ganda Moola Dosha ────────────────────────────────────────────────
  const nak = typeof nakshatraIdx === 'number' ? nakshatraIdx : Math.floor((moonSid || 0) / (360 / 27));
  const hasGM = GANDA_MOOLA_IDX.includes(nak);
  const gandaMoola = {
    hasDosha: hasGM,
    hasExceptions: false,
    nakshatraIdx: nak,
    message: hasGM
      ? `Moon is placed in ${NAKSHATRA_NAMES[nak] || 'a'} nakshatra — Ganda Moola Dosha present.`
      : `Moon is in ${NAKSHATRA_NAMES[nak] || 'a'} nakshatra — not a Ganda Moola nakshatra.`,
  };

  // ── 7. Ghata Dosha ──────────────────────────────────────────────────────
  // Mars and Saturn in the same sign
  const hasGhata = mars && saturn && conjunct(mars, saturn);
  const ghata = {
    hasDosha: hasGhata,
    hasExceptions: false,
    message: hasGhata
      ? 'Mars and Saturn are conjunct in the same sign — Ghata Dosha present.'
      : 'Mars and Saturn are not conjunct — no Ghata Dosha.',
  };

  // ── 8. Shrapit Dosha ─────────────────────────────────────────────────────
  // Saturn and Rahu conjunct
  const hasShrapit = saturn && rahu && conjunct(saturn, rahu);
  const shrapit = {
    hasDosha: hasShrapit,
    hasExceptions: false,
    message: hasShrapit
      ? 'Saturn and Rahu are conjunct — Shrapit Dosha present.'
      : 'Saturn and Rahu are not conjunct — no Shrapit Dosha.',
  };

  return { manglik, kalaSarpa, pitru, guruChandala, kalathra, gandaMoola, ghata, shrapit };
}

router.post('/check', (req, res) => {
  try {
    const { year, month, day, hour, min, lat, lng, tz, ayanamsa } = req.body;
    if (!year || !month || !day) return res.status(400).json({ error: 'year, month, day required' });

    const y    = parseInt(year);
    const mo   = parseInt(month);
    const d    = parseInt(day);
    const h    = parseInt(hour) || 0;
    const mi   = parseInt(min)  || 0;
    const la   = parseFloat(lat) || 20.5937;
    const ln   = parseFloat(lng) || 78.9629;
    const tz_  = parseFloat(tz)  || 5.5;
    const ayan = (ayanamsa || 'lahiri');

    const chart = getBirthChart(y, mo, d, h, mi, tz_, la, ln, ayan);

    const moonSid       = chart.moonLongitude;
    const nakshatraIdx  = Math.floor(moonSid / (360 / 27));
    const nakshatraName = NAKSHATRA_NAMES[nakshatraIdx] || 'Unknown';
    const nakshatraPada = Math.floor((moonSid % (360 / 27)) / (360 / 108)) + 1;

    const doshas = getDoshaDetails(chart.positions, moonSid, nakshatraIdx);

    res.json({
      chart:         chart.display,
      ayanamsha:     chart.ayanamsha,
      ayanamsaKey:   chart.ayanamsaKey,
      ayanamsaLabel: chart.ayanamsaLabel,
      nakshatra:     nakshatraName,
      nakshatraIdx,
      nakshatraPada,
      doshas,
    });
  } catch (err) {
    console.error('[dosha-api]', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
