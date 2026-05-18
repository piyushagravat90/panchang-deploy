/**
 * Pure-JavaScript Vedic Astrology Ephemeris
 * Planetary positions accurate to ~1-2° (sufficient for rashi/house determination).
 * Moon accurate to ~0.5° (sufficient for nakshatra).
 * Based on Jean Meeus "Astronomical Algorithms" (2nd ed.).
 * Supports multiple ayanamsas: Lahiri, B.V. Raman, Krishnamurti (KP), Tropical.
 */

'use strict';

function toRad(d) { return d * Math.PI / 180; }
function toDeg(r) { return r * 180 / Math.PI; }
function norm(a) { return ((a % 360) + 360) % 360; }

/** Julian Day Number from Gregorian date + UTC hour (decimal) */
function julianDay(year, month, day, utcHour) {
  let y = year, m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + utcHour / 24 + B - 1524.5;
}

/** Julian centuries from J2000.0 */
function julCent(jde) { return (jde - 2451545.0) / 36525; }

// ── Ayanamsa functions ────────────────────────────────────────────────────────

/** Lahiri / Chitra Paksha ayanamsha (degrees) — Indian government standard */
function lahiriAyanamsha(jde) {
  const T = julCent(jde);
  return 23.853 - 0.0000296 * (jde - 2451545.0) + 0.013969 * T * 36525 / 365.25;
}

/**
 * B.V. Raman ayanamsha — Raman's own system, offset ~0.8833° less than Lahiri.
 * At J2000.0 ≈ 22.9675°
 */
function ramanAyanamsha(jde) {
  return lahiriAyanamsha(jde) - 0.8833;
}

/**
 * Krishnamurti (KP) ayanamsha — close to Lahiri with slight offset.
 * At J2000.0 ≈ 23.8636°, offset +0.1706° from Lahiri.
 */
function kpAyanamsha(jde) {
  return lahiriAyanamsha(jde) + 0.1706;
}

/** Tropical zodiac — zero ayanamsha (Western zodiac, no precession subtracted) */
function tropicalAyanamsha() {
  return 0;
}

const AYANAMSA_FN = {
  lahiri:   lahiriAyanamsha,
  raman:    ramanAyanamsha,
  kp:       kpAyanamsha,
  tropical: tropicalAyanamsha,
};

const AYANAMSA_LABELS = {
  lahiri:   'Lahiri / Chitra Paksha',
  raman:    'B.V. Raman',
  kp:       'Krishnamurti (KP)',
  tropical: 'Tropical (Western)',
};

// ── Planetary position functions ──────────────────────────────────────────────

function sunLongitude(jde) {
  const T = julCent(jde);
  const L0 = norm(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M  = norm(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mr = toRad(M);
  const C  = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr)
           + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
           +  0.000289 * Math.sin(3 * Mr);
  const sunLong = norm(L0 + C);
  const R = 1.000001018 * (1 - 0.01670862 * Math.cos(Mr) - 0.000139 * Math.cos(2 * Mr));
  return { longitude: sunLong, R };
}

function moonLongitude(jde) {
  const T  = julCent(jde);
  const Lp = norm(218.3164477 + 481267.88123421 * T);
  const D  = norm(297.8501921 + 445267.1114034  * T);
  const M  = norm(357.5291092 + 35999.0502909   * T);
  const Mp = norm(134.9633964 + 477198.8675055  * T);
  const F  = norm(93.272095   + 483202.0175233  * T);

  const dL = 6.288774  * Math.sin(toRad(Mp))
           + 1.274027  * Math.sin(toRad(2*D - Mp))
           + 0.658314  * Math.sin(toRad(2*D))
           + 0.213618  * Math.sin(toRad(2*Mp))
           - 0.185116  * Math.sin(toRad(M))
           - 0.114332  * Math.sin(toRad(2*F))
           + 0.058793  * Math.sin(toRad(2*D - 2*Mp))
           + 0.057066  * Math.sin(toRad(2*D - M - Mp))
           + 0.053322  * Math.sin(toRad(2*D + Mp))
           + 0.045758  * Math.sin(toRad(2*D - M))
           - 0.040923  * Math.sin(toRad(M - Mp))
           - 0.034720  * Math.sin(toRad(D))
           - 0.030383  * Math.sin(toRad(M + Mp))
           + 0.015327  * Math.sin(toRad(2*D - 2*F))
           + 0.010980  * Math.sin(toRad(Mp - 2*F))
           + 0.010675  * Math.sin(toRad(4*D - Mp))
           + 0.010034  * Math.sin(toRad(3*Mp))
           + 0.008548  * Math.sin(toRad(4*D - 2*Mp))
           - 0.007888  * Math.sin(toRad(2*D + M - Mp))
           - 0.006766  * Math.sin(toRad(2*D + M))
           - 0.005163  * Math.sin(toRad(D + Mp))
           + 0.004987  * Math.sin(toRad(D + M))
           + 0.004036  * Math.sin(toRad(2*D - M + Mp))
           + 0.003994  * Math.sin(toRad(2*D + 2*Mp))
           + 0.003861  * Math.sin(toRad(4*D))
           + 0.003665  * Math.sin(toRad(2*D - 3*Mp));

  return norm(Lp + dL);
}

/** Rahu (mean ascending node) longitude */
function rahuLongitude(jde) {
  const T = julCent(jde);
  return norm(125.0445479
    - 1934.1362608 * T
    + 0.0020754 * T * T
    + T * T * T / 467441);
}

/**
 * Keplerian orbital elements (Meeus Table 31.a, J2000.0 + linear rates)
 * Returns heliocentric ecliptic longitude (tropical) and radius vector.
 */
function keplerLong(jde, L0, dL, w0, dw, e0, de) {
  const T  = julCent(jde);
  const L  = norm(L0 + dL * T);
  const w  = norm(w0 + dw * T);
  const e  = e0 + de * T;
  const M  = norm(L - w);
  const Mr = toRad(M);
  const C  = (2 * e - 0.25 * e * e * e) * Math.sin(Mr)
           + 1.25 * e * e * Math.sin(2 * Mr)
           + (13 / 12) * e * e * e * Math.sin(3 * Mr);
  return { hlong: norm(L + toDeg(C)), M, e };
}

/**
 * Geocentric ecliptic longitude of a planet from its heliocentric position
 * and Earth's heliocentric position. (Simplified: uses ecliptic plane only.)
 */
function geoLong(phlong, pr, ehlong, er) {
  const dp = toRad(phlong - ehlong);
  return norm(toDeg(Math.atan2(pr * Math.sin(dp), pr * Math.cos(dp) - er)) + ehlong);
}

/** Earth's heliocentric longitude and radius */
function earthPosition(jde) {
  const { hlong, M, e } = keplerLong(jde,
    100.464435, 36000.7698278,
    102.937348, 0.3225557,
    0.01670862, -0.000042037);
  const Mr = toRad(M);
  const R = 1.000001018 * (1 - e * Math.cos(Mr));
  return { hlong, R };
}

function mercuryLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    252.250906, 149472.6746358,
    77.456119,  0.1588643,
    0.20563175, 0.000020407);
  const Mr = toRad(M);
  const r = 0.387098310 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

function venusLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    181.979801, 58517.8156760,
    131.563707, 0.0048646,
    0.00677188, -0.000047766);
  const Mr = toRad(M);
  const r = 0.723329820 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

function marsLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    355.433275, 19140.2993313,
    336.060234, 0.4438898,
    0.09340062, 0.000090483);
  const Mr = toRad(M);
  const r = 1.523679342 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

function jupiterLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    34.351519, 3034.9056606,
    14.331309, 1.6096655,
    0.04849485, 0.000163244);
  const Mr = toRad(M);
  const r = 5.202603191 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

function saturnLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    50.077444, 1222.1138488,
    93.056787, 1.9637613,
    0.05550825, -0.000346641);
  const Mr = toRad(M);
  const r = 9.554909596 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

/** Uranus (Meeus Table 31.a elements) */
function uranusLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    314.055005, 429.8640561,
    173.005291, 1.4864629,
    0.04629590, -0.000000027);
  const Mr = toRad(M);
  const r = 19.18171 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

/** Neptune (Meeus Table 31.a elements) */
function neptuneLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    304.348665, 219.8833092,
    48.120276,  1.4262957,
    0.00898809, 0.000006408);
  const Mr = toRad(M);
  const r = 30.07069 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

/** Pluto — simplified Keplerian (accurate to ~2-3° for 1900-2100) */
function plutoLongitude(jde) {
  const { hlong, M, e } = keplerLong(jde,
    238.958116, 145.1864489,
    224.069137, 1.1716289,
    0.24885238, 0.000006016);
  const Mr = toRad(M);
  const r = 39.544450 * (1 - e * Math.cos(Mr));
  const earth = earthPosition(jde);
  return geoLong(hlong, r, earth.hlong, earth.R);
}

/** Local Sidereal Time (degrees) */
function localSiderealTime(jde, lngDeg) {
  const T = julCent(jde);
  const gmst = 280.46061837 + 360.98564736629 * (jde - 2451545.0)
             + 0.000387933 * T * T - T * T * T / 38710000;
  return norm(gmst + lngDeg);
}

/**
 * Ascendant (Lagna) — tropical ecliptic longitude of the Eastern horizon.
 * Formula: atan2(-cos(RAMC), sin(RAMC)*cos(e) + tan(lat)*sin(e)) gives the
 * Descendant; Ascendant = Descendant + 180°.
 */
function ascendant(jde, latDeg, lngDeg) {
  const RAMC = localSiderealTime(jde, lngDeg);
  const e    = 23.439291111 - 0.013004167 * julCent(jde);
  const y    = -Math.cos(toRad(RAMC));
  const x    = Math.sin(toRad(RAMC)) * Math.cos(toRad(e))
             + Math.tan(toRad(latDeg)) * Math.sin(toRad(e));
  return norm(toDeg(Math.atan2(y, x)) + 180);
}

/** Longitude → rashi index (0=Aries…11=Pisces) and degree within rashi */
function toRashi(longitude) {
  const s = norm(longitude);
  return { sign: Math.floor(s / 30), degree: s % 30 };
}

/**
 * Compute all planetary positions for a birth event.
 * @param {number} year  @param {number} month  @param {number} day
 * @param {number} hour  @param {number} min
 * @param {number} tzOffsetHours  @param {number} latDeg  @param {number} lngDeg
 * @param {string} [ayanamsaKey='lahiri'] — 'lahiri' | 'raman' | 'kp' | 'tropical'
 */
function getBirthChart(year, month, day, hour, min, tzOffsetHours, latDeg, lngDeg, ayanamsaKey) {
  const utcHour = hour + min / 60 - tzOffsetHours;
  const jde = julianDay(year, month, day, utcHour);

  const ayanFn = AYANAMSA_FN[ayanamsaKey] || lahiriAyanamsha;
  const ayan   = ayanFn(jde);

  const applyAyan = (trop) => norm(trop - ayan);

  const sunTrop  = sunLongitude(jde).longitude;
  const moonTrop = moonLongitude(jde);
  const rahuTrop = rahuLongitude(jde);
  const ketuTrop = norm(rahuTrop + 180);
  const masTrop  = marsLongitude(jde);
  const meTrop   = mercuryLongitude(jde);
  const juTrop   = jupiterLongitude(jde);
  const veTrop   = venusLongitude(jde);
  const saTrop   = saturnLongitude(jde);
  const urTrop   = uranusLongitude(jde);
  const neTrop   = neptuneLongitude(jde);
  const plTrop   = plutoLongitude(jde);
  const asTrop   = ascendant(jde, latDeg, lngDeg);

  const planets = {
    sun:     applyAyan(sunTrop),
    moon:    applyAyan(moonTrop),
    mars:    applyAyan(masTrop),
    mercury: applyAyan(meTrop),
    jupiter: applyAyan(juTrop),
    venus:   applyAyan(veTrop),
    saturn:  applyAyan(saTrop),
    rahu:    applyAyan(rahuTrop),
    ketu:    applyAyan(ketuTrop),
    uranus:  applyAyan(urTrop),
    neptune: applyAyan(neTrop),
    pluto:   applyAyan(plTrop),
    lagna:   applyAyan(asTrop),
  };

  const toPos = (long) => { const r = toRashi(long); return [r.sign, r.degree]; };
  const positions = [
    ['L', toPos(planets.lagna)],
    [0,   toPos(planets.sun)],
    [1,   toPos(planets.moon)],
    [2,   toPos(planets.mars)],
    [3,   toPos(planets.mercury)],
    [4,   toPos(planets.jupiter)],
    [5,   toPos(planets.venus)],
    [6,   toPos(planets.saturn)],
    [7,   toPos(planets.rahu)],
    [8,   toPos(planets.ketu)],
  ];

  const PLANET_NAMES = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
  const SIGN_NAMES   = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo',
                        'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const SIGNS_SHORT  = ['Ar','Ta','Ge','Ca','Le','Vi','Li','Sc','Sg','Cp','Aq','Pi'];

  const display = {};
  const order = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu','lagna'];
  order.forEach((key, i) => {
    const r = toRashi(planets[key]);
    const nameIdx = i < 9 ? i : -1;
    display[key] = {
      longitude: planets[key],
      sign:      r.sign,
      degree:    r.degree,
      signName:  SIGN_NAMES[r.sign],
      signShort: SIGNS_SHORT[r.sign],
      name:      nameIdx >= 0 ? PLANET_NAMES[nameIdx] : 'Lagna',
    };
  });

  // Outer planets (optional display)
  ['uranus','neptune','pluto'].forEach(key => {
    const r = toRashi(planets[key]);
    display[key] = {
      longitude: planets[key],
      sign:      r.sign,
      degree:    r.degree,
      signName:  SIGN_NAMES[r.sign],
      signShort: SIGNS_SHORT[r.sign],
      name:      key.charAt(0).toUpperCase() + key.slice(1),
    };
  });

  return {
    positions,
    display,
    moonLongitude: planets.moon,
    ayanamsha:     ayan,
    ayanamsaKey:   ayanamsaKey || 'lahiri',
    ayanamsaLabel: AYANAMSA_LABELS[ayanamsaKey] || AYANAMSA_LABELS.lahiri,
    jde,
  };
}

module.exports = { getBirthChart, lahiriAyanamsha, julianDay, AYANAMSA_LABELS };
