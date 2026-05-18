/**
 * Eclipse Pages Overlay — Solar & Lunar Eclipse  v5 (year filter)
 * Fully date-aware: countdown, past/upcoming markers, next-eclipse hero, year filter.
 * Routes: /planets/solar-eclipse  and  /planets/lunar-eclipse
 */
(function () {
  'use strict';

  var STYLE_ID = 'pp-ecl-style';
  var WRAP_CLS = 'pp-ecl-route';
  var CLS      = 'pp-ecl-inline';

  /* ─────────────────────────────────────────────────────────────────
     Eclipse data  (2024 – 2028)
     peak: ISO date-time string in IST (UTC+5:30) for countdown math
     sutakHours: hours before peak sutak begins
  ───────────────────────────────────────────────────────────────── */
  var SOLAR_ECLIPSES = [
    {
      name: 'Annular Solar Eclipse',
      date: '2 Oct 2024',
      peak: '2024-10-02T18:15:00+05:30',
      type: 'Annular',
      coverage: '93.2%',
      duration: '7 min 25 sec (annularity)',
      visibility: 'South America (Chile, Argentina), South Pacific',
      tithi: 'Amavasya (Ashvin Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'The "Ring of Fire" eclipse traced a narrow path across the southern tip of South America. Maximum annularity lasted 7 min 25 sec near Easter Island.',
    },
    {
      name: 'Partial Solar Eclipse',
      date: '29 Mar 2025',
      peak: '2025-03-29T13:47:00+05:30',
      type: 'Partial',
      coverage: '93.8%',
      duration: '~5 hrs 7 min (partial phase)',
      visibility: 'Europe, North Africa, North-West Russia, North America',
      tithi: 'Amavasya (Chaitra Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'A deep partial eclipse where up to 93.8% of the Sun\'s diameter was covered in some locations. Visible across much of Europe at sunrise.',
    },
    {
      name: 'Partial Solar Eclipse',
      date: '21 Sep 2025',
      peak: '2025-09-21T13:12:00+05:30',
      type: 'Partial',
      coverage: '85.5%',
      duration: '~4 hrs 22 min (partial phase)',
      visibility: 'South Pacific, New Zealand, Antarctica',
      tithi: 'Amavasya (Ashvin Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'A partial solar eclipse visible from the southern hemisphere, primarily over the south Pacific Ocean and Antarctica.',
    },
    {
      name: 'Annular Solar Eclipse',
      date: '17 Feb 2026',
      peak: '2026-02-17T17:01:00+05:30',
      type: 'Annular',
      coverage: '96.4%',
      duration: '4 min 13 sec (annularity)',
      visibility: 'Antarctica, southern South America, South Atlantic',
      tithi: 'Amavasya (Magha Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'An annular eclipse with the path of annularity crossing Antarctica. Very few observers could witness this remote eclipse.',
    },
    {
      name: 'Total Solar Eclipse',
      date: '12 Aug 2026',
      peak: '2026-08-12T21:22:00+05:30',
      type: 'Total',
      coverage: '100%',
      duration: '2 min 18 sec (totality)',
      visibility: 'Greenland, Iceland, Spain, North Africa, Russia',
      tithi: 'Amavasya (Shravana Krishna)',
      india: 'Partially visible from north-western India (Rajasthan, Gujarat) as a partial eclipse.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal observed in north-western India from approximately 09:22 IST on 12 Aug 2026.',
      details: 'A spectacular total solar eclipse whose path of totality crosses Greenland, Iceland, and the Iberian Peninsula. North Africa also lies in the path. Parts of north-west India will see a partial phase.',
    },
    {
      name: 'Annular Solar Eclipse',
      date: '6 Feb 2027',
      peak: '2027-02-06T21:00:00+05:30',
      type: 'Annular',
      coverage: '90.1%',
      duration: '7 min 51 sec (annularity)',
      visibility: 'South America, West Africa',
      tithi: 'Amavasya (Magha Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'The annular path crosses South America and the Atlantic before ending in West Africa. Maximum duration of annularity is 7 min 51 sec.',
    },
    {
      name: 'Total Solar Eclipse',
      date: '2 Aug 2027',
      peak: '2027-08-02T15:37:00+05:30',
      type: 'Total',
      coverage: '100%',
      duration: '6 min 23 sec (totality) — longest of the century',
      visibility: 'North Africa, Middle East, Saudi Arabia, Yemen, South Asia',
      tithi: 'Amavasya (Shravana Krishna)',
      india: 'Visible from parts of India — Gujarat, Rajasthan, Madhya Pradesh, Uttar Pradesh. Duration up to 5 min 30 sec.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal begins at ~03:37 IST on 2 Aug 2027 (12 hours before peak). Observed across visibility zone in India.',
      details: 'The longest total solar eclipse of the 21st century with totality lasting 6 min 23 sec. The path passes over Morocco, Algeria, Libya, Egypt, Saudi Arabia, Yemen, and parts of India — a once-in-a-generation event.',
    },
    {
      name: 'Annular Solar Eclipse',
      date: '26 Jan 2028',
      peak: '2028-01-26T20:00:00+05:30',
      type: 'Annular',
      coverage: '92.6%',
      duration: '10 min 27 sec (annularity)',
      visibility: 'South America, Antarctica',
      tithi: 'Amavasya (Magha Krishna)',
      india: 'Not visible from India.',
      sutakHours: 12,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'One of the longest annular eclipses of this century, with annularity lasting over 10 minutes along the path in South America.',
    },
  ];

  var LUNAR_ECLIPSES = [
    {
      name: 'Penumbral Lunar Eclipse',
      date: '25 Mar 2024',
      peak: '2024-03-25T13:43:00+05:30',
      type: 'Penumbral',
      coverage: '95.6%',
      duration: '4 hrs 39 min (penumbral)',
      visibility: 'Americas, Europe, West Africa, Arctic',
      tithi: 'Purnima (Phalguna)',
      india: 'Not visible from India (daytime).',
      sutakHours: 0,
      sutakNote: 'No Sutak for penumbral eclipses per traditional texts.',
      details: 'A deep penumbral eclipse where 95.6% of the Moon\'s diameter entered the penumbra. A subtle darkening was visible to the naked eye.',
    },
    {
      name: 'Partial Lunar Eclipse',
      date: '17–18 Sep 2024',
      peak: '2024-09-18T02:14:00+05:30',
      type: 'Partial',
      coverage: '8.6%',
      duration: '1 hr 2 min (partial phase)',
      visibility: 'Americas, Europe, Africa, South Asia',
      tithi: 'Purnima (Bhadrapada)',
      india: 'Visible from eastern and central India in the early morning hours.',
      sutakHours: 9,
      sutakNote: 'Sutak kaal begins at ~17:14 IST on 17 Sep 2024 (9 hours before peak). Observed in visibility zones.',
      details: 'A very shallow partial eclipse where just 8.6% of the Moon entered the umbra. The partial phase lasted just over an hour.',
    },
    {
      name: 'Total Lunar Eclipse (Blood Moon)',
      date: '13–14 Mar 2025',
      peak: '2025-03-14T08:29:00+05:30',
      type: 'Total',
      coverage: '100%',
      duration: '65 min (totality)',
      visibility: 'Americas, Europe, West Africa, Arctic',
      tithi: 'Purnima (Phalguna)',
      india: 'Not visible from India (daytime).',
      sutakHours: 9,
      sutakNote: 'Sutak kaal not observed when eclipse is not visible from India.',
      details: 'A stunning Blood Moon total lunar eclipse. The Moon turned a deep copper-red during the 65-minute totality. Not visible from India as the Moon had set before the eclipse began.',
    },
    {
      name: 'Total Lunar Eclipse (Blood Moon)',
      date: '7–8 Sep 2025',
      peak: '2025-09-07T23:44:00+05:30',
      type: 'Total',
      coverage: '100%',
      duration: '82 min (totality)',
      visibility: 'Europe, Africa, Asia, Australia, Americas',
      tithi: 'Purnima (Bhadrapada)',
      india: 'Fully visible from all of India — Blood Moon rises in the east around 18:30 IST. Totality from 22:12 to 23:34 IST.',
      sutakHours: 9,
      sutakNote: 'Sutak kaal begins at ~14:44 IST on 7 Sep 2025. Observed across India.',
      details: 'One of the best lunar eclipses of the decade for India. The Blood Moon will be fully above the horizon during the entire 82 minutes of totality. A spectacular sky event visible without any equipment.',
    },
    {
      name: 'Total Lunar Eclipse (Blood Moon)',
      date: '2–3 Mar 2026',
      peak: '2026-03-03T02:04:00+05:30',
      type: 'Total',
      coverage: '100%',
      duration: '58 min (totality)',
      visibility: 'Americas, Europe, Africa, West Asia',
      tithi: 'Purnima (Phalguna)',
      india: 'Partially visible from western India at moonrise/moonset. Eastern India misses totality.',
      sutakHours: 9,
      sutakNote: 'Sutak kaal begins at ~17:04 IST on 2 Mar 2026. Observed in western India.',
      details: 'A total lunar eclipse where India sees only the partial or penumbral phases depending on location. Western parts of India can catch a glimpse near the horizon.',
    },
    {
      name: 'Partial Lunar Eclipse',
      date: '26 Aug 2026',
      peak: '2026-08-26T20:43:00+05:30',
      type: 'Partial',
      coverage: '91.9%',
      duration: '3 hrs 18 min (partial phase)',
      visibility: 'Europe, Africa, Asia, Australia',
      tithi: 'Purnima (Bhadrapada)',
      india: 'Fully visible from India. Partial phase from 19:04 to 22:22 IST. Maximum at 20:43 IST.',
      sutakHours: 9,
      sutakNote: 'Sutak kaal begins at ~11:43 IST on 26 Aug 2026. Observed across India.',
      details: 'A deep partial lunar eclipse where nearly 92% of the Moon\'s diameter enters the umbra, giving it a dramatic dark red appearance on the upper limb. Excellent viewing conditions for India.',
    },
    {
      name: 'Penumbral Lunar Eclipse',
      date: '20 Feb 2027',
      peak: '2027-02-20T21:43:00+05:30',
      type: 'Penumbral',
      coverage: '92.5%',
      duration: '4 hrs 10 min (penumbral)',
      visibility: 'Americas, Europe, Africa, Asia',
      tithi: 'Purnima (Magha)',
      india: 'Visible from India at moonset (western India) to well above horizon (eastern India).',
      sutakHours: 0,
      sutakNote: 'No Sutak for penumbral eclipses per traditional texts.',
      details: 'A deep penumbral eclipse where the Moon\'s upper limb shows a noticeable grey shading. While not as dramatic as an umbral eclipse, the effect is visible to the unaided eye.',
    },
    {
      name: 'Partial Lunar Eclipse',
      date: '16–17 Jul 2027',
      peak: '2027-07-17T01:33:00+05:30',
      type: 'Partial',
      coverage: '33.1%',
      duration: '1 hr 39 min (partial phase)',
      visibility: 'Europe, Africa, Asia, Australia',
      tithi: 'Purnima (Ashadha)',
      india: 'Visible from India. Partial phase visible from about 00:48 to 02:27 IST.',
      sutakHours: 9,
      sutakNote: 'Sutak kaal begins at ~16:33 IST on 16 Jul 2027. Observed across India.',
      details: 'A moderate partial eclipse where about one-third of the Moon dips into the dark umbral shadow, showing a clear dark bite taken from the lunar disc.',
    },
  ];

  /* ─────────────────────────────────────────────────────────────────
     Helpers
  ───────────────────────────────────────────────────────────────── */
  function isEclipsePage() {
    return /^(?:\/[a-z]{2})?\/planets\/(solar|lunar)-eclipse\/?$/i.test(location.pathname);
  }
  function eclipseType() {
    return /solar/.test(location.pathname) ? 'solar' : 'lunar';
  }
  function langPrefix() {
    var m = location.pathname.match(/^(\/[a-z]{2})\//i);
    return m ? m[1] : '';
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* Parse ISO date string → Date object (handles +05:30 offset) */
  function parsePeak(iso) {
    return new Date(iso);
  }

  /* Today midnight for comparison */
  function today() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /* Is eclipse in the past? (peak < now) */
  function isPast(e) {
    return parsePeak(e.peak) < new Date();
  }

  /* Days until eclipse peak (negative = past) */
  function daysUntil(e) {
    var diff = parsePeak(e.peak) - new Date();
    return Math.ceil(diff / 86400000);
  }

  /* Format countdown string */
  function countdown(e) {
    var ms = parsePeak(e.peak) - new Date();
    if (ms <= 0) return null;
    var days  = Math.floor(ms / 86400000);
    var hrs   = Math.floor((ms % 86400000) / 3600000);
    var mins  = Math.floor((ms % 3600000)  / 60000);
    if (days > 365) {
      var yrs = Math.floor(days / 365);
      var rem = days % 365;
      return yrs + ' yr' + (yrs > 1 ? 's' : '') + (rem ? ' ' + rem + ' days' : '');
    }
    if (days > 0) return days + ' day' + (days > 1 ? 's' : '') + ' ' + hrs + ' hr' + (hrs !== 1 ? 's' : '');
    if (hrs  > 0) return hrs  + ' hr' + (hrs  > 1 ? 's' : '') + ' ' + mins + ' min';
    return mins + ' min';
  }

  /* Find the very next eclipse */
  function nextEclipse(list) {
    var now = new Date();
    for (var i = 0; i < list.length; i++) {
      if (parsePeak(list[i].peak) > now) return list[i];
    }
    return null;
  }

  /* Short month from date string like "7–8 Sep 2025" or "13 Mar 2025" */
  function parseDate(ds) {
    var clean = ds.replace(/[–—].*/, '').trim();
    var parts  = clean.split(' ');
    return { day: parts[0] || '', mon: (parts[1] || '').slice(0, 3), yr: parts[2] || '' };
  }

  /* Extract year from eclipse object */
  function getYear(e) {
    return parsePeak(e.peak).getFullYear();
  }

  /* Get sorted unique years from a list */
  function getYears(list) {
    var seen = {};
    var yrs = [];
    list.forEach(function (e) {
      var y = getYear(e);
      if (!seen[y]) { seen[y] = true; yrs.push(y); }
    });
    yrs.sort();
    return yrs;
  }

  /* ─────────────────────────────────────────────────────────────────
     Badge colours
  ───────────────────────────────────────────────────────────────── */
  var BADGE = {
    total:     { bg: '#fde4e4', border: '#c62828', text: '#7b1212' },
    annular:   { bg: '#FFF3CD', border: '#B45309', text: '#7C4A00' },
    partial:   { bg: '#FFF7ED', border: '#C8380A', text: '#9E1226' },
    penumbral: { bg: '#f3f4f6', border: '#9ca3af', text: '#4b5563' },
  };
  function badgeStyle(type) {
    var b = BADGE[(type || '').toLowerCase()] || BADGE.partial;
    return 'background:' + b.bg + ';border-color:' + b.border + ';color:' + b.text;
  }

  /* ─────────────────────────────────────────────────────────────────
     i18n
  ───────────────────────────────────────────────────────────────── */
  var ECL_LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
  var ECL_I18N = {
    home:            { en:'Home',                 hi:'\u0939\u094b\u092e',           te:'\u0c39\u0c4b\u0c2e\u0c4d',         ta:'\u0bae\u0bc1\u0b95\u0baa\u0bcd\u0baa\u0bc1',     bn:'\u09b9\u09cb\u09ae',           gu:'\u0a39\u0acb\u0aae',           mr:'\u092e\u0941\u0916\u094d\u092f\u092a\u0943\u0937\u094d\u0920', kn:'\u0cae\u0cc1\u0c96\u0caa\u0cc1\u0c9f',     ml:'\u0d39\u0d4b\u0d02',           pa:'\u0a2e\u0a41\u0a71\u0a16',           or:'\u0b39\u0b4b\u0b2e\u0b4d' },
    planets:         { en:'Planets',              hi:'\u0917\u094d\u0930\u0939',     te:'\u0c17\u0c4d\u0c30\u0c39\u0c3e\u0c32\u0c41', ta:'\u0b95\u0bbf\u0bb0\u0b95\u0b99\u0bcd\u0b95\u0bb3\u0bcd', bn:'\u0997\u09cd\u09b0\u09b9',     gu:'\u0a97\u0acd\u0ab0\u0ab9',    mr:'\u0917\u094d\u0930\u0939',    kn:'\u0c97\u0ccd\u0cb0\u0cb9\u0c97\u0cb3\u0cc1',   ml:'\u0d17\u0d4d\u0d30\u0d39\u0d19\u0d4d\u0d19\u0d33\u0d4d', pa:'\u0a17\u0a4d\u0a30\u0a39\u0a3f',     or:'\u0b17\u0b4d\u0b30\u0b39' },
    solarEclipse:    { en:'Solar Eclipse',        hi:'\u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923', te:'\u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923', kn:'\u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    lunarEclipse:    { en:'Lunar Eclipse',        hi:'\u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923', te:'\u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923', kn:'\u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    solarTitle:      { en:'Solar Eclipse (Surya Grahan)',  hi:'\u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923 (Surya Grahan)',  te:'\u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 (Surya Grahan)',  ta:'\u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd (Surya Grahan)',  bn:'\u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3 (Surya Grahan)',  gu:'\u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3 (Surya Grahan)',  mr:'\u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923 (Surya Grahan)',  kn:'\u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 (Surya Grahan)',  ml:'\u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 (Surya Grahan)',  pa:'\u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 (Surya Grahan)',  or:'\u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23 (Surya Grahan)' },
    lunarTitle:      { en:'Lunar Eclipse (Chandra Grahan)', hi:'\u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923 (Chandra Grahan)', te:'\u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 (Chandra Grahan)', ta:'\u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd (Chandra Grahan)', bn:'\u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3 (Chandra Grahan)', gu:'\u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3 (Chandra Grahan)', mr:'\u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923 (Chandra Grahan)', kn:'\u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 (Chandra Grahan)', ml:'\u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 (Chandra Grahan)', pa:'\u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 (Chandra Grahan)', or:'\u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23 (Chandra Grahan)' },
    filterByYear:    { en:'Filter by Year',       hi:'\u0935\u0930\u094d\u0937 \u0905\u0928\u0941\u0938\u093e\u0930', te:'\u0c38\u0c02\u0c35\u0c24\u0c4d\u0c38\u0c30\u0c02 \u0c2a\u0c4d\u0c30\u0c15\u0c3e\u0c30\u0c02', ta:'\u0b86\u0ba3\u0bcd\u0b9f\u0bc1 \u0bb5\u0bbe\u0bb0\u0bbf\u0baf\u0bbe\u0b95', bn:'\u09ac\u099b\u09b0 \u0985\u09a8\u09c1\u09af\u09be\u09af\u09bc\u09c0', gu:'\u0ab5\u0ab0\u0acd\u0ab7 \u0aaa\u0acd\u0ab0\u0aae\u0abe\u0aa3\u0ac7', mr:'\u0935\u0930\u094d\u0937\u093e\u0928\u0941\u0938\u093e\u0930', kn:'\u0cb5\u0cb0\u0ccd\u0cb7\u0ca6 \u0caa\u0ccd\u0cb0\u0c95\u0cbe\u0cb0', ml:'\u0d35\u0d7c\u0d37\u0d02 \u0d05\u0d28\u0d41\u0d38\u0d30\u0d3f\u0d1a\u0d4d\u0d1a\u0d4d', pa:'\u0a38\u0a3e\u0a32 \u0a05\u0a28\u0a41\u0a38\u0a3e\u0a30', or:'\u0b2c\u0b30\u0b4d\u0b37 \u0b05\u0b28\u0b41\u0b2f\u0b3e\u0b2f\u0b40' },
    all:             { en:'All',                  hi:'\u0938\u092d\u0940',           te:'\u0c05\u0c28\u0c4d\u0c28\u0c40',    ta:'\u0b85\u0ba9\u0bc8\u0ba4\u0bcd\u0ba4\u0bc1\u0bae\u0bcd',    bn:'\u09b8\u09ac',             gu:'\u0aac\u0aa7\u0abe',          mr:'\u0938\u0930\u094d\u0935',    kn:'\u0c8e\u0cb2\u0ccd\u0cb2\u0cbe',           ml:'\u0d0e\u0d32\u0d4d\u0d32\u0d3e\u0d02',     pa:'\u0a38\u0a2d',             or:'\u0b38\u0b2c\u0b41' },
    upcoming:        { en:'Upcoming',             hi:'\u0906\u0917\u093e\u092e\u0940', te:'\u0c30\u0c3e\u0c2c\u0c4b\u0c2f\u0c47', ta:'\u0bb5\u0bb0\u0bb5\u0bbf\u0bb0\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0bae\u0bcd', bn:'\u0986\u09b8\u09a8\u09cd\u09a8', gu:'\u0a86\u0a97\u0abe\u0aae\u0ac0', mr:'\u0906\u0917\u093e\u092e\u0940', kn:'\u0cae\u0cc1\u0c82\u0cac\u0cb0\u0cc1\u0cb5', ml:'\u0d35\u0d30\u0d3e\u0d28\u0d3f\u0d30\u0d3f\u0d15\u0d4d\u0d15\u0d41\u0d28\u0d4d\u0d28', pa:'\u0a06\u0a09\u0a23 \u0a35\u0a3e\u0a32\u0a47', or:'\u0b06\u0b38\u0b28\u0b4d\u0b24\u0b3e' },
    past:            { en:'Past',                 hi:'\u0935\u093f\u0917\u0924',     te:'\u0c17\u0c24',             ta:'\u0b95\u0b9f\u0ba8\u0bcd\u0ba4',       bn:'\u09ac\u09bf\u0997\u09a4',     gu:'\u0a97\u0aa4',            mr:'\u092d\u0942\u0924\u0915\u093e\u0933', kn:'\u0cb9\u0cbf\u0c82\u0ca6\u0cbf\u0ca8', ml:'\u0d15\u0d34\u0d3f\u0d1e\u0d4d\u0d1e', pa:'\u0a2d\u0a42\u0a24\u0a15\u0a3e\u0a32', or:'\u0b17\u0b24' },
    next:            { en:'NEXT',                 hi:'\u0905\u0917\u0932\u093e',     te:'\u0c24\u0c26\u0c41\u0c2a\u0c30\u0c3f', ta:'\u0b85\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4\u0ba4\u0bc1', bn:'\u09aa\u09b0\u09ac\u09b0\u09cd\u09a4\u09c0', gu:'\u0a86\u0a97\u0ab3', mr:'\u092a\u0941\u0922\u0940\u0932', kn:'\u0cae\u0cc1\u0c82\u0ca6\u0cbf\u0ca8', ml:'\u0d05\u0d1f\u0d41\u0d24\u0d4d\u0d24\u0d24\u0d4d', pa:'\u0a05\u0a17\u0a32\u0a3e', or:'\u0b2a\u0b30\u0b2c\u0b30\u0b4d\u0b24\u0b4d\u0b24\u0b40' },
    coverage:        { en:'Coverage',             hi:'\u0906\u091a\u094d\u091b\u093e\u0926\u0928', te:'\u0c06\u0c35\u0c30\u0c23', ta:'\u0bae\u0bb1\u0bc8\u0baa\u0bcd\u0baa\u0bc1', bn:'\u0986\u099a\u09cd\u099b\u09be\u09a6\u09a8', gu:'\u0a86\u0ab5\u0ab0\u0aa3', mr:'\u0935\u094d\u092f\u093e\u092a\u094d\u0924\u0940', kn:'\u0c86\u0cb5\u0cb0\u0ca3', ml:'\u0d06\u0d35\u0d30\u0d23\u0d02', pa:'\u0a06\u0a35\u0a30\u0a23', or:'\u0b06\u0b1a\u0b4d\u0b1b\u0b3e\u0b26\u0b28' },
    duration:        { en:'Duration',             hi:'\u0905\u0935\u0927\u093f',     te:'\u0c35\u0c4d\u0c2f\u0c35\u0c27\u0c3f', ta:'\u0b95\u0bbe\u0bb2\u0bae\u0bcd', bn:'\u09b8\u09ae\u09af\u09bc\u0995\u09be\u09b2', gu:'\u0ab8\u0aae\u0aaf\u0a97\u0abe\u0ab3\u0acb', mr:'\u0915\u093e\u0932\u093e\u0935\u0927\u0940', kn:'\u0c85\u0cb5\u0ca7\u0cbf', ml:'\u0d26\u0d48\u0d7c\u0d18\u0d4d\u0d2f\u0d02', pa:'\u0a2e\u0a3f\u0a06\u0a26', or:'\u0b05\u0b2c\u0b27\u0b3f' },
    tithi:           { en:'Tithi',                hi:'\u0924\u093f\u0925\u093f',     te:'\u0c24\u0c3f\u0c25\u0c3f',  ta:'\u0ba4\u0bbf\u0ba4\u0bbf',    bn:'\u09a4\u09bf\u09a5\u09bf',    gu:'\u0aa4\u0abf\u0aa5\u0abf',   mr:'\u0924\u093f\u0925\u0940',  kn:'\u0ca4\u0cbf\u0ca5\u0cbf',   ml:'\u0d24\u0d3f\u0d25\u0d3f',    pa:'\u0a24\u0a3f\u0a25\u0a40',   or:'\u0b24\u0b3f\u0b25\u0b3f' },
    visibleIn:       { en:'Visible in',           hi:'\u0926\u0943\u0936\u094d\u092f', te:'\u0c15\u0c28\u0c3f\u0c2a\u0c3f\u0c02\u0c1a\u0c47 \u0c1a\u0c4b\u0c1f', ta:'\u0ba4\u0bc6\u0bb0\u0bbf\u0baf\u0bc1\u0bae\u0bcd \u0baa\u0b95\u0bc1\u0ba4\u0bbf', bn:'\u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8', gu:'\u0a26\u0ac3\u0ab6\u0acd\u0aaf', mr:'\u0926\u0943\u0936\u094d\u092f\u092e\u093e\u0928', kn:'\u0ca6\u0cc3\u0cb6\u0ccd\u0caf', ml:'\u0d26\u0d43\u0d36\u0d4d\u0d2f\u0d02', pa:'\u0a26\u0a3f\u0a71\u0a16', or:'\u0b26\u0b43\u0b36\u0b4d\u0b5f' },
    india:           { en:'India',                hi:'\u092d\u093e\u0930\u0924',     te:'\u0c2d\u0c3e\u0c30\u0c24\u0c26\u0c47\u0c36\u0c02', ta:'\u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf\u0bbe', bn:'\u09ad\u09be\u09b0\u09a4', gu:'\u0aad\u0abe\u0ab0\u0aa4', mr:'\u092d\u093e\u0930\u0924', kn:'\u0cad\u0cbe\u0cb0\u0ca4', ml:'\u0d2d\u0d3e\u0d30\u0d24\u0d02', pa:'\u0a2d\u0a3e\u0a30\u0a24', or:'\u0b2d\u0b3e\u0b30\u0b24' },
    sutakKaal:       { en:'Sutak Kaal',           hi:'\u0938\u0942\u0924\u0915 \u0915\u093e\u0932', te:'\u0c38\u0c42\u0c24\u0c15 \u0c15\u0c3e\u0c32\u0c4d', ta:'\u0b9a\u0bc2\u0ba4\u0b95 \u0b95\u0bbe\u0bb2\u0bae\u0bcd', bn:'\u09b8\u09c2\u09a4\u0995 \u0995\u09be\u09b2', gu:'\u0ab8\u0ac2\u0aa4\u0a95 \u0a95\u0abe\u0ab3', mr:'\u0938\u0942\u0924\u0915 \u0915\u093e\u0933', kn:'\u0cb8\u0cc2\u0ca4\u0c95 \u0c95\u0cbe\u0cb2', ml:'\u0d38\u0d42\u0d24\u0d15 \u0d15\u0d3e\u0d32\u0d02', pa:'\u0a38\u0a42\u0a24\u0a15 \u0a15\u0a3e\u0a32', or:'\u0b38\u0b42\u0b24\u0b15 \u0b15\u0b3e\u0b33' },
    toEclipse:       { en:'to eclipse',           hi:'\u0917\u094d\u0930\u0939\u0923 \u092e\u0947\u0902', te:'\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c3e\u0c28\u0c3f\u0c15\u0c3f', ta:'\u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0ba4\u0bcd\u0ba4\u0bbf\u0bb1\u0bcd\u0b95\u0bc1', bn:'\u0997\u09cd\u09b0\u09b9\u09a3\u09c7', gu:'\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0ab8\u0ac1\u0aa7\u0ac0', mr:'\u0917\u094d\u0930\u0939\u0923\u093e\u092a\u0930\u094d\u092f\u0902\u0924', kn:'\u0c97\u0ccd\u0cb0\u0cb9\u0ca3\u0c95\u0ccd\u0c95\u0cc6', ml:'\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d24\u0d4d\u0d24\u0d3f\u0d32\u0d47\u0d15\u0d4d\u0d15\u0d4d', pa:'\u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a24\u0a71\u0a15', or:'\u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b2f\u0b3e\u0b0f' },
    nextSurya:       { en:'Next Surya Grahan',    hi:'\u0905\u0917\u0932\u093e \u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923', te:'\u0c24\u0c26\u0c41\u0c2a\u0c30\u0c3f \u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\u0b85\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4 \u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\u09aa\u09b0\u09ac\u09b0\u09cd\u09a4\u09c0 \u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\u0a86\u0a97\u0ab3 \u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\u092a\u0941\u0922\u0940\u0932 \u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923', kn:'\u0cae\u0cc1\u0c82\u0ca6\u0cbf\u0ca8 \u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\u0d05\u0d1f\u0d41\u0d24\u0d4d\u0d24 \u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\u0a05\u0a17\u0a32\u0a3e \u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\u0b2a\u0b30\u0b2c\u0b30\u0b4d\u0b24\u0b4d\u0b24\u0b40 \u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    nextChandra:     { en:'Next Chandra Grahan',  hi:'\u0905\u0917\u0932\u093e \u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923', te:'\u0c24\u0c26\u0c41\u0c2a\u0c30\u0c3f \u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\u0b85\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4 \u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\u09aa\u09b0\u09ac\u09b0\u09cd\u09a4\u09c0 \u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\u0a86\u0a97\u0ab3 \u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\u092a\u0941\u0922\u0940\u0932 \u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923', kn:'\u0cae\u0cc1\u0c82\u0ca6\u0cbf\u0ca8 \u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\u0d05\u0d1f\u0d41\u0d24\u0d4d\u0d24 \u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\u0a05\u0a17\u0a32\u0a3e \u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\u0b2a\u0b30\u0b2c\u0b30\u0b4d\u0b24\u0b4d\u0b24\u0b40 \u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    eclipseType:     { en:'Eclipse Type',         hi:'\u0917\u094d\u0930\u0939\u0923 \u092a\u094d\u0930\u0915\u093e\u0930', te:'\u0c17\u0c4d\u0c30\u0c39\u0c23 \u0c30\u0c15\u0c02', ta:'\u0b95\u0bbf\u0bb0\u0b95\u0ba3 \u0bb5\u0b95\u0bc8', bn:'\u0997\u09cd\u09b0\u09b9\u09a3\u09c7\u09b0 \u09a7\u09b0\u09a8', gu:'\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aaa\u0acd\u0ab0\u0a95\u0abe\u0ab0', mr:'\u0917\u094d\u0930\u0939\u0923 \u092a\u094d\u0930\u0915\u093e\u0930', kn:'\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u0caa\u0ccd\u0cb0\u0c95\u0cbe\u0cb0', ml:'\u0d17\u0d4d\u0d30\u0d39\u0d23 \u0d24\u0d30\u0d02', pa:'\u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a15\u0a3f\u0a38\u0a2e', or:'\u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b2a\u0b4d\u0b30\u0b15\u0b3e\u0b30' },
    visibility:      { en:'Visibility',           hi:'\u0926\u0943\u0936\u094d\u092f\u0924\u093e',  te:'\u0c26\u0c43\u0c36\u0c4d\u0c2f\u0c24',  ta:'\u0ba4\u0bc6\u0bb0\u0bbf\u0baf\u0bc1\u0bae\u0bcd \u0baa\u0b95\u0bc1\u0ba4\u0bbf', bn:'\u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8\u09a4\u09be', gu:'\u0a26\u0ac3\u0ab6\u0acd\u0aaf\u0aa4\u0abe', mr:'\u0926\u0943\u0936\u094d\u092f\u092e\u093e\u0928\u0924\u093e', kn:'\u0ca6\u0cc3\u0cb6\u0ccd\u0caf\u0ca4\u0cc6', ml:'\u0d26\u0d43\u0d36\u0d4d\u0d2f\u0d24', pa:'\u0a26\u0a3f\u0a71\u0a16', or:'\u0b26\u0b43\u0b36\u0b4d\u0b5f\u0b24\u0b3e' },
    indiaVisibility: { en:'India Visibility',     hi:'\u092d\u093e\u0930\u0924 \u092e\u0947\u0902 \u0926\u0943\u0936\u094d\u092f\u0924\u093e', te:'\u0c2d\u0c3e\u0c30\u0c24\u0c26\u0c47\u0c36\u0c02\u0c32\u0c4b \u0c26\u0c43\u0c36\u0c4d\u0c2f\u0c24', ta:'\u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf\u0bbe\u0bb5\u0bbf\u0bb2\u0bcd \u0ba4\u0bc6\u0bb0\u0bbf\u0baf\u0bc1\u0bae\u0bcd', bn:'\u09ad\u09be\u09b0\u09a4\u09c7 \u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8\u09a4\u09be', gu:'\u0aad\u0abe\u0ab0\u0aa4\u0aae\u0abe\u0a82 \u0a26\u0ac3\u0ab6\u0acd\u0aaf\u0aa4\u0abe', mr:'\u092d\u093e\u0930\u0924\u093e\u0924 \u0926\u0943\u0936\u094d\u092f\u092e\u093e\u0928\u0924\u093e', kn:'\u0cad\u0cbe\u0cb0\u0ca4\u0ca6\u0cb2\u0ccd\u0cb2\u0cbf \u0ca6\u0cc3\u0cb6\u0ccd\u0caf\u0ca4\u0cc6', ml:'\u0d2d\u0d3e\u0d30\u0d24\u0d24\u0d4d\u0d24\u0d3f\u0d7d \u0d26\u0d43\u0d36\u0d4d\u0d2f\u0d24', pa:'\u0a2d\u0a3e\u0a30\u0a24 \u0a35\u0a3f\u0a71\u0a1a \u0a26\u0a3f\u0a71\u0a16', or:'\u0b2d\u0b3e\u0b30\u0b24\u0b30\u0b47 \u0b26\u0b43\u0b36\u0b4d\u0b5f\u0b24\u0b3e' },
    away:            { en:'away',                 hi:'\u0926\u0942\u0930',           te:'\u0c26\u0c42\u0c30\u0c02\u0c17\u0c3e', ta:'\u0ba4\u0bc2\u0bb0\u0bae\u0bcd', bn:'\u09a6\u09c2\u09b0\u09c7',     gu:'\u0a26\u0ac2\u0ab0',          mr:'\u0926\u0942\u0930',          kn:'\u0ca6\u0cc2\u0cb0',           ml:'\u0d26\u0d42\u0d30\u0d46',     pa:'\u0a26\u0a42\u0a30',           or:'\u0b26\u0b42\u0b30\u0b30\u0b47' },
    noEclipses:      { en:'No eclipses found for this year.', hi:'\u0907\u0938 \u0935\u0930\u094d\u0937 \u0915\u094b\u0908 \u0917\u094d\u0930\u0939\u0923 \u0928\u0939\u0940\u0902\u0964', te:'\u0c08 \u0c38\u0c02\u0c35\u0c24\u0c4d\u0c38\u0c30\u0c02 \u0c17\u0c4d\u0c30\u0c39\u0c23\u0c3e\u0c32\u0c41 \u0c32\u0c47\u0c35\u0c41.', ta:'\u0b87\u0ba8\u0bcd\u0ba4 \u0b86\u0ba3\u0bcd\u0b9f\u0bc1 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b87\u0bb2\u0bcd\u0bb2\u0bc8.', bn:'\u098f\u0987 \u09ac\u099b\u09b0 \u0995\u09cb\u09a8\u09cb \u0997\u09cd\u09b0\u09b9\u09a3 \u09a8\u09c7\u0987\u0964', gu:'\u0a86 \u0ab5\u0ab0\u0acd\u0ab7 \u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aa8\u0aa5\u0ac0.', mr:'\u092f\u093e \u0935\u0930\u094d\u0937\u0940 \u0917\u094d\u0930\u0939\u0923 \u0928\u093e\u0939\u0940.', kn:'\u0c88 \u0cb5\u0cb0\u0ccd\u0cb7 \u0c97\u0ccd\u0cb0\u0cb9\u0ca3\u0c97\u0cb3\u0cbf\u0cb2\u0ccd\u0cb2.', ml:'\u0d08 \u0d35\u0d7c\u0d37\u0d02 \u0d17\u0d4d\u0d30\u0d39\u0d23\u0d19\u0d4d\u0d19\u0d33\u0d4d \u0d07\u0d32\u0d4d\u0d32.', pa:'\u0a07\u0a38 \u0a38\u0a3e\u0a32 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a28\u0a39\u0a40\u0a02\u0964', or:'\u0b0f \u0b2c\u0b30\u0b4d\u0b37 \u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b28\u0b3e\u0b39\u0b3f\u0b01\u0964' },
    solarSection:    { en:'Surya Grahan \u2014 2024 to 2028', hi:'\u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923 \u2014 2024 \u0938\u0947 2028', te:'\u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u2014 2024 \u0c28\u0c41\u0c02\u0c21\u0c3f 2028', ta:'\u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd \u2014 2024 \u0bae\u0bc1\u0ba4\u0bb2\u0bcd 2028', bn:'\u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3 \u2014 2024 \u09a5\u09c7\u0995\u09c7 2028', gu:'\u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u2014 2024 \u0aa5\u0ac0 2028', mr:'\u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923 \u2014 2024 \u0924\u0947 2028', kn:'\u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u2014 2024 \u0cb0\u0cbf\u0c82\u0ca6 2028', ml:'\u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 \u2014 2024 \u0d2e\u0d41\u0d24\u0d7d 2028', pa:'\u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u2014 2024 \u0a24\u0a4b\u0a02 2028', or:'\u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23 \u2014 2024 \u0b30\u0b41 2028' },
    lunarSection:    { en:'Chandra Grahan \u2014 2024 to 2028', hi:'\u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923 \u2014 2024 \u0938\u0947 2028', te:'\u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u2014 2024 \u0c28\u0c41\u0c02\u0c21\u0c3f 2028', ta:'\u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd \u2014 2024 \u0bae\u0bc1\u0ba4\u0bb2\u0bcd 2028', bn:'\u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3 \u2014 2024 \u09a5\u09c7\u0995\u09c7 2028', gu:'\u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u2014 2024 \u0aa5\u0ac0 2028', mr:'\u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923 \u2014 2024 \u0924\u0947 2028', kn:'\u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u2014 2024 \u0cb0\u0cbf\u0c82\u0ca6 2028', ml:'\u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 \u2014 2024 \u0d2e\u0d41\u0d24\u0d7d 2028', pa:'\u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u2014 2024 \u0a24\u0a4b\u0a02 2028', or:'\u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23 \u2014 2024 \u0b30\u0b41 2028' },
    typesSolar:      { en:'Types of Solar Eclipses', hi:'\u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923 \u0915\u0947 \u092a\u094d\u0930\u0915\u093e\u0930', te:'\u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23 \u0c30\u0c15\u0c3e\u0c32\u0c41', ta:'\u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3 \u0bb5\u0b95\u0bc8\u0b95\u0bb3\u0bcd', bn:'\u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3\u09c7\u09b0 \u09a7\u09b0\u09a8', gu:'\u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aaa\u0acd\u0ab0\u0a95\u0abe\u0ab0\u0acb', mr:'\u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923\u093e\u091a\u0947 \u092a\u094d\u0930\u0915\u093e\u0930', kn:'\u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u0caa\u0ccd\u0cb0\u0c95\u0cbe\u0cb0\u0c97\u0cb3\u0cc1', ml:'\u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23 \u0d24\u0d30\u0d19\u0d4d\u0d19\u0d33\u0d4d', pa:'\u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a26\u0a40\u0a06\u0a02 \u0a15\u0a3f\u0a38\u0a2e\u0a3e\u0a02', or:'\u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b2a\u0b4d\u0b30\u0b15\u0b3e\u0b30' },
    typesLunar:      { en:'Types of Lunar Eclipses', hi:'\u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923 \u0915\u0947 \u092a\u094d\u0930\u0915\u093e\u0930', te:'\u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23 \u0c30\u0c15\u0c3e\u0c32\u0c41', ta:'\u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3 \u0bb5\u0b95\u0bc8\u0b95\u0bb3\u0bcd', bn:'\u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3\u09c7\u09b0 \u09a7\u09b0\u09a8', gu:'\u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aaa\u0acd\u0ab0\u0a95\u0abe\u0ab0\u0acb', mr:'\u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923\u093e\u091a\u0947 \u092a\u094d\u0930\u0915\u093e\u0930', kn:'\u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u0caa\u0ccd\u0cb0\u0c95\u0cbe\u0cb0\u0c97\u0cb3\u0cc1', ml:'\u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23 \u0d24\u0d30\u0d19\u0d4d\u0d19\u0d33\u0d4d', pa:'\u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a26\u0a40\u0a06\u0a02 \u0a15\u0a3f\u0a38\u0a2e\u0a3e\u0a02', or:'\u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b2a\u0b4d\u0b30\u0b15\u0b3e\u0b30' },
    solarSub:        { en:'Surya Grahan dates, types, sutak kaal & visibility from India', hi:'\u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923 \u0924\u093f\u0925\u093f\u092f\u093e\u0901, \u092a\u094d\u0930\u0915\u093e\u0930, \u0938\u0942\u0924\u0915 \u0915\u093e\u0932 \u0914\u0930 \u0926\u0943\u0936\u094d\u092f\u0924\u093e', te:'\u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u0c24\u0c47\u0c26\u0c40\u0c32\u0c41, \u0c30\u0c15\u0c3e\u0c32\u0c41, \u0c38\u0c42\u0c24\u0c15 \u0c15\u0c3e\u0c32\u0c02 \u0c2e\u0c30\u0c3f\u0c2f\u0c41 \u0c2d\u0c3e\u0c30\u0c24\u0c4d \u0c28\u0c41\u0c02\u0c21\u0c3f \u0c26\u0c43\u0c36\u0c4d\u0c2f\u0c24', ta:'\u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3 \u0ba4\u0bc7\u0ba4\u0bbf\u0b95\u0bb3\u0bcd, \u0bb5\u0b95\u0bc8\u0b95\u0bb3\u0bcd, \u0b9a\u0bc2\u0ba4\u0b95 \u0b95\u0bbe\u0bb2\u0bae\u0bcd \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf\u0bbe\u0bb5\u0bbf\u0bb2\u0bbf\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0ba4\u0bc6\u0bb0\u0bbf\u0baf\u0bc1\u0bae\u0bcd', bn:'\u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3\u09c7\u09b0 \u09a4\u09be\u09b0\u09bf\u0996, \u09aa\u09cd\u09b0\u0995\u09be\u09b0, \u09b8\u09c2\u09a4\u0995 \u0995\u09be\u09b2 \u0993 \u09ad\u09be\u09b0\u09a4 \u09a5\u09c7\u0995\u09c7 \u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8\u09a4\u09be', gu:'\u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aa4\u0abe\u0ab0\u0ac0\u0a96\u0acb, \u0aaa\u0acd\u0ab0\u0a95\u0abe\u0ab0, \u0ab8\u0ac2\u0aa4\u0a95 \u0a95\u0abe\u0ab3 \u0a85\u0aa8\u0ac7 \u0aad\u0abe\u0ab0\u0aa4\u0aa5\u0ac0 \u0a26\u0ac3\u0ab6\u0acd\u0aaf\u0aa4\u0abe', mr:'\u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923 \u0924\u093e\u0930\u0916\u093e, \u092a\u094d\u0930\u0915\u093e\u0930, \u0938\u0942\u0924\u0915 \u0915\u093e\u0933 \u0906\u0923\u093f \u092d\u093e\u0930\u0924\u093e\u0924\u0942\u0928 \u0926\u0943\u0936\u094d\u092f\u092e\u093e\u0928\u0924\u093e', kn:'\u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u0ca6\u0cbf\u0ca8\u0cbe\u0c82\u0c95\u0c97\u0cb3\u0cc1, \u0cb5\u0cbf\u0ca7\u0c97\u0cb3\u0cc1, \u0cb8\u0cc2\u0ca4\u0c95 \u0c95\u0cbe\u0cb2 \u0cae\u0ca4\u0ccd\u0ca4\u0cc1 \u0cad\u0cbe\u0cb0\u0ca4\u0ca6\u0cbf\u0c82\u0ca6 \u0ca6\u0cc3\u0cb6\u0ccd\u0caf\u0ca4\u0cc6', ml:'\u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23 \u0d24\u0d40\u0d2f\u0d24\u0d3f\u0d15\u0d33\u0d4d, \u0d24\u0d30\u0d19\u0d4d\u0d19\u0d33\u0d4d, \u0d38\u0d42\u0d24\u0d15 \u0d15\u0d3e\u0d32\u0d02, \u0d2d\u0d3e\u0d30\u0d24\u0d24\u0d4d\u0d24\u0d3f\u0d7d \u0d28\u0d3f\u0d28\u0d4d\u0d28\u0d4d \u0d26\u0d43\u0d36\u0d4d\u0d2f\u0d24', pa:'\u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a24\u0a3e\u0a30\u0a40\u0a16\u0a3e\u0a02, \u0a15\u0a3f\u0a38\u0a2e\u0a3e\u0a02, \u0a38\u0a42\u0a24\u0a15 \u0a15\u0a3e\u0a32 \u0a05\u0a24\u0a47 \u0a2d\u0a3e\u0a30\u0a24 \u0a24\u0a4b\u0a02 \u0a26\u0a3f\u0a71\u0a16', or:'\u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b24\u0b3e\u0b30\u0b3f\u0b16, \u0b2a\u0b4d\u0b30\u0b15\u0b3e\u0b30, \u0b38\u0b42\u0b24\u0b15 \u0b15\u0b3e\u0b33 \u0b13 \u0b2d\u0b3e\u0b30\u0b24\u0b30\u0b41 \u0b26\u0b43\u0b36\u0b4d\u0b5f\u0b24\u0b3e' },
    lunarSub:        { en:'Chandra Grahan dates, types, sutak kaal & visibility from India', hi:'\u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923 \u0924\u093f\u0925\u093f\u092f\u093e\u0901, \u092a\u094d\u0930\u0915\u093e\u0930, \u0938\u0942\u0924\u0915 \u0915\u093e\u0932 \u0914\u0930 \u0926\u0943\u0936\u094d\u092f\u0924\u093e', te:'\u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u0c24\u0c47\u0c26\u0c40\u0c32\u0c41, \u0c30\u0c15\u0c3e\u0c32\u0c41, \u0c38\u0c42\u0c24\u0c15 \u0c15\u0c3e\u0c32\u0c02 \u0c2e\u0c30\u0c3f\u0c2f\u0c41 \u0c2d\u0c3e\u0c30\u0c24\u0c4d \u0c28\u0c41\u0c02\u0c21\u0c3f \u0c26\u0c43\u0c36\u0c4d\u0c2f\u0c24', ta:'\u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3 \u0ba4\u0bc7\u0ba4\u0bbf\u0b95\u0bb3\u0bcd, \u0bb5\u0b95\u0bc8\u0b95\u0bb3\u0bcd, \u0b9a\u0bc2\u0ba4\u0b95 \u0b95\u0bbe\u0bb2\u0bae\u0bcd \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf\u0bbe\u0bb5\u0bbf\u0bb2\u0bbf\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0ba4\u0bc6\u0bb0\u0bbf\u0baf\u0bc1\u0bae\u0bcd', bn:'\u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3\u09c7\u09b0 \u09a4\u09be\u09b0\u09bf\u0996, \u09aa\u09cd\u09b0\u0995\u09be\u09b0, \u09b8\u09c2\u09a4\u0995 \u0995\u09be\u09b2 \u0993 \u09ad\u09be\u09b0\u09a4 \u09a5\u09c7\u0995\u09c7 \u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8\u09a4\u09be', gu:'\u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u0aa4\u0abe\u0ab0\u0ac0\u0a96\u0acb, \u0aaa\u0acd\u0ab0\u0a95\u0abe\u0ab0, \u0ab8\u0ac2\u0aa4\u0a95 \u0a95\u0abe\u0ab3 \u0a85\u0aa8\u0ac7 \u0aad\u0abe\u0ab0\u0aa4\u0aa5\u0ac0 \u0a26\u0ac3\u0ab6\u0acd\u0aaf\u0aa4\u0abe', mr:'\u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923 \u0924\u093e\u0930\u0916\u093e, \u092a\u094d\u0930\u0915\u093e\u0930, \u0938\u0942\u0924\u0915 \u0915\u093e\u0933 \u0906\u0923\u093f \u092d\u093e\u0930\u0924\u093e\u0924\u0942\u0928 \u0926\u0943\u0936\u094d\u092f\u092e\u093e\u0928\u0924\u093e', kn:'\u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u0ca6\u0cbf\u0ca8\u0cbe\u0c82\u0c95\u0c97\u0cb3\u0cc1, \u0cb5\u0cbf\u0ca7\u0c97\u0cb3\u0cc1, \u0cb8\u0cc2\u0ca4\u0c95 \u0c95\u0cbe\u0cb2 \u0cae\u0ca4\u0ccd\u0ca4\u0cc1 \u0cad\u0cbe\u0cb0\u0ca4\u0ca6\u0cbf\u0c82\u0ca6 \u0ca6\u0cc3\u0cb6\u0ccd\u0caf\u0ca4\u0cc6', ml:'\u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23 \u0d24\u0d40\u0d2f\u0d24\u0d3f\u0d15\u0d33\u0d4d, \u0d24\u0d30\u0d19\u0d4d\u0d19\u0d33\u0d4d, \u0d38\u0d42\u0d24\u0d15 \u0d15\u0d3e\u0d32\u0d02, \u0d2d\u0d3e\u0d30\u0d24\u0d24\u0d4d\u0d24\u0d3f\u0d7d \u0d28\u0d3f\u0d28\u0d4d\u0d28\u0d4d \u0d26\u0d43\u0d36\u0d4d\u0d2f\u0d24', pa:'\u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u0a24\u0a3e\u0a30\u0a40\u0a16\u0a3e\u0a02, \u0a15\u0a3f\u0a38\u0a2e\u0a3e\u0a02, \u0a38\u0a42\u0a24\u0a15 \u0a15\u0a3e\u0a32 \u0a05\u0a24\u0a47 \u0a2d\u0a3e\u0a30\u0a24 \u0a24\u0a4b\u0a02 \u0a26\u0a3f\u0a71\u0a16', or:'\u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23 \u0b24\u0b3e\u0b30\u0b3f\u0b16, \u0b2a\u0b4d\u0b30\u0b15\u0b3e\u0b30, \u0b38\u0b42\u0b24\u0b15 \u0b15\u0b3e\u0b33 \u0b13 \u0b2d\u0b3e\u0b30\u0b24\u0b30\u0b41 \u0b26\u0b43\u0b36\u0b4d\u0b5f\u0b24\u0b3e' },
    vedicSolar:      { en:'\uD83C\uDF1E Vedic Significance \u2014 Surya Grahan', hi:'\uD83C\uDF1E \u0935\u0948\u0926\u093f\u0915 \u092e\u0939\u0924\u094d\u0935 \u2014 \u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923', te:'\uD83C\uDF1E \u0c35\u0c48\u0c26\u0c3f\u0c15 \u0c2e\u0c39\u0c24\u0c4d\u0c35\u0c02 \u2014 \u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\uD83C\uDF1E \u0bb5\u0bc7\u0ba4 \u0bae\u0bc1\u0b95\u0bcd\u0b95\u0bbf\u0baf\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bae\u0bcd \u2014 \u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\uD83C\uDF1E \u09ac\u09c8\u09a6\u09bf\u0995 \u0997\u09c1\u09b0\u09c1\u09a4\u09cd\u09ac \u2014 \u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\uD83C\uDF1E \u0ab5\u0ac8\u0aa6\u0abf\u0a95 \u0aae\u0ab9\u0aa4\u0acd\u0ab5 \u2014 \u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\uD83C\uDF1E \u0935\u0948\u0926\u093f\u0915 \u092e\u0939\u0924\u094d\u0935 \u2014 \u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923', kn:'\uD83C\uDF1E \u0cb5\u0cc8\u0ca6\u0cbf\u0c95 \u0cae\u0cb9\u0ca4\u0ccd\u0cb5 \u2014 \u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\uD83C\uDF1E \u0d35\u0d48\u0d26\u0d3f\u0d15 \u0d2a\u0d4d\u0d30\u0d3e\u0d27\u0d3e\u0d28\u0d4d\u0d2f\u0d02 \u2014 \u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\uD83C\uDF1E \u0a35\u0a48\u0a26\u0a3f\u0a15 \u0a2e\u0a39\u0a71\u0a24\u0a35 \u2014 \u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\uD83C\uDF1E \u0b2c\u0b48\u0b26\u0b3f\u0b15 \u0b17\u0b41\u0b30\u0b41\u0b24\u0b4d\u0b71 \u2014 \u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    vedicLunar:      { en:'\uD83C\uDF19 Vedic Significance \u2014 Chandra Grahan', hi:'\uD83C\uDF19 \u0935\u0948\u0926\u093f\u0915 \u092e\u0939\u0924\u094d\u0935 \u2014 \u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923', te:'\uD83C\uDF19 \u0c35\u0c48\u0c26\u0c3f\u0c15 \u0c2e\u0c39\u0c24\u0c4d\u0c35\u0c02 \u2014 \u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02', ta:'\uD83C\uDF19 \u0bb5\u0bc7\u0ba4 \u0bae\u0bc1\u0b95\u0bcd\u0b95\u0bbf\u0baf\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bae\u0bcd \u2014 \u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd', bn:'\uD83C\uDF19 \u09ac\u09c8\u09a6\u09bf\u0995 \u0997\u09c1\u09b0\u09c1\u09a4\u09cd\u09ac \u2014 \u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3', gu:'\uD83C\uDF19 \u0ab5\u0ac8\u0aa6\u0abf\u0a95 \u0aae\u0ab9\u0aa4\u0acd\u0ab5 \u2014 \u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3', mr:'\uD83C\uDF19 \u0935\u0948\u0926\u093f\u0915 \u092e\u0939\u0924\u094d\u0935 \u2014 \u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923', kn:'\uD83C\uDF19 \u0cb5\u0cc8\u0ca6\u0cbf\u0c95 \u0cae\u0cb9\u0ca4\u0ccd\u0cb5 \u2014 \u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3', ml:'\uD83C\uDF19 \u0d35\u0d48\u0d26\u0d3f\u0d15 \u0d2a\u0d4d\u0d30\u0d3e\u0d27\u0d3e\u0d28\u0d4d\u0d2f\u0d02 \u2014 \u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02', pa:'\uD83C\uDF19 \u0a35\u0a48\u0a26\u0a3f\u0a15 \u0a2e\u0a39\u0a71\u0a24\u0a35 \u2014 \u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23', or:'\uD83C\uDF19 \u0b2c\u0b48\u0b26\u0b3f\u0b15 \u0b17\u0b41\u0b30\u0b41\u0b24\u0b4d\u0b71 \u2014 \u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23' },
    sutakSolar:      { en:'\uD83D\uDD50 Surya Grahan \u2014 Sutak Kaal', hi:'\uD83D\uDD50 \u0938\u0942\u0930\u094d\u092f \u0917\u094d\u0930\u0939\u0923 \u2014 \u0938\u0942\u0924\u0915 \u0915\u093e\u0932', te:'\uD83D\uDD50 \u0c38\u0c42\u0c30\u0c4d\u0c2f\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u2014 \u0c38\u0c42\u0c24\u0c15 \u0c15\u0c3e\u0c32\u0c02', ta:'\uD83D\uDD50 \u0b9a\u0bc2\u0bb0\u0bbf\u0baf \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd \u2014 \u0b9a\u0bc2\u0ba4\u0b95 \u0b95\u0bbe\u0bb2\u0bae\u0bcd', bn:'\uD83D\uDD50 \u09b8\u09c2\u09b0\u09cd\u09af\u0997\u09cd\u09b0\u09b9\u09a3 \u2014 \u09b8\u09c2\u09a4\u0995 \u0995\u09be\u09b2', gu:'\uD83D\uDD50 \u0ab8\u0ac2\u0ab0\u0acd\u0aaf\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u2014 \u0ab8\u0ac2\u0aa4\u0a95 \u0a95\u0abe\u0ab3', mr:'\uD83D\uDD50 \u0938\u0942\u0930\u094d\u092f\u0917\u094d\u0930\u0939\u0923 \u2014 \u0938\u0942\u0924\u0915 \u0915\u093e\u0933', kn:'\uD83D\uDD50 \u0cb8\u0cc2\u0cb0\u0ccd\u0caf\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u2014 \u0cb8\u0cc2\u0ca4\u0c95 \u0c95\u0cbe\u0cb2', ml:'\uD83D\uDD50 \u0d38\u0d42\u0d30\u0d4d\u0d2f\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 \u2014 \u0d38\u0d42\u0d24\u0d15 \u0d15\u0d3e\u0d32\u0d02', pa:'\uD83D\uDD50 \u0a38\u0a42\u0a30\u0a1c \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u2014 \u0a38\u0a42\u0a24\u0a15 \u0a15\u0a3e\u0a32', or:'\uD83D\uDD50 \u0b38\u0b42\u0b30\u0b4d\u0b2f\u0b4d\u0b2f \u0b17\u0b4d\u0b30\u0b39\u0b23 \u2014 \u0b38\u0b42\u0b24\u0b15 \u0b15\u0b3e\u0b33' },
    sutakLunar:      { en:'\uD83D\uDD50 Chandra Grahan \u2014 Sutak Kaal', hi:'\uD83D\uDD50 \u091a\u0902\u0926\u094d\u0930 \u0917\u094d\u0930\u0939\u0923 \u2014 \u0938\u0942\u0924\u0915 \u0915\u093e\u0932', te:'\uD83D\uDD50 \u0c1a\u0c02\u0c26\u0c4d\u0c30\u0c17\u0c4d\u0c30\u0c39\u0c23\u0c02 \u2014 \u0c38\u0c42\u0c24\u0c15 \u0c15\u0c3e\u0c32\u0c02', ta:'\uD83D\uDD50 \u0b9a\u0ba8\u0bcd\u0ba4\u0bbf\u0bb0 \u0b95\u0bbf\u0bb0\u0b95\u0ba3\u0bae\u0bcd \u2014 \u0b9a\u0bc2\u0ba4\u0b95 \u0b95\u0bbe\u0bb2\u0bae\u0bcd', bn:'\uD83D\uDD50 \u099a\u09a8\u09cd\u09a6\u09cd\u09b0\u0997\u09cd\u09b0\u09b9\u09a3 \u2014 \u09b8\u09c2\u09a4\u0995 \u0995\u09be\u09b2', gu:'\uD83D\uDD50 \u0a9a\u0a82\u0aa6\u0acd\u0ab0\u0a97\u0acd\u0ab0\u0ab9\u0aa3 \u2014 \u0ab8\u0ac2\u0aa4\u0a95 \u0a95\u0abe\u0ab3', mr:'\uD83D\uDD50 \u091a\u0902\u0926\u094d\u0930\u0917\u094d\u0930\u0939\u0923 \u2014 \u0938\u0942\u0924\u0915 \u0915\u093e\u0933', kn:'\uD83D\uDD50 \u0c9a\u0c82\u0ca6\u0ccd\u0cb0\u0c97\u0ccd\u0cb0\u0cb9\u0ca3 \u2014 \u0cb8\u0cc2\u0ca4\u0c95 \u0c95\u0cbe\u0cb2', ml:'\uD83D\uDD50 \u0d1a\u0d28\u0d4d\u0d26\u0d4d\u0d30\u0d17\u0d4d\u0d30\u0d39\u0d23\u0d02 \u2014 \u0d38\u0d42\u0d24\u0d15 \u0d15\u0d3e\u0d32\u0d02', pa:'\uD83D\uDD50 \u0a1a\u0a70\u0a26\u0a30 \u0a17\u0a4d\u0a30\u0a39\u0a3f\u0a23 \u2014 \u0a38\u0a42\u0a24\u0a15 \u0a15\u0a3e\u0a32', or:'\uD83D\uDD50 \u0b1a\u0b28\u0b4d\u0b26\u0b4d\u0b30 \u0b17\u0b4d\u0b30\u0b39\u0b23 \u2014 \u0b38\u0b42\u0b24\u0b15 \u0b15\u0b3e\u0b33' },
  };
  function tEcl(key) {
    var m = location.pathname.match(/^\/([a-z]{2})\//i);
    var lang = (m && ECL_LANGS.indexOf(m[1].toLowerCase()) !== -1) ? m[1].toLowerCase() : 'en';
    var obj = ECL_I18N[key];
    if (!obj) return key;
    return obj[lang] || obj['en'] || key;
  }

  /* ─────────────────────────────────────────────────────────────────
     Styles
  ───────────────────────────────────────────────────────────────── */
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = [
      /* page wrapper */
      'html.' + WRAP_CLS + ' body,html.' + WRAP_CLS + ' main{background:#f7f3ee!important;}',
      'html.dark.' + WRAP_CLS + ' body,html.dark.' + WRAP_CLS + ' main{background:#1b1510!important;}',
      /* Hide every sibling of the overlay container — covers React children rendered before OR after the overlay */
      'html.' + WRAP_CLS + ' main > *:not(.' + CLS + '){display:none!important;}',
      '@keyframes pp-ecl-fadein{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}',
      '.' + CLS + '{width:100%;box-sizing:border-box;font-family:\'Inter\',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;animation:pp-ecl-fadein .35s ease both;}',

      /* page header */
      '.pp-ecl-hdr{max-width:80rem;margin:0 auto;padding:20px 1rem 16px;border-bottom:1px solid rgba(180,130,0,.15);}',
      '.dark .pp-ecl-hdr{border-bottom-color:rgba(255,200,100,.1);}',

      /* breadcrumb */
      '.pp-ecl-crumb{display:flex;align-items:center;flex-wrap:wrap;gap:3px 5px;font-size:12px;font-weight:600;color:#7A5C2A;margin-bottom:12px;padding:6px 10px;background:rgba(255,248,230,.7);border:1px solid rgba(180,130,0,.14);border-radius:7px;width:fit-content;}',
      '.dark .pp-ecl-crumb{background:rgba(34,25,10,.6);border-color:rgba(255,200,100,.1);color:rgba(220,180,100,.6);}',
      '.pp-ecl-crumb a{color:#9E1226;text-decoration:none;}.pp-ecl-crumb a:hover{color:#C8380A;text-decoration:underline;}',
      '.dark .pp-ecl-crumb a{color:#F4906A;}.dark .pp-ecl-crumb a:hover{color:#FFB880;}',
      '.pp-ecl-crumb-sep{color:#C8A060;font-size:11px;margin:0 1px;user-select:none;}',
      '.dark .pp-ecl-crumb-sep{color:rgba(220,180,100,.35);}',
      '.pp-ecl-crumb-cur{color:#4A2E12;font-weight:700;}.dark .pp-ecl-crumb-cur{color:rgba(240,210,150,.85);}',

      /* title */
      '.pp-ecl-title{font-family:Georgia,"Times New Roman",serif;font-size:clamp(22px,3.5vw,32px);font-weight:800;color:#1E0D04;line-height:1.2;margin:0 0 4px;letter-spacing:-.01em;}',
      '.dark .pp-ecl-title{color:#F5E6C8;}',
      '.pp-ecl-sub{font-size:13.5px;font-weight:600;color:#7A5C2A;margin:0;letter-spacing:.01em;}',
      '.dark .pp-ecl-sub{color:rgba(220,180,100,.7);}',

      /* body */
      '.pp-ecl-body{max-width:80rem;margin:0 auto;padding:20px 1rem 80px;box-sizing:border-box;}',

      /* tab switcher */
      '.pp-ecl-tabs{display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap;}',
      '.pp-ecl-tab{padding:7px 20px;border-radius:999px;border:1.5px solid #e5e7eb;background:#fff;font-size:.82rem;font-weight:700;cursor:pointer;color:#374151;text-decoration:none;transition:all .15s;white-space:nowrap;display:inline-block;}',
      '.dark .pp-ecl-tab{background:#1f2937;border-color:#374151;color:#d1d5db;}',
      '.pp-ecl-tab:hover,.pp-ecl-tab.active{border-color:#C8380A;background:#FFF7ED;color:#9E1226;}',
      '.dark .pp-ecl-tab:hover,.dark .pp-ecl-tab.active{background:#2c1405;border-color:#C8380A;color:#F4906A;}',

      /* ── NEXT ECLIPSE HERO ── */
      '.pp-ecl-hero{border-radius:16px;overflow:hidden;margin-bottom:28px;border:1.5px solid rgba(200,56,10,.2);background:#fff;box-shadow:0 4px 24px rgba(0,0,0,.06);}',
      '.dark .pp-ecl-hero{background:#1a1008;border-color:rgba(200,56,10,.3);box-shadow:0 4px 24px rgba(0,0,0,.3);}',
      '.pp-ecl-hero-top{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:16px;padding:20px 22px;background:linear-gradient(135deg,#FFF7ED,#fff8f0);border-bottom:1px solid rgba(200,56,10,.12);}',
      '.dark .pp-ecl-hero-top{background:linear-gradient(135deg,#1c0a05,#1a1008);border-bottom-color:rgba(200,56,10,.2);}',
      '.pp-ecl-hero-icon{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;}',
      '.pp-ecl-hero-icon-solar{background:radial-gradient(circle,#FEF3C7,#FDE68A);border:2px solid #F59E0B;box-shadow:0 0 16px rgba(251,191,36,.35);}',
      '.pp-ecl-hero-icon-lunar{background:radial-gradient(circle,#e2dff8,#c7c3f5);border:2px solid #7C3AED;box-shadow:0 0 16px rgba(124,58,237,.25);}',
      '.pp-ecl-hero-label{font-size:.62rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#C8380A;margin-bottom:3px;}',
      '.dark .pp-ecl-hero-label{color:#F4906A;}',
      '.pp-ecl-hero-name{font-family:Georgia,serif;font-size:1.15rem;font-weight:800;color:#1E0D04;line-height:1.2;margin:0 0 3px;}',
      '.dark .pp-ecl-hero-name{color:#F5E6C8;}',
      '.pp-ecl-hero-date{font-size:.85rem;font-weight:600;color:#7A5C2A;}',
      '.dark .pp-ecl-hero-date{color:rgba(220,180,100,.7);}',
      '.pp-ecl-hero-cd{text-align:right;flex-shrink:0;}',
      '.pp-ecl-cd-num{font-family:Georgia,serif;font-size:1.6rem;font-weight:900;color:#C8380A;line-height:1;}',
      '.dark .pp-ecl-cd-num{color:#F4906A;}',
      '.pp-ecl-cd-lbl{font-size:.62rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9ca3af;margin-top:2px;}',
      '.pp-ecl-hero-body{padding:16px 22px;display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;}',
      '.pp-ecl-hstat{background:rgba(255,248,230,.6);border:1px solid rgba(180,130,0,.14);border-radius:10px;padding:10px 12px;}',
      '.dark .pp-ecl-hstat{background:rgba(28,20,8,.5);border-color:rgba(255,200,100,.1);}',
      '.pp-ecl-hstat-lbl{font-size:.62rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#9ca3af;margin-bottom:4px;}',
      '.dark .pp-ecl-hstat-lbl{color:rgba(200,170,100,.5);}',
      '.pp-ecl-hstat-val{font-size:.88rem;font-weight:700;color:#1E0D04;line-height:1.35;}',
      '.dark .pp-ecl-hstat-val{color:#F5E6C8;}',
      '.pp-ecl-hstat-val.india{color:#9E1226;font-size:.82rem;font-weight:600;}',
      '.dark .pp-ecl-hstat-val.india{color:#F4906A;}',
      '.pp-ecl-sutak{margin:0 22px 16px;padding:10px 14px;background:rgba(200,56,10,.06);border:1px solid rgba(200,56,10,.18);border-radius:10px;font-size:.82rem;color:#374151;line-height:1.55;}',
      '.dark .pp-ecl-sutak{background:rgba(200,56,10,.1);border-color:rgba(200,56,10,.25);color:#d1d5db;}',
      '.pp-ecl-sutak strong{color:#9E1226;font-weight:700;}',
      '.dark .pp-ecl-sutak strong{color:#F4906A;}',

      /* section heading */
      '.pp-ecl-sec-title{font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#9ca3af;margin:0 0 14px;padding-bottom:7px;border-bottom:1.5px solid #f3f4f6;display:flex;align-items:center;gap:8px;}',
      '.dark .pp-ecl-sec-title{color:#6b7280;border-color:#1f2937;}',
      '.pp-ecl-sec-title span{flex:1;}',
      '.pp-ecl-sec-legend{display:flex;gap:10px;flex-wrap:wrap;}',
      '.pp-ecl-leg-dot{display:inline-flex;align-items:center;gap:4px;font-size:.65rem;font-weight:700;color:#6b7280;}',
      '.pp-ecl-leg-dot::before{content:"";width:8px;height:8px;border-radius:50%;display:inline-block;}',
      '.pp-ecl-leg-dot.upcoming::before{background:#16a34a;}',
      '.pp-ecl-leg-dot.past::before{background:#d1d5db;}',
      '.dark .pp-ecl-leg-dot.past::before{background:#374151;}',

      /* eclipse cards grid */
      '.pp-ecl-cards{display:grid;gap:10px;margin-bottom:36px;}',

      /* individual card */
      '.pp-ecl-card{display:grid;grid-template-columns:72px 1fr;border-radius:13px;border:1px solid #f0ebe3;background:#fff;overflow:hidden;transition:box-shadow .15s,border-color .15s;position:relative;}',
      '.dark .pp-ecl-card{background:#161b22;border-color:#21262d;}',
      '.pp-ecl-card.upcoming:hover{box-shadow:0 4px 18px rgba(0,0,0,.08);border-color:#C8380A;}',
      '.dark .pp-ecl-card.upcoming:hover{box-shadow:0 4px 18px rgba(0,0,0,.4);border-color:#C8380A;}',
      '.pp-ecl-card.past{opacity:.62;}',
      '.pp-ecl-card.next-up{border-color:#C8380A;border-width:2px;box-shadow:0 4px 20px rgba(200,56,10,.12);}',
      '.dark .pp-ecl-card.next-up{box-shadow:0 4px 20px rgba(200,56,10,.2);}',

      /* "NEXT" ribbon */
      '.pp-ecl-ribbon{position:absolute;top:10px;right:-22px;background:#C8380A;color:#fff;font-size:.58rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 28px;transform:rotate(45deg);transform-origin:center;z-index:2;white-space:nowrap;}',

      /* "PAST" label */
      '.pp-ecl-past-badge{position:absolute;top:8px;right:8px;background:#f3f4f6;color:#9ca3af;font-size:.58rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase;padding:2px 8px;border-radius:999px;border:1px solid #e5e7eb;}',
      '.dark .pp-ecl-past-badge{background:#21262d;color:#6b7280;border-color:#374151;}',

      /* date column */
      '.pp-ecl-datecol{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 6px;background:#FFF7ED;border-right:1px solid rgba(200,56,10,.1);}',
      '.dark .pp-ecl-datecol{background:#1c0a05;border-right-color:rgba(200,56,10,.18);}',
      '.pp-ecl-card.past .pp-ecl-datecol{background:#f9f9f9;}',
      '.dark .pp-ecl-card.past .pp-ecl-datecol{background:#111418;}',
      '.pp-ecl-dday{font-family:Georgia,serif;font-size:1.45rem;font-weight:900;line-height:1;color:#1E0D04;}',
      '.dark .pp-ecl-dday{color:#F5E6C8;}',
      '.pp-ecl-card.past .pp-ecl-dday{color:#9ca3af;}.dark .pp-ecl-card.past .pp-ecl-dday{color:#4b5563;}',
      '.pp-ecl-dmon{font-size:.58rem;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#9ca3af;margin-top:2px;}',
      '.pp-ecl-dyr{font-size:.6rem;font-weight:600;color:#C8380A;margin-top:1px;}',
      '.pp-ecl-card.past .pp-ecl-dyr{color:#9ca3af;}.dark .pp-ecl-card.past .pp-ecl-dyr{color:#4b5563;}',

      /* card body */
      '.pp-ecl-main{padding:13px 15px 13px;}',
      '.pp-ecl-ctop{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:6px;}',
      '.pp-ecl-cname{font-weight:700;font-size:.9rem;color:#111827;}',
      '.dark .pp-ecl-cname{color:#e5e7eb;}',
      '.pp-ecl-card.past .pp-ecl-cname{color:#6b7280;}.dark .pp-ecl-card.past .pp-ecl-cname{color:#4b5563;}',
      '.pp-ecl-badge{display:inline-block;font-size:.6rem;font-weight:800;padding:2px 8px;border-radius:999px;border:1px solid;white-space:nowrap;letter-spacing:.04em;}',
      '.pp-ecl-meta{display:flex;flex-wrap:wrap;gap:4px 16px;margin-bottom:7px;}',
      '.pp-ecl-mi{font-size:.78rem;color:#6b7280;line-height:1.4;}.dark .pp-ecl-mi{color:#9ca3af;}',
      '.pp-ecl-ml{font-weight:700;color:#374151;}.dark .pp-ecl-ml{color:#d1d5db;}',
      '.pp-ecl-india{font-size:.78rem;color:#374151;padding:6px 10px;background:#FFF7ED;border-left:3px solid #C8380A;border-radius:0 6px 6px 0;line-height:1.5;margin-bottom:6px;}',
      '.dark .pp-ecl-india{background:#1c0a05;color:#d1d5db;}',
      '.pp-ecl-card.past .pp-ecl-india{border-left-color:#9ca3af;background:#f9f9f9;}.dark .pp-ecl-card.past .pp-ecl-india{background:#111418;border-left-color:#374151;}',
      '.pp-ecl-desc{font-size:.77rem;color:#6b7280;line-height:1.55;border-top:1px solid #f3f4f6;padding-top:7px;margin-top:4px;}',
      '.dark .pp-ecl-desc{color:#9ca3af;border-top-color:#21262d;}',

      /* countdown chip inside card */
      '.pp-ecl-cd-chip{display:inline-flex;align-items:center;gap:5px;background:rgba(200,56,10,.08);border:1px solid rgba(200,56,10,.2);color:#C8380A;font-size:.68rem;font-weight:700;padding:2px 9px;border-radius:999px;margin-bottom:6px;}',
      '.dark .pp-ecl-cd-chip{background:rgba(200,56,10,.12);border-color:rgba(200,56,10,.3);color:#F4906A;}',
      '.pp-ecl-cd-chip::before{content:"⏱";font-size:.75rem;}',

      /* info boxes */
      '.pp-ecl-infogrid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:32px;}',
      '.pp-ecl-infobox{padding:18px 20px;background:#FFF7ED;border-left:4px solid #C8380A;border-radius:0 12px 12px 0;line-height:1.7;}',
      '.dark .pp-ecl-infobox{background:#1c0a05;border-left-color:#C8380A;}',
      '.pp-ecl-infobox h3{font-family:Georgia,serif;font-size:.97rem;font-weight:800;color:#1E0D04;margin:0 0 10px;display:flex;align-items:center;gap:8px;}',
      '.dark .pp-ecl-infobox h3{color:#F5E6C8;}',
      '.pp-ecl-infobox p,.pp-ecl-infobox li{font-size:.84rem;color:#374151;margin:4px 0;}',
      '.dark .pp-ecl-infobox p,.dark .pp-ecl-infobox li{color:#d1d5db;}',
      '.pp-ecl-infobox ul{padding-left:1.3em;margin:6px 0;}',
      '.pp-ecl-infobox ul li{margin:5px 0;}',
      '.pp-ecl-infobox em{font-style:italic;color:#9E1226;}.dark .pp-ecl-infobox em{color:#F4906A;}',
      '.pp-ecl-infobox strong{font-weight:700;color:#1E0D04;}.dark .pp-ecl-infobox strong{color:#F5E6C8;}',

      /* type legend */
      '.pp-ecl-type-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-bottom:28px;}',
      '.pp-ecl-type-card{padding:12px 14px;border-radius:10px;border:1px solid #f0ebe3;background:#fff;}',
      '.dark .pp-ecl-type-card{background:#161b22;border-color:#21262d;}',
      '.pp-ecl-type-name{font-size:.8rem;font-weight:800;color:#1E0D04;margin-bottom:4px;display:flex;align-items:center;gap:6px;}',
      '.dark .pp-ecl-type-name{color:#F5E6C8;}',
      '.pp-ecl-type-desc{font-size:.76rem;color:#6b7280;line-height:1.5;}',
      '.dark .pp-ecl-type-desc{color:#9ca3af;}',

      /* ── YEAR FILTER BAR ── */
      '.pp-ecl-yr-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:18px;padding:12px 14px;background:#fff;border:1px solid #f0ebe3;border-radius:12px;}',
      '.dark .pp-ecl-yr-bar{background:#161b22;border-color:#21262d;}',
      '.pp-ecl-yr-label{font-size:.68rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#9ca3af;margin-right:4px;white-space:nowrap;flex-shrink:0;}',
      '.dark .pp-ecl-yr-label{color:#6b7280;}',
      '.pp-ecl-yr-pills{display:flex;gap:6px;flex-wrap:wrap;}',
      '.pp-ecl-yr-pill{padding:5px 14px;border-radius:999px;border:1.5px solid #e5e7eb;background:#f9fafb;font-size:.78rem;font-weight:700;cursor:pointer;color:#374151;transition:all .15s;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;user-select:none;}',
      '.dark .pp-ecl-yr-pill{background:#1f2937;border-color:#374151;color:#d1d5db;}',
      '.pp-ecl-yr-pill:hover{border-color:#C8380A;background:#FFF7ED;color:#9E1226;}',
      '.dark .pp-ecl-yr-pill:hover{border-color:#C8380A;background:#2c1405;color:#F4906A;}',
      '.pp-ecl-yr-pill.active{border-color:#C8380A;background:#C8380A;color:#fff;box-shadow:0 2px 8px rgba(200,56,10,.3);}',
      '.dark .pp-ecl-yr-pill.active{background:#C8380A;border-color:#C8380A;color:#fff;}',
      '.pp-ecl-yr-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 4px;border-radius:999px;font-size:.62rem;font-weight:800;background:rgba(0,0,0,.1);color:inherit;}',
      '.pp-ecl-yr-pill.active .pp-ecl-yr-count{background:rgba(255,255,255,.25);}',
      '.pp-ecl-yr-empty{padding:32px 0;text-align:center;color:#9ca3af;font-size:.85rem;font-style:italic;}',
      '.dark .pp-ecl-yr-empty{color:#6b7280;}',

      /* responsive */
      '@media(max-width:700px){',
        '.pp-ecl-infogrid{grid-template-columns:1fr;}',
        '.pp-ecl-card{grid-template-columns:54px 1fr;}',
        '.pp-ecl-dday{font-size:1.15rem;}',
        '.pp-ecl-hdr{padding:14px .75rem 12px;}',
        '.pp-ecl-body{padding:14px .75rem 60px;}',
        '.pp-ecl-title{font-size:20px;}',
        '.pp-ecl-hero-top{grid-template-columns:auto 1fr;}',
        '.pp-ecl-hero-cd{display:none;}',
        '.pp-ecl-type-grid{grid-template-columns:1fr 1fr;}',
        '.pp-ecl-yr-bar{padding:10px 12px;}',
      '}',
    ].join('');
    document.head.appendChild(s);
  }

  /* ─────────────────────────────────────────────────────────────────
     Container management
  ───────────────────────────────────────────────────────────────── */
  function ensureContainer() {
    var main = document.querySelector('main') || document.body;
    var existing = main.querySelector(':scope > .' + CLS);
    if (existing) return existing;
    var c = document.createElement('div');
    c.className = CLS;
    main.appendChild(c);
    return c;
  }

  function removeContainer() {
    var main = document.querySelector('main') || document.body;
    var c = main.querySelector(':scope > .' + CLS);
    if (c) c.remove();
    document.documentElement.classList.remove(WRAP_CLS);
  }

  /* ─────────────────────────────────────────────────────────────────
     Year selector builder
  ───────────────────────────────────────────────────────────────── */
  function buildYearSelector(list, activeYr) {
    var years    = getYears(list);
    var totalAll = list.length;

    /* Count per year */
    var counts = {};
    list.forEach(function (e) {
      var y = getYear(e);
      counts[y] = (counts[y] || 0) + 1;
    });

    function pill(val, label, count, isActive) {
      return (
        '<button class="pp-ecl-yr-pill' + (isActive ? ' active' : '') + '" data-yr="' + val + '">' +
          label +
          '<span class="pp-ecl-yr-count">' + count + '</span>' +
        '</button>'
      );
    }

    var pills = pill('all', tEcl('all'), totalAll, activeYr === 'all');
    years.forEach(function (y) {
      pills += pill(String(y), String(y), counts[y] || 0, String(activeYr) === String(y));
    });

    return (
      '<div class="pp-ecl-yr-bar" id="pp-ecl-yr-bar">' +
        '<span class="pp-ecl-yr-label">' + tEcl('filterByYear') + '</span>' +
        '<div class="pp-ecl-yr-pills">' + pills + '</div>' +
      '</div>'
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     Card builder
  ───────────────────────────────────────────────────────────────── */
  function buildCard(e, isNext) {
    var d       = parseDate(e.date);
    var past    = isPast(e);
    var cd      = !past ? countdown(e) : null;
    var yr      = getYear(e);
    var cardCls = 'pp-ecl-card' + (past ? ' past' : ' upcoming') + (isNext ? ' next-up' : '');

    var ribbon  = isNext ? '<div class="pp-ecl-ribbon">' + tEcl('next') + '</div>' : '';
    var pastBadge = past ? '<div class="pp-ecl-past-badge">' + tEcl('past') + '</div>' : '';
    var cdChip  = (!past && cd) ? '<div class="pp-ecl-cd-chip">' + esc(cd) + ' ' + tEcl('away') + '</div>' : '';

    return (
      '<div class="' + cardCls + '" data-year="' + yr + '">' +
        ribbon + pastBadge +
        '<div class="pp-ecl-datecol">' +
          '<div class="pp-ecl-dday">'  + esc(d.day) + '</div>' +
          '<div class="pp-ecl-dmon">'  + esc(d.mon) + '</div>' +
          '<div class="pp-ecl-dyr">'   + esc(d.yr)  + '</div>' +
        '</div>' +
        '<div class="pp-ecl-main">' +
          cdChip +
          '<div class="pp-ecl-ctop">' +
            '<span class="pp-ecl-cname">' + esc(e.name) + '</span>' +
            '<span class="pp-ecl-badge" style="' + badgeStyle(e.type) + '">' + esc(e.type) + '</span>' +
          '</div>' +
          '<div class="pp-ecl-meta">' +
            '<span class="pp-ecl-mi"><span class="pp-ecl-ml">' + tEcl('coverage') + ':</span> ' + esc(e.coverage) + '</span>' +
            '<span class="pp-ecl-mi"><span class="pp-ecl-ml">' + tEcl('duration') + ':</span> '  + esc(e.duration) + '</span>' +
            '<span class="pp-ecl-mi"><span class="pp-ecl-ml">' + tEcl('tithi') + ':</span> '     + esc(e.tithi)    + '</span>' +
            '<span class="pp-ecl-mi"><span class="pp-ecl-ml">' + tEcl('visibleIn') + ':</span> ' + esc(e.visibility) + '</span>' +
          '</div>' +
          '<div class="pp-ecl-india">\uD83C\uDF0F <strong>' + tEcl('india') + ':</strong> ' + esc(e.india) + '</div>' +
          (e.sutakHours > 0
            ? '<div class="pp-ecl-india" style="border-left-color:#7C3AED;background:rgba(124,58,237,.05);">\uD83D\uDD50 <strong>' + tEcl('sutakKaal') + ':</strong> ' + esc(e.sutakNote) + '</div>'
            : '') +
          '<div class="pp-ecl-desc">' + esc(e.details) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     Hero section — next upcoming eclipse
  ───────────────────────────────────────────────────────────────── */
  function buildHero(next, isSolar) {
    if (!next) return '';
    var cd = countdown(next);
    var iconCls = isSolar ? 'pp-ecl-hero-icon-solar' : 'pp-ecl-hero-icon-lunar';
    var icon    = isSolar ? '☀️' : '🌑';

    return (
      '<div class="pp-ecl-hero">' +
        '<div class="pp-ecl-hero-top">' +
          '<div class="pp-ecl-hero-icon ' + iconCls + '">' + icon + '</div>' +
          '<div>' +
            '<div class="pp-ecl-hero-label">' + (isSolar ? tEcl('nextSurya') : tEcl('nextChandra')) + '</div>' +
            '<div class="pp-ecl-hero-name">' + esc(next.name) + '</div>' +
            '<div class="pp-ecl-hero-date">' + esc(next.date) + ' &nbsp;·&nbsp; ' + esc(next.tithi) + '</div>' +
          '</div>' +
          '<div class="pp-ecl-hero-cd">' +
            '<div class="pp-ecl-cd-num">' + esc(cd || '—') + '</div>' +
            '<div class="pp-ecl-cd-lbl">' + tEcl('toEclipse') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pp-ecl-hero-body">' +
          '<div class="pp-ecl-hstat"><div class="pp-ecl-hstat-lbl">' + tEcl('eclipseType') + '</div><div class="pp-ecl-hstat-val">' + esc(next.type) + '</div></div>' +
          '<div class="pp-ecl-hstat"><div class="pp-ecl-hstat-lbl">' + tEcl('coverage') + '</div><div class="pp-ecl-hstat-val">' + esc(next.coverage) + '</div></div>' +
          '<div class="pp-ecl-hstat"><div class="pp-ecl-hstat-lbl">' + tEcl('duration') + '</div><div class="pp-ecl-hstat-val">' + esc(next.duration) + '</div></div>' +
          '<div class="pp-ecl-hstat"><div class="pp-ecl-hstat-lbl">' + tEcl('visibility') + '</div><div class="pp-ecl-hstat-val">' + esc(next.visibility) + '</div></div>' +
          '<div class="pp-ecl-hstat" style="grid-column:1/-1;"><div class="pp-ecl-hstat-lbl">' + tEcl('indiaVisibility') + '</div><div class="pp-ecl-hstat-val india">' + esc(next.india) + '</div></div>' +
        '</div>' +
        (next.sutakHours > 0
          ? '<div class="pp-ecl-sutak">\uD83D\uDD50 <strong>' + tEcl('sutakKaal') + ':</strong> ' + esc(next.sutakNote) + '</div>'
          : '<div class="pp-ecl-sutak">\u2139\uFE0F <strong>' + tEcl('sutakKaal') + ':</strong> ' + esc(next.sutakNote) + '</div>') +
      '</div>'
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     Eclipse type explainer cards
  ───────────────────────────────────────────────────────────────── */
  function buildTypeGuide(isSolar) {
    if (isSolar) {
      return (
        '<div class="pp-ecl-sec-title"><span>' + tEcl('typesSolar') + '</span></div>' +
        '<div class="pp-ecl-type-grid">' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Total') + '">Total</span> Total Solar Eclipse</div><div class="pp-ecl-type-desc">The Moon completely covers the Sun. The corona becomes visible. Requires solar eclipse glasses except during totality.</div></div>' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Annular') + '">Annular</span> Annular Solar Eclipse</div><div class="pp-ecl-type-desc">The Moon covers the centre of the Sun, leaving a bright "ring of fire" around the edges. Always requires eclipse glasses.</div></div>' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Partial') + '">Partial</span> Partial Solar Eclipse</div><div class="pp-ecl-type-desc">Only part of the Sun is covered by the Moon. Always requires proper solar eclipse glasses to view safely.</div></div>' +
        '</div>'
      );
    } else {
      return (
        '<div class="pp-ecl-sec-title"><span>' + tEcl('typesLunar') + '</span></div>' +
        '<div class="pp-ecl-type-grid">' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Total') + '">Total</span> Total Lunar Eclipse</div><div class="pp-ecl-type-desc">The Moon enters the Earth\'s full shadow (umbra) turning deep red — the "Blood Moon". Safe to view with the naked eye.</div></div>' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Partial') + '">Partial</span> Partial Lunar Eclipse</div><div class="pp-ecl-type-desc">Part of the Moon enters the umbra. A clear dark bite is visible on the lunar disc. Safe to view with the naked eye.</div></div>' +
          '<div class="pp-ecl-type-card"><div class="pp-ecl-type-name"><span class="pp-ecl-badge" style="' + badgeStyle('Penumbral') + '">Penumbral</span> Penumbral Lunar Eclipse</div><div class="pp-ecl-type-desc">The Moon passes through Earth\'s outer shadow (penumbra). Only a subtle dimming is visible. No Sutak applies per tradition.</div></div>' +
        '</div>'
      );
    }
  }

  /* ─────────────────────────────────────────────────────────────────
     Full page builder
  ───────────────────────────────────────────────────────────────── */
  function buildHTML() {
    var isSolar  = eclipseType() === 'solar';
    var lp       = langPrefix();
    var list     = isSolar ? SOLAR_ECLIPSES : LUNAR_ECLIPSES;
    var nxt      = nextEclipse(list);
    var curYear  = new Date().getFullYear();
    var years    = getYears(list);
    /* Default: current year if it exists in the data, else 'all' */
    var defYear  = years.indexOf(curYear) !== -1 ? String(curYear) : 'all';

    var title   = isSolar ? tEcl('solarTitle') : tEcl('lunarTitle');
    var sub     = isSolar ? tEcl('solarSub')   : tEcl('lunarSub');

    var breadcrumb =
      '<nav class="pp-ecl-crumb" aria-label="Breadcrumb">' +
        '<a href="' + lp + '/">' + tEcl('home') + '</a>' +
        '<span class="pp-ecl-crumb-sep">›</span>' +
        '<a href="' + lp + '/planets">' + tEcl('planets') + '</a>' +
        '<span class="pp-ecl-crumb-sep">›</span>' +
        '<span class="pp-ecl-crumb-cur">' + esc(isSolar ? tEcl('solarEclipse') : tEcl('lunarEclipse')) + '</span>' +
      '</nav>';

    var tabs =
      '<div class="pp-ecl-tabs">' +
        '<a class="pp-ecl-tab' + ( isSolar ? ' active' : '') + '" href="' + lp + '/planets/solar-eclipse">\u2600\uFE0F ' + tEcl('solarEclipse') + '</a>' +
        '<a class="pp-ecl-tab' + (!isSolar ? ' active' : '') + '" href="' + lp + '/planets/lunar-eclipse">\uD83C\uDF11 ' + tEcl('lunarEclipse') + '</a>' +
      '</div>';

    var cards = list.map(function (e) {
      return buildCard(e, e === nxt);
    }).join('');

    var secTitle =
      '<div class="pp-ecl-sec-title">' +
        '<span>' + (isSolar ? tEcl('solarSection') : tEcl('lunarSection')) + '</span>' +
        '<div class="pp-ecl-sec-legend">' +
          '<span class="pp-ecl-leg-dot upcoming">' + tEcl('upcoming') + '</span>' +
          '<span class="pp-ecl-leg-dot past">' + tEcl('past') + '</span>' +
        '</div>' +
      '</div>';

    /* Store default year for post-render filtering */
    buildHTML._defYear = defYear;

    var vedic = isSolar
      ? '<div class="pp-ecl-infobox"><h3>' + tEcl('vedicSolar') + '</h3>' +
          '<p>In Jyotish (Vedic astrology), the Sun represents the <strong>soul (Atma), vitality, father, and authority</strong>. A Solar Eclipse temporarily obscures solar energy, intensifying karmic effects for planets near the eclipse degree in your natal chart.</p>' +
          '<p>It is advised to avoid starting new ventures, travel, or eating during the Grahan period. Mantra recitation, meditation, and charitable acts performed during this time carry multiplied merit (<em>punya</em>).</p>' +
          '<p>Donating gold, wheat, or red cloth on the day of Surya Grahan is considered especially auspicious.</p>' +
        '</div>'
      : '<div class="pp-ecl-infobox"><h3>' + tEcl('vedicLunar') + '</h3>' +
          '<p>The Moon governs the <strong>mind (Manas), emotions, mother, and public life</strong>. During a Lunar Eclipse, the Moon\'s energy is shadowed, heightening emotional sensitivity and karmic influences from past actions.</p>' +
          '<p>Chanting the <em>Chandra Beej Mantra</em> — <span lang="sa">ॐ श्रां श्रीं श्रों सः चन्द्रमसे नमः</span> — during Grahan is considered highly auspicious and purifying for the mind and emotions.</p>' +
          '<p>Donating white items — rice, milk, white cloth, silver — on the eclipse day brings peace and emotional well-being.</p>' +
        '</div>';

    var sutak = isSolar
      ? '<div class="pp-ecl-infobox"><h3>' + tEcl('sutakSolar') + '</h3>' +
          '<ul>' +
            '<li>Sutak begins <strong>12 hours before</strong> the Solar Eclipse (first contact).</li>' +
            '<li>Cooking and eating are to be avoided during Sutak and Grahan time.</li>' +
            '<li>Temples remain closed; idol worship is prohibited during the Grahan period.</li>' +
            '<li>After the eclipse ends, take a bath and donate food or clothing (<em>daan</em>) for punya.</li>' +
            '<li>Pregnant women are advised to rest indoors during the entire eclipse duration.</li>' +
            '<li><strong>Sutak is not observed</strong> when the eclipse is not visible from India.</li>' +
          '</ul></div>'
      : '<div class="pp-ecl-infobox"><h3>' + tEcl('sutakLunar') + '</h3>' +
          '<ul>' +
            '<li>Sutak begins <strong>9 hours before</strong> the Lunar Eclipse (umbral phase).</li>' +
            '<li>Avoid cooking and eating during the Sutak period.</li>' +
            '<li>Sacred texts — <em>Ramayan, Bhagavad Gita, Vishnu Sahasranam</em> — may be recited throughout.</li>' +
            '<li>After the eclipse, bathe and offer <em>arghya</em> (water) to the Moon for peace.</li>' +
            '<li><strong>Penumbral eclipses do not carry Sutak</strong> in most traditional texts.</li>' +
            '<li><strong>Sutak is not observed</strong> when the eclipse is not visible from India.</li>' +
          '</ul></div>';

    return (
      '<div class="pp-ecl-hdr">' +
        breadcrumb +
        '<h1 class="pp-ecl-title">' + esc(title) + '</h1>' +
        '<p class="pp-ecl-sub">' + esc(sub) + '</p>' +
      '</div>' +
      '<div class="pp-ecl-body">' +
        tabs +
        buildHero(nxt, isSolar) +
        buildTypeGuide(isSolar) +
        secTitle +
        buildYearSelector(list, defYear) +
        '<div class="pp-ecl-cards" id="pp-ecl-cards">' + cards + '</div>' +
        '<div class="pp-ecl-yr-empty" id="pp-ecl-yr-empty" style="display:none;">' + tEcl('noEclipses') + '</div>' +
        '<div class="pp-ecl-infogrid">' + vedic + sutak + '</div>' +
      '</div>'
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     Year filter — apply + attach click handler
  ───────────────────────────────────────────────────────────────── */
  function applyYearFilter(yr) {
    var cardsEl  = document.getElementById('pp-ecl-cards');
    var emptyEl  = document.getElementById('pp-ecl-yr-empty');
    var bar      = document.getElementById('pp-ecl-yr-bar');
    if (!cardsEl) return;

    /* Update active pill */
    if (bar) {
      var pills = bar.querySelectorAll('.pp-ecl-yr-pill');
      pills.forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-yr') === yr);
      });
    }

    /* Show/hide cards */
    var cards   = cardsEl.querySelectorAll('.pp-ecl-card');
    var visible = 0;
    cards.forEach(function (card) {
      var show = yr === 'all' || card.getAttribute('data-year') === yr;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    /* Empty state */
    if (emptyEl) emptyEl.style.display = visible === 0 ? '' : 'none';
  }

  function attachYearFilter(defYear) {
    var bar = document.getElementById('pp-ecl-yr-bar');
    if (!bar) return;

    /* Apply the default filter immediately */
    applyYearFilter(defYear);

    /* Delegate clicks */
    bar.addEventListener('click', function (e) {
      var pill = e.target.closest('.pp-ecl-yr-pill');
      if (!pill) return;
      applyYearFilter(pill.getAttribute('data-yr'));
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     Live countdown ticker — refreshes every minute
  ───────────────────────────────────────────────────────────────── */
  var _tickInterval = null;

  function startTicker() {
    if (_tickInterval) return;
    _tickInterval = setInterval(function () {
      var chips = document.querySelectorAll('.pp-ecl-cd-chip');
      var hero  = document.querySelector('.pp-ecl-cd-num');
      var list  = eclipseType() === 'solar' ? SOLAR_ECLIPSES : LUNAR_ECLIPSES;
      var nxt   = nextEclipse(list);
      if (!nxt) return;
      var cd = countdown(nxt);
      chips.forEach(function (chip) {
        if (chip.closest('.pp-ecl-card.next-up')) {
          chip.textContent = (cd || '') + ' ' + tEcl('away');
        }
      });
      if (hero && cd) hero.textContent = cd;
    }, 60000);
  }

  function stopTicker() {
    if (_tickInterval) { clearInterval(_tickInterval); _tickInterval = null; }
  }

  /* ─────────────────────────────────────────────────────────────────
     Mount / Teardown
  ───────────────────────────────────────────────────────────────── */
  var _lastPath = null;

  function mount() {
    if (!isEclipsePage()) {
      removeContainer();
      stopTicker();
      _lastPath = null;
      return;
    }

    injectStyle();
    document.documentElement.classList.add(WRAP_CLS);

    var c = ensureContainer();
    if (_lastPath === location.pathname && c.firstChild) return;
    _lastPath = location.pathname;
    c.innerHTML = buildHTML();
    attachYearFilter(buildHTML._defYear || 'all');
    startTicker();
  }

  /* ─────────────────────────────────────────────────────────────────
     SPA navigation hook
  ───────────────────────────────────────────────────────────────── */
  function applyRouteClass() {
    if (isEclipsePage()) {
      injectStyle();
      document.documentElement.classList.add(WRAP_CLS);
    } else {
      document.documentElement.classList.remove(WRAP_CLS);
    }
  }

  function hookSpa() {
    var orig = history.pushState;
    history.pushState = function () {
      orig.apply(this, arguments);
      applyRouteClass();   /* instant — prevents React flash before 80 ms mount */
      setTimeout(mount, 80);
    };
    window.addEventListener('popstate', function () {
      applyRouteClass();
      setTimeout(mount, 80);
    });
  }

  function boot() {
    if (!window.__ppEclipseV4) {
      window.__ppEclipseV4 = true;
      hookSpa();
    }
    mount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
