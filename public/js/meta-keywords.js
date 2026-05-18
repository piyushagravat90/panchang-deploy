/**
 * meta-keywords.js  v2
 * ─────────────────────────────────────────────────────────────────
 * Dynamically updates <title>, <meta name="description">, and
 * <meta name="keywords"> based on the current SPA route.
 *
 * Runs on initial page load and on every pushState / popState so
 * all three SEO tags stay in sync as users navigate the app.
 *
 * Covers all pages:
 *   Home, Calendar, Muhurta (all slugs), Festivals, Planets, Blog,
 *   Astrology Utilities (all dosha + calculator pages).
 *
 * Keywords, titles, and descriptions use 2026 high-volume,
 * high-ranking search terms for each topic.
 */
(function () {
  'use strict';

  var SITE = 'Panchang.pro';

  /* ── Per-route SEO data ─────────────────────────────────────────
     Each key is the canonical path (language prefix stripped).
     title    → document.title
     desc     → <meta name="description">
     keywords → <meta name="keywords">
  ───────────────────────────────────────────────────────────────── */
  var SEO = {

    /* ── HOME ─────────────────────────────────────────────────────── */
    '/': {
      title: 'Panchang Today 2026 — Tithi, Nakshatra, Muhurat, Choghadiya, Rahu Kalam | ' + SITE,
      desc:  'Free daily Hindu Panchang 2026 with today\'s Tithi, Nakshatra, Yoga, Karana, Sunrise/Sunset, Choghadiya, Shubh Muhurat, Rahu Kalam, Hora and Festivals in 11 Indian languages — Hindi, Telugu, Tamil, Bengali, Gujarati, Marathi, Kannada, Malayalam, Punjabi, Odia and English.',
      kw:    'panchang today 2026, aaj ka panchang 2026, hindu panchang 2026, daily panchang, tithi today, nakshatra today, aaj ka shubh muhurat, choghadiya today, rahu kalam today, rahu kaal today, today sunrise sunset, today panchang india, gowri panchangam today, jain panchang, vikram samvat 2083, panchang calendar 2026, aaj ka tithi nakshatra yoga, amavasya 2026, purnima 2026, ekadashi 2026, hora today, pancha pakshi today, abhijit muhurat today, gulika kalam today, yamaganda today, panchang in hindi, panchang in telugu, panchang in tamil, today rashifal, free panchang online',
    },

    /* ── MONTHLY CALENDAR ─────────────────────────────────────────── */
    '/calendar': {
      title: 'Hindu Calendar 2026 — Monthly Panchang with Tithi, Nakshatra & Festivals | ' + SITE,
      desc:  'Browse the complete Hindu calendar 2026 month by month. View daily Tithi, Nakshatra, Yoga, auspicious days (Shubh Din), Ekadashi, Amavasya, Purnima and major Hindu festivals for every month in Vikram Samvat 2083.',
      kw:    'hindu calendar 2026, panchang calendar 2026, monthly panchang 2026, vikram samvat 2083 calendar, hindu festival calendar 2026, auspicious days 2026, shubh din 2026, ekadashi list 2026, amavasya dates 2026, purnima dates 2026, festival calendar india 2026, tithi calendar 2026, nakshatra calendar 2026, hindu religious calendar 2026, calendar with tithi and nakshatra 2026',
    },

    /* ── MUHURTA HUB ──────────────────────────────────────────────── */
    '/muhurta': {
      title: 'Shubh Muhurat 2026 — Auspicious Timings for All Occasions | ' + SITE,
      desc:  'Find today\'s Shubh Muhurat for Vivah, Griha Pravesh, Choghadiya, Hora, Rahu Kalam, Pancha Pakshi and more. Accurate auspicious timing for every occasion in 2026, calculated as per Vedic Panchang.',
      kw:    'shubh muhurat 2026, auspicious muhurat 2026, best time for puja 2026, muhurta today, aaj ka muhurat, hindu auspicious time, griha pravesh muhurat 2026, vivah muhurat 2026, shubh kaal 2026, marriage muhurat 2026, puja muhurat today, muhurat calculator, muhurta calendar 2026, best muhurat for new business 2026, vehicle purchase muhurat 2026, property purchase muhurat 2026',
    },

    /* ── MUHURTA SLUGS ────────────────────────────────────────────── */
    '/muhurta/choghadiya': {
      title: 'Choghadiya Today 2026 — Today\'s Auspicious & Inauspicious Time Slots | ' + SITE,
      desc:  'View today\'s Choghadiya chart with morning and evening time slots — Amrit, Shubh, Labh, Char (auspicious) and Rog, Kaal, Udveg (inauspicious). Accurate Choghadiya timings for your city in 2026.',
      kw:    'choghadiya today 2026, aaj ka choghadiya, choghadiya muhurta, choghadiya chart, morning choghadiya, evening choghadiya, shubh choghadiya, amrit choghadiya, labh choghadiya, char choghadiya, rog choghadiya, kaal choghadiya, ud vijay choghadiya, choghadiya timings today, daily choghadiya, choghadiya in hindi',
    },

    '/muhurta/hora': {
      title: 'Hora Today 2026 — Planetary Hora Timings for Today | ' + SITE,
      desc:  'Find today\'s Hora timings — Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn Hora for the day and night. Use planetary Hora to select the best time for important tasks in 2026.',
      kw:    'hora today 2026, hora chart today, hora muhurta, planetary hora, hora calculator, hora timings today, sun hora, moon hora, mars hora, mercury hora, jupiter hora, venus hora, saturn hora, hora in vedic astrology, best hora today, aaj ki hora, hora shubh samay',
    },

    '/muhurta/jain-pachchakkhaan': {
      title: 'Jain Pachchakkhaan Today 2026 — Jain Panchang & Vrat Timings | ' + SITE,
      desc:  'Accurate Jain Pachchakkhaan timings for today in 2026. Includes Jain Samvat calendar, Paryushana dates, vrat timings and festival dates as per the Jain religious calendar.',
      kw:    'jain pachchakkhaan today 2026, jain paryushana 2026, jain panchang 2026, jain samvat 2082, jain religious calendar, jain vrat calendar, jain festival dates 2026, jain pachchakkhaan timing, jain paryushan parv 2026',
    },

    '/muhurta/gowri-panchangam': {
      title: 'Gowri Panchangam Today 2026 — Nalla Neram & Auspicious Timings | ' + SITE,
      desc:  'Today\'s Gowri Panchangam with Nalla Neram (auspicious times) and inauspicious periods. Accurate Gowri Nalla Neram timings for Telugu and Tamil communities in 2026.',
      kw:    'gowri panchangam today 2026, gowri nalla neram today, nalla neram today, gowri panchang, good time today tamil, gowri panchangam timings, auspicious time today telugu, subha muhurtham today, gowri nalla neram 2026, nalla neram for today, lucky time today',
    },

    '/muhurta/panchaka-rahita': {
      title: 'Panchaka Rahita Days 2026 — Panchaka-Free Auspicious Dates | ' + SITE,
      desc:  'Find Panchaka Rahita (Panchaka-free) auspicious days in 2026. Avoid Panchaka Dosha nakshatras and plan your important events on safe, inauspicious-free dates per Vedic Panchang.',
      kw:    'panchaka rahita 2026, panchaka dosha 2026, panchaka days 2026, panchaka in astrology, panchaka nakshatras, avoid panchaka days, panchaka free days, panchaka rahit days 2026, auspicious days without panchaka 2026',
    },

    '/muhurta/rahu-kalam': {
      title: 'Rahu Kalam Today 2026 — Rahu Kaal Timings for Your City | ' + SITE,
      desc:  'Find today\'s Rahu Kalam (Rahu Kaal) timings for your city. Accurate daily Rahu Kaal start and end times for all days of the week in 2026. Avoid inauspicious Rahu periods for important work.',
      kw:    'rahu kalam today 2026, rahu kaal today, rahu kalam timings today, rahu kaal timing, rahu kalam chart, rahu kaam monday, rahu kalam tuesday, rahu kalam wednesday, aaj ka rahu kaal, rahu kaal by city, rahu kalam india, rahu kalam calculator, inauspicious time today, rahu kaal duration, daily rahu kaal',
    },

    '/muhurta/udaya-lagna': {
      title: 'Udaya Lagna Today 2026 — Rising Sign & Lagna Timings | ' + SITE,
      desc:  'View today\'s Udaya Lagna (rising ascendant) timings for 2026. Find the exact time each zodiac sign rises on the eastern horizon for your location, used in Vedic astrology for Muhurta selection.',
      kw:    'udaya lagna today 2026, lagna chart today, rising sign today, lagna calculator 2026, ascendant sign today, vedic lagna, lagna time today, udaya lagna muhurta, lagna in jyotish, lagna horoscope today',
    },

    '/muhurta/pancha-pakshi': {
      title: 'Pancha Pakshi Today 2026 — Five Bird Astrology Timings | ' + SITE,
      desc:  'Get today\'s Pancha Pakshi (Five Bird) shastra timings for 2026. Find your ruling bird\'s Eating, Ruling, Resting, Dying and Sleeping periods to plan activities for maximum success.',
      kw:    'pancha pakshi today 2026, five bird astrology 2026, pancha pakshi shastra, pancha pakshi calculation, pancha pakshi chart, bird astrology today, pancha pakshi timing, pancha pakshi system, pancha pakshi favorable time, pancha pakshi eating ruling resting dying sleeping',
    },

    '/muhurta/vivah-muhurat': {
      title: 'Vivah Muhurat 2026 — Best Wedding & Marriage Dates | ' + SITE,
      desc:  'Find the best Vivah Muhurat (marriage dates) for 2026. Complete list of auspicious Hindu wedding dates in Vikram Samvat 2083, with Tithi, Nakshatra, and Lagna details for each date.',
      kw:    'vivah muhurat 2026, marriage muhurat 2026, shadi muhurat 2026, best wedding dates 2026, shubh vivah muhurat 2026, hindu marriage dates 2026, vivah auspicious dates 2026, shaadi ka muhurat 2026, wedding muhurat calendar 2026, best date for marriage 2026 india, lagn muhurat 2026',
    },

    '/muhurta/griha-pravesh': {
      title: 'Griha Pravesh Muhurat 2026 — Auspicious Housewarming Dates | ' + SITE,
      desc:  'Find the best Griha Pravesh Muhurat for 2026. Auspicious dates and timings for house warming ceremony as per Vedic Panchang, with Tithi, Nakshatra, and planetary positions for each date.',
      kw:    'griha pravesh muhurat 2026, housewarming muhurat 2026, griha pravesh ceremony 2026, new home entry muhurat 2026, griha pravesh shubh din 2026, best date for griha pravesh 2026, auspicious housewarming 2026, griha pravesh puja muhurat 2026, new house muhurat 2026',
    },

    '/muhurta/vehicle-purchase': {
      title: 'Vehicle Purchase Muhurat 2026 — Best Days to Buy Car or Bike | ' + SITE,
      desc:  'Find auspicious Muhurat for buying a new vehicle in 2026. Best dates and timings for car and bike purchase as per Vedic astrology and Panchang to ensure prosperity and safety.',
      kw:    'vehicle purchase muhurat 2026, car purchase muhurat 2026, new vehicle muhurat 2026, bike purchase auspicious day 2026, shubh din for car 2026, auspicious day to buy car 2026, best date to buy vehicle 2026, vehicle shubh muhurat 2026, new car delivery muhurat 2026',
    },

    '/muhurta/property-purchase': {
      title: 'Property Purchase Muhurat 2026 — Best Days to Buy Land or Home | ' + SITE,
      desc:  'Find auspicious Muhurat for buying property, land, or a house in 2026. Shubh dates for property registration, plot purchase, and new home buying as per Vedic Panchang 2026.',
      kw:    'property purchase muhurat 2026, land purchase muhurat 2026, new property auspicious day 2026, plot purchase shubh muhurat 2026, best day to buy property 2026, property registration muhurat 2026, house purchase muhurat 2026, shubh din for property 2026',
    },

    /* ── FESTIVALS ────────────────────────────────────────────────── */
    '/festivals': {
      title: 'Hindu Festivals 2026 — Indian Festival Calendar & Vrat List | ' + SITE,
      desc:  'Complete list of Hindu festivals and holidays in 2026. Diwali, Holi, Navratri, Ganesh Chaturthi, Janmashtami, Ram Navami, Shivratri, Ekadashi, Amavasya, Purnima and all major Hindu vrat dates.',
      kw:    'hindu festivals 2026, indian festivals 2026, hindu festival calendar 2026, festivals in india 2026, diwali 2026, holi 2026, navratri 2026, dussehra 2026, ganesh chaturthi 2026, janmashtami 2026, ram navami 2026, makar sankranti 2026, basant panchami 2026, shivratri 2026, onam 2026, pongal 2026, festival list 2026, religious holidays india 2026, vrat list 2026, tyohar 2026, ekadashi fasting 2026',
    },

    /* ── PLANETARY POSITIONS ──────────────────────────────────────── */
    '/planets': {
      title: 'Planetary Positions Today 2026 — Current Planet Transits | ' + SITE,
      desc:  'View current planetary positions and transits for 2026. Accurate Vedic astrology planet positions — Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu — updated daily.',
      kw:    'planetary positions today 2026, planet positions astrology 2026, today planet transit, current planet positions, vedic astrology planet positions, graha sthiti today, rahu ketu position 2026, jupiter transit 2026, saturn transit 2026, mars transit 2026, venus position today, mercury position today, sun transit 2026, moon position today, planetary transit 2026, graha gochar 2026, planet movement astrology',
    },

    /* ── BLOG ─────────────────────────────────────────────────────── */
    '/blog': {
      title: 'Astrology & Panchang Blog 2026 — Vedic Astrology Articles | ' + SITE,
      desc:  'Read expert articles on Vedic astrology, Hindu Panchang, festivals, Muhurta, doshas and spiritual topics. Stay updated with the latest astrology insights, predictions and Panchang knowledge for 2026.',
      kw:    'panchang blog 2026, hindu astrology articles, vedic astrology blog, panchang articles, jyotish blog, astrology tips 2026, hindu festivals articles, tithi nakshatra information, panchang knowledge, astrology predictions 2026, vastu tips, muhurta articles, spiritual blog india, vedic knowledge, astrology explained',
    },

    /* ── ASTROLOGY UTILITIES HUB ──────────────────────────────────── */
    '/astrology': {
      title: 'Astrology Utilities 2026 — Free Vedic Astrology Calculators | ' + SITE,
      desc:  'Free Vedic astrology calculators for 2026 — Dosha checker, Moon Sign, Sun Sign, Janma Nakshatra, Rudraksha, Gemstone, Shani Sade Sati and more. Accurate birth chart analysis using Lahiri Ayanamsha.',
      kw:    'astrology calculators 2026, vedic astrology tools, free astrology calculator, dosha calculator, kundli calculator, birth chart calculator, janam kundali online, free horoscope calculator, vedic astrology free, jyotish calculator, astrology utilities, birth chart analysis free, moon sign calculator, sun sign calculator, nakshatra calculator, astrology dosha check, free birth chart india',
    },

    /* ── KALA SARPA DOSHA ─────────────────────────────────────────── */
    '/astrology/kala-sarpa-dosha': {
      title: 'Kala Sarpa Dosha Calculator 2026 — Free Kalsarp Dosha Check | ' + SITE,
      desc:  'Check Kala Sarpa Dosha (Kalsarp Dosh) in your birth chart free online. Enter your birth details to find which type of Kalsarp Yoga is present, its effects and Vedic remedies using Lahiri Ayanamsha.',
      kw:    'kala sarpa dosha calculator 2026, kalsarp dosha check, kala sarpa yoga, kalsarp dosh in kundali, kala sarpa dosha remedies, kalsarp dosha effects, kala sarpa dosha types, anant kalsarp dosha, kulik kalsarp dosha, vasuki kalsarp dosha, padma kalsarp dosha, rahu ketu kala sarpa, kalsarp dosha nivaran, free kalsarp dosha check',
    },

    /* ── MANGLIK DOSHA ────────────────────────────────────────────── */
    '/astrology/manglik-dosha': {
      title: 'Manglik Dosha Calculator 2026 — Am I Manglik? Free Mangal Dosha Check | ' + SITE,
      desc:  'Find out if you have Manglik Dosha (Mangal Dosh) in your horoscope. Free online Manglik Dosha calculator using birth date, time and place. Know the effects, cancellations and Vedic remedies.',
      kw:    'manglik dosha calculator 2026, mangal dosha check, manglik dosh in kundali, am i manglik, manglik dosha effects, manglik dosha remedies, mangal dosha cancellation, double manglik, manglik dosha in marriage, manglik kundali, mangal dosh nivaran, mars dosha in birth chart, free manglik dosha check',
    },

    /* ── PITRU DOSHA ──────────────────────────────────────────────── */
    '/astrology/pitru-dosha': {
      title: 'Pitru Dosha Calculator 2026 — Free Pitra Dosha Check & Remedies | ' + SITE,
      desc:  'Check Pitru Dosha (Pitra Dosh) in your birth chart free online. Enter birth details to detect ancestral debt dosha, understand its effects on career and family, and find Vedic remedies.',
      kw:    'pitru dosha calculator 2026, pitra dosha check, pitru dosh in kundali, pitru dosha remedies, pitra dosh effects, pitru dosha in birth chart, ancestors dosha, pitru dosha symptoms, pitru dosha puja, pitra dosha shanti, pinda daan pitru dosha, pitru dosha nivaran, free pitru dosha calculator',
    },

    /* ── GURU CHANDALA DOSHA ──────────────────────────────────────── */
    '/astrology/guru-chandala-dosha': {
      title: 'Guru Chandala Dosha Calculator 2026 — Jupiter-Rahu Conjunction Check | ' + SITE,
      desc:  'Check Guru Chandala Dosha (Jupiter-Rahu conjunction) in your birth chart free. Find Chandal Yoga effects on wisdom, education and spirituality, and get Vedic remedies to mitigate its impact.',
      kw:    'guru chandala dosha calculator 2026, jupiter rahu conjunction, guru rahu dosha, chandal yoga in kundali, guru chandal yoga effects, guru chandala dosha remedies, jupiter rahu dosha effects, chandal dosha in birth chart, rahu jupiter conjunction effects, guru chandal dosh nivaran, free guru chandala dosha check',
    },

    /* ── KALATHRA DOSHA ───────────────────────────────────────────── */
    '/astrology/kalathra-dosha': {
      title: 'Kalathra Dosha Calculator 2026 — Marriage & Spouse Dosha Check | ' + SITE,
      desc:  'Check Kalathra Dosha (7th house affliction) in your birth chart free. Discover if Venus, 7th house or its lord creates obstacles in marriage. Get effects and Vedic remedies for delayed marriage.',
      kw:    'kalathra dosha calculator 2026, kalatra dosha check, marriage obstacles dosha, 7th house dosha, spouse dosha in kundali, kalathra dosha effects, kalathra dosha remedies, delayed marriage dosha, venus dosha marriage, kalathra dosha in birth chart, marriage dosha calculator, free kalathra dosha check',
    },

    /* ── GANDA MOOLA DOSHA ────────────────────────────────────────── */
    '/astrology/ganda-moola-dosha': {
      title: 'Ganda Moola Dosha Calculator 2026 — Birth Star Dosha Check | ' + SITE,
      desc:  'Check Ganda Moola Dosha free online. Find if your Moon is in one of the six Ganda Moola nakshatras — Ashwini, Ashlesha, Magha, Jyeshtha, Mula, or Revati — and get Mool Shanti remedies.',
      kw:    'ganda moola dosha calculator 2026, ganda moola nakshatra check, ganda mool dosha, mool nakshatra dosha, ganda moola dosha effects, ganda moola dosha remedies, mool shanti puja, ashwini nakshatra dosha, ashlesha nakshatra dosha, magha nakshatra dosha, jyeshtha nakshatra dosha, mula nakshatra dosha, revati nakshatra dosha, ganda moola shanti, free ganda moola dosha check',
    },

    /* ── GHATA DOSHA ──────────────────────────────────────────────── */
    '/astrology/ghata-dosha': {
      title: 'Ghata Dosha Calculator 2026 — Mars-Saturn Conjunction Check | ' + SITE,
      desc:  'Check Ghata Dosha (Vighata Dosha) in your birth chart free. Detect Mars-Saturn conjunction in the same house, understand its effects on health and career, and find Vedic remedies.',
      kw:    'ghata dosha calculator 2026, vighata dosha check, mars saturn conjunction dosha, ghata dosha effects, ghata dosha remedies, ghata yoga in kundali, mars saturn conjunction in birth chart, ghata dosha in astrology, ghata dosha nivaran, free ghata dosha check, mars saturn dosha',
    },

    /* ── SHRAPIT DOSHA ────────────────────────────────────────────── */
    '/astrology/shrapit-dosha': {
      title: 'Shrapit Dosha Calculator 2026 — Saturn-Rahu Conjunction Check | ' + SITE,
      desc:  'Check Shrapit Dosha (cursed dosha from past life) in your birth chart free. Detect Saturn-Rahu conjunction, know its severe effects on life and marriage, and get powerful Vedic remedies.',
      kw:    'shrapit dosha calculator 2026, shrapit yoga check, saturn rahu conjunction dosha, shrapit dosh effects, shrapit dosha remedies, cursed dosha in kundali, shrapit dosha symptoms, shrapit yoga in birth chart, rahu saturn dosha, shrapit dosh nivaran, shrapit yoga effects on marriage, free shrapit dosha check',
    },

    /* ── MOON SIGN CALCULATOR ─────────────────────────────────────── */
    '/astrology/moon-sign': {
      title: 'Moon Sign Calculator 2026 — Find Your Chandra Rashi Free | ' + SITE,
      desc:  'Find your Moon Sign (Chandra Rashi / Janma Rashi) free online. Enter your date, time and place of birth to get your Vedic Moon Sign and learn about your personality, emotions and destiny.',
      kw:    'moon sign calculator 2026, chandra rashi calculator, janma rashi calculator, birth moon sign, moon sign by date of birth, rashi calculator online, chandra rashi finder, vedic moon sign, my moon sign, moon rashi check, what is my moon sign, rashi by birthdate, chandra lagna, moon sign horoscope 2026, free moon sign calculator india',
    },

    /* ── SUN SIGN CALCULATOR ──────────────────────────────────────── */
    '/astrology/sun-sign': {
      title: 'Sun Sign Calculator 2026 — Find Your Zodiac Sign Free | ' + SITE,
      desc:  'Find your Sun Sign (Surya Rashi / Western Zodiac Sign) free online by date of birth. Discover whether you are Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius or Pisces.',
      kw:    'sun sign calculator 2026, surya rashi calculator, western zodiac sign by date of birth, what is my sun sign, sun sign by birthdate, zodiac sign calculator, surya rashi finder, sun sign astrology 2026, aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces, free sun sign calculator, solar sign astrology',
    },

    /* ── JANMA NAKSHATRA CALCULATOR ───────────────────────────────── */
    '/astrology/janma-nakshatra': {
      title: 'Janma Nakshatra Calculator 2026 — Find Your Birth Star Free | ' + SITE,
      desc:  'Find your Janma Nakshatra (birth star) free online. Enter your birth date, time and place to get your Moon\'s nakshatra, pada, ruling planet and characteristics using Vedic astrology.',
      kw:    'janma nakshatra calculator 2026, birth star calculator, nakshatra by date of birth, janma nakshatra finder, birth nakshatra online, nakshatra calculator free, what is my nakshatra, 27 nakshatras, ashwini nakshatra, rohini nakshatra, pushya nakshatra, hasta nakshatra, chitra nakshatra, jyeshtha nakshatra, mula nakshatra, nakshatra characteristics, free janma nakshatra calculator india',
    },

    /* ── RUDRAKSH CALCULATOR ──────────────────────────────────────── */
    '/astrology/rudraksh-calculator': {
      title: 'Rudraksha Calculator 2026 — Which Rudraksh to Wear by Birth Chart | ' + SITE,
      desc:  'Find the best Rudraksha for you free online. Get personalised Rudraksha recommendation based on your birth date, time and place. Know the benefits of 1 Mukhi to 21 Mukhi Rudraksha for health, wealth and success.',
      kw:    'rudraksh calculator 2026, which rudraksha to wear, rudraksha by date of birth, best rudraksha for me, rudraksha mukhi calculator, 1 mukhi rudraksha, 5 mukhi rudraksha, rudraksha benefits, rudraksha for health wealth marriage, rudraksha recommendation calculator, free rudraksha calculator, which rudraksh suits me, rudraksha for zodiac sign 2026',
    },

    /* ── GEMSTONE CALCULATOR ──────────────────────────────────────── */
    '/astrology/gemstone-calculator': {
      title: 'Gemstone Calculator 2026 — Lucky Gemstone by Date of Birth | ' + SITE,
      desc:  'Find your lucky gemstone free online. Get personalised gemstone recommendation by birth chart — Ruby, Pearl, Red Coral, Emerald, Yellow Sapphire, Diamond, Blue Sapphire, Hessonite or Cat\'s Eye as per Vedic astrology.',
      kw:    'gemstone calculator 2026, which gemstone to wear, lucky gemstone by date of birth, rashi ratna calculator, gemstone recommendation astrology, ruby emerald yellow sapphire diamond blue sapphire hessonite cat eye pearl coral, navratna gemstone, gemstone by birth chart, free gemstone calculator india, ratna calculator, lucky stone for me, gemstone for zodiac sign 2026',
    },

    /* ── SHANI SADE SATI ──────────────────────────────────────────── */
    '/astrology/shani-sade-sati': {
      title: 'Shani Sade Sati Calculator 2026 — Check Saturn Sade Sati & Dhaiya | ' + SITE,
      desc:  'Check if Shani Sade Sati or Dhaiya is active for your Moon sign in 2026. Free Sade Sati calculator by date of birth — know the start/end dates, intensity, effects and powerful remedies.',
      kw:    'shani sade sati 2026, saturn sade sati calculator, sade sati check by date of birth, shani dhaiya 2026, sade sati effects 2026, shani sade sati remedies 2026, shani sade sati which rashi 2026, sade sati makar rashi 2026, sade sati kumbh rashi 2026, sade sati dhanu rashi 2026, saturn transit 2026 effects, shani gochar 2026, sade sati start end dates, free sade sati calculator',
    },
  };

  /* ── Language prefixes supported by the site ───────────────────── */
  var LANGS = ['hi','te','ta','bn','gu','mr','kn','ml','pa','or','en'];

  /* ── Strip the optional /:lang prefix to get canonical path ─────── */
  function canonicalPath(rawPath) {
    var parts = (rawPath || '/').replace(/\/+$/, '').split('/');
    if (parts.length > 1 && LANGS.indexOf((parts[1] || '').toLowerCase()) !== -1) {
      parts.splice(1, 1);
    }
    return parts.join('/') || '/';
  }

  /* ── Find best-matching SEO data for a given path ───────────────── */
  function seoFor(rawPath) {
    var path = canonicalPath(rawPath);

    /* Exact match */
    if (SEO[path]) return SEO[path];

    /* Longest prefix match */
    var best = null;
    var bestLen = 0;
    var keys = Object.keys(SEO);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === '/') continue;
      if (path === k || path.indexOf(k + '/') === 0 || path.indexOf(k) === 0) {
        if (k.length > bestLen) {
          bestLen = k.length;
          best = SEO[k];
        }
      }
    }
    return best || SEO['/'];
  }

  /* ── Helper: get or create a <meta> by name attribute ──────────── */
  function getMeta(name) {
    var tag = document.querySelector('meta[name="' + name + '"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', name);
      document.head.appendChild(tag);
    }
    return tag;
  }

  /* ── Apply SEO data for the given raw pathname ───────────────────── */
  function applySEO(rawPath) {
    var data = seoFor(rawPath);
    document.title = data.title;
    getMeta('description').setAttribute('content', data.desc);
    getMeta('keywords').setAttribute('content', data.kw);
  }

  /* ── Run on page load ───────────────────────────────────────────── */
  applySEO(window.location.pathname);

  /* ── Intercept pushState / replaceState (SPA navigation) ────────── */
  function patchHistory(method) {
    var orig = history[method].bind(history);
    history[method] = function (state, title, url) {
      var result = orig(state, title, url);
      if (url) {
        try {
          var newPath = new URL(String(url), window.location.href).pathname;
          applySEO(newPath);
        } catch (e) {
          applySEO(window.location.pathname);
        }
      }
      return result;
    };
  }
  patchHistory('pushState');
  patchHistory('replaceState');

  /* ── Handle browser back / forward ─────────────────────────────── */
  window.addEventListener('popstate', function () {
    applySEO(window.location.pathname);
  });

})();
