/**
 * MySQL auto-migration. Creates/verifies all required tables and seeds defaults.
 * Runs automatically on server startup; can also be invoked via `npm run migrate`.
 *
 * Idempotent — safe to run repeatedly.
 */
const bcrypt = require('bcryptjs');
const { pool, query, queryOne, ensureDatabase } = require('./db');
const { seedFestivals } = require('./seed-festivals');

const DEFAULT_NAV_LABELS = {
  '/': { en: "Today's Panchang", hi: 'आज का पंचांग', te: 'ఈ రోజు పంచాంగం', ta: 'இன்றைய பஞ்சாங்கம்', bn: 'আজকের পঞ্জিকা', gu: 'આજનું પંચાંગ', mr: 'आजचे पंचांग', kn: 'ಇಂದಿನ ಪಂಚಾಂಗ', ml: 'ഇന്നത്തെ പഞ്ചാംഗം', pa: 'ਅੱਜ ਦਾ ਪੰਚਾਂਗ', or: 'ଆଜିର ପଞ୍ଚାଙ୍ଗ' },
  '/calendar': { en: 'Monthly Calendar', hi: 'मासिक कैलेंडर', te: 'నెలవారీ క్యాలెండర్', ta: 'மாதாந்திர நாட்காட்டி', bn: 'মাসিক ক্যালেন্ডার', gu: 'માસિક કૅલેન્ડર', mr: 'मासिक कॅलेंडर', kn: 'ಮಾಸಿಕ ಕ್ಯಾಲೆಂಡರ್', ml: 'മാസിക കലണ്ടർ', pa: 'ਮਾਸਿਕ ਕੈਲੰਡਰ', or: 'ମାସିକ କ୍ୟାଲେଣ୍ଡର' },
  '/muhurta': { en: 'Muhurta', hi: 'मुहूर्त', te: 'ముహూర్తం', ta: 'முஹூர்த்தம்', bn: 'মুহূর্ত', gu: 'મુહૂર્ત', mr: 'मुहूर्त', kn: 'ಮುಹೂರ್ತ', ml: 'മുഹൂർത്തം', pa: 'ਮੁਹੂਰਤ', or: 'ମୁହୂର୍ତ୍ତ' },
  '/festivals': { en: 'Festivals', hi: 'त्योहार', te: 'పండుగలు', ta: 'திருவிழாக்கள்', bn: 'উৎসব', gu: 'તહેવાર', mr: 'सण', kn: 'ಹಬ್ಬಗಳು', ml: 'ഉത്സവങ്ങൾ', pa: 'ਤਿਉਹਾਰ', or: 'ପର୍ବପର୍ବାଣୀ' },
  '/planets': { en: 'Planets', hi: 'ग्रह', te: 'గ్రహాలు', ta: 'கிரகங்கள்', bn: 'গ্রহ', gu: 'ગ્રહ', mr: 'ग्रह', kn: 'ಗ್ರಹಗಳು', ml: 'ഗ്രഹങ്ങൾ', pa: 'ਗ੍ਰਹਿ', or: 'ଗ୍ରହ' },
  '/blog': { en: 'Blog', hi: 'ब्लॉग', te: 'బ్లాగ్', ta: 'வலைப்பதிவு', bn: 'ব্লগ', gu: 'બ્લોગ', mr: 'ब्लॉग', kn: 'ಬ್ಲಾಗ್', ml: 'ബ്ലോഗ്', pa: 'ਬਲੌਗ', or: 'ବ୍ଲଗ୍' },
};

async function migrate() {
  console.log('[migrate] Ensuring database exists...');
  await ensureDatabase();

  console.log('[migrate] Creating tables...');

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      email         VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      name          VARCHAR(255) DEFAULT NULL,
      role          VARCHAR(32) NOT NULL DEFAULT 'admin',
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS languages (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      code        VARCHAR(10) NOT NULL UNIQUE,
      name        VARCHAR(100) NOT NULL,
      native_name VARCHAR(100) DEFAULT NULL,
      enabled     TINYINT(1) NOT NULL DEFAULT 1,
      sort_order  INT NOT NULL DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS nav_items (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      parent_id   INT DEFAULT NULL,
      label       VARCHAR(255) NOT NULL,
      labels_json TEXT,
      href        VARCHAR(500) NOT NULL,
      icon        VARCHAR(100) DEFAULT '',
      sort_order  INT NOT NULL DEFAULT 0,
      visible     TINYINT(1) NOT NULL DEFAULT 1,
      is_external TINYINT(1) NOT NULL DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_nav_parent (parent_id),
      INDEX idx_nav_sort (sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS categories (
      id                INT AUTO_INCREMENT PRIMARY KEY,
      parent_id         INT DEFAULT NULL,
      name              VARCHAR(255) NOT NULL,
      slug              VARCHAR(255) NOT NULL UNIQUE,
      description       TEXT,
      featured_image    VARCHAR(500) DEFAULT NULL,
      meta_title        VARCHAR(255) DEFAULT NULL,
      meta_description  TEXT,
      meta_keywords     TEXT,
      meta_image        VARCHAR(500) DEFAULT NULL,
      canonical_url     VARCHAR(500) DEFAULT NULL,
      translations_json TEXT,
      sort_order        INT NOT NULL DEFAULT 0,
      created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_cat_parent (parent_id),
      INDEX idx_cat_slug (slug)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS festivals (
      id               INT AUTO_INCREMENT PRIMARY KEY,
      name             VARCHAR(500) NOT NULL,
      slug             VARCHAR(500) NOT NULL UNIQUE,
      date             DATE NOT NULL,
      festival_type    ENUM('National','Hindu','Islamic','Christian','Parsi','Sikh','Modern','Jain','Tithi') NOT NULL DEFAULT 'Hindu',
      excerpt          TEXT,
      content          MEDIUMTEXT,
      featured_image   VARCHAR(500) DEFAULT NULL,
      status           ENUM('draft','published') NOT NULL DEFAULT 'draft',
      sort_order       INT NOT NULL DEFAULT 0,
      meta_title       VARCHAR(255) DEFAULT NULL,
      meta_description TEXT,
      meta_keywords    TEXT,
      created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_festival_slug   (slug),
      INDEX idx_festival_date   (date),
      INDEX idx_festival_type   (festival_type),
      INDEX idx_festival_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS posts (
      id                INT AUTO_INCREMENT PRIMARY KEY,
      title             VARCHAR(500) NOT NULL,
      slug              VARCHAR(255) NOT NULL UNIQUE,
      excerpt           TEXT,
      content           MEDIUMTEXT,
      featured_image    VARCHAR(500) DEFAULT NULL,
      status            ENUM('draft','published') NOT NULL DEFAULT 'draft',
      category_id       INT DEFAULT NULL,
      author_id         INT DEFAULT NULL,
      meta_title        VARCHAR(255) DEFAULT NULL,
      meta_description  TEXT,
      meta_keywords     TEXT,
      meta_image        VARCHAR(500) DEFAULT NULL,
      canonical_url     VARCHAR(500) DEFAULT NULL,
      translations_json TEXT,
      published_at      DATETIME DEFAULT NULL,
      created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_post_slug (slug),
      INDEX idx_post_status (status),
      INDEX idx_post_cat (category_id),
      INDEX idx_post_pub (published_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Seed languages
  const langs = [
    ['en', 'English', 'English', 1],
    ['hi', 'Hindi', 'हिन्दी', 2],
    ['te', 'Telugu', 'తెలుగు', 3],
    ['ta', 'Tamil', 'தமிழ்', 4],
    ['bn', 'Bengali', 'বাংলা', 5],
    ['gu', 'Gujarati', 'ગુજરાતી', 6],
    ['mr', 'Marathi', 'मराठी', 7],
    ['kn', 'Kannada', 'ಕನ್ನಡ', 8],
    ['ml', 'Malayalam', 'മലയാളം', 9],
    ['pa', 'Punjabi', 'ਪੰਜਾਬੀ', 10],
    ['or', 'Odia', 'ଓଡ଼ିଆ', 11],
  ];
  for (const [code, name, native, ord] of langs) {
    await query(
      'INSERT IGNORE INTO languages (code, name, native_name, enabled, sort_order) VALUES (?, ?, ?, 1, ?)',
      [code, name, native, ord]
    );
  }

  // Seed default nav items. Blog points to /blog (rendered by the in-page overlay).
  const navs = [
    ["Today's Panchang", '/', 'LayoutDashboard', 1],
    ['Monthly Calendar', '/calendar', 'Calendar', 2],
    ['Muhurta', '/muhurta', 'Sun', 3],
    ['Festivals', '/festivals', 'Moon', 4],
    ['Planets', '/planets', 'SunMedium', 5],
    ['Blog', '/blog', 'BookOpen', 6],
    ['Astrology', '/astrology', 'Star', 7],
  ];
  for (const [label, href, icon, ord] of navs) {
    const existing = await queryOne('SELECT id FROM nav_items WHERE href = ?', [href]);
    if (!existing) {
      await query(
        'INSERT INTO nav_items (label, href, icon, sort_order, visible, is_external) VALUES (?, ?, ?, ?, 1, 0)',
        [label, href, icon, ord]
      );
    }
  }

  // Fill labels_json for default nav items where empty
  for (const [href, labels] of Object.entries(DEFAULT_NAV_LABELS)) {
    await query(
      "UPDATE nav_items SET labels_json = ? WHERE href = ? AND (labels_json IS NULL OR labels_json = '' OR labels_json = '{}')",
      [JSON.stringify(labels), href]
    );
  }

  // ---- Muhurat sub-menu items ----
  const muhurtaParent = await queryOne("SELECT id FROM nav_items WHERE href = '/muhurta'");
  if (muhurtaParent) {
    const subItems = [
      { href:'/muhurta/choghadiya',         labels:{en:'Choghadiya',hi:'चौघड़िया',te:'చౌఘడియా',ta:'சௌகதியா',bn:'চৌঘড়িয়া',gu:'ચોઘડિયા',mr:'चौघडिया',kn:'ಚೌಘಡಿಯಾ',ml:'ചൗഘടിയ',pa:'ਚੌਘੜੀਆ',or:'ଚୌଘଡ଼ିୟା'}, ord:1 },
      { href:'/muhurta/hora',               labels:{en:'Shubh Hora',hi:'शुभ होरा',te:'శుభ హోర',ta:'சுப ஹோரை',bn:'শুভ হোরা',gu:'શુભ હોરા',mr:'शुभ होरा',kn:'ಶುಭ ಹೋರಾ',ml:'ശുഭ ഹോര',pa:'ਸ਼ੁਭ ਹੋਰਾ',or:'ଶୁଭ ହୋରା'}, ord:2 },
      { href:'/muhurta/jain-pachchakkhaan', labels:{en:'Jain Pachchakkhaan',hi:'जैन पच्चक्खाण',te:'జైన పచ్చక్ఖాణ',ta:'ஜைன் பச்சக்காண்',bn:'জৈন পচ্চক্ষাণ',gu:'જૈન પચ્ચક્ખાણ',mr:'जैन पच्चक्खाण',kn:'ಜೈನ ಪಚ್ಚಕ್ಖಾಣ',ml:'ജൈൻ പച്ചക്ഖാൺ',pa:'ਜੈਨ ਪਚਕਖਾਣ',or:'ଜୈନ ପଚ୍ଚକ୍ଖାଣ'}, ord:3 },
      { href:'/muhurta/gowri-panchangam',   labels:{en:'Gowri Panchangam',hi:'गौरी पंचांगम',te:'గౌరి పంచాంగం',ta:'கௌரி பஞ்சாங்கம்',bn:'গৌরী পঞ্চাঙ্গম',gu:'ગૌરી પંચાંગમ',mr:'गौरी पंचांगम',kn:'ಗೌರಿ ಪಂಚಾಂಗಂ',ml:'ഗൗരി പഞ്ചാംഗം',pa:'ਗੌਰੀ ਪੰਚਾਂਗਮ',or:'ଗୌରୀ ପଞ୍ଚାଙ୍ଗମ'}, ord:4 },
      { href:'/muhurta/panchaka-rahita',    labels:{en:'Panchaka Rahita',hi:'पंचक रहित',te:'పంచక రహిత',ta:'பஞ்ச ரஹித',bn:'পঞ্চক রহিত',gu:'પંચક રહિત',mr:'पंचक रहित',kn:'ಪಂಚಕ ರಹಿತ',ml:'പഞ്ചക രഹിത',pa:'ਪੰਚਕ ਰਹਿਤ',or:'ପଞ୍ଚକ ରହିତ'}, ord:5 },
      { href:'/muhurta/rahu-kalam',         labels:{en:'Rahu Kalam',hi:'राहु काल',te:'రాహు కాలం',ta:'ராகு காலம்',bn:'রাহু কাল',gu:'રાહુ કાલ',mr:'राहू काल',kn:'ರಾಹು ಕಾಲ',ml:'രാഹു കാലം',pa:'ਰਾਹੂ ਕਾਲ',or:'ରାହୁ କାଳ'}, ord:6 },
      { href:'/muhurta/udaya-lagna',        labels:{en:'Udaya Lagna',hi:'उदय लग्न',te:'ఉదయ లగ్నం',ta:'உதய லக்னம்',bn:'উদয় লগ্ন',gu:'ઉદય લગ્ન',mr:'उदय लग्न',kn:'ಉದಯ ಲಗ್ನ',ml:'ഉദയ ലഗ്നം',pa:'ਉਦੈ ਲਗਨ',or:'ଉଦୟ ଲଗ୍ନ'}, ord:7 },
      { href:'/muhurta/pancha-pakshi',      labels:{en:'Pancha Pakshi',hi:'पंच पक्षी',te:'పంచ పక్షి',ta:'பஞ்ச பட்சி',bn:'পঞ্চ পক্ষী',gu:'પંચ પક્ષી',mr:'पंच पक्षी',kn:'ಪಂಚ ಪಕ್ಷಿ',ml:'പഞ്ച പക്ഷി',pa:'ਪੰਚ ਪਕਸ਼ੀ',or:'ପଞ୍ଚ ପକ୍ଷୀ'}, ord:8 },
      { href:'/muhurta/vivah-muhurat',      labels:{en:'Vivah Muhurat',hi:'विवाह मुहूर्त',te:'వివాహ ముహూర్తం',ta:'விவாக முகூர்த்தம்',bn:'বিবাহ মুহূর্ত',gu:'વિવાહ મુહૂર્ત',mr:'विवाह मुहूर्त',kn:'ವಿವಾಹ ಮುಹೂರ್ತ',ml:'വിവാഹ മുഹൂർത്തം',pa:'ਵਿਆਹ ਮੁਹੂਰਤ',or:'ବିବାହ ମୁହୂର୍ତ୍ତ'}, ord:9 },
      { href:'/muhurta/griha-pravesh',      labels:{en:'Griha Pravesh',hi:'गृह प्रवेश',te:'గృహ ప్రవేశ',ta:'கிரஹ பிரவேசம்',bn:'গৃহ প্রবেশ',gu:'ગૃહ પ્રવેશ',mr:'गृह प्रवेश',kn:'ಗೃಹ ಪ್ರವೇಶ',ml:'ഗൃഹ പ്രവേശം',pa:'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼',or:'ଗୃହ ପ୍ରବେଶ'}, ord:10 },
      { href:'/muhurta/vehicle-purchase',   labels:{en:'Vehicle Purchase',hi:'वाहन क्रय',te:'వాహన కొనుగోలు',ta:'வாகனம் வாங்க',bn:'বাহন ক্রয়',gu:'વાહન ખરીદી',mr:'वाहन खरेदी',kn:'ವಾಹನ ಖರೀದಿ',ml:'വാഹന വാങ്ങൽ',pa:'ਵਾਹਨ ਖਰੀਦ',or:'ଯାନ କିଣିବା'}, ord:11 },
      { href:'/muhurta/property-purchase',  labels:{en:'Property Purchase',hi:'सम्पत्ति क्रय',te:'ఆస్తి కొనుగోలు',ta:'சொத்து வாங்க',bn:'সম্পত্তি ক্রয়',gu:'મિલકત ખરીદી',mr:'मालमत्ता खरेदी',kn:'ಆಸ್ತಿ ಖରೀದಿ',ml:'വസ്തു വാങ്ങൽ',pa:'ਜਾਇਦਾਦ ਖਰੀਦ',or:'ସମ୍ପତ୍ତି କିଣିବା'}, ord:12 },
    ];
    let inserted = 0, updated = 0;
    for (const it of subItems) {
      const exists = await queryOne('SELECT id, parent_id FROM nav_items WHERE href = ?', [it.href]);
      if (!exists) {
        await query(
          `INSERT INTO nav_items (parent_id, label, labels_json, href, icon, sort_order, visible, is_external)
           VALUES (?, ?, ?, ?, '', ?, 1, 0)`,
          [muhurtaParent.id, it.labels.en, JSON.stringify(it.labels), it.href, it.ord]
        );
        inserted++;
      } else {
        // Backfill multilingual labels if missing, and re-attach to the Muhurta
        // parent if the row is orphaned (parent_id NULL or pointing elsewhere).
        await query(
          `UPDATE nav_items SET labels_json = ?
           WHERE id = ? AND (labels_json IS NULL OR labels_json = '' OR labels_json = '{}')`,
          [JSON.stringify(it.labels), exists.id]
        );
        if (exists.parent_id !== muhurtaParent.id) {
          await query('UPDATE nav_items SET parent_id = ?, visible = 1 WHERE id = ?', [muhurtaParent.id, exists.id]);
          updated++;
        }
      }
    }
    console.log(`[migrate] Muhurta sub-menu: ${inserted} inserted, ${updated} re-parented (parent id=${muhurtaParent.id}).`);
  } else {
    console.warn('[migrate] Muhurta parent nav_item not found — sub-menu items will not be seeded.');
  }

  // ---- Planets sub-menu items ----
  // First fix any self-referential row, then find the true parent
  await query("UPDATE nav_items SET parent_id = NULL WHERE href = '/planets' AND parent_id = id");
  const planetsParent = await queryOne("SELECT id FROM nav_items WHERE href = '/planets' AND (parent_id IS NULL OR parent_id = 0)");
  if (planetsParent) {
    // Force-update the parent label to "Planets" (overrides old "Planetary Positions" label)
    const planetsLabels = { en: 'Planets', hi: 'ग्रह', te: 'గ్రహాలు', ta: 'கிரகங்கள்', bn: 'গ্রহ', gu: 'ગ્રહ', mr: 'ग्रह', kn: 'ಗ್ರಹಗಳು', ml: 'ഗ്രഹങ്ങൾ', pa: 'ਗ੍ਰਹਿ', or: 'ଗ୍ରହ' };
    await query(
      "UPDATE nav_items SET label = 'Planets', labels_json = ?, parent_id = NULL WHERE id = ?",
      [JSON.stringify(planetsLabels), planetsParent.id]
    );

    const planetsSubItems = [
      {
        href: '/planets/positions',
        labels: { en: 'Planetary Positions', hi: 'ग्रह स्थिति', te: 'గ్రహ స్థానాలు', ta: 'கிரக நிலைகள்', bn: 'গ্রহের অবস্থান', gu: 'ગ્રહ સ્થિતિ', mr: 'ग्रह स्थिती', kn: 'ಗ್ರಹ ಸ್ಥಾನಗಳು', ml: 'ഗ്രഹ നിലകൾ', pa: 'ਗ੍ਰਹਿ ਸਥਿਤੀ', or: 'ଗ୍ରହ ସ୍ଥିତି' },
        ord: 1, vis: 1,
      },
      {
        href: '/planets/solar-eclipse',
        labels: { en: 'Solar Eclipse', hi: 'सूर्य ग्रहण', te: 'సూర్యగ్రహణం', ta: 'சூரிய கிரகணம்', bn: 'সূর্যগ্রহণ', gu: 'સૂર્યગ્રહણ', mr: 'सूर्यग्रहण', kn: 'ಸೂರ್ಯಗ್ರಹಣ', ml: 'സൂര്യഗ്രഹണം', pa: 'ਸੂਰਜ ਗ੍ਰਹਿਣ', or: 'ସୂର୍ଯ୍ୟ ଗ୍ରହଣ' },
        ord: 2, vis: 1,
      },
      {
        href: '/planets/lunar-eclipse',
        labels: { en: 'Lunar Eclipse', hi: 'चंद्र ग्रहण', te: 'చంద్రగ్రహణం', ta: 'சந்திர கிரகணம்', bn: 'চন্দ্রগ্রহণ', gu: 'ચંદ્રગ્રહણ', mr: 'चंद्रग्रहण', kn: 'ಚಂದ್ರಗ್ರಹಣ', ml: 'ചന്ദ്രഗ്രഹണം', pa: 'ਚੰਦਰ ਗ੍ਰਹਿਣ', or: 'ଚନ୍ଦ୍ର ଗ୍ରହଣ' },
        ord: 3, vis: 1,
      },
    ];
    let pInserted = 0, pUpdated = 0;
    for (const it of planetsSubItems) {
      const exists = await queryOne('SELECT id, parent_id FROM nav_items WHERE href = ? AND id != ?', [it.href, planetsParent.id]);
      if (!exists) {
        await query(
          `INSERT INTO nav_items (parent_id, label, labels_json, href, icon, sort_order, visible, is_external)
           VALUES (?, ?, ?, ?, '', ?, ?, 0)`,
          [planetsParent.id, it.labels.en, JSON.stringify(it.labels), it.href, it.ord, it.vis]
        );
        pInserted++;
      } else {
        await query(
          `UPDATE nav_items SET parent_id = ?, labels_json = ?, visible = ? WHERE id = ?`,
          [planetsParent.id, JSON.stringify(it.labels), it.vis, exists.id]
        );
        pUpdated++;
      }
    }
    console.log(`[migrate] Planets sub-menu: ${pInserted} inserted, ${pUpdated} updated (parent id=${planetsParent.id}).`);
  } else {
    console.warn('[migrate] Planets parent nav_item not found — sub-menu items will not be seeded.');
  }

  // ---- Astrology sub-menu items ----
  const astrologyParent = await queryOne("SELECT id FROM nav_items WHERE href = '/astrology'");
  if (astrologyParent) {
    // Only "Astrology Utilities" is visible in the nav dropdown; dosha pages accessed via that hub
    const astrologySubItems = [
      { href: '/astrology/utilities',              label: 'Astrology Utilities',          ord: 1, vis: 1 },
      { href: '/astrology/dosha/kala-sarpa-dosha', label: 'Kala Sarpa Dosha Calculator',  ord: 2, vis: 0 },
      { href: '/astrology/dosha/manglik-dosha',    label: 'Manglik Dosha Calculator',     ord: 3, vis: 0 },
      { href: '/astrology/dosha/pitru-dosha',      label: 'Pitru Dosha Calculator',       ord: 4, vis: 0 },
      { href: '/astrology/dosha/guru-chandala-dosha', label: 'Guru Chandala Dosha Calculator', ord: 5, vis: 0 },
      { href: '/astrology/dosha/kalathra-dosha',   label: 'Kalathra Dosha Calculator',    ord: 6, vis: 0 },
      { href: '/astrology/dosha/ganda-moola-dosha', label: 'Ganda Moola Dosha Calculator', ord: 7, vis: 0 },
      { href: '/astrology/dosha/ghata-dosha',      label: 'Ghata Dosha Calculator',       ord: 8, vis: 0 },
      { href: '/astrology/dosha/shrapit-dosha',    label: 'Shrapit Dosha Calculator',     ord: 9, vis: 0 },
    ];
    let aInserted = 0, aUpdated = 0;
    for (const it of astrologySubItems) {
      const exists = await queryOne('SELECT id, parent_id, visible FROM nav_items WHERE href = ?', [it.href]);
      if (!exists) {
        await query(
          `INSERT INTO nav_items (parent_id, label, href, icon, sort_order, visible, is_external)
           VALUES (?, ?, ?, '', ?, ?, 0)`,
          [astrologyParent.id, it.label, it.href, it.ord, it.vis]
        );
        aInserted++;
      } else {
        // always enforce correct parent + visibility
        await query('UPDATE nav_items SET parent_id = ?, visible = ? WHERE id = ?', [astrologyParent.id, it.vis, exists.id]);
        aUpdated++;
      }
    }
    console.log(`[migrate] Astrology sub-menu: ${aInserted} inserted, ${aUpdated} updated (parent id=${astrologyParent.id}).`);
  } else {
    console.warn('[migrate] Astrology parent nav_item not found — sub-menu items will not be seeded.');
  }

  // Seed default admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@panchang.pro';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin@123';
  const existing = await queryOne('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (!existing) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await query(
      "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, 'Administrator', 'admin')",
      [adminEmail, hash]
    );
    console.log(`[migrate] Seeded admin user: ${adminEmail} (default password: ${adminPassword})`);
  }

  // Seed default category and sample post
  let general = await queryOne("SELECT id FROM categories WHERE slug = 'general'");
  if (!general) {
    const r = await query(
      `INSERT INTO categories (name, slug, description, meta_title, meta_description, sort_order)
       VALUES ('General', 'general', 'General articles about Panchang and Hindu calendar', 'General | Panchang.pro Blog', 'General articles about Panchang and Hindu calendar', 1)`
    );
    general = { id: r.insertId };
  }

  const samplePost = await queryOne("SELECT id FROM posts WHERE slug = 'welcome-to-panchang-pro-blog'");
  if (!samplePost) {
    const sampleTranslations = {
      hi: {
        title: 'पंचांग.प्रो ब्लॉग में आपका स्वागत है',
        excerpt: 'हिंदू कैलेंडर के ज्ञान की खोज करें — तिथि, नक्षत्र, मुहूर्त, त्योहार और बहुत कुछ।',
        content: `<p><strong>पंचांग.प्रो</strong> के आधिकारिक ब्लॉग में आपका स्वागत है। यहाँ आपको मिलेगा:</p>
          <ul>
            <li>दैनिक तिथि और नक्षत्र की व्याख्या</li>
            <li>महत्वपूर्ण आयोजनों के लिए शुभ मुहूर्त</li>
            <li>त्योहार पंचांग और रीति-रिवाज</li>
            <li>ग्रह स्थिति और उनका महत्व</li>
          </ul>
          <p>हमारा मिशन हिंदू कैलेंडर की समृद्ध परंपरा को सभी के लिए, उनकी अपनी भाषा में सुलभ बनाना है।</p>`,
      },
    };
    await query(
      `INSERT INTO posts (title, slug, excerpt, content, featured_image, status, category_id,
        meta_title, meta_description, meta_keywords, translations_json, published_at)
       VALUES (?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, NOW())`,
      [
        'Welcome to the Panchang.pro Blog',
        'welcome-to-panchang-pro-blog',
        'Discover the wisdom of the Hindu calendar — Tithi, Nakshatra, Muhurta, festivals and more.',
        `<p>Welcome to the official <strong>Panchang.pro</strong> blog. Here you'll find detailed articles on:</p>
         <ul>
           <li>Daily Tithi and Nakshatra explained</li>
           <li>Auspicious Muhurta for important events</li>
           <li>Festival calendars and rituals</li>
           <li>Planetary positions and their significance</li>
         </ul>
         <p>Our mission is to make the rich tradition of the Hindu calendar accessible to everyone, in their own language.</p>
         <h2>What is Panchang?</h2>
         <p>Panchang literally means "five limbs" — referring to the five elements of the Hindu calendar: <em>Tithi, Vara, Nakshatra, Yoga, and Karana</em>. Each plays a vital role in determining the auspiciousness of any moment in time.</p>`,
        '/opengraph.jpg',
        general.id,
        'Welcome to the Panchang.pro Blog | Hindu Calendar Insights',
        'Welcome to the Panchang.pro blog — articles on Tithi, Nakshatra, Muhurta, festivals and the Hindu calendar.',
        'panchang, hindu calendar, tithi, nakshatra, muhurta, festivals, vedic astrology',
        JSON.stringify(sampleTranslations),
      ]
    );
    console.log('[migrate] Seeded sample blog post.');
  }

  // Seed default festivals (idempotent — skips existing records)
  await seedFestivals();

  console.log('[migrate] Migration complete.');
}

if (require.main === module) {
  require('dotenv').config();
  migrate()
    .then(() => pool.end())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[migrate] Failed:', err.message);
      process.exit(1);
    });
}

module.exports = { migrate };
