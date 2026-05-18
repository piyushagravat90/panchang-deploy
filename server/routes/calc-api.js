'use strict';
const express = require('express');
const router  = express.Router();
const { getBirthChart, julianDay, lahiriAyanamsha } = require('../lib/ephemeris');

// ── Saturn sidereal sign at JDE (0=Aries … 11=Pisces) ────────────────────────
// Uses the same Keplerian elements as ephemeris.js (Meeus Table 31.a)
function saturnSignAtJde(jde) {
  const T     = (jde - 2451545.0) / 36525;
  const norm  = (a) => ((a % 360) + 360) % 360;
  const toRad = (d) => d * Math.PI / 180;
  const toDeg = (r) => r * 180 / Math.PI;

  // Saturn heliocentric
  const Ls = norm(50.077444  + 1222.1138488 * T);
  const ws = norm(93.056787  + 1.9637613    * T);
  const es = 0.05550825 - 0.000346641 * T;
  const Ms = norm(Ls - ws);
  const Msr = toRad(Ms);
  const Cs = (2*es - es*es*es/4)*Math.sin(Msr) + 1.25*es*es*Math.sin(2*Msr) + (13/12)*es*es*es*Math.sin(3*Msr);
  const satH = norm(Ls + toDeg(Cs));
  const rs   = 9.554909596 * (1 - es * Math.cos(Msr));

  // Earth heliocentric
  const Le = norm(100.464435 + 36000.7698278 * T);
  const we = norm(102.937348 + 0.3225557     * T);
  const ee = 0.01670862 - 0.000042037 * T;
  const Me = norm(Le - we);
  const Mer = toRad(Me);
  const Ce = (2*ee - ee*ee*ee/4)*Math.sin(Mer) + 1.25*ee*ee*Math.sin(2*Mer);
  const earthH = norm(Le + toDeg(Ce) + 180);
  const re = 1.000001018 * (1 - ee * Math.cos(Mer));

  // Geocentric → sidereal
  const dp  = toRad(satH - earthH);
  const geo = norm(toDeg(Math.atan2(rs*Math.sin(dp), rs*Math.cos(dp)-re)) + earthH);
  const sid = norm(geo - lahiriAyanamsha(jde));
  return Math.floor(sid / 30);
}

// ── JDE → "Mon YYYY" string ───────────────────────────────────────────────────
function jdeToMonthYear(jde) {
  const z = Math.floor(jde + 0.5);
  let A = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    A = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const month = E < 14 ? E - 1 : E - 13;
  const year  = month > 2 ? C - 4716 : C - 4715;
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return MONTHS[month - 1] + ' ' + year;
}

// ── Binary-search entry/exit dates for Saturn in a given sign ────────────────
function saturnSignSpan(targetSign, todayJde) {
  const inTarget = (j) => saturnSignAtJde(j) === targetSign;
  const STEP = 20;   // days per step in initial bracketing
  const MAX  = 11000; // scan up to ~30 years (covers Saturn's full orbit)

  function binaryEntry(lo, hi) {
    // lo: NOT in target, hi: IS in target → find crossing
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (inTarget(mid)) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  function binaryExit(lo, hi) {
    // lo: IS in target, hi: NOT in target → find crossing
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (inTarget(mid)) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  if (inTarget(todayJde)) {
    // Find entry by scanning backwards
    let entryJde = todayJde - MAX;
    for (let d = STEP; d <= MAX; d += STEP) {
      if (!inTarget(todayJde - d)) {
        entryJde = binaryEntry(todayJde - d, todayJde - d + STEP);
        break;
      }
    }
    // Find exit by scanning forwards
    let exitJde = todayJde + MAX;
    for (let d = STEP; d <= MAX; d += STEP) {
      if (!inTarget(todayJde + d)) {
        exitJde = binaryExit(todayJde + d - STEP, todayJde + d);
        break;
      }
    }
    return { entryJde, exitJde };
  }

  // Not currently in sign — find NEAREST span (past or future)
  // Scan backwards to find most recent past span
  let pastEntry = null, pastExit = null;
  for (let d = STEP; d <= MAX; d += STEP) {
    if (inTarget(todayJde - d)) {
      pastExit = binaryExit(todayJde - d, todayJde - d + STEP);
      let pe = pastExit - MAX;
      for (let d2 = STEP; d2 <= MAX; d2 += STEP) {
        if (!inTarget(pastExit - d2)) {
          pe = binaryEntry(pastExit - d2, pastExit - d2 + STEP);
          break;
        }
      }
      pastEntry = pe;
      break;
    }
  }

  // Scan forwards to find next future span
  let futEntry = null, futExit = null;
  for (let d = STEP; d <= MAX; d += STEP) {
    if (inTarget(todayJde + d) && futEntry === null) {
      futEntry = binaryEntry(todayJde + d - STEP, todayJde + d);
    } else if (futEntry !== null && !inTarget(todayJde + d)) {
      futExit = binaryExit(todayJde + d - STEP, todayJde + d);
      break;
    }
  }

  // Return whichever span is closest to today
  const pastDist = pastExit  !== null ? todayJde - pastExit  : Infinity;
  const futDist  = futEntry  !== null ? futEntry  - todayJde : Infinity;
  if (futDist <= pastDist) {
    return { entryJde: futEntry, exitJde: futExit };
  }
  return { entryJde: pastEntry, exitJde: pastExit };
}

// ── Phase definitions relative to natal Moon sign ─────────────────────────────
const PHASE_DEFS = [
  { key: 'rising',  offset: 11, label: 'Rising (1st Phase)',   type: 'sade-sati' },
  { key: 'peak',    offset:  0, label: 'Peak (2nd Phase)',     type: 'sade-sati' },
  { key: 'setting', offset:  1, label: 'Setting (3rd Phase)',  type: 'sade-sati' },
  { key: 'kantaka', offset:  3, label: 'Kantaka Shani (4th)',  type: 'dhaiya'    },
  { key: 'ashtama', offset:  7, label: 'Ashtama Shani (8th)',  type: 'dhaiya'    },
];

router.post('/check', (req, res) => {
  try {
    const { year, month, day, hour, min, lat, lng, tz, ayanamsa } = req.body;
    if (!year || !month || !day) return res.status(400).json({ error: 'year, month, day required' });

    const y    = parseInt(year);
    const mo   = parseInt(month);
    const d    = parseInt(day);
    const h    = parseInt(hour)  || 0;
    const mi   = parseInt(min)   || 0;
    const la   = parseFloat(lat) || 20.5937;
    const ln   = parseFloat(lng) || 78.9629;
    const tz_  = parseFloat(tz)  || 5.5;
    const ayan = (ayanamsa || 'lahiri');

    const chart = getBirthChart(y, mo, d, h, mi, tz_, la, ln, ayan);

    const moonLong      = chart.moonLongitude;
    const nakshatraIdx  = Math.floor(moonLong / (360 / 27));
    const nakshatraPada = Math.floor((moonLong % (360 / 27)) / (360 / 108)) + 1;
    const moonSign      = chart.display.moon.sign;

    // Current Saturn position (today at noon UTC)
    const now = new Date();
    const todayJde = julianDay(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), 12);
    const curChart = getBirthChart(
      now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
      12, 0, 0, la, ln
    );
    const currentSaturnSign   = curChart.display.saturn.sign;
    const currentSaturnDeg    = curChart.display.saturn.degree;
    const currentSaturnSignNm = curChart.display.saturn.signName;

    // Compute Saturn phase timeline for each of the 5 relevant phases
    const satPhases = PHASE_DEFS.map((def) => {
      const targetSign = ((moonSign + def.offset) % 12 + 12) % 12;
      const span = saturnSignSpan(targetSign, todayJde);
      const isPast    = span.exitJde  !== null && span.exitJde  < todayJde;
      const isFuture  = span.entryJde !== null && span.entryJde > todayJde;
      const isCurrent = !isPast && !isFuture;
      return {
        key:        def.key,
        label:      def.label,
        type:       def.type,
        sign:       targetSign,
        isCurrent,
        isPast,
        isFuture,
        entryDate:  span.entryJde ? jdeToMonthYear(span.entryJde) : null,
        exitDate:   span.exitJde  ? jdeToMonthYear(span.exitJde)  : null,
      };
    });

    res.json({
      chart:                chart.display,
      ayanamsha:            chart.ayanamsha,
      ayanamsaKey:          chart.ayanamsaKey,
      ayanamsaLabel:        chart.ayanamsaLabel,
      moonLongitude:        moonLong,
      nakshatraIdx,
      nakshatraPada,
      currentSaturnSign,
      currentSaturnDeg,
      currentSaturnSignNm,
      satPhases,
    });
  } catch (err) {
    console.error('[calc-api]', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
