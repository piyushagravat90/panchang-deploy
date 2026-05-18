/**
 * Today's Panchang — Hero Redesign overlay.
 *
 * The React bundle is built and shipped as a minified JS file we cannot edit.
 * This script runs on the home page, extracts panchang values from the
 * rendered DOM and replaces the top hero area (date heading, 3 small stat
 * cards on the right, and the 4-card sunrise/sunset/moonrise/moonset row)
 * with a new compact layout matching the design at:
 *   attached_assets/new_layout_1777185393467.png
 *
 * Everything below the hero (Panchanga Timeline, Daily Panchang, Inauspicious
 * Timings, Sun & Moon section) is left untouched.
 */
(function () {
  'use strict';

  var DEBUG = false;
  function log() { if (DEBUG && window.console) console.log.apply(console, ['[pp-hero]'].concat([].slice.call(arguments))); }

  // ---------- helpers ----------
  function clsStr(el) {
    if (!el) return '';
    var c = el.className;
    if (typeof c === 'string') return c;
    if (c && typeof c.baseVal === 'string') return c.baseVal;
    return '';
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  function findTextNode(re, root) {
    if (!root) return null;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var t = (n.nodeValue || '').trim();
      if (re.test(t)) return n;
    }
    return null;
  }
  function findAllTextNodes(re, root) {
    var hits = [];
    if (!root) return hits;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var t = (n.nodeValue || '').trim();
      if (re.test(t)) hits.push(n);
    }
    return hits;
  }
  function ancestor(el, depth) {
    var c = el;
    for (var i = 0; i < depth; i++) { if (!c) return null; c = c.parentElement; }
    return c;
  }
  // Walk up until predicate matches
  function ancestorMatching(el, pred, maxDepth) {
    var c = el;
    for (var i = 0; i < (maxDepth || 12); i++) {
      if (!c) return null;
      if (pred(c)) return c;
      c = c.parentElement;
    }
    return null;
  }

  // ---------- language detection + i18n ----------
  var SUPPORTED_LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
  function langFromUrl() {
    var seg = (location.pathname.split('/')[1] || '').toLowerCase();
    return SUPPORTED_LANGS.indexOf(seg) >= 0 ? seg : '';
  }
  function langFromLocalStorage() {
    try {
      var v = localStorage.getItem('panchang-lang') ||
              localStorage.getItem('panchang-language') ||
              localStorage.getItem('lang');
      if (!v) return '';
      v = v.toLowerCase().split('-')[0];
      return SUPPORTED_LANGS.indexOf(v) >= 0 ? v : '';
    } catch (e) { return ''; }
  }
  function langFromHtmlAttr() {
    var v = (document.documentElement.getAttribute('lang') || '').toLowerCase().split('-')[0];
    return SUPPORTED_LANGS.indexOf(v) >= 0 ? v : '';
  }
  // Mirror header-sync.js: URL prefix → localStorage → <html lang> → 'en'.
  // The header language switcher writes to localStorage but does NOT change
  // the URL, so checking URL alone leaves us stuck on English.
  function getLang() {
    return langFromUrl() || langFromLocalStorage() || langFromHtmlAttr() || 'en';
  }

  // Translations for fixed UI labels in the hero overlay.
  var I18N = {
    en: { TITHI:'TITHI', FESTIVALS:'FESTIVALS', VEDIC_TIME:'VEDIC TIME', SUN:'SUN', MOON:'MOON',
          SUNRISE:'Sunrise', SUNSET:'Sunset', MOONRISE:'Moonrise', MOONSET:'Moonset',
          VIEW_ALL:'VIEW ALL', NO_FEST:'No major fast or festival today.',
          SHUKLA:'Shukla Paksha', KRISHNA:'Krishna Paksha', TODAY:'TODAY',
          GHATI_UNITS:'GHATI · PAL · VIPAL', NEXT:'Next' },
    hi: { TITHI:'तिथि', FESTIVALS:'त्यौहार', VEDIC_TIME:'वैदिक समय', SUN:'सूर्य', MOON:'चंद्रमा',
          SUNRISE:'सूर्योदय', SUNSET:'सूर्यास्त', MOONRISE:'चंद्रोदय', MOONSET:'चंद्रास्त',
          VIEW_ALL:'सभी देखें', NO_FEST:'आज कोई बड़ा व्रत/त्यौहार नहीं है।',
          SHUKLA:'शुक्ल पक्ष', KRISHNA:'कृष्ण पक्ष', TODAY:'आज',
          GHATI_UNITS:'घटी · पल · विपल', NEXT:'अगला' },
    te: { TITHI:'తిథి', FESTIVALS:'పండుగలు', VEDIC_TIME:'వేద సమయం', SUN:'సూర్యుడు', MOON:'చంద్రుడు',
          SUNRISE:'సూర్యోదయం', SUNSET:'సూర్యాస్తమయం', MOONRISE:'చంద్రోదయం', MOONSET:'చంద్రాస్తమయం',
          VIEW_ALL:'అన్నీ చూడండి', NO_FEST:'ఈరోజు పెద్ద పండుగ లేదు.',
          SHUKLA:'శుక్ల పక్షం', KRISHNA:'కృష్ణ పక్షం', TODAY:'ఈరోజు',
          GHATI_UNITS:'ఘటి · పల · విపల', NEXT:'తరువాతి' },
    ta: { TITHI:'திதி', FESTIVALS:'திருவிழாக்கள்', VEDIC_TIME:'வேத நேரம்', SUN:'சூரியன்', MOON:'சந்திரன்',
          SUNRISE:'சூரிய உதயம்', SUNSET:'சூரிய அஸ்தமனம்', MOONRISE:'சந்திர உதயம்', MOONSET:'சந்திர அஸ்தமனம்',
          VIEW_ALL:'அனைத்தையும் காண்க', NO_FEST:'இன்று முக்கிய திருவிழா இல்லை.',
          SHUKLA:'சுக்ல பக்ஷம்', KRISHNA:'கிருஷ்ண பக்ஷம்', TODAY:'இன்று',
          GHATI_UNITS:'கடிகை · பல · விபல', NEXT:'அடுத்தது' },
    bn: { TITHI:'তিথি', FESTIVALS:'উৎসব', VEDIC_TIME:'বৈদিক সময়', SUN:'সূর্য', MOON:'চাঁদ',
          SUNRISE:'সূর্যোদয়', SUNSET:'সূর্যাস্ত', MOONRISE:'চন্দ্রোদয়', MOONSET:'চন্দ্রাস্ত',
          VIEW_ALL:'সব দেখুন', NO_FEST:'আজ কোনো বড় উপবাস বা উৎসব নেই।',
          SHUKLA:'শুক্ল পক্ষ', KRISHNA:'কৃষ্ণ পক্ষ', TODAY:'আজ',
          GHATI_UNITS:'ঘটি · পল · বিপল', NEXT:'পরবর্তী' },
    gu: { TITHI:'તિથિ', FESTIVALS:'તહેવારો', VEDIC_TIME:'વૈદિક સમય', SUN:'સૂર્ય', MOON:'ચંદ્ર',
          SUNRISE:'સૂર્યોદય', SUNSET:'સૂર્યાસ્ત', MOONRISE:'ચંદ્રોદય', MOONSET:'ચંદ્રાસ્ત',
          VIEW_ALL:'બધા જુઓ', NO_FEST:'આજે કોઈ મોટું વ્રત/તહેવાર નથી.',
          SHUKLA:'શુક્લ પક્ષ', KRISHNA:'કૃષ્ણ પક્ષ', TODAY:'આજે',
          GHATI_UNITS:'ઘટી · પલ · વિપલ', NEXT:'આગળ' },
    mr: { TITHI:'तिथी', FESTIVALS:'सण', VEDIC_TIME:'वैदिक वेळ', SUN:'सूर्य', MOON:'चंद्र',
          SUNRISE:'सूर्योदय', SUNSET:'सूर्यास्त', MOONRISE:'चंद्रोदय', MOONSET:'चंद्रास्त',
          VIEW_ALL:'सर्व पहा', NO_FEST:'आज कोणतेही मोठे व्रत/सण नाही.',
          SHUKLA:'शुक्ल पक्ष', KRISHNA:'कृष्ण पक्ष', TODAY:'आज',
          GHATI_UNITS:'घटी · पळ · विपळ', NEXT:'पुढील' },
    kn: { TITHI:'ತಿಥಿ', FESTIVALS:'ಹಬ್ಬಗಳು', VEDIC_TIME:'ವೈದಿಕ ಸಮಯ', SUN:'ಸೂರ್ಯ', MOON:'ಚಂದ್ರ',
          SUNRISE:'ಸೂರ್ಯೋದಯ', SUNSET:'ಸೂರ್ಯಾಸ್ತ', MOONRISE:'ಚಂದ್ರೋದಯ', MOONSET:'ಚಂದ್ರಾಸ್ತ',
          VIEW_ALL:'ಎಲ್ಲವನ್ನೂ ನೋಡಿ', NO_FEST:'ಇಂದು ಪ್ರಮುಖ ಹಬ್ಬವಿಲ್ಲ.',
          SHUKLA:'ಶುಕ್ಲ ಪಕ್ಷ', KRISHNA:'ಕೃಷ್ಣ ಪಕ್ಷ', TODAY:'ಇಂದು',
          GHATI_UNITS:'ಘಟಿ · ಪಲ · ವಿಪಲ', NEXT:'ಮುಂದಿನ' },
    ml: { TITHI:'തിഥി', FESTIVALS:'ഉത്സവങ്ങൾ', VEDIC_TIME:'വേദ സമയം', SUN:'സൂര്യൻ', MOON:'ചന്ദ്രൻ',
          SUNRISE:'സൂര്യോദയം', SUNSET:'സൂര്യാസ്തമയം', MOONRISE:'ചന്ദ്രോദയം', MOONSET:'ചന്ദ്രാസ്തമയം',
          VIEW_ALL:'എല്ലാം കാണുക', NO_FEST:'ഇന്ന് പ്രധാന വ്രതമോ ഉത്സവമോ ഇല്ല.',
          SHUKLA:'ശുക്ല പക്ഷം', KRISHNA:'കൃഷ്ണ പക്ഷം', TODAY:'ഇന്ന്',
          GHATI_UNITS:'ഘടി · പല · വിപല', NEXT:'അടുത്തത്' },
    pa: { TITHI:'ਤਿਥੀ', FESTIVALS:'ਤਿਉਹਾਰ', VEDIC_TIME:'ਵੈਦਿਕ ਸਮਾਂ', SUN:'ਸੂਰਜ', MOON:'ਚੰਦ',
          SUNRISE:'ਸੂਰਜ ਚੜ੍ਹਨ', SUNSET:'ਸੂਰਜ ਛੁਪਣ', MOONRISE:'ਚੰਦਰਮਾ ਚੜ੍ਹਨ', MOONSET:'ਚੰਦਰਮਾ ਛੁਪਣ',
          VIEW_ALL:'ਸਾਰੇ ਵੇਖੋ', NO_FEST:'ਅੱਜ ਕੋਈ ਵੱਡਾ ਵਰਤ/ਤਿਉਹਾਰ ਨਹੀਂ ਹੈ।',
          SHUKLA:'ਸ਼ੁਕਲ ਪੱਖ', KRISHNA:'ਕ੍ਰਿਸ਼ਨ ਪੱਖ', TODAY:'ਅੱਜ',
          GHATI_UNITS:'ਘਟੀ · ਪਲ · ਵਿਪਲ', NEXT:'ਅਗਲਾ' },
    or: { TITHI:'ତିଥି', FESTIVALS:'ପର୍ବପର୍ବାଣି', VEDIC_TIME:'ବୈଦିକ ସମୟ', SUN:'ସୂର୍ଯ୍ୟ', MOON:'ଚନ୍ଦ୍ର',
          SUNRISE:'ସୂର୍ଯ୍ୟୋଦୟ', SUNSET:'ସୂର୍ଯ୍ୟାସ୍ତ', MOONRISE:'ଚନ୍ଦ୍ରୋଦୟ', MOONSET:'ଚନ୍ଦ୍ରାସ୍ତ',
          VIEW_ALL:'ସବୁ ଦେଖନ୍ତୁ', NO_FEST:'ଆଜି କୌଣସି ବଡ଼ ଉତ୍ସବ ନାହିଁ।',
          SHUKLA:'ଶୁକ୍ଲ ପକ୍ଷ', KRISHNA:'କୃଷ୍ଣ ପକ୍ଷ', TODAY:'ଆଜି',
          GHATI_UNITS:'ଘଟି · ପଳ · ବିପଳ', NEXT:'ପରବର୍ତ୍ତୀ' }
  };
  function tr(key) {
    var lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  // ---------- per-language anchor labels ----------
  // The React app renders these strings translated. We need to detect them
  // in the DOM regardless of the active language, so we build alternation
  // regexes from this table.
  var HERO_LABELS = {
    en: { vikram:'Vikram Samvat', shaka:'Shaka Samvat', paksha:'Paksha',
          shukla:'Shukla Paksha', krishna:'Krishna Paksha',
          sunrise:'Sunrise', sunset:'Sunset', moonrise:'Moonrise', moonset:'Moonset',
          weekdays:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] },
    hi: { vikram:'विक्रम संवत', shaka:'शक संवत', paksha:'पक्ष',
          shukla:'शुक्ल पक्ष', krishna:'कृष्ण पक्ष',
          sunrise:'सूर्योदय', sunset:'सूर्यास्त', moonrise:'चंद्रोदय', moonset:'चंद्रास्त',
          weekdays:['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'] },
    te: { vikram:'విక్రమ సంవత్', shaka:'శక సంవత్', paksha:'పక్షం',
          shukla:'శుక్ల పక్షం', krishna:'కృష్ణ పక్షం',
          sunrise:'సూర్యోదయం', sunset:'సూర్యాస్తమయం', moonrise:'చంద్రోదయం', moonset:'చంద్రాస్తమయం',
          weekdays:['ఆదివారం','సోమవారం','మంగళవారం','బుధవారం','గురువారం','శుక్రవారం','శనివారం'] },
    ta: { vikram:'விக்ரம சம்வத்', shaka:'சக சம்வத்', paksha:'பக்ஷம்',
          shukla:'சுக்ல பக்ஷம்', krishna:'கிருஷ்ண பக்ஷம்',
          sunrise:'சூரிய உதயம்', sunset:'சூரிய அஸ்தமனம்', moonrise:'சந்திர உதயம்', moonset:'சந்திர அஸ்தமனம்',
          weekdays:['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி'] },
    bn: { vikram:'বিক্রম সংবৎ', shaka:'শক সংবৎ', paksha:'পক্ষ',
          shukla:'শুক্ল পক্ষ', krishna:'কৃষ্ণ পক্ষ',
          sunrise:'সূর্যোদয়', sunset:'সূর্যাস্ত', moonrise:'চন্দ্রোদয়', moonset:'চন্দ্রাস্ত',
          weekdays:['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'] },
    gu: { vikram:'વિક્રમ સંવત', shaka:'શક સંવત', paksha:'પક્ષ',
          shukla:'શુક્લ પક્ષ', krishna:'કૃષ્ણ પક્ષ',
          sunrise:'સૂર્યોદય', sunset:'સૂર્યાસ્ત', moonrise:'ચંદ્રોદય', moonset:'ચંદ્રાસ્ત',
          weekdays:['રવિવાર','સોમવાર','મંગળવાર','બુધવાર','ગુરુવાર','શુક્રવાર','શનિવાર'] },
    mr: { vikram:'विक्रम संवत', shaka:'शक संवत', paksha:'पक्ष',
          shukla:'शुक्ल पक्ष', krishna:'कृष्ण पक्ष',
          sunrise:'सूर्योदय', sunset:'सूर्यास्त', moonrise:'चंद्रोदय', moonset:'चंद्रास्त',
          weekdays:['रविवार','सोमवार','मंगळवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'] },
    kn: { vikram:'ವಿಕ್ರಮ ಸಂವತ್', shaka:'ಶಕ ಸಂವತ್', paksha:'ಪಕ್ಷ',
          shukla:'ಶುಕ್ಲ ಪಕ್ಷ', krishna:'ಕೃಷ್ಣ ಪಕ್ಷ',
          sunrise:'ಸೂರ್ಯೋದಯ', sunset:'ಸೂರ್ಯಾಸ್ತ', moonrise:'ಚಂದ್ರೋದಯ', moonset:'ಚಂದ್ರಾಸ್ತ',
          weekdays:['ಭಾನುವಾರ','ಸೋಮವಾರ','ಮಂಗಳವಾರ','ಬುಧವಾರ','ಗುರುವಾರ','ಶುಕ್ರವಾರ','ಶನಿವಾರ'] },
    ml: { vikram:'വിക്രമ സംവത്', shaka:'ശക സംവത്', paksha:'പക്ഷം',
          shukla:'ശുക്ല പക്ഷം', krishna:'കൃഷ്ണ പക്ഷം',
          sunrise:'സൂര്യോദയം', sunset:'സൂര്യാസ്തമയം', moonrise:'ചന്ദ്രോദയം', moonset:'ചന്ദ്രാസ്തമയം',
          weekdays:['ഞായർ','തിങ്കൾ','ചൊവ്വ','ബുധൻ','വ്യാഴം','വെള്ളി','ശനി'] },
    pa: { vikram:'ਵਿਕਰਮ ਸੰਵਤ', shaka:'ਸ਼ਕ ਸੰਵਤ', paksha:'ਪੱਖ',
          shukla:'ਸ਼ੁਕਲ ਪੱਖ', krishna:'ਕ੍ਰਿਸ਼ਨ ਪੱਖ',
          sunrise:'ਸੂਰਜ ਚੜ੍ਹਨ', sunset:'ਸੂਰਜ ਡੁੱਬਨ', moonrise:'ਚੰਦ ਚੜ੍ਹਨ', moonset:'ਚੰਦ ਡੁੱਬਨ',
          weekdays:['ਐਤਵਾਰ','ਸੋਮਵਾਰ','ਮੰਗਲਵਾਰ','ਬੁੱਧਵਾਰ','ਵੀਰਵਾਰ','ਸ਼ੁੱਕਰਵਾਰ','ਸ਼ਨਿੱਚਰਵਾਰ'] },
    or: { vikram:'ବିକ୍ରମ ସମ୍ୱତ', shaka:'ଶକ ସମ୍ୱତ', paksha:'ପକ୍ଷ',
          shukla:'ଶୁକ୍ଳ ପକ୍ଷ', krishna:'କୃଷ୍ଣ ପକ୍ଷ',
          sunrise:'ସୂର୍ଯ୍ୟୋଦୟ', sunset:'ସୂର୍ଯ୍ୟାସ୍ତ', moonrise:'ଚନ୍ଦ୍ରୋଦୟ', moonset:'ଚନ୍ଦ୍ରାସ୍ତ',
          weekdays:['ରବିବାର','ସୋମବାର','ମଙ୍ଗଳବାର','ବୁଧବାର','ଗୁରୁବାର','ଶୁକ୍ରବାର','ଶନିବାର'] }
  };
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // Returns a regex source matching `key` in ANY supported language.
  function anyLangAlt(key) {
    var seen = {};
    var alts = [];
    SUPPORTED_LANGS.forEach(function (l) {
      var v = HERO_LABELS[l] && HERO_LABELS[l][key];
      if (!v) return;
      if (Array.isArray(v)) {
        v.forEach(function (x) { if (!seen[x]) { seen[x] = 1; alts.push(escRe(x)); } });
      } else {
        if (!seen[v]) { seen[v] = 1; alts.push(escRe(v)); }
      }
    });
    return alts.join('|');
  }
  function reAny(key, flags) { return new RegExp('(?:' + anyLangAlt(key) + ')', flags || ''); }
  // Convert any Indic-script digit to ASCII (handles Devanagari, Bengali,
  // Gujarati, Tamil, Telugu, Kannada, Malayalam, Gurmukhi, Oriya).
  function toAsciiDigits(s) {
    if (!s) return s;
    return s.replace(/[\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F]/g, function (ch) {
      var c = ch.charCodeAt(0);
      // Each script's '0' is at multiples of 0x80 starting from U+0966.
      // We just compute mod 10 of (c - block_zero) by trying common bases.
      var bases = [0x0966,0x09E6,0x0A66,0x0AE6,0x0B66,0x0BE6,0x0C66,0x0CE6,0x0D66];
      for (var i = 0; i < bases.length; i++) {
        if (c >= bases[i] && c <= bases[i] + 9) return String(c - bases[i]);
      }
      return ch;
    });
  }

  // ---------- tithi names per language ----------
  var TITHI_NAMES = {
    en: ['','Pratipada','Dvitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami',
         'Dashami','Ekadashi','Dvadashi','Trayodashi','Chaturdashi','Purnima'],
    hi: ['','प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','अष्टमी','नवमी',
         'दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा'],
    mr: ['','प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी',
         'दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पौर्णिमा'],
    bn: ['','প্রতিপদ','দ্বিতীয়া','তৃতীয়া','চতুর্থী','পঞ্চমী','ষষ্ঠী','সপ্তমী','অষ্টমী','নবমী',
         'দশমী','একাদশী','দ্বাদশী','ত্রয়োদশী','চতুর্দশী','পূর্ণিমা'],
    gu: ['','પ્રતિપદા','દ્વિતીયા','તૃતીયા','ચતુર્થી','પંચમી','ષષ્ઠી','સપ્તમી','અષ્ટમી','નવમી',
         'દશમી','એકાદશી','દ્વાદશી','ત્રયોદશી','ચતુર્દશી','પૂર્ણિમા'],
    ta: ['','பிரதமை','துவிதியை','திருதியை','சதுர்த்தி','பஞ்சமி','சஷ்டி','சப்தமி','அஷ்டமி','நவமி',
         'தசமி','ஏகாதசி','த்வாதசி','த்ரயோதசி','சதுர்தசி','பௌர்ணமி'],
    te: ['','పాడ్యమి','విదియ','తదియ','చవితి','పంచమి','షష్ఠి','సప్తమి','అష్టమి','నవమి',
         'దశమి','ఏకాదశి','ద్వాదశి','త్రయోదశి','చతుర్దశి','పౌర్ణమి'],
    kn: ['','ಪಾಡ್ಯ','ಬಿದಿಗೆ','ತದಿಗೆ','ಚೌತಿ','ಪಂಚಮಿ','ಷಷ್ಠಿ','ಸಪ್ತಮಿ','ಅಷ್ಟಮಿ','ನವಮಿ',
         'ದಶಮಿ','ಏಕಾದಶಿ','ದ್ವಾದಶಿ','ತ್ರಯೋದಶಿ','ಚತುರ್ದಶಿ','ಪೂರ್ಣಿಮಾ'],
    ml: ['','പ്രതിപദം','ദ്വിതീയ','തൃതീയ','ചതുർത്ഥി','പഞ്ചമി','ഷഷ്ഠി','സപ്തമി','അഷ്ടമി','നവമി',
         'ദശമി','ഏകാദശി','ദ്വാദശി','ത്രയോദശി','ചതുർദശി','പൗർണമി'],
    pa: ['','ਪ੍ਰਤਿਪਦਾ','ਦੁਤੀਆ','ਤ੍ਰਿਤੀਆ','ਚਤੁਰਥੀ','ਪੰਚਮੀ','ਸ਼ਸ਼ਠੀ','ਸਪਤਮੀ','ਅਸ਼ਟਮੀ','ਨਵਮੀ',
         'ਦਸ਼ਮੀ','ਇਕਾਦਸ਼ੀ','ਦੁਆਦਸ਼ੀ','ਤ੍ਰਯੋਦਸ਼ੀ','ਚਤੁਰਦਸ਼ੀ','ਪੂਰਣਿਮਾ'],
    or: ['','ପ୍ରତିପଦା','ଦ୍ୱିତୀୟା','ତୃତୀୟା','ଚତୁର୍ଥୀ','ପଞ୍ଚମୀ','ଷଷ୍ଠୀ','ସପ୍ତମୀ','ଅଷ୍ଟମୀ','ନବମୀ',
         'ଦଶମୀ','ଏକାଦଶୀ','ଦ୍ୱାଦଶୀ','ତ୍ରୟୋଦଶୀ','ଚତୁର୍ଦଶୀ','ପୂର୍ଣ୍ଣିମା']
  };
  var AMAVASYA = {
    en:'Amavasya', hi:'अमावस्या', mr:'अमावस्या', bn:'অমাবস্যা', gu:'અમાસ',
    ta:'அமாவாசை', te:'అమావాస్య', kn:'ಅಮಾವಾಸ್ಯೆ', ml:'അമാവാസി',
    pa:'ਮੱਸਿਆ', or:'ଅମାବାସ୍ୟା'
  };
  function tithiName(num, paksha) {
    if (!num) return '';
    var n = parseInt(num, 10);
    var lang = getLang();
    if (n === 15 && /krishna/i.test(paksha || '')) return AMAVASYA[lang] || AMAVASYA.en;
    var arr = TITHI_NAMES[lang] || TITHI_NAMES.en;
    return arr[n] || '';
  }
  function pakshaName(p) {
    if (/krishna/i.test(p || '')) return tr('KRISHNA');
    if (/shukla/i.test(p || '')) return tr('SHUKLA');
    return p || '';
  }

  // ---------- tithi moon-phase icon ----------
  // Returns SVG markup for an appropriate moon phase based on tithi number
  // and paksha. Shukla = waxing (light grows from new → full), Krishna =
  // waning (light shrinks from full → new).
  function tithiIconSvg(tithiNum, paksha) {
    var n = parseInt(tithiNum, 10) || 0;
    var isKrishna = /krishna/i.test(paksha || '');
    var size = 46, cx = size/2, cy = size/2, r = size/2 - 2;
    var gradId = 'pp-moon-g-' + (isKrishna ? 'k' : 's') + n;
    var defs = '<defs><radialGradient id="' + gradId + '" cx="35%" cy="35%">' +
                 '<stop offset="0%" stop-color="#FFEFA0"/>' +
                 '<stop offset="100%" stop-color="#C68A20"/>' +
               '</radialGradient></defs>';
    var darkFill = 'rgba(20,20,30,.85)';

    // Special cases
    if (n === 15 && isKrishna) {
      // Amavasya — fully dark
      return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'">' +
             '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+darkFill+'"/></svg>';
    }
    if (n === 15 && !isKrishna) {
      // Purnima — fully bright
      return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'">' +
             defs + '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+gradId+')"/></svg>';
    }
    if (!n) {
      return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'">' +
             defs + '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+gradId+')"/></svg>';
    }

    // illumination fraction: 0 = new, 1 = full
    var illum = isKrishna ? (1 - n/15) : (n/15);
    if (illum < 0.02) illum = 0.02;
    if (illum > 0.98) illum = 0.98;

    // Light side: shukla → right; krishna → left
    var lightOnRight = !isKrishna;
    var topY = cy - r, botY = cy + r;
    // Outer arc sweep direction: 1 = clockwise (right side), 0 = counter-clockwise (left side)
    var outerSweep = lightOnRight ? 1 : 0;
    // Terminator ellipse rx (smaller as we approach half-illuminated)
    var ellipseRx = Math.abs(0.5 - illum) * 2 * r;

    // Inner arc sweep flag flips depending on whether we're gibbous (>50% lit)
    // or crescent (<50% lit), so the ellipse bulges the right way.
    var innerSweep;
    if (illum > 0.5) {
      innerSweep = lightOnRight ? 0 : 1; // ellipse bulges past center into the dark side
    } else {
      innerSweep = lightOnRight ? 1 : 0; // ellipse bulges back over the lit side
    }

    var path = 'M '+cx+' '+topY +
               ' A '+r+' '+r+' 0 0 '+outerSweep+' '+cx+' '+botY +
               ' A '+ellipseRx+' '+r+' 0 0 '+innerSweep+' '+cx+' '+topY +
               ' Z';

    return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'">' +
           defs +
           '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+darkFill+'"/>' +
           '<path d="'+path+'" fill="url(#'+gradId+')"/>' +
           '</svg>';
  }

  // ---------- vedic time conversion ----------
  // 60-ghati system: 60 ghati = 24h, 1 ghati = 60 pal, 1 pal = 60 vipal
  // 30-ghati system: 30 ghati = 24h (1 ghati = 48min). Conversion = halve total vipala.
  function pad2v(n) { var s = String(n); return s.length < 2 ? '0' + s : s; }
  function getVedicMode() {
    return document.documentElement.dataset.ppVtMode === '30' ? '30' : '60';
  }
  function setVedicMode(m) {
    document.documentElement.dataset.ppVtMode = (m === '30' ? '30' : '60');
  }
  function convertVedic(vedicStr, mode) {
    if (!vedicStr) return vedicStr;
    var m = vedicStr.match(/^(\d{1,3}):(\d{2}):(\d{2})$/);
    if (!m) return vedicStr;
    if (mode !== '30') return vedicStr; // 60-ghati is the source format
    var G = +m[1], P = +m[2], V = +m[3];
    var totalVipala = G * 3600 + P * 60 + V; // 60 pal × 60 vipal per ghati
    var half = Math.round(totalVipala / 2);
    var g = Math.floor(half / 3600);
    var p = Math.floor((half % 3600) / 60);
    var v = half % 60;
    return pad2v(g) + ':' + pad2v(p) + ':' + pad2v(v);
  }

  // ---------- date formatting ----------
  function ordinalSuffix(n) {
    var s = ['th','st','nd','rd'], v = n % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
  }
  // Reformat React-rendered "April 26th, 2026" → "26th April, 2026"
  function reformatDateLong(dateLong) {
    if (!dateLong) return '';
    var m = dateLong.match(/^([A-Za-z\u00C0-\u024F\u0900-\u0DFF]+)\s+(\d{1,2})(st|nd|rd|th)?,?\s*(\d{4})$/);
    if (!m) return dateLong;
    var month = m[1], day = parseInt(m[2], 10), year = m[4];
    return day + ordinalSuffix(day) + ' ' + month + ', ' + year;
  }

  // ---- Static Hindu festival calendar 2025-2027 ----
  // Each entry: [YYYY-MM-DD, en label, { hi, te, ta, bn, gu, mr, kn, ml, pa, or }]
  var HINDU_CAL = [
    ['2025-01-14','Makar Sankranti',{hi:'मकर संक्रांति',te:'మకర సంక్రాంతి',ta:'பொங்கல்',bn:'মকর সংক্রান্তি',gu:'ઉત્તરાયણ',mr:'मकर संक्रांत',kn:'ಮಕರ ಸಂಕ್ರಾಂತಿ',ml:'മകര വിളക്ക്',pa:'ਮਾਘੀ',or:'ମକର ସଂକ୍ରାନ୍ତି'}],
    ['2025-01-29','Vasant Panchami',{hi:'वसंत पंचमी',te:'వసంత పంచమి',ta:'வசந்த பஞ்சமி',bn:'সরস্বতী পূজা',gu:'વસંત પંચમી',mr:'वसंत पंचमी',kn:'ವಸಂತ ಪಂಚಮಿ',ml:'വസന്ത പഞ്ചമി',pa:'ਵਸੰਤ ਪੰਚਮੀ',or:'ବସନ୍ତ ପଞ୍ଚମୀ'}],
    ['2025-02-26','Maha Shivaratri',{hi:'महा शिवरात्रि',te:'మహా శివరాత్రి',ta:'மகா சிவராத்திரி',bn:'মহাশিবরাত্রি',gu:'મહા શિવરાત્રી',mr:'महाशिवरात्री',kn:'ಮಹಾ ಶಿವರಾತ್ರಿ',ml:'മഹാ ശിവരാത്രി',pa:'ਮਹਾ ਸ਼ਿਵਰਾਤਰੀ',or:'ମହା ଶିବରାତ୍ରୀ'}],
    ['2025-03-13','Holika Dahan',{hi:'होलिका दहन',te:'హోలికా దహనం',ta:'ஹோலிகா தஹன்',bn:'হোলিকা দহন',gu:'હોળી',mr:'होळी',kn:'ಕಾಮ ದಹನ',ml:'ഹോളിക ദഹനം',pa:'ਹੋਲਿਕਾ ਦਹਿਨ',or:'ହୋଲିକା ଦହନ'}],
    ['2025-03-14','Holi',{hi:'होली',te:'హోలీ',ta:'ஹோலி',bn:'দোল পূর্ণিমা',gu:'ધૂળેટી',mr:'धुलिवंदन',kn:'ಹೋಳಿ',ml:'ഹോളി',pa:'ਹੋਲੀ',or:'ଦୋଳ ଯାତ୍ରା'}],
    ['2025-03-30','Ugadi / Gudi Padwa',{hi:'गुड़ी पड़वा',te:'ఉగాది',ta:'புத்தாண்டு',bn:'নববর্ষ',gu:'ગુડી પડ્વો',mr:'गुढी पाडवा',kn:'ಯುಗಾದಿ',ml:'ഉഗാദി',pa:'ਵਿਸਾਖੀ',or:'ଉଗାଦି'}],
    ['2025-04-06','Ram Navami',{hi:'राम नवमी',te:'రామ నవమి',ta:'ராம நவமி',bn:'রাম নবমী',gu:'રામ નવમી',mr:'रामनवमी',kn:'ರಾಮ ನವಮಿ',ml:'രാമ നവമി',pa:'ਰਾਮ ਨੌਮੀ',or:'ରାମ ନବମୀ'}],
    ['2025-04-12','Hanuman Jayanti',{hi:'हनुमान जयंती',te:'హనుమాన్ జయంతి',ta:'ஆஞ்சநேயர் ஜெயந்தி',bn:'হনুমান জয়ন্তী',gu:'હનુમાન જ્યંતી',mr:'हनुमान जयंती',kn:'ಹನುಮಾನ ಜಯಂತಿ',ml:'ഹനുമാൻ ജയന്തി',pa:'ਹਨੂਮਾਨ ਜੈਅੰਤੀ',or:'ହନୁମାନ ଜୟନ୍ତୀ'}],
    ['2025-04-13','Baisakhi',{hi:'बैसाखी',te:'వైశాఖి',ta:'வைசாகி',bn:'বৈশাখী',gu:'વૈશાખી',mr:'बैसाखी',kn:'ವೈಶಾಖಿ',ml:'വൈശാഖി',pa:'ਵਿਸਾਖੀ',or:'ବୈଶାଖୀ'}],
    ['2025-04-30','Akshaya Tritiya',{hi:'अक्षय तृतीया',te:'అక్షయ తృతీయ',ta:'அக்ஷய திருதியை',bn:'অক্ষয় তৃতীয়া',gu:'અખા ત્રીજ',mr:'अक्षय्य तृतीया',kn:'ಅಕ್ಷಯ ತೃತೀಯ',ml:'അക്ഷയ തൃതീയ',pa:'ਅਖਾ ਤੀਜ',or:'ଅକ୍ଷୟ ତୃତୀୟା'}],
    ['2025-05-12','Buddha Purnima',{hi:'बुद्ध पूर्णिमा',te:'బుద్ధ పూర్ణిమ',ta:'புத்த பூர்ணிமா',bn:'বুদ্ধ পূর্ণিমা',gu:'બુદ્ધ પૂર્ણિમા',mr:'बुद्ध पौर्णिमा',kn:'ಬುದ್ಧ ಪೂರ್ಣಿಮಾ',ml:'ബുദ്ധ പൂർണിമ',pa:'ਬੁੱਧ ਪੂਰਨਮਾਸ਼ੀ',or:'ବୁଦ୍ଧ ପୂର୍ଣ୍ଣିମା'}],
    ['2025-06-27','Rath Yatra',{hi:'रथ यात्रा',te:'రథ యాత్ర',ta:'தேர்த்திருவிழா',bn:'রথযাত্রা',gu:'રથ યાત્રા',mr:'रथ यात्रा',kn:'ರಥ ಯಾತ್ರೆ',ml:'രഥ യാത്ര',pa:'ਰੱਥ ਯਾਤਰਾ',or:'ରଥ ଯାତ୍ରା'}],
    ['2025-07-10','Guru Purnima',{hi:'गुरु पूर्णिमा',te:'గురు పూర్ణిమ',ta:'குரு பூர்ணிமா',bn:'গুরু পূর্ণিমা',gu:'ગુરુ પૂર્ણિમા',mr:'गुरुपौर्णिमा',kn:'ಗುರು ಪೂರ್ಣಿಮಾ',ml:'ഗുരു പൂർണിമ',pa:'ਗੁਰੂ ਪੂਰਨਮਾਸ਼ੀ',or:'ଗୁରୁ ପୂର୍ଣ୍ଣିମା'}],
    ['2025-08-09','Nag Panchami',{hi:'नाग पंचमी',te:'నాగ పంచమి',ta:'நாக பஞ்சமி',bn:'নাগ পঞ্চমী',gu:'નાગ પંચમી',mr:'नागपंचमी',kn:'ನಾಗ ಪಂಚಮಿ',ml:'നാഗ പഞ്ചമി',pa:'ਨਾਗ ਪੰਚਮੀ',or:'ନାଗ ପଞ୍ଚମୀ'}],
    ['2025-08-09','Raksha Bandhan',{hi:'रक्षा बंधन',te:'రక్షా బంధన్',ta:'ரக்ஷா பந்தன்',bn:'রক্ষাবন্ধন',gu:'રક્ષા બંધન',mr:'रक्षाबंधन',kn:'ರಕ್ಷಾ ಬಂಧನ',ml:'രക്ഷ ബന്ധൻ',pa:'ਰੱਖੜੀ',or:'ରକ୍ଷା ବନ୍ଧନ'}],
    ['2025-08-16','Janmashtami',{hi:'जन्माष्टमी',te:'జన్మాష్టమి',ta:'ஜன்மாஷ்டமி',bn:'জন্মাষ্টমী',gu:'જન્માષ્ટમી',mr:'जन्माष्टमी',kn:'ಜನ್ಮಾಷ್ಟಮಿ',ml:'ജന്മാഷ്ടമി',pa:'ਜਨਮ ਅਸ਼ਟਮੀ',or:'ଜନ୍ମାଷ୍ଟମୀ'}],
    ['2025-08-27','Ganesh Chaturthi',{hi:'गणेश चतुर्थी',te:'వినాయక చవితి',ta:'விநாயக சதுர்த்தி',bn:'গণেশ চতুর্থী',gu:'ગણેશ ચતુર્થી',mr:'गणेश चतुर्थी',kn:'ಗಣೇಶ ಚತುರ್ಥಿ',ml:'ഗണേഷ ചതുർഥി',pa:'ਗਣੇਸ਼ ਚਤੁਰਥੀ',or:'ଗଣେଶ ଚତୁର୍ଥୀ'}],
    ['2025-09-22','Navratri',{hi:'शारदीय नवरात्रि',te:'నవరాత్రులు',ta:'நவராத்திரி',bn:'নবরাত্রি',gu:'નવરાત્રી',mr:'नवरात्री',kn:'ನವರಾತ್ರಿ',ml:'നവരാത്രി',pa:'ਨਵਰਾਤਰੇ',or:'ନବରାତ୍ରୀ'}],
    ['2025-10-02','Dussehra',{hi:'दशहरा',te:'దసరా',ta:'தசரா',bn:'দশেরা',gu:'દશેરા',mr:'दसरा',kn:'ದಸರಾ',ml:'ദശഹര',pa:'ਦਸਹਿਰਾ',or:'ଦଶହରା'}],
    ['2025-10-13','Karva Chauth',{hi:'करवा चौथ',te:'కర్వా చౌత్',ta:'கர்வா சௌத்',bn:'করওয়া চৌথ',gu:'કરવા ચૌથ',mr:'करवा चौथ',kn:'ಕರ್ವಾ ಚೌತ್',ml:'കർവ ചൗത്ത്',pa:'ਕਰਵਾ ਚੌਥ',or:'କରବା ଚୌଥ'}],
    ['2025-10-20','Dhanteras',{hi:'धनतेरस',te:'ధనత్రయోదశి',ta:'தன்வந்திரி திரயோதசி',bn:'ধনতেরাস',gu:'ધનતેરસ',mr:'धनत्रयोदशी',kn:'ಧನ್ವಂತರಿ ತ್ರಯೋದಶಿ',ml:'ധൻതേരസ്',pa:'ਧਨਤੇਰਸ',or:'ଧନ ତ୍ରୟୋଦଶୀ'}],
    ['2025-10-22','Diwali',{hi:'दीपावली',te:'దీపావళి',ta:'தீபாவளி',bn:'দীপাবলি',gu:'દિવાળી',mr:'दिवाळी',kn:'ದೀಪಾವಳಿ',ml:'ദീപാവലി',pa:'ਦੀਵਾਲੀ',or:'ଦୀପାବଳୀ'}],
    ['2025-10-24','Bhai Dooj',{hi:'भाई दूज',te:'భగినీ హస్తభోజనం',ta:'யம த்விதியை',bn:'ভাই ফোঁটা',gu:'ભાઈ બીજ',mr:'भाऊबीज',kn:'ಯಮ ದ್ವಿತೀಯ',ml:'ഭ്രാതൃ ദ്വിതീയ',pa:'ਭੈਣ-ਭਰਾ ਦੂਜ',or:'ଭାଇ ଦୂଜ'}],
    ['2025-11-07','Chhath Puja',{hi:'छठ पूजा',te:'ఛఠ్ పూజ',ta:'சஷ்டி பூஜை',bn:'ছট পূজা',gu:'છઠ પૂજા',mr:'छठपूजा',kn:'ಛಠ ಪೂಜೆ',ml:'ഛഠ് പൂജ',pa:'ਛਠ ਪੂਜਾ',or:'ଛଠ ପୂଜା'}],
    // 2026 (corrected — Adhik Maas leap month May 17–Jun 15 shifts
    // second-half festivals by ~18-20 days compared to 2025)
    ['2026-01-14','Makar Sankranti',{hi:'मकर संक्रांति',te:'మకర సంక్రాంతి',ta:'பொங்கல்',bn:'মকর সংক্রান্তি',gu:'ઉત્તરાયણ',mr:'मकर संक्रांत',kn:'ಮಕರ ಸಂಕ್ರಾಂತಿ',ml:'മകര വിളക്ക്',pa:'ਮਾਘੀ',or:'ମକର ସଂକ୍ରାନ୍ତି'}],
    ['2026-01-29','Vasant Panchami',{hi:'वसंत पंचमी',te:'వసంత పంచమి',ta:'வசந்த பஞ்சமி',bn:'সরস্বতী পূজা',gu:'વसंत पंचमी',mr:'वसंत पंचमी',kn:'ವಸಂತ ಪಂಚಮಿ',ml:'വസന്ത പഞ്ചമി',pa:'ਵਸੰਤ ਪੰਚਮੀ',or:'ବସନ୍ତ ପଞ୍ଚମୀ'}],
    ['2026-02-12','Maha Shivaratri',{hi:'महा शिवरात्रि',te:'మహా శివరాత్రి',ta:'மகா சிவராத்திரி',bn:'মহাশিবরাত্রি',gu:'મહા શિવरात्री',mr:'महाशिवरात्री',kn:'ಮಹಾ ಶಿವರಾತ್ರಿ',ml:'മഹാ ശിവരാത്രി',pa:'ਮਹਾ ਸ਼ਿਵਰਾਤਰੀ',or:'ମହା ଶିବରାତ୍ରୀ'}],
    ['2026-02-27','Holika Dahan',{hi:'होलिका दहन',te:'హోలికా దహనం',ta:'ஹோலிகா தஹன்',bn:'হোলিকা দহন',gu:'હોળी',mr:'होळी',kn:'ಕಾಮ ದಹನ',ml:'ഹോളിക ദഹനം',pa:'ਹੋਲਿਕਾ ਦਹਿਨ',or:'ହୋଲିକା ଦହନ'}],
    ['2026-02-28','Holi',{hi:'होली',te:'హోలీ',ta:'ஹோலி',bn:'দোল পূর্ণিমা',gu:'ધૂળেটী',mr:'धुलिवंदन',kn:'ಹೋಳಿ',ml:'ഹോളി',pa:'ਹੋਲੀ',or:'ଦୋଳ ଯାତ୍ରା'}],
    ['2026-03-19','Ugadi / Gudi Padwa',{hi:'गुड़ी पड़वा / उगादि',te:'ఉగాది',ta:'உகாதி',bn:'নববর্ষ',gu:'ગુડী પડ્વો',mr:'गुढी पाडवा',kn:'ಯುಗಾದಿ',ml:'ഉഗാദി',pa:'ਉਗਾਦੀ',or:'ଉଗାଦି'}],
    ['2026-03-28','Ram Navami',{hi:'राम नवमी',te:'రామ నవమి',ta:'ராம நவமி',bn:'রাম নবমী',gu:'રામ નवमी',mr:'रामनवमी',kn:'ರಾಮ ನವಮಿ',ml:'രാമ നവമി',pa:'ਰਾਮ ਨੌਮੀ',or:'ରାମ ନବମୀ'}],
    ['2026-04-06','Hanuman Jayanti',{hi:'हनुमान जयंती',te:'హనుమాన్ జయంతి',ta:'ஆஞ்சநேயர் ஜெயந்தி',bn:'হনুমান জয়ন্তী',gu:'હनुमान જ્યंती',mr:'हनुमान जयंती',kn:'ಹನುಮಾನ ಜಯಂತಿ',ml:'ഹനുമാൻ ജയന്തി',pa:'ਹਨੂਮਾਨ ਜੈਅੰਤੀ',or:'ହନୁମାନ ଜୟନ୍ତୀ'}],
    ['2026-04-13','Baisakhi',{hi:'बैसाखी',te:'వైశాఖి',ta:'வைசாகி',bn:'বৈশাখী',gu:'વૈशाखी',mr:'बैसाखी',kn:'ವೈಶಾಖಿ',ml:'വൈശാഖി',pa:'ਵਿਸਾਖੀ',or:'ବୈଶାଖୀ'}],
    ['2026-04-18','Akshaya Tritiya',{hi:'अक्षय तृतीया',te:'అక్షయ తృతీయ',ta:'அக்ஷய திருதியை',bn:'অক্ষয় তৃতীয়া',gu:'અขा त्रीज',mr:'अक्षय्य तृतीया',kn:'ಅಕ್ಷಯ ತೃತೀಯ',ml:'അക്ഷയ തൃതീയ',pa:'ਅਖਾ ਤੀਜ',or:'ଅକ୍ଷୟ ତୃତୀୟା'}],
    ['2026-05-01','Buddha Purnima',{hi:'बुद्ध पूर्णिमा',te:'బుద్ధ పూర్ణిమ',ta:'புத்த பூர்ணிமா',bn:'বুদ্ধ পূর্ণিমা',gu:'બుद्ध पूर्णिमा',mr:'बुद्ध पौर्णिमा',kn:'ಬುದ್ಧ ಪೂರ್ಣಿಮಾ',ml:'ബുദ്ധ പൂർണിമ',pa:'ਬੁੱਧ ਪੂਰਨਮਾਸ਼ੀ',or:'ବୁଦ୍ଧ ପୂର୍ଣ୍ଣିମା'}],
    ['2026-07-02','Guru Purnima',{hi:'गुरु पूर्णिमा',te:'గురు పూర్ణిమ',ta:'குரு பூர்ணிமா',bn:'গুরু পূর্ণিমা',gu:'ગુरु पूर्णिमा',mr:'गुरुपौर्णिमा',kn:'ಗುರು ಪೂರ್ಣಿಮಾ',ml:'ഗുരു പൂർണിമ',pa:'ਗੁਰੂ ਪੂਰਨਮਾਸ਼ੀ',or:'ଗୁରୁ ପୂର୍ଣ୍ଣିମା'}],
    ['2026-07-05','Rath Yatra',{hi:'रथ यात्रा',te:'రథ యాత్ర',ta:'தேர்த்திருவிழா',bn:'রথযাত্রা',gu:'રथ यात्रा',mr:'रथ यात्रा',kn:'ರಥ ಯಾತ್ರೆ',ml:'രഥ യാത്ര',pa:'ਰੱਥ ਯਾਤਰਾ',or:'ରଥ ଯାତ୍ରା'}],
    ['2026-07-29','Nag Panchami',{hi:'नाग पंचमी',te:'నాగ పంచమి',ta:'நாக பஞ்சமி',bn:'নাগ পঞ্চমী',gu:'નाग पंचमी',mr:'नागपंचमी',kn:'ನಾಗ ಪಂಚಮಿ',ml:'നാഗ പഞ്ചമി',pa:'ਨਾਗ ਪੰਚਮੀ',or:'ନାଗ ପଞ୍ଚମୀ'}],
    ['2026-08-01','Raksha Bandhan',{hi:'रक्षा बंधन',te:'రక్షా బంధన్',ta:'ரக்ஷா பந்தன்',bn:'রক্ষাবন্ধন',gu:'રक्षा बंधन',mr:'रक्षाबंधन',kn:'ರಕ್ಷಾ ಬಂಧನ',ml:'രക്ഷ ബന്ധൻ',pa:'ਰੱਖੜੀ',or:'ରକ୍ଷା ବନ୍ଧନ'}],
    ['2026-08-10','Janmashtami',{hi:'जन्माष्टमी',te:'జన్మాష్టమి',ta:'ஜன்மாஷ்டமி',bn:'জন্মাষ্টমী',gu:'જन्माष्टमी',mr:'जन्माष्टमी',kn:'ಜನ್ಮಾಷ್ಟಮಿ',ml:'ജന്മാഷ്ടമി',pa:'ਜਨਮ ਅਸ਼ਟਮੀ',or:'ଜନ୍ମାଷ୍ଟମୀ'}],
    ['2026-08-22','Ganesh Chaturthi',{hi:'गणेश चतुर्थी',te:'వినాయక చవితి',ta:'விநாயக சதுர்த்தி',bn:'গণেশ চতুর্থী',gu:'ગणेश चतुर्थी',mr:'गणेश चतुर्थी',kn:'ಗಣೇಶ ಚತುರ್ಥಿ',ml:'ഗണേഷ ചതുർഥി',pa:'ਗਣੇਸ਼ ਚਤੁਰਥੀ',or:'ଗଣେଶ ଚତୁର୍ଥୀ'}],
    ['2026-08-31','Anant Chaturdashi',{hi:'अनंत चतुर्दशी',te:'అనంత చతుర్దశి',ta:'அனந்த சதுர்த்தசி',bn:'অনন্ত চতুর্দশী',gu:'અनंत चतुर्दशी',mr:'अनंत चतुर्दशी',kn:'ಅನಂತ ಚತುರ್ದಶಿ',ml:'അനന്ത ചതുർദശി',pa:'ਅਨੰਤ ਚਤੁਰਦਸ਼ੀ',or:'ଅନନ୍ତ ଚତୁର୍ଦ୍ଦଶୀ'}],
    ['2026-09-12','Navratri',{hi:'शारदीय नवरात्रि',te:'నవరాత్రులు',ta:'நவராத்திரி',bn:'নবরাত্রি',gu:'નवरात्री',mr:'नवरात्री',kn:'ನವರಾತ್ರಿ',ml:'നവരാത്രി',pa:'ਨਵਰਾਤਰੇ',or:'ନବରାତ୍ରୀ'}],
    ['2026-09-22','Dussehra',{hi:'दशहरा',te:'దసరా',ta:'தசரா',bn:'দশেরা',gu:'દशहरा',mr:'दसरा',kn:'ದಸರಾ',ml:'ദശഹര',pa:'ਦਸਹਿਰਾ',or:'ଦଶହରା'}],
    ['2026-10-15','Karva Chauth',{hi:'करवा चौथ',te:'కర్వా చౌత్',ta:'கர்வா சௌத்',bn:'করওয়া চৌথ',gu:'કरवा चौथ',mr:'करवा चौथ',kn:'ಕರ್ವಾ ಚೌತ್',ml:'കർവ ചൗത്ത്',pa:'ਕਰਵਾ ਚੌਥ',or:'କରବା ଚୌଥ'}],
    ['2026-11-06','Dhanteras',{hi:'धनतेरस',te:'ధనత్రయోదశి',ta:'தன்வந்திரி திரயோதசி',bn:'ধনতেরাস',gu:'ધनतेरस',mr:'धनत्रयोदशी',kn:'ಧನ್ವಂತರಿ ತ್ರಯೋದಶಿ',ml:'ധൻതേരസ്',pa:'ਧਨਤੇਰਸ',or:'ଧନ ତ୍ରୟୋଦଶୀ'}],
    ['2026-11-08','Diwali',{hi:'दीपावली',te:'దీపావళి',ta:'தீபாவளி',bn:'দীপাবলি',gu:'દિवाళी',mr:'दिवाळी',kn:'ದೀಪಾವಳಿ',ml:'ദീപാവലി',pa:'ਦੀਵਾਲੀ',or:'ଦୀପାବଳୀ'}],
    ['2026-11-10','Bhai Dooj',{hi:'भाई दूज',te:'భగినీ హస్తభోజనం',ta:'யம த்விதியை',bn:'ভাই ফোঁটা',gu:'ભाई दूज',mr:'भाऊबीज',kn:'ಯಮ ದ್ವಿತೀಯ',ml:'ഭ്രാതൃ ദ്വിതീയ',pa:'ਭੈਣ-ਭਰਾ ਦੂਜ',or:'ଭାଇ ଦୂଜ'}],
    ['2026-11-24','Chhath Puja',{hi:'छठ पूजा',te:'ఛఠ్ పూజ',ta:'சஷ்டி பூஜை',bn:'ছট পূজা',gu:'છठ पूजा',mr:'छठपूजा',kn:'ಛಠ ಪೂಜೆ',ml:'ഛഠ് പൂജ',pa:'ਛਠ ਪੂਜਾ',or:'ଛଠ ପୂଜା'}],
    // 2027
    ['2027-01-14','Makar Sankranti',{hi:'मकर संक्रांति',te:'మకర సంక్రాంతి',ta:'பொங்கல்',bn:'মকর সংক্রান্তি',gu:'ઉત્તરાયણ',mr:'मकर संक्रांत',kn:'ಮಕರ ಸಂಕ್ರಾಂತಿ',ml:'മകര വിളക്ക്',pa:'ਮਾਘੀ',or:'ମକର ସଂକ୍ରାନ୍ତି'}],
    ['2027-01-19','Vasant Panchami',{hi:'वसंत पंचमी',te:'వసంత పంచమి',ta:'வசந்த பஞ்சமி',bn:'সরস্বতী পূজা',gu:'વસંત પંચમી',mr:'वसंत पंचमी',kn:'ವಸಂತ ಪಂಚಮಿ',ml:'വസന്ത പഞ്ചമി',pa:'ਵਸੰਤ ਪੰਚਮੀ',or:'ବସନ୍ତ ପଞ୍ଚମୀ'}],
    ['2027-02-05','Maha Shivaratri',{hi:'महा शिवरात्रि',te:'మహా శివరాత్రి',ta:'மகா சிவராத்திரி',bn:'মহাশিবরাত্রি',gu:'મહા શિવરાત્રી',mr:'महाशिवरात्री',kn:'ಮಹಾ ಶಿವರಾತ್ರಿ',ml:'മഹാ ശിവരാത്രി',pa:'ਮਹਾ ਸ਼ਿਵਰਾਤਰੀ',or:'ମହା ଶିବରାତ୍ରୀ'}],
    ['2027-03-22','Holi',{hi:'होली',te:'హోలీ',ta:'ஹோலி',bn:'দোল পূর্ণিমা',gu:'ધૂળેટી',mr:'धुलिवंदन',kn:'ಹೋಳಿ',ml:'ഹോളി',pa:'ਹੋਲੀ',or:'ଦୋଳ ଯାତ୍ରା'}],
    ['2027-03-27','Ugadi / Gudi Padwa',{hi:'गुड़ी पड़वा / उगादि',te:'ఉగాది',ta:'உகாதி',bn:'নববর্ষ',gu:'ગુડી પડ્વો',mr:'गुढी पाडवा',kn:'ಯುಗಾದಿ',ml:'ഉഗാദി',pa:'ਉਗਾਦੀ',or:'ଉଗାଦି'}],
    ['2027-04-04','Ram Navami',{hi:'राम नवमी',te:'రామ నవమి',ta:'ராம நவமி',bn:'রাম নবমী',gu:'રામ નવમી',mr:'रामनवमी',kn:'ರಾಮ ನವಮಿ',ml:'രാമ നവമി',pa:'ਰਾਮ ਨੌਮੀ',or:'ରାମ ନବମୀ'}],
    ['2027-08-14','Janmashtami',{hi:'जन्माष्टमी',te:'జన్మాష్టమి',ta:'ஜன்மாஷ்டமி',bn:'জন্মাষ্টমী',gu:'જન્માષ્ટમી',mr:'जन्माष्टमी',kn:'ಜನ್ಮಾಷ್ಟಮಿ',ml:'ജന്മാഷ്ടമി',pa:'ਜਨਮ ਅਸ਼ਟਮੀ',or:'ଜନ୍ମାଷ୍ଟମୀ'}],
    ['2027-08-28','Ganesh Chaturthi',{hi:'गणेश चतुर्थी',te:'వినాయక చవితి',ta:'விநாயக சதுர்த்தி',bn:'গণেশ চতুর্থী',gu:'ગણેશ ચતુર્થી',mr:'गणेश चतुर्थी',kn:'ಗಣೇಶ ಚತುರ್ಥಿ',ml:'ഗണേഷ ചതുർഥി',pa:'ਗਣੇਸ਼ ਚਤੁਰਥੀ',or:'ଗଣେଶ ଚତୁର୍ଥୀ'}],
    ['2027-10-11','Dussehra',{hi:'दशहरा',te:'దసరా',ta:'தசரா',bn:'দশেরা',gu:'દશેરા',mr:'दसरा',kn:'ದಸರಾ',ml:'ദശഹര',pa:'ਦਸਹਿਰਾ',or:'ଦଶହରା'}],
    ['2027-10-28','Diwali',{hi:'दीपावली',te:'దీపావళి',ta:'தீபாவளி',bn:'দীপাবলি',gu:'દિવાળી',mr:'दिवाळी',kn:'ದೀಪಾವಳಿ',ml:'ദീപാവലി',pa:'ਦੀਵਾਲੀ',or:'ଦୀପାବଳୀ'}],
  ];

  // Return today's festivals and next upcoming ones from the static calendar.
  // todayStr = 'YYYY-MM-DD'
  function getCalendarFestivals(todayStr) {
    var lang = getLang();
    var today = new Date(todayStr + 'T00:00:00');
    var todayMs = today.getTime();
    var todayFests = [], upcoming = [];
    HINDU_CAL.forEach(function (f) {
      var ms = new Date(f[0] + 'T00:00:00').getTime();
      var diff = Math.round((ms - todayMs) / 86400000);
      var native = (f[2] && f[2][lang]) || f[1];
      if (diff === 0) {
        todayFests.push({ key: f[1].toUpperCase().replace(/\s+/g,'-'), native: native, latin: f[1], diff: 0 });
      } else if (diff > 0 && diff <= 60) {
        upcoming.push({ key: f[1].toUpperCase().replace(/\s+/g,'-'), native: native, latin: f[1], diff: diff });
      }
    });
    upcoming.sort(function (a, b) { return a.diff - b.diff; });
    return { todayFests: todayFests, upcoming: upcoming.slice(0, 3) };
  }

  // Simple festival detection from today's tithis (in the timeline).
  // Special days we surface: Ekadashi, Purnima, Amavasya, Sankashti Chaturthi (Krishna 4),
  // Pradosh (13).
  var FEST_NATIVE = {
    EKADASHI: { hi:'एकादशी व्रत', mr:'एकादशी व्रत', bn:'একাদশী ব্রত', gu:'એકાદશી વ્રત',
                ta:'ஏகாதசி விரதம்', te:'ఏకాదశి వ్రతం', kn:'ಏಕಾದಶಿ ವ್ರತ', ml:'ഏകാദശി വ്രതം',
                pa:'ਇਕਾਦਸ਼ੀ ਵਰਤ', or:'ଏକାଦଶୀ ବ୍ରତ' },
    PURNIMA:  { hi:'पूर्णिमा', mr:'पौर्णिमा', bn:'পূর্ণিমা', gu:'પૂર્ણિમા',
                ta:'பௌர்ணமி', te:'పౌర్ణమి', kn:'ಪೂರ್ಣಿಮಾ', ml:'പൗർണമി',
                pa:'ਪੂਰਣਮਾਸ਼ੀ', or:'ପୂର୍ଣ୍ଣିମା' },
    AMAVASYA: { hi:'अमावस्या', mr:'अमावस्या', bn:'অমাবস্যা', gu:'અમાસ',
                ta:'அமாவாசை', te:'అమావాస్య', kn:'ಅಮಾವಾಸ್ಯೆ', ml:'അമാവാസി',
                pa:'ਮੱਸਿਆ', or:'ଅମାବାସ୍ୟା' },
    PRADOSH:  { hi:'प्रदोष व्रत', mr:'प्रदोष व्रत', bn:'প্রদোষ ব্রত', gu:'પ્રદોષ વ્રત',
                ta:'பிரதோஷ விரதம்', te:'ప్రదోష వ్రతం', kn:'ಪ್ರದೋಷ ವ್ರತ', ml:'പ്രദോഷ വ്രതം',
                pa:'ਪ੍ਰਦੋਸ਼ ਵਰਤ', or:'ପ୍ରଦୋଷ ବ୍ରତ' },
    SANKASHTI:{ hi:'संकष्टी चतुर्थी', mr:'संकष्टी चतुर्थी', bn:'সঙ্কষ্টী চতুর্থী', gu:'સંકષ્ટી ચતુર્થી',
                ta:'சங்கடஹர சதுர்த்தி', te:'సంకష్ట చతుర్థి', kn:'ಸಂಕಷ್ಟ ಚತುರ್ಥಿ', ml:'സങ്കടഹര ചതുര്‍ത്ഥി',
                pa:'ਸੰਕਸ਼ਟੀ ਚਤੁਰਥੀ', or:'ସଙ୍କଷ୍ଟୀ ଚତୁର୍ଥୀ' }
  };
  var FEST_LATIN = {
    EKADASHI:'Ekadashi Vrat', PURNIMA:'Purnima', AMAVASYA:'Amavasya',
    PRADOSH:'Pradosh Vrat', SANKASHTI:'Sankashti Chaturthi'
  };
  function festLabel(key) {
    var lang = getLang();
    if (lang === 'en') return FEST_LATIN[key];
    return (FEST_NATIVE[key] && FEST_NATIVE[key][lang]) || FEST_LATIN[key];
  }
  function festivalsFromTithis(tithiNames, paksha) {
    var fests = [];
    var hasEka = false, hasPurnima = false, hasAmavasya = false, hasTrayodashi = false, hasSankashti = false;
    tithiNames.forEach(function (n) {
      if (/ekadashi/i.test(n)) hasEka = true;
      if (/purnima/i.test(n)) hasPurnima = true;
      if (/amavasya/i.test(n)) hasAmavasya = true;
      if (/trayodashi/i.test(n)) hasTrayodashi = true;
      if (/chaturthi/i.test(n) && /krishna/i.test(paksha || '')) hasSankashti = true;
    });
    if (hasEka) fests.push({ key: 'EKADASHI', native: festLabel('EKADASHI'), latin: FEST_LATIN.EKADASHI });
    if (hasPurnima) fests.push({ key: 'PURNIMA', native: festLabel('PURNIMA'), latin: FEST_LATIN.PURNIMA });
    if (hasAmavasya) fests.push({ key: 'AMAVASYA', native: festLabel('AMAVASYA'), latin: FEST_LATIN.AMAVASYA });
    if (hasTrayodashi) fests.push({ key: 'PRADOSH', native: festLabel('PRADOSH'), latin: FEST_LATIN.PRADOSH });
    if (hasSankashti) fests.push({ key: 'SANKASHTI', native: festLabel('SANKASHTI'), latin: FEST_LATIN.SANKASHTI });
    return fests;
  }

  // ---------- data extraction ----------
  function getMain() { return document.querySelector('main'); }

  // The "hero block" container = the parent that holds the date heading + 3 right-side cards.
  // The "moon row" = the parent of the 4 sunrise/sunset/moonrise/moonset cards.
  function findHeroAnchors() {
    var main = getMain();
    if (!main) return null;

    // Date heading <h1>: matches "Sunday, April 26th, 2026" in English OR
    // any native weekday + 4-digit year pattern. We accept any <h1> that:
    //   (a) starts with a known weekday in any supported language, OR
    //   (b) contains BOTH a 1-2 digit day and a 4-digit year (date-like).
    // Among multiple candidates, prefer the one whose immediate context also
    // contains a Vikram/Paksha label (i.e. the actual hero date heading).
    var weekdayRe = new RegExp('^(?:' + anyLangAlt('weekdays') + ')\\b');
    var yearRe = /\b(19|20)\d{2}\b/;
    var dayRe = /(?:^|[^\d])\d{1,2}(?:st|nd|rd|th)?(?:[^\d]|$)/;
    var candidates = [];
    $$('h1', main).forEach(function (h) {
      var t = (h.textContent || '').trim();
      if (!t) return;
      if (weekdayRe.test(t) && yearRe.test(t)) {
        candidates.push({ el: h, score: 3, text: t });
      } else if (yearRe.test(t) && dayRe.test(t) && t.length <= 80) {
        candidates.push({ el: h, score: 1, text: t });
      }
    });
    if (!candidates.length) return null;
    // Prefer candidate whose ancestor textContent also has Vikram/Shaka/Paksha
    var vikramOrShakaRe = new RegExp('(?:' + anyLangAlt('vikram') + '|' + anyLangAlt('shaka') + '|' + anyLangAlt('paksha') + ')');
    candidates.forEach(function (c) {
      var p = c.el;
      for (var i = 0; i < 8 && p; i++) { p = p.parentElement; if (p && vikramOrShakaRe.test(p.textContent || '')) { c.score += 2; break; } }
    });
    candidates.sort(function (a, b) { return b.score - a.score; });
    var h1 = candidates[0].el;

    // Walk up until we find the row container that contains the date card.
    // Use language-aware regexes for vikram-samvat & paksha keywords.
    var vikramRe = reAny('vikram');
    var pakshaRe = reAny('paksha');
    var heroBlock = ancestorMatching(h1, function (el) {
      var t = el.textContent || '';
      return vikramRe.test(t) && pakshaRe.test(t) && /Vedic Time|Time/i.test(t);
    }, 10);
    if (!heroBlock) {
      // Looser: vikram OR shaka OR paksha + date present
      var anyHeroLabelRe = new RegExp('(?:' + anyLangAlt('vikram') + '|' + anyLangAlt('shaka') + '|' + anyLangAlt('paksha') + ')');
      heroBlock = ancestorMatching(h1, function (el) {
        var t = el.textContent || '';
        return anyHeroLabelRe.test(t) && yearRe.test(t);
      }, 10);
    }
    if (!heroBlock) {
      // Last fallback: closest grid-like ancestor
      heroBlock = ancestorMatching(h1, function (el) { return el.children && el.children.length >= 2; }, 6);
    }

    // Sunrise text node — match in any supported language as exact label.
    var sunriseExactRe = new RegExp('^(?:' + anyLangAlt('sunrise') + ')$');
    var sunriseTextNode = null;
    findAllTextNodes(sunriseExactRe, main).forEach(function (n) { if (!sunriseTextNode) sunriseTextNode = n; });
    var moonRow = null;
    if (sunriseTextNode) {
      var sunriseAnyRe  = reAny('sunrise');
      var sunsetAnyRe   = reAny('sunset');
      var moonriseAnyRe = reAny('moonrise');
      var moonsetAnyRe  = reAny('moonset');
      moonRow = ancestorMatching(sunriseTextNode.parentElement, function (el) {
        var t = el.textContent || '';
        return sunriseAnyRe.test(t) && sunsetAnyRe.test(t) && moonriseAnyRe.test(t) && moonsetAnyRe.test(t)
            && el.children && el.children.length >= 3;
      }, 8);
    }

    return { heroBlock: heroBlock, moonRow: moonRow, dateHeading: h1 };
  }

  function extractData() {
    var main = getMain();
    if (!main) return null;
    var anchors = findHeroAnchors();
    if (!anchors) return null;

    var data = {};

    // Date heading — use any-language weekday alternation.
    data.weekday = '';
    data.dateLong = '';
    var dateText = (anchors.dateHeading.textContent || '').trim();
    var weekdayOnlyRe = new RegExp('^(' + anyLangAlt('weekdays') + ')(?:[,\\s·]+)(.+)$', 'u');
    var m = dateText.match(weekdayOnlyRe);
    if (m) { data.weekday = m[1]; data.dateLong = m[2].trim(); }
    else {
      // Fallback: split on first comma if present, else use whole text as date.
      var parts = dateText.split(',');
      if (parts.length >= 2) { data.weekday = parts[0].trim(); data.dateLong = parts.slice(1).join(',').trim(); }
      else { data.dateLong = dateText; }
    }

    // Vikram / Shaka samvat numbers — sit alongside the date heading.
    // Accept ASCII or Indic-script digits and use language-aware labels.
    data.vikram = '';
    data.shaka = '';
    var heroText = anchors.heroBlock ? anchors.heroBlock.textContent : main.textContent;
    var heroTextAscii = toAsciiDigits(heroText);
    // Build per-label regex (label can be in any language).
    function findSamvat(key) {
      var alts = anyLangAlt(key);
      // Match "<label> [digits]" with up to 4 digits, ignoring intervening spaces.
      var re = new RegExp('(?:' + alts + ')[\\s:]*([0-9]{4})');
      var mm = heroTextAscii.match(re);
      return mm ? mm[1] : '';
    }
    data.vikram = findSamvat('vikram');
    data.shaka = findSamvat('shaka');

    // Tithi number + month from date card ("10 Vaishakha"). It's an <h1>
    // inside the original hero block (now hidden). Scan all headings.
    // Allow ASCII digits or Indic digits for the day number, and any
    // letter (incl. wide Unicode ranges) for the month name.
    data.tithiNum = '';
    data.month = '';
    data.paksha = '';
    var monHeadRe = /^([0-9\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F]{1,2})\s+(\S.*)$/;
    $$('h1, h2, h3', main).forEach(function (h) {
      // Skip our own injected hero element
      if (h.closest && h.closest('.pp-hero')) return;
      var t = (h.textContent || '').trim();
      // Skip the actual date heading (long with weekday/year)
      if (h === anchors.dateHeading) return;
      if (/(19|20)\d{2}/.test(t)) return;
      var mm = t.match(monHeadRe);
      if (mm && !data.tithiNum) {
        var num = toAsciiDigits(mm[1]);
        if (/^\d{1,2}$/.test(num) && parseInt(num, 10) >= 1 && parseInt(num, 10) <= 31) {
          data.tithiNum = num;
          data.month = mm[2].trim();
        }
      }
    });
    // Paksha label — try any-language match (Shukla / Krishna Paksha / पक्ष / etc.)
    var pakshaLabelRe = new RegExp('(?:' + anyLangAlt('shukla') + '|' + anyLangAlt('krishna') + '|' + anyLangAlt('paksha') + ')');
    var pakshaNode = findTextNode(pakshaLabelRe, main);
    if (pakshaNode) {
      var raw = (pakshaNode.nodeValue || '').trim();
      data.paksha = raw;
      // Normalize for downstream code that checks /shukla/i or /krishna/i.
      var shuklaAny = reAny('shukla');
      var krishnaAny = reAny('krishna');
      if (shuklaAny.test(raw)) data.paksha = 'Shukla Paksha';
      else if (krishnaAny.test(raw)) data.paksha = 'Krishna Paksha';
    }
    log('extractData →', JSON.stringify({
      weekday:data.weekday, dateLong:data.dateLong, vikram:data.vikram, shaka:data.shaka,
      tithiNum:data.tithiNum, month:data.month, paksha:data.paksha,
      timeStr:data.timeStr, timeFmt:data.timeFmt, city:data.city, utc:data.utcOffset,
      vedicTime:data.vedicTime, sunrise:data.sunrise, sunset:data.sunset,
      moonrise:data.moonrise, moonset:data.moonset
    }));

    // Time format selected (12h/24h/24+) — find pressed/active button
    data.timeFmt = '12h';
    var timeBtns = $$('button', main).filter(function (b) {
      var t = (b.textContent || '').trim();
      return t === '12h' || t === '24h' || t === '24+';
    });
    timeBtns.forEach(function (b) {
      // active button has bg-primary class typically
      if (/bg-primary/.test(clsStr(b))) data.timeFmt = (b.textContent || '').trim();
    });
    data.timeBtns = timeBtns;

    // Current time string
    data.timeStr = '';
    var timeMatch = (anchors.heroBlock ? anchors.heroBlock.textContent : '').match(/(\d{1,2}:\d{2}:\d{2}(?:\s?[AP]M)?)/);
    if (timeMatch) data.timeStr = timeMatch[1];

    // City + UTC offset.  textContent has no spaces between AM/PM and city
    // ("12:33:02 PMNew Delhi · UTC+05:30"), so anchor on TitleCase words.
    data.city = '';
    data.utcOffset = '';
    var locMatch = heroText.match(/([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s*[•·]\s*UTC([+-][\d:]+)/);
    if (locMatch) { data.city = locMatch[1].trim(); data.utcOffset = 'UTC' + locMatch[2]; }

    // Vedic time (ghati:pal:vipal). The time is rendered as "15 : 22 : 03" with
    // spacing/separators between digit groups, so allow whitespace.
    data.vedicTime = '';
    var vedicMatch = heroText.match(/(\d{1,2})\s*:\s*(\d{2})\s*:\s*(\d{2})\s*GHATI/i);
    if (vedicMatch) {
      data.vedicTime = (vedicMatch[1].length === 1 ? '0' : '') + vedicMatch[1] + ':' + vedicMatch[2] + ':' + vedicMatch[3];
    }
    // Also try the second 60/30 Ghati toggle row (sometimes inside a separate div)
    if (!data.vedicTime) {
      var anyGhati = heroText.match(/(\d{1,2}\s*:\s*\d{2}\s*:\s*\d{2})/g);
      if (anyGhati && anyGhati.length >= 2) {
        // The first time match is the wall clock; the second is likely vedic time
        var v = anyGhati[1].replace(/\s+/g, '');
        if (/^\d{1,2}:\d{2}:\d{2}$/.test(v)) data.vedicTime = (v.length === 7 ? '0' : '') + v;
      }
    }

    // Sun / Moon times — children of moonRow have <p>Sunrise</p> + <p>5:45 AM</p>
    // patterns. Accept both 12h ("5:45 AM" / "05:45 AM") and 24h ("05:45" / "17:45")
    // and 24+h ("29:45") formats. Optional seconds. Labels match in any
    // supported language (e.g. सूर्योदय / சூரிய உதயம் / etc).
    data.sunrise = data.sunset = data.moonrise = data.moonset = '';
    var TIME_RE = /^\d{1,3}:\d{2}(?::\d{2})?(?:\s?[AP]M)?$/;
    var sunriseAny  = reAny('sunrise');
    var sunsetAny   = reAny('sunset');
    var moonriseAny = reAny('moonrise');
    var moonsetAny  = reAny('moonset');
    var anyLabelRe  = new RegExp('(?:' + anyLangAlt('sunrise') + '|' + anyLangAlt('sunset') + '|' + anyLangAlt('moonrise') + '|' + anyLangAlt('moonset') + ')');
    if (anchors.moonRow) {
      $$('*', anchors.moonRow).forEach(function (el) {
        if (el.children.length > 0) return; // leaf only
        var t = (el.textContent || '').trim();
        if (!TIME_RE.test(t)) return;
        // climb to find label
        var card = ancestorMatching(el, function (a) {
          return anyLabelRe.test(a.textContent || '');
        }, 5);
        if (!card) return;
        var ct = card.textContent;
        // Order matters: check sunrise/moonrise BEFORE sunset/moonset because
        // some languages share substrings (e.g. "सूर्य" appears in both
        // सूर्योदय and सूर्यास्त — but our labels are distinct strings.)
        if (sunriseAny.test(ct) && !data.sunrise) data.sunrise = t;
        else if (sunsetAny.test(ct) && !data.sunset) data.sunset = t;
        else if (moonriseAny.test(ct) && !data.moonrise) data.moonrise = t;
        else if (moonsetAny.test(ct) && !data.moonset) data.moonset = t;
      });
    }

    // Tithi names from timeline (for festival detection)
    data.todaysTithis = [];
    var timeline = $('.recharts-wrapper, [class*="timeline" i]', main);
    // Fallback: just scan for known tithi names anywhere on page
    var bodyText = main.textContent || '';
    ['Pratipada','Dvitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami',
     'Dashami','Ekadashi','Dvadashi','Trayodashi','Chaturdashi','Purnima','Amavasya'].forEach(function (n) {
      if (new RegExp('\\b' + n + '\\b').test(bodyText)) data.todaysTithis.push(n);
    });

    return { anchors: anchors, data: data };
  }

  // ---------- styles ----------
  var STYLE_ID = 'pp-hero-style';
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = [
      'html.pp-hero-on [data-pp-hide-original="1"]{display:none!important;}',
      '[data-pp-hide-header-date="1"]{display:none!important;}',
      // Shell: overflow:hidden so bands bleed edge-to-edge inside the rounded card
      '.pp-hero{font-family:inherit;color:#15151A;margin:0 0 18px;border:1px solid rgba(20,20,30,.09);border-radius:18px;overflow:hidden;box-shadow:0 2px 8px rgba(20,20,30,.07);}',
      'html.dark .pp-hero{color:#F4ECD9;border-color:rgba(255,255,255,.08);}',
      // BAND 1 — crimson navigation bar
      '.pp-hero__b1{background:linear-gradient(90deg,#9E1226 0%,#B5172E 40%,#B5172E 60%,#9E1226 100%);padding:10px 16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      // Dark mode: Band 1 becomes deep mahogany matching the warm dark palette
      'html.dark .pp-hero__b1{background:linear-gradient(90deg,#120408 0%,#1e080e 40%,#1e080e 60%,#120408 100%);}',
      'html.dark .pp-hero__b1-arrow{background:rgba(255,255,255,.1);color:rgba(255,255,255,.85);}',
      'html.dark .pp-hero__b1-arrow:hover{background:rgba(181,23,46,.35);}',
      'html.dark .pp-hero__b1-date{color:rgba(255,255,255,.9);}',
      'html.dark .pp-hero__b1-today{background:rgba(181,23,46,.3);border-color:rgba(181,23,46,.5);color:#F4ECD9;}',
      'html.dark .pp-hero__b1-time{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.12);color:rgba(255,255,255,.9);}',
      'html.dark .pp-hero__seg{background:rgba(255,255,255,.1);}',
      'html.dark .pp-hero__seg button{color:rgba(255,255,255,.55);}',
      'html.dark .pp-hero__seg button.is-active{background:rgba(255,255,255,.22);color:#fff;}',
      '.pp-hero__b1-nav{display:inline-flex;align-items:center;gap:6px;color:#fff;}',
      '.pp-hero__b1-arrow{width:24px;height:24px;border-radius:6px;background:rgba(255,255,255,.18);display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;cursor:pointer;border:none;color:#fff;line-height:1;}',
      '.pp-hero__b1-arrow:hover{background:rgba(255,255,255,.3);}',
      '.pp-hero__b1-date{font-family:Georgia,"Times New Roman",serif;font-size:14px;font-weight:700;color:#fff;padding:0 4px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;appearance:none;border:none;background:transparent;cursor:pointer;}',
      '.pp-hero__b1-mid{flex:1 1 auto;display:flex;justify-content:center;}',
      '.pp-hero__b1-today{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.28);border-radius:6px;padding:5px 14px;color:#fff;font-size:11.5px;font-weight:800;letter-spacing:.07em;}',
      '.pp-hero__b1-today::before{content:"";width:6px;height:6px;border-radius:50%;background:#fff;flex:0 0 6px;display:inline-block;}',
      '.pp-hero__b1-right{display:inline-flex;align-items:center;gap:8px;margin-left:auto;}',
      '.pp-hero__b1-time{display:inline-flex;align-items:center;gap:7px;padding:5px 7px 5px 11px;border-radius:7px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.2);color:#fff;font-size:12.5px;font-weight:700;}',
      '.pp-hero__b1-timeval{font-variant-numeric:tabular-nums;font-weight:800;}',
      '.pp-hero__seg{display:inline-flex;background:rgba(0,0,0,.2);border-radius:999px;padding:2px;}',
      '.pp-hero__seg button{appearance:none;border:none;background:transparent;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;cursor:pointer;color:rgba(255,255,255,.7);}',
      '.pp-hero__seg button.is-active{background:rgba(255,255,255,.25);color:#fff;}',
      // BAND 2 — date heading + tithi + samvat horizontal strip
      '.pp-hero__b2{background:linear-gradient(180deg,#FFFBF0 0%,#FFF5D5 100%);padding:16px 18px;display:flex;align-items:center;gap:0;border-bottom:1px solid rgba(180,130,0,.14);}',
      'html.dark .pp-hero__b2{background:linear-gradient(180deg,#2a241a 0%,#332a1c 100%);border-bottom-color:rgba(255,255,255,.06);}',
      '.pp-hero__b2-title{flex:1 1 auto;min-width:0;padding-right:18px;}',
      '.pp-hero__b2-heading{margin:0;font-family:Georgia,"Times New Roman",serif;font-size:clamp(22px,3.2vw,38px);line-height:1.05;font-weight:700;color:#15151A;}',
      'html.dark .pp-hero__b2-heading{color:#F4ECD9;}',
      '.pp-hero__b2-heading em{font-style:italic;color:#B5172E;margin-left:.2em;}',
      '.pp-hero__b2-sub{margin-top:5px;font-size:12.5px;color:rgba(20,20,30,.48);font-family:Georgia,"Times New Roman",serif;}',
      'html.dark .pp-hero__b2-sub{color:rgba(244,236,217,.48);}',
      '.pp-hero__b2-sep{width:1px;height:56px;background:rgba(180,130,0,.2);flex:0 0 1px;margin:0 18px;}',
      'html.dark .pp-hero__b2-sep{background:rgba(255,255,255,.1);}',
      '.pp-hero__b2-tithi{display:flex;align-items:center;gap:12px;flex:0 0 auto;}',
      '.pp-hero__tithi-icon{width:50px;height:50px;flex:0 0 50px;border-radius:50%;background:radial-gradient(circle at 30% 30%, #FFEFA0, #C68A20 75%);box-shadow:inset -6px -6px 12px rgba(0,0,0,.18);}',
      '.pp-hero__b2-tithi-lbl{font-size:9px;letter-spacing:.22em;font-weight:800;color:#B5172E;text-transform:uppercase;}',
      '.pp-hero__b2-tithi-name{font-family:Georgia,"Times New Roman",serif;font-size:19px;font-weight:700;color:#15151A;line-height:1.1;margin-top:2px;}',
      'html.dark .pp-hero__b2-tithi-name{color:#F4ECD9;}',
      '.pp-hero__b2-tithi-paksha{font-size:11.5px;color:rgba(20,20,30,.52);margin-top:3px;}',
      'html.dark .pp-hero__b2-tithi-paksha{color:rgba(244,236,217,.52);}',
      '.pp-hero__b2-samvat{display:flex;flex-direction:column;gap:5px;padding-left:18px;border-left:1px solid rgba(180,130,0,.2);margin-left:18px;}',
      'html.dark .pp-hero__b2-samvat{border-left-color:rgba(255,255,255,.08);}',
      '.pp-hero__b2-samvat-item{font-size:11px;font-weight:700;color:rgba(20,20,30,.55);white-space:nowrap;}',
      'html.dark .pp-hero__b2-samvat-item{color:rgba(244,236,217,.55);}',
      // BAND 3 — 4-card grid
      '.pp-hero__b3{background:linear-gradient(180deg,#FFF8E0 0%,#FFEFC0 100%);padding:12px 14px 14px;}',
      'html.dark .pp-hero__b3{background:linear-gradient(180deg,#2c2418 0%,#241e10 100%);}',
      '.pp-hero__cards{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;}',
      '.pp-hero__card{border:1px solid rgba(20,20,30,.08);border-radius:13px;background:#FFFCEF;padding:11px 13px;display:flex;flex-direction:column;gap:7px;min-height:88px;}',
      'html.dark .pp-hero__card{background:#2c2418;border-color:rgba(255,255,255,.08);}',
      '.pp-hero__card--vedic{background:linear-gradient(180deg,#FFF1B8 0%,#FFE38A 100%);}',
      'html.dark .pp-hero__card--vedic{background:linear-gradient(180deg,#3a2f15 0%,#4d3d18 100%);}',
      '.pp-hero__card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
      '.pp-hero__card-title{font-size:10.5px;letter-spacing:.18em;font-weight:800;color:#B5172E;display:inline-flex;align-items:center;gap:5px;}',
      '.pp-hero__card-title svg{width:12px;height:12px;}',
      '.pp-hero__card-title .pp-badge{background:#B5172E;color:#fff;border-radius:999px;padding:1px 7px;font-size:10px;letter-spacing:.04em;}',
      '.pp-hero__viewall{font-size:10.5px;font-weight:700;color:rgba(20,20,30,.5);text-decoration:none;letter-spacing:.04em;}',
      'html.dark .pp-hero__viewall{color:rgba(244,236,217,.5);}',
      '.pp-hero__viewall:hover{color:#B5172E;}',
      '.pp-hero__fest-badge{display:inline-block;background:#B5172E;color:#fff;font-size:10px;letter-spacing:.12em;font-weight:800;padding:2px 7px;border-radius:4px;}',
      '.pp-hero__fest-name{font-size:14px;font-weight:600;color:inherit;line-height:1.25;}',
      '.pp-hero__fest-name .latin{color:rgba(20,20,30,.55);font-weight:500;font-size:13px;}',
      'html.dark .pp-hero__fest-name .latin{color:rgba(244,236,217,.55);}',
      '.pp-hero__fest-empty{font-size:12.5px;color:rgba(20,20,30,.5);font-style:italic;}',
      'html.dark .pp-hero__fest-empty{color:rgba(244,236,217,.5);}',
      '.pp-hero__fest-upcoming{display:flex;align-items:baseline;gap:6px;line-height:1.3;margin-top:2px;}',
      '.pp-hero__fest-days{flex-shrink:0;font-size:10px;font-weight:700;color:#B5172E;background:rgba(181,23,46,.1);border-radius:4px;padding:1px 5px;letter-spacing:.04em;}',
      'html.dark .pp-hero__fest-days{color:#ff6b7a;background:rgba(181,23,46,.2);}',
      '.pp-hero__fest-uname{font-size:12px;font-weight:600;color:inherit;line-height:1.25;}',
      '.pp-hero__fest-uname .latin{color:rgba(20,20,30,.55);font-weight:400;font-size:11px;}',
      'html.dark .pp-hero__fest-uname .latin{color:rgba(244,236,217,.45);}',
      '.pp-hero__vedic-row{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
      '.pp-hero__vedic-time{font-family:Georgia,"Times New Roman",serif;font-size:22px;font-weight:800;color:#8A5E0A;letter-spacing:.02em;font-variant-numeric:tabular-nums;}',
      'html.dark .pp-hero__vedic-time{color:#D4A020;}',
      '.pp-hero__vedic-toggle{display:inline-flex;background:rgba(0,0,0,.06);border-radius:999px;padding:2px;}',
      'html.dark .pp-hero__vedic-toggle{background:rgba(255,255,255,.1);}',
      '.pp-hero__vedic-toggle button{appearance:none;border:none;background:transparent;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;cursor:pointer;color:inherit;}',
      '.pp-hero__vedic-toggle button.is-active{background:#15151A;color:#FFF7E0;}',
      'html.dark .pp-hero__vedic-toggle button.is-active{background:#FFF7E0;color:#15151A;}',
      '.pp-hero__vedic-units{font-size:9.5px;letter-spacing:.18em;color:rgba(20,20,30,.5);font-weight:700;}',
      'html.dark .pp-hero__vedic-units{color:rgba(244,236,217,.5);}',
      '.pp-hero__vedic-meta{font-size:11px;color:rgba(20,20,30,.55);}',
      'html.dark .pp-hero__vedic-meta{color:rgba(244,236,217,.55);}',
      '.pp-hero__sm-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;}',
      '.pp-hero__sm-row span:first-child{color:rgba(20,20,30,.55);font-weight:600;}',
      'html.dark .pp-hero__sm-row span:first-child{color:rgba(244,236,217,.55);}',
      '.pp-hero__sm-val{font-weight:700;font-variant-numeric:tabular-nums;}',
      // Tablet ≤880px: band 2 wraps, date goes full-width first row, tithi+samvat below
      // ── Tablet ≤880px ────────────────────────────────────────────────────────
      '@media (max-width: 880px){' +
        // Band 2: date goes full-width first, tithi + samvat share second row
        '.pp-hero__b2{flex-wrap:wrap;gap:12px;}' +
        '.pp-hero__b2-title{flex:1 1 100%;padding-right:0;}' +
        '.pp-hero__b2-sep{display:none;}' +
        '.pp-hero__b2-tithi{background:rgba(255,255,255,.5);border:1px solid rgba(180,130,0,.15);border-radius:12px;padding:10px 14px;flex:1 1 auto;}' +
        'html.dark .pp-hero__b2-tithi{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.06);}' +
        '.pp-hero__b2-samvat{border-left:none;padding-left:0;margin-left:0;flex-direction:row;flex-wrap:wrap;gap:6px;flex:1 1 auto;align-items:center;}' +
        '.pp-hero__b2-samvat-item{background:rgba(255,255,255,.5);border:1px solid rgba(20,20,30,.08);border-radius:6px;padding:4px 10px;}' +
        'html.dark .pp-hero__b2-samvat-item{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.08);}' +
        // Cards: 2-column grid
        '.pp-hero__cards{grid-template-columns:repeat(2,1fr);}' +
      '}',
      // ── Phone ≤620px ──────────────────────────────────────────────────────
      '@media (max-width: 620px){' +
        '.pp-hero{border-radius:12px;margin:0 0 12px;}' +
        // Band 1: nav group and time group each take a full row
        '.pp-hero__b1{padding:8px 12px;flex-wrap:wrap;gap:6px 0;row-gap:8px;}' +
        '.pp-hero__b1-nav{flex:1 1 auto;order:1;}' +
        '.pp-hero__b1-mid{display:none;}' + // TODAY badge hidden (space)
        '.pp-hero__b1-right{flex:1 1 auto;order:2;margin-left:0;justify-content:flex-end;}' +
        '.pp-hero__b1-date{font-size:13px;}' +
        '.pp-hero__b1-timeval{font-size:12px;}' +
        '.pp-hero__b1-time{padding:4px 6px 4px 9px;gap:5px;}' +
        '.pp-hero__seg button{padding:2px 6px;font-size:9.5px;}' +
        // Band 2: tighter, smaller heading
        '.pp-hero__b2{padding:12px 13px;gap:10px;}' +
        '.pp-hero__b2-heading{font-size:clamp(18px,5vw,26px);}' +
        '.pp-hero__b2-sub{font-size:11.5px;margin-top:3px;}' +
        '.pp-hero__tithi-icon{width:42px;height:42px;flex:0 0 42px;}' +
        '.pp-hero__b2-tithi-name{font-size:16px;}' +
        '.pp-hero__b2-tithi-paksha{font-size:11px;}' +
        // Band 3: tighter cards
        '.pp-hero__b3{padding:10px 10px 12px;}' +
        '.pp-hero__cards{gap:8px;}' +
        '.pp-hero__card{min-height:76px;padding:9px 10px;border-radius:11px;gap:6px;}' +
        '.pp-hero__card-title{font-size:9.5px;letter-spacing:.12em;}' +
        '.pp-hero__sm-row{font-size:12px;}' +
        '.pp-hero__vedic-time{font-size:18px;}' +
        '.pp-hero__vedic-units{font-size:9px;}' +
      '}',
      // ── Tiny ≤420px ───────────────────────────────────────────────────────
      '@media (max-width: 420px){' +
        '.pp-hero{border-radius:10px;margin:0 0 10px;}' +
        // Band 1: nav takes most space, time wraps below
        '.pp-hero__b1{padding:7px 10px;row-gap:7px;}' +
        '.pp-hero__b1-nav{flex:1 1 100%;justify-content:space-between;}' +
        '.pp-hero__b1-right{flex:1 1 100%;justify-content:center;margin-left:0;}' +
        '.pp-hero__b1-date{flex:1 1 auto;justify-content:center;}' +
        // Band 2
        '.pp-hero__b2{padding:10px 11px;}' +
        '.pp-hero__b2-tithi{flex:1 1 100%;}' +
        '.pp-hero__b2-samvat{flex:1 1 100%;}' +
        // Cards: single column
        '.pp-hero__cards{grid-template-columns:1fr;}' +
        '.pp-hero__card{min-height:auto;}' +
      '}',
      ''
    ].join('\n');
    document.head.appendChild(s);
  }

  // ---------- render ----------
  function buildHero(data) {
    // Merge tithi-based and calendar-based festivals
    var tithiFests = festivalsFromTithis(data.todaysTithis, data.paksha);

    // Derive today's date string from data.dateLong (e.g. "April 26th, 2026")
    var todayStr = '';
    try {
      var dlParse = (data.dateLong || '').match(/^(\w+)\s+(\d+)(?:st|nd|rd|th)?,\s*(\d{4})$/);
      if (dlParse) {
        var months = {January:'01',February:'02',March:'03',April:'04',May:'05',June:'06',
                      July:'07',August:'08',September:'09',October:'10',November:'11',December:'12'};
        var mm = months[dlParse[1]] || '01';
        var dd = dlParse[2].length === 1 ? '0'+dlParse[2] : dlParse[2];
        todayStr = dlParse[3] + '-' + mm + '-' + dd;
      }
    } catch(e) {}
    if (!todayStr) todayStr = new Date().toISOString().slice(0,10);

    var calData = getCalendarFestivals(todayStr);
    // Today's festivals: calendar first, then tithi-based (deduplicate by key)
    var allToday = calData.todayFests.concat(tithiFests.filter(function(t){
      return !calData.todayFests.some(function(c){ return c.key === t.key; });
    }));

    var primaryFest = allToday[0] || null;
    var festBadgeKey = primaryFest ? primaryFest.key : '';
    var festNative = primaryFest ? primaryFest.native : '';
    var festLatin = primaryFest ? primaryFest.latin : '';
    var totalCount = allToday.length + tithiFests.length;
    var badgeCount = allToday.length;

    var tithiText = tithiName(data.tithiNum, data.paksha);
    var pakshaText = pakshaName(data.paksha);

    var dateShortFmt = '';
    // turn "April 26th, 2026" into "26 Apr 2026"
    var dlm = (data.dateLong || '').match(/^(\w+)\s+(\d+)(?:st|nd|rd|th)?,\s*(\d{4})$/);
    if (dlm) {
      dateShortFmt = dlm[2] + ' ' + dlm[1].slice(0, 3) + ' ' + dlm[3];
    } else {
      dateShortFmt = data.dateLong;
    }
    // Big title format: "26th April, 2026 · Sunday"
    var dateLongFmt = reformatDateLong(data.dateLong);
    // Vedic-time toggle mode persisted on <html> across re-renders
    var vtMode = getVedicMode();

    function seg(active) {
      return '<span class="pp-hero__seg">' +
        ['12h','24h','24+'].map(function (t) {
          return '<button data-fmt="' + t + '"' + (t === active ? ' class="is-active"' : '') + '>' + t + '</button>';
        }).join('') +
      '</span>';
    }

    function svgClock() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>'; }
    function svgCal()   { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4M16 3v4"/></svg>'; }
    function svgSun()   { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>'; }
    function svgMoon()  { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'; }
    function svgFest()  { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M5 21l3-9 3 6 3-12 3 9 4-3"/></svg>'; }
    function svgVedic() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M12 6v6l4 2"/></svg>'; }

    var html = ''
      // ── BAND 1: crimson navigation + TODAY + time ──
      + '<div class="pp-hero__b1">'
      +   '<div class="pp-hero__b1-nav">'
      +     '<button class="pp-hero__b1-arrow" data-act="prev-day" aria-label="Previous day">‹</button>'
      +     '<button class="pp-hero__b1-date" data-act="open-date" aria-label="Open date picker">'
      +       svgCal() + ' ' + dateShortFmt
      +     '</button>'
      +     '<button class="pp-hero__b1-arrow" data-act="next-day" aria-label="Next day">›</button>'
      +   '</div>'
      +   '<div class="pp-hero__b1-mid">'
      +     '<span class="pp-hero__b1-today">' + tr('TODAY') + '</span>'
      +   '</div>'
      +   '<div class="pp-hero__b1-right">'
      +     '<span class="pp-hero__b1-time">'
      +       svgClock()
      +       '<span class="pp-hero__b1-timeval">' + (data.timeStr || '') + '</span>'
      +       seg(data.timeFmt || '12h')
      +     '</span>'
      +   '</div>'
      + '</div>'
      // ── BAND 2: date heading | tithi | samvat ──
      + '<div class="pp-hero__b2">'
      +   '<div class="pp-hero__b2-title">'
      +     '<h1 class="pp-hero__b2-heading">' + (dateLongFmt || '') + '<em> · ' + (data.weekday || '') + '</em></h1>'
      +     '<p class="pp-hero__b2-sub">' + [data.city, data.utcOffset].filter(Boolean).join(' · ') + '</p>'
      +   '</div>'
      +   (tithiText ? (
            '<div class="pp-hero__b2-sep" aria-hidden="true"></div>'
          + '<div class="pp-hero__b2-tithi">'
          +   '<div class="pp-hero__tithi-icon" aria-hidden="true">' + tithiIconSvg(data.tithiNum, data.paksha) + '</div>'
          +   '<div>'
          +     '<div class="pp-hero__b2-tithi-lbl">' + tr('TITHI') + '</div>'
          +     '<div class="pp-hero__b2-tithi-name">' + tithiText + '</div>'
          +     '<div class="pp-hero__b2-tithi-paksha">' + pakshaText + '</div>'
          +   '</div>'
          + '</div>'
        ) : '')
      +   ((data.vikram || data.shaka) ? (
            '<div class="pp-hero__b2-samvat">'
          +   (data.vikram ? '<div class="pp-hero__b2-samvat-item">Vikram Samvat ' + data.vikram + '</div>' : '')
          +   (data.shaka  ? '<div class="pp-hero__b2-samvat-item">Shaka Samvat ' + data.shaka + '</div>' : '')
          + '</div>'
        ) : '')
      + '</div>'
      // ── BAND 3: 4-card data grid ──
      + '<div class="pp-hero__b3">'
      +   '<div class="pp-hero__cards">'
      // Festivals card
      +     '<div class="pp-hero__card pp-hero__card--festivals">'
      +       '<div class="pp-hero__card-head">'
      +         '<span class="pp-hero__card-title">' + svgFest() + '<span>' + tr('FESTIVALS') + '</span>' + (badgeCount ? '<span class="pp-badge">' + badgeCount + '</span>' : '') + '</span>'
      +         '<a class="pp-hero__viewall" href="' + withLang('/festivals') + '">' + tr('VIEW_ALL') + ' ›</a>'
      +       '</div>'
      +       (primaryFest
              ? ('<div><span class="pp-hero__fest-badge">TODAY</span></div>'
                + '<div class="pp-hero__fest-name">' + festNative + (getLang() !== 'en' ? ' <span class="latin">' + festLatin + '</span>' : '') + '</div>')
              : (calData.upcoming.length
                 ? calData.upcoming.slice(0, 2).map(function(f) {
                     return '<div class="pp-hero__fest-upcoming">'
                       + '<span class="pp-hero__fest-days">in ' + f.diff + ' day' + (f.diff===1?'':'s') + '</span>'
                       + '<span class="pp-hero__fest-uname">' + f.native + (getLang() !== 'en' ? ' <span class="latin">' + f.latin + '</span>' : '') + '</span>'
                       + '</div>';
                   }).join('')
                 : '<div class="pp-hero__fest-empty">' + tr('NO_FEST') + '</div>'))
      +     '</div>'
      // Vedic Time card
      +     '<div class="pp-hero__card pp-hero__card--vedic">'
      +       '<div class="pp-hero__card-head">'
      +         '<span class="pp-hero__card-title">' + svgVedic() + '<span>' + tr('VEDIC_TIME') + '</span></span>'
      +         '<span class="pp-hero__vedic-toggle">'
      +           '<button' + (vtMode === '60' ? ' class="is-active"' : '') + ' data-vt="60">60 Ghati</button>'
      +           '<button' + (vtMode === '30' ? ' class="is-active"' : '') + ' data-vt="30">30 Ghati</button>'
      +         '</span>'
      +       '</div>'
      +       '<div class="pp-hero__vedic-row">'
      +         '<span class="pp-hero__vedic-time" data-vt-src="' + (data.vedicTime || '') + '">' + convertVedic(data.vedicTime || '00:00:00', vtMode) + '</span>'
      +         '<span class="pp-hero__vedic-units">' + tr('GHATI_UNITS') + '</span>'
      +       '</div>'
      +       '<div class="pp-hero__vedic-meta">' + tr('SUNRISE') + ' · ' + (data.sunrise || '—') + '</div>'
      +     '</div>'
      // Sun card
      +     '<div class="pp-hero__card">'
      +       '<div class="pp-hero__card-head">'
      +         '<span class="pp-hero__card-title">' + svgSun() + '<span>' + tr('SUN') + '</span></span>'
      +       '</div>'
      +       '<div class="pp-hero__sm-row"><span>↑ ' + tr('SUNRISE') + '</span><span class="pp-hero__sm-val">' + (data.sunrise || '—') + '</span></div>'
      +       '<div class="pp-hero__sm-row"><span>↓ ' + tr('SUNSET') + '</span><span class="pp-hero__sm-val">' + (data.sunset || '—') + '</span></div>'
      +     '</div>'
      // Moon card
      +     '<div class="pp-hero__card">'
      +       '<div class="pp-hero__card-head">'
      +         '<span class="pp-hero__card-title">' + svgMoon() + '<span>' + tr('MOON') + '</span></span>'
      +       '</div>'
      +       '<div class="pp-hero__sm-row"><span>↑ ' + tr('MOONRISE') + '</span><span class="pp-hero__sm-val">' + (data.moonrise || '—') + '</span></div>'
      +       '<div class="pp-hero__sm-row"><span>↓ ' + tr('MOONSET') + '</span><span class="pp-hero__sm-val">' + (data.moonset || '—') + '</span></div>'
      +     '</div>'
      +   '</div>'
      + '</div>';

    return html;
  }

  function withLang(path) {
    var seg = (location.pathname.split('/')[1] || '').toLowerCase();
    var langs = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
    return (langs.indexOf(seg) >= 0 ? '/' + seg : '') + path;
  }

  // ---------- mount ----------
  var mounting = false;
  var lastSig = '';
  function dataSig(d) {
    return [getLang(), d.dateLong, d.weekday, d.tithiNum, d.month, d.paksha, d.vikram, d.shaka,
            d.timeStr, d.timeFmt, d.city, d.utcOffset, d.vedicTime,
            d.sunrise, d.sunset, d.moonrise, d.moonset, d.todaysTithis.join('|')].join('§');
  }
  function mount() {
    if (mounting) return;
    var info = extractData();
    if (!info) { return; }
    var data = info.data;

    mounting = true;
    try {
      injectStyle();
      document.documentElement.classList.add('pp-hero-on');

      // Hide originals (idempotent)
      if (info.anchors.heroBlock) info.anchors.heroBlock.setAttribute('data-pp-hide-original', '1');
      if (info.anchors.moonRow) info.anchors.moonRow.setAttribute('data-pp-hide-original', '1');

      // Hide the header datepicker on the home page too (the function below
      // also runs unconditionally on every schedule for non-home pages).
      hideHeaderDate();

      // Find or create our hero element. Insert as sibling of heroBlock, BEFORE it.
      var parent = (info.anchors.heroBlock && info.anchors.heroBlock.parentElement) || getMain();
      var hero = parent.querySelector(':scope > .pp-hero');
      var sig = dataSig(data);
      if (!hero) {
        hero = document.createElement('div');
        hero.className = 'pp-hero';
        hero.innerHTML = buildHero(data);
        if (info.anchors.heroBlock && info.anchors.heroBlock.parentElement === parent) {
          parent.insertBefore(hero, info.anchors.heroBlock);
        } else {
          parent.insertBefore(hero, parent.firstChild);
        }
        wireEvents(hero, info);
        lastSig = sig;
      } else if (sig !== lastSig) {
        hero.innerHTML = buildHero(data);
        wireEvents(hero, info);
        lastSig = sig;
      }
    } catch (err) {
      if (DEBUG) console.error('[pp-hero] mount error', err);
    } finally {
      mounting = false;
    }
  }

  // Re-find the original time-format buttons (12h/24h/24+) at click time so
  // we don't hold stale references across React re-renders.
  function findOriginalTimeBtn(fmt) {
    var main = getMain();
    if (!main) return null;
    var hit = null;
    $$('button', main).forEach(function (b) {
      // Skip our own overlay buttons
      if (b.closest('.pp-hero')) return;
      var t = (b.textContent || '').trim();
      if (t === fmt) hit = b;
    });
    return hit;
  }

  // Re-find the original date prev/next arrow buttons at click time. The
  // React header puts the date picker as: [‹] [calendar 26 Apr 2026] [›]
  // We anchor on the date button (matched by text) and pick its sibling
  // buttons. This works whether the arrows render as text glyphs, SVG icons,
  // or aria-label-only buttons.
  function findOriginalDateArrows() {
    var roots = [document.querySelector('header'), getMain()].filter(Boolean);
    var dateBtn = null;
    for (var i = 0; i < roots.length && !dateBtn; i++) {
      $$('button', roots[i]).forEach(function (b) {
        if (b.closest('.pp-hero')) return;
        if (dateBtn) return;
        var t = (b.textContent || '').trim();
        // "26 Apr 2026" / "Apr 26, 2026" / "26 April 2026"
        if (/\d{1,2}\s+[A-Za-z]{3,}\.?\s+\d{4}/.test(t) ||
            /[A-Za-z]{3,}\.?\s+\d{1,2},?\s+\d{4}/.test(t)) {
          dateBtn = b;
        }
      });
    }
    if (!dateBtn) return { prev: null, next: null };

    // Find the smallest ancestor that contains 3 buttons (prev, date, next).
    var wrap = ancestorMatching(dateBtn, function (el) {
      return el.querySelectorAll('button').length >= 3;
    }, 8) || dateBtn.parentElement;
    if (!wrap) return { prev: null, next: null };

    var btns = $$('button', wrap).filter(function (b) { return !b.closest('.pp-hero'); });
    var idx = btns.indexOf(dateBtn);
    var prev = null, next = null;
    if (idx > 0) prev = btns[idx - 1];
    if (idx >= 0 && idx < btns.length - 1) next = btns[idx + 1];
    // Fallback: first/last button in wrap
    if (!prev) prev = btns[0] !== dateBtn ? btns[0] : null;
    if (!next) next = btns[btns.length - 1] !== dateBtn ? btns[btns.length - 1] : null;
    return { prev: prev, next: next };
  }

  function wireEvents(hero, info) {
    // Forward time-format toggle to original buttons (re-find each click).
    $$('.pp-hero__seg button', hero).forEach(function (b) {
      b.addEventListener('click', function () {
        var fmt = b.getAttribute('data-fmt');
        var match = findOriginalTimeBtn(fmt);
        if (match) {
          match.click();
        } else if (DEBUG) {
          log('time fmt original NOT found for', fmt);
        }
        // Optimistic UI: mark active immediately so the user gets feedback
        // even if the React re-render is slow.
        $$('.pp-hero__seg button', hero).forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
      });
    });
    // Vedic-time 60/30 Ghati toggle (computed locally — React app only has 60).
    $$('.pp-hero__vedic-toggle button[data-vt]', hero).forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-vt');
        setVedicMode(mode);
        $$('.pp-hero__vedic-toggle button[data-vt]', hero).forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        var ev = hero.querySelector('.pp-hero__vedic-time');
        if (ev) {
          var src = ev.getAttribute('data-vt-src') || ev.textContent || '';
          ev.textContent = convertVedic(src, mode);
        }
      });
    });

    // Date prev / next / open — re-find original buttons at click time.
    $$('[data-act]', hero).forEach(function (b) {
      var act = b.getAttribute('data-act');
      if (!act) return;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var arrows = findOriginalDateArrows();
        var target = null;
        if (act === 'prev-day') target = arrows.prev;
        else if (act === 'next-day') target = arrows.next;
        else if (act === 'open-date') {
          // Click the original date button (the one between the arrows) to
          // open the React date-picker popover.
          var roots = [document.querySelector('header'), getMain()].filter(Boolean);
          for (var i = 0; i < roots.length && !target; i++) {
            $$('button', roots[i]).forEach(function (btn) {
              if (btn.closest('.pp-hero')) return;
              if (target) return;
              var t = (btn.textContent || '').trim();
              if (/\d{1,2}\s+[A-Za-z]{3,}\.?\s+\d{4}/.test(t) ||
                  /[A-Za-z]{3,}\.?\s+\d{1,2},?\s+\d{4}/.test(t)) {
                target = btn;
              }
            });
          }
        }
        if (target) {
          // For "open-date", temporarily unhide the original date button's
          // wrap so the React popover anchors correctly (popover libraries
          // measure the trigger's bounding rect; display:none collapses it).
          var hiddenAncestor = (act === 'open-date')
            ? target.closest('[data-pp-hide-header-date="1"], [data-pp-hide-original="1"]')
            : null;
          if (hiddenAncestor) {
            // Make the original wrap render directly behind our pill, invisibly.
            var rect = b.getBoundingClientRect();
            hiddenAncestor.style.cssText =
              'position:fixed!important;' +
              'left:' + rect.left + 'px!important;' +
              'top:' + rect.top + 'px!important;' +
              'width:' + rect.width + 'px!important;' +
              'height:' + rect.height + 'px!important;' +
              'opacity:0!important;display:block!important;visibility:visible!important;' +
              'pointer-events:none!important;z-index:-1!important;';
          }
          target.click();
        } else if (DEBUG) {
          log('original button NOT found for', act);
        }
      });
    });
  }

  // ---------- live clock refresh ----------
  setInterval(function () {
    var hero = document.querySelector('.pp-hero');
    if (!hero) return;
    // Re-extract just the time string and update inline (keeps the display ticking).
    var heroBlockText = '';
    var anchors = findHeroAnchors();
    if (anchors && anchors.heroBlock) heroBlockText = anchors.heroBlock.textContent || '';
    var t = heroBlockText.match(/(\d{1,2}:\d{2}:\d{2}(?:\s?[AP]M)?)/);
    if (t) {
      var el = hero.querySelector('.pp-hero__b1-timeval');
      if (el && el.textContent !== t[1]) el.textContent = t[1];
    }
    var v = heroBlockText.match(/(\d{2}:\d{2}:\d{2})\s*GHATI/);
    if (v) {
      var ev = hero.querySelector('.pp-hero__vedic-time');
      if (ev) {
        var src = v[1];
        if (ev.getAttribute('data-vt-src') !== src) {
          ev.setAttribute('data-vt-src', src);
        }
        var shown = convertVedic(src, getVedicMode());
        if (ev.textContent !== shown) ev.textContent = shown;
      }
    }
  }, 500);

  // ---------- header datepicker hider (runs on every page) ----------
  function hideHeaderDate() {
    var header = document.querySelector('header');
    if (!header) return;
    if (header.querySelector('[data-pp-hide-header-date="1"]')) return;
    var headerBtns = $$('button', header);
    var headerDateBtn = null;
    headerBtns.forEach(function (b) {
      var t = (b.textContent || '').trim();
      // Match "26 Apr 2026" or month variants — also tolerate dot or comma
      if (/\d{1,2}\s+[A-Za-z]{3,}\.?\s+\d{4}/.test(t)) headerDateBtn = b;
    });
    if (!headerDateBtn) return;
    // Walk up to a wrapping container that includes the prev/next arrow buttons
    var wrap = ancestorMatching(headerDateBtn, function (el) {
      return el !== header && el.querySelectorAll('button').length >= 3;
    }, 8) || headerDateBtn.parentElement || headerDateBtn;
    wrap.setAttribute('data-pp-hide-header-date', '1');
    log('hid header datepicker:', wrap.tagName, clsStr(wrap).slice(0, 80));
  }

  // ---------- observe & remount ----------
  var rafPending = false;
  function schedule() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      injectStyle();      // ensure the hide-header-date CSS rule is present
      hideHeaderDate();   // run on every page (home + muhurta + others)
      mount();
    });
  }
  function forceRemount() {
    // Invalidate cached signature so labels in the new language are picked up
    // even when the underlying React data hasn't changed yet.
    lastSig = '';
    schedule();
  }
  function start() {
    mount();
    var obs = new MutationObserver(function (mutations) {
      // Ignore mutations caused by us
      if (mounting) return;
      // Cheap filter: only remount if the date heading or hero block looks gone/changed
      schedule();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
    // Re-render when the user picks a new language from the header dropdown.
    window.addEventListener('pp-lang-change', forceRemount);
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (['panchang-lang', 'panchang-language', 'lang'].indexOf(e.key) >= 0) forceRemount();
    });
    // Also observe <html lang="..."> changes (some i18n libs flip it).
    var htmlObs = new MutationObserver(function () { forceRemount(); });
    htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
