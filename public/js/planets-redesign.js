/**
 * Planetary Positions Page — Full Redesign v5
 * ─────────────────────────────────────────────
 * • Warm Drikpanchang palette (cream / crimson / amber)
 * • Two-column header: date-card + North-Indian Rashi Chakra SVG
 * • Fixed zodiac layout (Mesha at H1 position, planets in their rashi)
 * • Live real-time clock
 * • 9 styled planet detail cards
 * • Navgraha information footer
 * • Full dark-mode support
 * • SPA-aware (React Router compatible)
 */
(function () {
  'use strict';

  var STYLE_ID  = 'pp-v5-style';
  var BG_ID     = 'pp-v5-bg';
  var PAGE_ID   = 'pp-v5-page';
  var CLOCK_ID  = 'pp-v5-clock';
  var WRAP_CLS  = 'pp-planets-on';

  /* ─── Rashi lookup ─────────────────────────────────────────────── */
  var RASHI_NUM = {
    'mesha':1,'aries':1,
    'vrishabha':2,'vrushabha':2,'taurus':2,
    'mithuna':3,'mithun':3,'gemini':3,
    'karka':4,'karkata':4,'cancer':4,
    'simha':5,'singh':5,'leo':5,
    'kanya':6,'virgo':6,
    'tula':7,'libra':7,
    'vrischika':8,'vrishchika':8,'scorpio':8,
    'dhanu':9,'dhanus':9,'sagittarius':9,
    'makara':10,'makar':10,'capricorn':10,
    'kumbha':11,'kumbh':11,'aquarius':11,
    'meena':12,'meen':12,'pisces':12
  };

  /* Short 4-char labels for SVG cells */
  var RASHI_SHORT = ['','Mesh','Vrsh','Mith','Kark','Simh','Kany','Tula','Vrsc','Dhan','Maka','Kumb','Meen'];
  var RASHI_FULL  = ['','Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
  var RASHI_SYM   = ['','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

  /*
   * Fixed Rashi Chakra cell positions [row, col] in a 4×4 grid.
   * Rashi 1 (Mesha) is always at [0,1] (top-centre-left), clockwise.
   *   Row 0: [0,0]=R12  [0,1]=R1  [0,2]=R2  [0,3]=R3
   *   Row 1: [1,0]=R11  centre×2  [1,3]=R4
   *   Row 2: [2,0]=R10  centre×2  [2,3]=R5
   *   Row 3: [3,0]=R9   [3,1]=R8  [3,2]=R7  [3,3]=R6
   */
  var RASHI_CELLS = [
    null,
    [0,1],[0,2],[0,3],
    [1,3],[2,3],[3,3],
    [3,2],[3,1],[3,0],
    [2,0],[1,0],[0,0]
  ];

  /* ─── Planet info ───────────────────────────────────────────────── */
  var PLANET_INFO = {
    'surya':     {abbr:'Sur',  color:'#D97706', emoji:'☀', key:'Sun'},
    'sun':       {abbr:'Sur',  color:'#D97706', emoji:'☀', key:'Sun'},
    'chandra':   {abbr:'Cha',  color:'#64748B', emoji:'☽', key:'Moon'},
    'moon':      {abbr:'Cha',  color:'#64748B', emoji:'☽', key:'Moon'},
    'mangala':   {abbr:'Man',  color:'#DC2626', emoji:'♂', key:'Mars'},
    'mars':      {abbr:'Man',  color:'#DC2626', emoji:'♂', key:'Mars'},
    'budha':     {abbr:'Bud',  color:'#16A34A', emoji:'☿', key:'Mercury'},
    'mercury':   {abbr:'Bud',  color:'#16A34A', emoji:'☿', key:'Mercury'},
    'brihaspati':{abbr:'Gur',  color:'#B45309', emoji:'♃', key:'Jupiter'},
    'jupiter':   {abbr:'Gur',  color:'#B45309', emoji:'♃', key:'Jupiter'},
    'shukra':    {abbr:'Shu',  color:'#DB2777', emoji:'♀', key:'Venus'},
    'venus':     {abbr:'Shu',  color:'#DB2777', emoji:'♀', key:'Venus'},
    'shani':     {abbr:'Sha',  color:'#4F46E5', emoji:'♄', key:'Saturn'},
    'saturn':    {abbr:'Sha',  color:'#4F46E5', emoji:'♄', key:'Saturn'},
    'rahu':      {abbr:'Rahu', color:'#7C3AED', emoji:'☊', key:'Rahu'},
    'ketu':      {abbr:'Ketu', color:'#92400E', emoji:'☋', key:'Ketu'}
  };

  /* Canonical display order */
  var ABBR_ORDER = ['Sur','Cha','Man','Bud','Gur','Shu','Sha','Rahu','Ketu'];

  /* Card top-strip colours */
  var STRIP_COLOR = {
    'Sur':'#D97706','Cha':'#64748B','Man':'#DC2626','Bud':'#16A34A',
    'Gur':'#B45309','Shu':'#DB2777','Sha':'#4F46E5','Rahu':'#7C3AED','Ketu':'#92400E'
  };

  /* Navgraha static descriptions */
  var NAVGRAHA = [
    {name:'Surya (Sun)',      desc:'Soul, vitality, authority, father, leadership', emoji:'☀'},
    {name:'Chandra (Moon)',   desc:'Mind, emotions, mother, intuition, nourishment', emoji:'☽'},
    {name:'Mangala (Mars)',   desc:'Energy, courage, siblings, ambition, conflicts', emoji:'♂'},
    {name:'Budha (Mercury)',  desc:'Intelligence, communication, trade, learning', emoji:'☿'},
    {name:'Guru (Jupiter)',   desc:'Wisdom, wealth, children, dharma, spirituality', emoji:'♃'},
    {name:'Shukra (Venus)',   desc:'Love, beauty, luxury, arts, relationships', emoji:'♀'},
    {name:'Shani (Saturn)',   desc:'Discipline, karma, longevity, delays, service', emoji:'♄'},
    {name:'Rahu',             desc:'Ambition, illusion, foreign affairs, worldly desire', emoji:'☊'},
    {name:'Ketu',             desc:'Spirituality, detachment, liberation, past karma', emoji:'☋'}
  ];

  /* ─── i18n ──────────────────────────────────────────────────────── */
  var PP5_I18N = {
    langs: ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'],
    currentRashi:       { en:'Current Rashi',       hi:'वर्तमान राशि',    te:'ప్రస్తుత రాశి',   ta:'தற்போதைய ராசி',   bn:'বর্তমান রাশি',    gu:'વર્તમાન રાશિ',   mr:'सध्याची राशी',   kn:'ಪ್ರಸ್ತುತ ರಾಶಿ',   ml:'ഇപ്പോഴത്തെ രാശി', pa:'ਮੌਜੂਦਾ ਰਾਸ਼ੀ',  or:'ବର୍ତ୍ତମାନ ରାଶି' },
    nakshatra:          { en:'Nakshatra',            hi:'नक्षत्र',          te:'నక్షత్రం',        ta:'நட்சத்திரம்',      bn:'নক্ষত্র',         gu:'નક્ષત્ર',         mr:'नक्षत्र',        kn:'ನಕ್ಷತ್ರ',         ml:'നക്ഷത്രം',         pa:'ਨਕਸ਼ਤਰ',          or:'ନକ୍ଷତ୍ର' },
    degrees:            { en:'Degrees',              hi:'अंश',             te:'అంశలు',           ta:'பாகை',            bn:'ডিগ্রি',           gu:'ડિગ્રી',          mr:'अंश',            kn:'ಅಂಶ',            ml:'ഡിഗ്രി',           pa:'ਡਿਗਰੀ',           or:'ଡିଗ୍ରୀ' },
    direction:          { en:'Direction',            hi:'दिशा',            te:'దిశ',              ta:'திசை',            bn:'দিক',             gu:'દિશા',            mr:'दिशा',           kn:'ದಿಕ್ಕು',          ml:'ദിശ',              pa:'ਦਿਸ਼ਾ',           or:'ଦିଗ' },
    retrograde:         { en:'Retrograde',           hi:'वक्री',           te:'వక్రి',            ta:'வக்ரம்',          bn:'বক্রী',           gu:'વક્‌રી',          mr:'वक्री',          kn:'ವಕ್ರ',           ml:'വക്ര',             pa:'ਵਕ੍ਰੀ',           or:'ବକ୍ର' },
    direct:             { en:'Direct',               hi:'मार्गी',          te:'మార్గి',           ta:'மார்கம்',         bn:'মার্গী',          gu:'માર્ગી',          mr:'मार्गी',         kn:'ಮಾರ್ಗಿ',         ml:'മാർഗ്ഗി',          pa:'ਮਾਰਗੀ',           or:'ମାର୍ଗୀ' },
    navagrahaPositions: { en:'Navagraha Positions',  hi:'नवग्रह स्थिति',   te:'నవగ్రహ స్థితులు',  ta:'நவகிரக நிலை',    bn:'নবগ্রহ স্থিতি',   gu:'નવગ્રહ સ્થિતિ',  mr:'नवग्रह स्थिती',  kn:'ನವಗ್ರಹ ಸ್ಥಿತಿ',  ml:'നവഗ്രഹ സ്ഥിതി',  pa:'ਨਵਗ੍ਰਹਿ ਸਥਿਤੀ', or:'ନବଗ୍ରହ ସ୍ଥିତି' },
    navgrahaInfo:       { en:'Navgraha Information', hi:'नवग्रह जानकारी',  te:'నవగ్రహ సమాచారం',  ta:'நவகிரக தகவல்',   bn:'নবগ্রহ তথ্য',     gu:'નવગ્રહ માહિતી',  mr:'नवग्रह माहिती',  kn:'ನವಗ್ರಹ ಮಾಹಿತಿ',  ml:'നവഗ്രഹ വിവരം',  pa:'ਨਵਗ੍ਰਹਿ ਜਾਣਕਾਰੀ',or:'ନବଗ୍ରହ ତଥ୍ୟ' },
    grahaSthiti:        { en:'Graha Sthiti \u2014 Rashi Chakra', hi:'ग्रह स्थिति \u2014 राशि चक्र', te:'గ్రహ స్థితి \u2014 రాశి చక్రం', ta:'கிரக நிலை \u2014 ராசி சக்கரம்', bn:'গ্রহ স্থিতি \u2014 রাশিচক্র', gu:'ગ્રહ સ્થિતિ \u2014 રાશિ ચક્ર', mr:'ग्रह स्थिती \u2014 राशी चक्र', kn:'ಗ್ರಹ ಸ್ಥಿತಿ \u2014 ರಾಶಿ ಚಕ್ರ', ml:'ഗ്രഹ സ്ഥിതി \u2014 രാശിചക്രം', pa:'ਗ੍ਰਹਿ ਸਥਿਤੀ \u2014 ਰਾਸ਼ੀ ਚੱਕਰ', or:'ଗ୍ରହ ସ୍ଥିତି \u2014 ରାଶି ଚକ୍ର' },
    weekdays: {
      en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
      hi: ['\u0930\u0935\u093f\u0935\u093e\u0930','\u0938\u094b\u092e\u0935\u093e\u0930','\u092e\u0902\u0917\u0932\u0935\u093e\u0930','\u092c\u0941\u0927\u0935\u093e\u0930','\u0917\u0941\u0930\u0941\u0935\u093e\u0930','\u0936\u0941\u0915\u094d\u0930\u0935\u093e\u0930','\u0936\u0928\u093f\u0935\u093e\u0930'],
      te: ['\u0c06\u0c26\u0c3f\u0c35\u0c3e\u0c30\u0c02','\u0c38\u0c4b\u0c2e\u0c35\u0c3e\u0c30\u0c02','\u0c2e\u0c02\u0c17\u0c33\u0c35\u0c3e\u0c30\u0c02','\u0c2c\u0c41\u0c27\u0c35\u0c3e\u0c30\u0c02','\u0c17\u0c41\u0c30\u0c41\u0c35\u0c3e\u0c30\u0c02','\u0c36\u0c41\u0c15\u0c4d\u0c30\u0c35\u0c3e\u0c30\u0c02','\u0c36\u0c28\u0c3f\u0c35\u0c3e\u0c30\u0c02'],
      ta: ['\u091e\u093e\u092f\u093f\u0931\u0941','\u0924\u093f\u0902\u0915\u0933\u094d','\u0938\u0947\u0935\u094d\u0935\u093e\u092f\u094d','\u092a\u0941\u0924\u0928\u094d','\u0935\u093f\u092f\u093e\u095e\u0928\u094d','\u0935\u0947\u0933\u094d\u0933\u093f','\u0938\u0928\u093f'],
      bn: ['\u09b0\u09ac\u09bf\u09ac\u09be\u09b0','\u09b8\u09cb\u09ae\u09ac\u09be\u09b0','\u09ae\u0999\u09cd\u0997\u09b2\u09ac\u09be\u09b0','\u09ac\u09c1\u09a7\u09ac\u09be\u09b0','\u09ac\u09c3\u09b9\u09b8\u09cd\u09aa\u09a4\u09bf\u09ac\u09be\u09b0','\u09b6\u09c1\u0995\u09cd\u09b0\u09ac\u09be\u09b0','\u09b6\u09a8\u09bf\u09ac\u09be\u09b0'],
      gu: ['\u0ab0\u0ab5\u0abf\u0ab5\u0abe\u0ab0','\u0ab8\u0acb\u0aae\u0ab5\u0abe\u0ab0','\u0aae\u0a82\u0a97\u0ab3\u0ab5\u0abe\u0ab0','\u0aac\u0ac1\u0aa7\u0ab5\u0abe\u0ab0','\u0a97\u0ac1\u0ab0\u0ac1\u0ab5\u0abe\u0ab0','\u0ab6\u0ac1\u0a95\u0acd\u0ab0\u0ab5\u0abe\u0ab0','\u0ab6\u0aa8\u0abf\u0ab5\u0abe\u0ab0'],
      mr: ['\u0930\u0935\u093f\u0935\u093e\u0930','\u0938\u094b\u092e\u0935\u093e\u0930','\u092e\u0902\u0917\u0933\u0935\u093e\u0930','\u092c\u0941\u0927\u0935\u093e\u0930','\u0917\u0941\u0930\u0941\u0935\u093e\u0930','\u0936\u0941\u0915\u094d\u0930\u0935\u093e\u0930','\u0936\u0928\u093f\u0935\u093e\u0930'],
      kn: ['\u0cad\u0cbe\u0ca8\u0cc1\u0cb5\u0cbe\u0cb0','\u0cb8\u0ccb\u0cae\u0cb5\u0cbe\u0cb0','\u0cae\u0c82\u0c97\u0cb3\u0cb5\u0cbe\u0cb0','\u0cac\u0cc1\u0ca7\u0cb5\u0cbe\u0cb0','\u0c97\u0cc1\u0cb0\u0cc1\u0cb5\u0cbe\u0cb0','\u0cb6\u0cc1\u0c95\u0ccd\u0cb0\u0cb5\u0cbe\u0cb0','\u0cb6\u0ca8\u0cbf\u0cb5\u0cbe\u0cb0'],
      ml: ['\u0d1e\u0d3e\u0d2f\u0d7c','\u0d24\u0d3f\u0d19\u0d4d\u0d15\u0d33\u0d4d','\u0d1a\u0d4a\u0d35\u0d4d\u0d35','\u0d2c\u0d41\u0d27\u0d7b','\u0d35\u0d4d\u0d2f\u0d3e\u0d34\u0d02','\u0d35\u0d46\u0d33\u0d4d\u0d33\u0d3f','\u0d36\u0d28\u0d3f'],
      pa: ['\u0a10\u0a24\u0a35\u0a3e\u0a30','\u0a38\u0a4b\u0a2e\u0a35\u0a3e\u0a30','\u0a2e\u0a70\u0a17\u0a32\u0a35\u0a3e\u0a30','\u0a2c\u0a41\u0a71\u0a27\u0a35\u0a3e\u0a30','\u0a35\u0a40\u0a30\u0a35\u0a3e\u0a30','\u0a38\u0a3c\u0a41\u0a71\u0a15\u0a30\u0a35\u0a3e\u0a30','\u0a38\u0a3c\u0a28\u0a3f\u0a71\u0a1a\u0a30\u0a35\u0a3e\u0a30'],
      or: ['\u0b30\u0b2c\u0b3f\u0b2c\u0b3e\u0b30','\u0b38\u0b4b\u0b2e\u0b2c\u0b3e\u0b30','\u0b2e\u0b19\u0b4d\u0b17\u0b33\u0b2c\u0b3e\u0b30','\u0b2c\u0b41\u0b27\u0b2c\u0b3e\u0b30','\u0b17\u0b41\u0b30\u0b41\u0b2c\u0b3e\u0b30','\u0b36\u0b41\u0b15\u0b4d\u0b30\u0b2c\u0b3e\u0b30','\u0b36\u0b28\u0b3f\u0b2c\u0b3e\u0b30'],
    },
    locales: { en:'en-US', hi:'hi-IN', te:'te-IN', ta:'ta-IN', bn:'bn-IN', gu:'gu-IN', mr:'mr-IN', kn:'kn-IN', ml:'ml-IN', pa:'pa-IN', or:'or-IN' },
  };

  function getLang5() {
    var m = location.pathname.match(/^\/([a-z]{2})\//i);
    return (m && PP5_I18N.langs.indexOf(m[1].toLowerCase()) !== -1) ? m[1].toLowerCase() : 'en';
  }
  function t5(key) {
    var lang = getLang5();
    var obj = PP5_I18N[key];
    if (!obj) return key;
    return obj[lang] || obj['en'] || key;
  }

  /* ─── Helpers ───────────────────────────────────────────────────── */
  function isPlanetsRoute() {
    return /^(?:\/[a-z]{2})?\/planets(?:\/positions)?\/?$/i.test(location.pathname);
  }
  function isDark() {
    return document.documentElement.classList.contains('dark');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(d) {
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function ordinal(n) {
    var s = ['th','st','nd','rd'];
    var v = n % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
  }
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ─── CSS injection ─────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    /* Background tint for the planets page */
    if (!document.getElementById(BG_ID)) {
      var bg = document.createElement('style');
      bg.id = BG_ID;
      bg.textContent = [
        'html.' + WRAP_CLS + ' body,',
        'html.' + WRAP_CLS + ' main,',
        'html.' + WRAP_CLS + ' [class*="flex-col"][class*="min-h"],',
        'html.' + WRAP_CLS + ' [class*="flex-1"]',
        '{ background: #FFF8EC !important; }',
        'html.dark.' + WRAP_CLS + ' body,',
        'html.dark.' + WRAP_CLS + ' main,',
        'html.dark.' + WRAP_CLS + ' [class*="flex-col"][class*="min-h"],',
        'html.dark.' + WRAP_CLS + ' [class*="flex-1"]',
        '{ background: #18140D !important; }'
      ].join('');
      document.head.appendChild(bg);
    }

    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = `
/* ════════════════════════════════════════════════
   PLANETS PAGE v5  — warm Panchang palette
   ════════════════════════════════════════════════ */
@keyframes pp5-fadein {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

#${PAGE_ID} {
  font-family: Georgia,'Times New Roman',serif;
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 16px 36px;
  animation: pp5-fadein .35s ease both;
}

/* ── Header two-column ── */
#${PAGE_ID} .pp5-header {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  align-items: stretch;
  flex-wrap: wrap;
}

/* Date card */
#${PAGE_ID} .pp5-date-card {
  flex: 0 0 190px;
  background: linear-gradient(155deg,#C8380A 0%,#9E1226 55%,#7C0D1E 100%);
  border-radius: 16px;
  padding: 22px 16px 18px;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  box-shadow: 0 6px 24px rgba(158,18,38,.42), 0 2px 6px rgba(158,18,38,.22);
  min-height: 200px;
}
html.dark #${PAGE_ID} .pp5-date-card {
  background: linear-gradient(155deg,#2A0E06 0%,#1E080D 55%,#160508 100%);
  box-shadow: 0 6px 24px rgba(0,0,0,.55);
}
#${PAGE_ID} .pp5-day-num {
  font-size: 68px;
  font-weight: 900;
  line-height: 1;
  color: #FFE4A8;
  text-shadow: 0 2px 10px rgba(0,0,0,.3);
}
#${PAGE_ID} .pp5-day-num sup {
  font-size: 22px;
  font-weight: 700;
  color: #FFD080;
  vertical-align: super;
}
#${PAGE_ID} .pp5-month {
  font-size: 15px;
  font-weight: 700;
  color: #FFE4A8;
  margin-top: 4px;
  letter-spacing: .03em;
}
#${PAGE_ID} .pp5-weekday {
  font-size: 11.5px;
  color: rgba(255,224,160,.82);
  margin-top: 5px;
  line-height: 1.5;
}
#${PAGE_ID} .pp5-clock-wrap {
  border-top: 1px solid rgba(255,220,130,.28);
  padding-top: 10px;
  margin-top: 12px;
  width: 100%;
}
#${PAGE_ID} .pp5-time {
  font-family: 'Courier New',monospace;
  font-size: 27px;
  font-weight: 700;
  color: #FFE0A0;
  letter-spacing: .06em;
  text-align: center;
}

/* Chart card */
#${PAGE_ID} .pp5-chart-card {
  flex: 1 1 320px;
  background: linear-gradient(140deg,#FFF8EC 0%,#FFF2D8 100%);
  border: 1.5px solid rgba(158,18,38,.18);
  border-radius: 16px;
  padding: 18px 22px 14px;
  box-shadow: 0 3px 18px rgba(20,10,0,.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
html.dark #${PAGE_ID} .pp5-chart-card {
  background: linear-gradient(140deg,#1E140A 0%,#221808 100%);
  border-color: rgba(255,200,100,.14);
  box-shadow: 0 4px 22px rgba(0,0,0,.4);
}
#${PAGE_ID} .pp5-chart-title {
  font-size: 14px;
  font-weight: 800;
  color: #9E1226;
  text-align: center;
  letter-spacing: .03em;
}
html.dark #${PAGE_ID} .pp5-chart-title { color: #F4906A; }
#${PAGE_ID} .pp5-chart-sub {
  font-size: 11.5px;
  color: #4A2E12;
  text-align: center;
  opacity: .72;
  font-family: sans-serif;
}
html.dark #${PAGE_ID} .pp5-chart-sub { color: rgba(240,210,160,.65); }

/* ── Section title ── */
#${PAGE_ID} .pp5-section-title {
  font-size: 18px;
  font-weight: 800;
  color: #1E120A;
  margin: 0 0 14px;
}
html.dark #${PAGE_ID} .pp5-section-title { color: #F0D89A; }

/* ── Planet grid ── */
#${PAGE_ID} .pp5-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 14px;
  margin-bottom: 24px;
}
@media(max-width:700px){
  #${PAGE_ID} .pp5-grid { grid-template-columns: 1fr 1fr; }
  #${PAGE_ID} .pp5-header { flex-direction: column; }
  #${PAGE_ID} .pp5-date-card { flex:none; min-height:150px; }
}
@media(max-width:440px){
  #${PAGE_ID} .pp5-grid { grid-template-columns: 1fr; }
}

/* Planet card */
#${PAGE_ID} .pp5-pcard {
  border-radius: 12px;
  border: 1.5px solid rgba(180,130,0,.2);
  background: #FFFBF0;
  overflow: hidden;
  transition: box-shadow .15s, transform .15s;
}
#${PAGE_ID} .pp5-pcard:hover {
  box-shadow: 0 6px 24px rgba(20,10,0,.13);
  transform: translateY(-2px);
}
html.dark #${PAGE_ID} .pp5-pcard {
  background: #22190A;
  border-color: rgba(255,200,100,.12);
}
#${PAGE_ID} .pp5-pcard-strip { height: 4px; width: 100%; }
#${PAGE_ID} .pp5-pcard-body { padding: 13px 14px 12px; }
#${PAGE_ID} .pp5-pcard-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}
#${PAGE_ID} .pp5-pname {
  font-size: 14.5px;
  font-weight: 800;
  color: #1E120A;
  font-family: Georgia,serif;
  line-height: 1.2;
}
html.dark #${PAGE_ID} .pp5-pname { color: #F0D89A; }
#${PAGE_ID} .pp5-pemoji { font-size: 22px; line-height: 1; }
#${PAGE_ID} .pp5-badge {
  display: inline-block;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 700;
  margin-top: 4px;
  font-family: sans-serif;
}
#${PAGE_ID} .pp5-badge-r {
  background: rgba(220,38,38,.1);
  color: #9E1226;
  border: 1px solid rgba(220,38,38,.25);
}
#${PAGE_ID} .pp5-badge-d {
  background: rgba(22,163,74,.08);
  color: #166534;
  border: 1px solid rgba(22,163,74,.22);
}
html.dark #${PAGE_ID} .pp5-badge-r { color:#F4906A; background:rgba(200,56,10,.15); border-color:rgba(200,56,10,.3); }
html.dark #${PAGE_ID} .pp5-badge-d { color:#6EE7A0; background:rgba(22,163,74,.12); border-color:rgba(22,163,74,.25); }

#${PAGE_ID} .pp5-rows { display:flex; flex-direction:column; gap:5px; }
#${PAGE_ID} .pp5-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(180,130,0,.11);
}
#${PAGE_ID} .pp5-row:last-child { border-bottom:none; padding-bottom:0; }
#${PAGE_ID} .pp5-rlabel { color:#4A2E12; font-family:sans-serif; }
html.dark #${PAGE_ID} .pp5-rlabel { color:rgba(240,200,140,.68); }
#${PAGE_ID} .pp5-rval { font-weight:700; font-family:sans-serif; }
html.dark #${PAGE_ID} .pp5-rval { color:#F0D89A; }
#${PAGE_ID} .pp5-rval-mono { font-family:'Courier New',monospace; font-weight:600; }

/* ── Navgraha section ── */
#${PAGE_ID} .pp5-navgraha {
  background: rgba(255,242,200,.55);
  border: 1.5px solid rgba(180,130,0,.18);
  border-radius: 14px;
  padding: 20px;
}
html.dark #${PAGE_ID} .pp5-navgraha {
  background: rgba(34,25,10,.85);
  border-color: rgba(255,200,100,.1);
}
#${PAGE_ID} .pp5-navgraha h3 {
  font-size: 16px;
  font-weight: 800;
  color: #1E120A;
  margin: 0 0 14px;
}
html.dark #${PAGE_ID} .pp5-navgraha h3 { color:#F0D89A; }
#${PAGE_ID} .pp5-ng-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 10px;
}
@media(max-width:600px){ #${PAGE_ID} .pp5-ng-grid { grid-template-columns: 1fr 1fr; } }
#${PAGE_ID} .pp5-ng-item {
  background: #FFF8EC;
  border: 1px solid rgba(180,130,0,.15);
  border-radius: 8px;
  padding: 9px 11px;
}
html.dark #${PAGE_ID} .pp5-ng-item {
  background: #18140D;
  border-color: rgba(255,200,100,.09);
}
#${PAGE_ID} .pp5-ng-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #9E1226;
  margin-bottom: 3px;
}
html.dark #${PAGE_ID} .pp5-ng-name { color:#F4906A; }
#${PAGE_ID} .pp5-ng-desc {
  font-size: 11px;
  color: #4A2E12;
  font-family: sans-serif;
  line-height: 1.4;
}
html.dark #${PAGE_ID} .pp5-ng-desc { color:rgba(240,200,140,.72); }
    `;
    document.head.appendChild(s);
  }

  /* ─── Data extraction ──────────────────────────────────────────── */
  function extractPlanets() {
    var result = {};

    /* Find the planet cards grid */
    var grid = document.querySelector('main [class*="gap-5"]') ||
               document.querySelector('[class*="max-w-6xl"] [class*="gap-5"]');
    if (!grid) return result;

    var cards = grid.querySelectorAll('[class*="rounded-xl"]');
    if (!cards || cards.length === 0) return result;

    cards.forEach(function (card) {
      var h3 = card.querySelector('h3');
      if (!h3) return;

      var nameText = h3.textContent.trim();
      var nameLow  = nameText.toLowerCase();

      /* Match planet */
      var info = null;
      Object.keys(PLANET_INFO).forEach(function (k) {
        if (!info && nameLow.indexOf(k) !== -1) info = PLANET_INFO[k];
      });
      if (!info) return;

      var entry = {
        abbr:        info.abbr,
        color:       info.color,
        emoji:       info.emoji,
        key:         info.key,
        displayName: nameText,
        rashiNum:    0,
        rashiName:   '',
        nakshatra:   '',
        degrees:     0,
        retrograde:  false,
        direction:   ''
      };

      /* Retrograde status */
      var retEl = card.querySelector('[class*="red"]');
      entry.retrograde = !!(retEl && retEl.textContent.indexOf('\u211E') !== -1);

      /* Degree from mono span (fallback) */
      var degEl = card.querySelector('[class*="font-mono"]');
      if (degEl) entry.degrees = parseFloat(degEl.textContent) || 0;

      /* Parse justify-between rows */
      var rows = card.querySelectorAll('[class*="justify-between"]');
      rows.forEach(function (row) {
        var spans = row.querySelectorAll('span');
        if (spans.length < 2) return;
        var lbl  = spans[0].textContent.trim().toLowerCase();
        var val  = spans[spans.length - 1].textContent.trim();
        var valL = val.toLowerCase();

        if (lbl.indexOf('rashi') !== -1) {
          entry.rashiName = val;
          Object.keys(RASHI_NUM).forEach(function (r) {
            if (!entry.rashiNum && valL.indexOf(r) !== -1) {
              entry.rashiNum = RASHI_NUM[r];
            }
          });
        } else if (lbl.indexOf('nakshatra') !== -1 || lbl.indexOf('nakshat') !== -1) {
          entry.nakshatra = val;
        } else if (lbl.indexOf('degree') !== -1) {
          entry.degrees = parseFloat(val) || entry.degrees;
        } else if (lbl.indexOf('direction') !== -1) {
          entry.direction = val;
        }
      });

      if (entry.rashiNum) {
        result[info.abbr] = entry;
      }
    });

    return result;
  }

  /* ─── Read page header text (date + location) ─────────────────── */
  function readHeaderInfo() {
    var container = document.querySelector('main [class*="max-w-6xl"]') ||
                    document.querySelector('[class*="max-w-6xl"]');
    if (!container) return {date: '', location: ''};
    var pEls = container.querySelectorAll('p');
    var dateStr = '', locStr = '';
    if (pEls.length > 0) {
      var txt    = pEls[0].textContent || '';
      var parts  = txt.split('\u2022'); /* bullet • */
      dateStr = parts[0] ? parts[0].trim() : '';
      locStr  = parts[1] ? parts[1].trim() : '';
    }
    return {date: dateStr, location: locStr};
  }

  /* ─── Build Rashi Chakra SVG ────────────────────────────────────── */
  function buildChartSVG(planets) {
    var C    = 72;        /* cell size px */
    var W    = C * 4;     /* 288 px total */
    var dark = isDark();

    var bgOuter  = dark ? '#1a1208' : '#FFF8EC';
    var bgCell   = dark ? '#22190A' : '#FFF3DC';
    var bgCenter = dark ? '#18140D' : '#FFEEC8';
    var bdrClr   = dark ? '#8B5E20' : '#9E1226';
    var rashiClr = dark ? 'rgba(240,215,160,.65)' : 'rgba(80,30,5,.55)';
    var numClr   = dark ? 'rgba(240,215,160,.32)' : 'rgba(120,60,10,.32)';
    var ctrClr   = dark ? 'rgba(240,210,140,.38)' : 'rgba(80,30,8,.35)';

    /* Build rashi → planet list mapping */
    var rashiPlanets = {};
    Object.keys(planets).forEach(function (abbr) {
      var rn = planets[abbr].rashiNum;
      if (!rn) return;
      if (!rashiPlanets[rn]) rashiPlanets[rn] = [];
      rashiPlanets[rn].push({abbr: abbr, color: planets[abbr].color});
    });

    var p = [];
    p.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + W +
           '" viewBox="0 0 ' + W + ' ' + W + '">');
    p.push('<rect width="' + W + '" height="' + W + '" fill="' + bgOuter + '" rx="10"/>');

    /* Draw 12 outer rashi cells */
    for (var r = 1; r <= 12; r++) {
      var pos = RASHI_CELLS[r];
      var row = pos[0], col = pos[1];
      var x = col * C, y = row * C;

      p.push('<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C +
             '" fill="' + bgCell + '" stroke="' + bdrClr + '" stroke-width="0.85"/>');

      /* Rashi short name — top-left */
      p.push('<text x="' + (x + 4) + '" y="' + (y + 12) +
             '" font-size="9" fill="' + rashiClr +
             '" font-family="Georgia,serif" font-weight="700">' + RASHI_SHORT[r] + '</text>');

      /* Rashi number — top-right */
      p.push('<text x="' + (x + C - 4) + '" y="' + (y + 12) +
             '" font-size="8" fill="' + numClr +
             '" font-family="sans-serif" text-anchor="end">' + r + '</text>');

      /* Zodiac symbol — bottom-right */
      p.push('<text x="' + (x + C - 3) + '" y="' + (y + C - 4) +
             '" font-size="9.5" fill="' + numClr +
             '" font-family="sans-serif" text-anchor="end">' + RASHI_SYM[r] + '</text>');

      /* Planets in this rashi */
      var plist = rashiPlanets[r] || [];
      var py = y + 30;
      var cx = x + C / 2;

      for (var pi = 0; pi < plist.length; pi += 2) {
        var line = plist.slice(pi, pi + 2);
        if (line.length === 1) {
          var fs = line[0].abbr.length <= 3 ? 11 : 9;
          p.push('<text x="' + cx + '" y="' + py +
                 '" font-size="' + fs + '" fill="' + line[0].color +
                 '" font-family="sans-serif" font-weight="800" text-anchor="middle">' +
                 line[0].abbr + '</text>');
        } else {
          var off = 15;
          p.push('<text x="' + (cx - off) + '" y="' + py +
                 '" font-size="9.5" fill="' + line[0].color +
                 '" font-family="sans-serif" font-weight="800" text-anchor="middle">' +
                 line[0].abbr + '</text>');
          p.push('<text x="' + (cx + off) + '" y="' + py +
                 '" font-size="9.5" fill="' + line[1].color +
                 '" font-family="sans-serif" font-weight="800" text-anchor="middle">' +
                 line[1].abbr + '</text>');
        }
        py += 13;
      }
    }

    /* Center 2×2 block */
    var cx0 = C, cy0 = C, cw = C * 2, ch = C * 2;
    p.push('<rect x="' + cx0 + '" y="' + cy0 + '" width="' + cw + '" height="' + ch +
           '" fill="' + bgCenter + '" stroke="' + bdrClr + '" stroke-width="0.85"/>');

    /* Diagonal X */
    p.push('<line x1="' + cx0 + '" y1="' + cy0 + '" x2="' + (cx0+cw) + '" y2="' + (cy0+ch) +
           '" stroke="' + bdrClr + '" stroke-width="0.75" opacity="0.5"/>');
    p.push('<line x1="' + (cx0+cw) + '" y1="' + cy0 + '" x2="' + cx0 + '" y2="' + (cy0+ch) +
           '" stroke="' + bdrClr + '" stroke-width="0.75" opacity="0.5"/>');

    /* Centre label */
    var mx = cx0 + cw / 2, my = cy0 + ch / 2;
    p.push('<text x="' + mx + '" y="' + (my - 9) +
           '" font-size="10" fill="' + ctrClr +
           '" font-family="Georgia,serif" font-weight="800" text-anchor="middle">Graha</text>');
    p.push('<text x="' + mx + '" y="' + (my + 6) +
           '" font-size="9" fill="' + ctrClr +
           '" font-family="Georgia,serif" text-anchor="middle">Sthiti</text>');

    /* Outer frame */
    p.push('<rect x="0.5" y="0.5" width="' + (W-1) + '" height="' + (W-1) +
           '" fill="none" stroke="' + bdrClr + '" stroke-width="1.6" rx="9.5"/>');
    p.push('</svg>');
    return p.join('');
  }

  /* ─── Build full page HTML ──────────────────────────────────────── */
  function buildPageHTML(planets, headerInfo) {
    var d          = new Date();
    var dayNum     = d.getDate();
    var _lang5     = getLang5();
    var _locale5   = PP5_I18N.locales[_lang5] || 'en-US';
    var monthStr   = d.toLocaleString(_locale5, {month: 'long'});
    var yearStr    = d.getFullYear();
    var weekdays   = PP5_I18N.weekdays[_lang5] || PP5_I18N.weekdays['en'];
    var dow        = d.getDay();
    var timeStr    = fmtTime(d);
    var chartSVG   = buildChartSVG(planets);
    var locLabel   = headerInfo.location ? esc(headerInfo.location) + ' &nbsp;•&nbsp; ' : '';
    var dateLabel  = headerInfo.date
                     ? esc(headerInfo.date)
                     : monthStr + ' ' + dayNum + ', ' + yearStr;

    /* Planet cards */
    var cardsHTML = '';
    ABBR_ORDER.forEach(function (abbr) {
      var p = planets[abbr];
      if (!p) return;
      var strip  = STRIP_COLOR[abbr] || '#9E1226';
      var badge  = p.retrograde
        ? '<span class="pp5-badge pp5-badge-r">&#x211E; ' + t5('retrograde') + '</span>'
        : '<span class="pp5-badge pp5-badge-d">&#9654; ' + t5('direct') + '</span>';
      var degStr  = p.degrees ? p.degrees.toFixed(2) + '\u00B0' : '\u2013';
      var rashiDisplay = esc(p.rashiName || RASHI_FULL[p.rashiNum] || '\u2013');
      var naksDisplay  = esc(p.nakshatra || '\u2013');
      var dirDisplay   = esc(p.direction || (p.retrograde ? 'West' : 'East'));
      var dirColor     = p.retrograde ? '#9E1226' : '#166534';

      cardsHTML += [
        '<div class="pp5-pcard">',
        '<div class="pp5-pcard-strip" style="background:' + strip + '"></div>',
        '<div class="pp5-pcard-body">',
        '<div class="pp5-pcard-head">',
        '<div>',
        '<div class="pp5-pname">' + esc(p.displayName) + '</div>',
        badge,
        '</div>',
        '<div class="pp5-pemoji">' + p.emoji + '</div>',
        '</div>',
        '<div class="pp5-rows">',
        '<div class="pp5-row">',
        '<span class="pp5-rlabel">' + t5('currentRashi') + '</span>',
        '<span class="pp5-rval" style="color:' + strip + '">' + rashiDisplay + '</span>',
        '</div>',
        '<div class="pp5-row">',
        '<span class="pp5-rlabel">' + t5('nakshatra') + '</span>',
        '<span class="pp5-rval">' + naksDisplay + '</span>',
        '</div>',
        '<div class="pp5-row">',
        '<span class="pp5-rlabel">' + t5('degrees') + '</span>',
        '<span class="pp5-rval pp5-rval-mono">' + degStr + '</span>',
        '</div>',
        '<div class="pp5-row">',
        '<span class="pp5-rlabel">' + t5('direction') + '</span>',
        '<span class="pp5-rval" style="color:' + dirColor + '">' + dirDisplay + '</span>',
        '</div>',
        '</div>',
        '</div>',
        '</div>'
      ].join('');
    });

    /* Navgraha descriptions */
    var ngHTML = '';
    NAVGRAHA.forEach(function (ng) {
      ngHTML += [
        '<div class="pp5-ng-item">',
        '<div class="pp5-ng-name">' + ng.emoji + ' ' + esc(ng.name) + '</div>',
        '<div class="pp5-ng-desc">' + esc(ng.desc) + '</div>',
        '</div>'
      ].join('');
    });

    return [
      '<div class="pp5-header">',

      /* Date card */
      '<div class="pp5-date-card">',
      '<div class="pp5-day-num">' + dayNum + '<sup>' + ordinal(dayNum) + '</sup></div>',
      '<div class="pp5-month">' + monthStr + ' ' + yearStr + '</div>',
      '<div class="pp5-weekday">' + weekdays[dow] + '</div>',
      '<div class="pp5-clock-wrap"><div class="pp5-time" id="' + CLOCK_ID + '">' + timeStr + '</div></div>',
      '</div>',

      /* Rashi Chakra card */
      '<div class="pp5-chart-card">',
      '<div class="pp5-chart-title">&#127680; ' + t5('grahaSthiti') + '</div>',
      '<div class="pp5-chart-sub">' + locLabel + dateLabel + '</div>',
      chartSVG,
      '</div>',

      '</div>',

      /* Planet cards */
      '<div class="pp5-section-title">' + t5('navagrahaPositions') + '</div>',
      '<div class="pp5-grid">' + cardsHTML + '</div>',

      /* Navgraha info */
      '<div class="pp5-navgraha">',
      '<h3>&#x1F31F; ' + t5('navgrahaInfo') + '</h3>',
      '<div class="pp5-ng-grid">' + ngHTML + '</div>',
      '</div>'
    ].join('');
  }

  /* ─── Inject / refresh the custom page ─────────────────────────── */
  function mountPage() {
    var planets = extractPlanets();
    if (Object.keys(planets).length < 3) return false;   /* not loaded yet */

    var container = document.querySelector('main [class*="max-w-6xl"]') ||
                    document.querySelector('[class*="max-w-6xl"]');
    if (!container) return false;

    var existing = document.getElementById(PAGE_ID);

    if (existing) {
      /* Refresh SVG with latest planet data */
      var chartCard = existing.querySelector('.pp5-chart-card');
      if (chartCard) {
        var oldSvg = chartCard.querySelector('svg');
        if (oldSvg) {
          var tmp = document.createElement('div');
          tmp.innerHTML = buildChartSVG(planets);
          oldSvg.parentNode.replaceChild(tmp.firstChild, oldSvg);
        }
      }
      return true;
    }

    /* Hide React-rendered children */
    Array.from(container.children).forEach(function (ch) {
      ch.style.display = 'none';
    });

    /* Inject wrapper */
    var wrapper = document.createElement('div');
    wrapper.id = PAGE_ID;
    var headerInfo = readHeaderInfo();
    wrapper.innerHTML = buildPageHTML(planets, headerInfo);
    container.appendChild(wrapper);

    /* Start clock */
    _startClock();
    return true;
  }

  /* ─── Live clock ────────────────────────────────────────────────── */
  var _clockTimer = null;
  function _startClock() {
    if (_clockTimer) clearInterval(_clockTimer);
    _clockTimer = setInterval(function () {
      var el = document.getElementById(CLOCK_ID);
      if (el) el.textContent = fmtTime(new Date());
    }, 1000);
  }

  /* ─── Retry scheduler ───────────────────────────────────────────── */
  var _retryTimer = null;
  var _retries    = 0;
  var MAX_RETRIES = 70;

  function schedule() {
    if (_retryTimer) clearTimeout(_retryTimer);
    if (_retries >= MAX_RETRIES) return;
    _retryTimer = setTimeout(function () {
      _retries++;
      if (!mountPage()) schedule();
    }, 350);
  }

  /* ─── Mount / teardown ──────────────────────────────────────────── */
  function mount() {
    if (!isPlanetsRoute()) {
      document.documentElement.classList.remove(WRAP_CLS);
      if (_clockTimer)  { clearInterval(_clockTimer);  _clockTimer  = null; }
      if (_retryTimer)  { clearTimeout(_retryTimer);   _retryTimer  = null; }

      /* Restore hidden elements when navigating away */
      var container = document.querySelector('main [class*="max-w-6xl"]') ||
                      document.querySelector('[class*="max-w-6xl"]');
      if (container) {
        var page = document.getElementById(PAGE_ID);
        if (page) page.remove();
        Array.from(container.children).forEach(function (ch) { ch.style.display = ''; });
      }
      return;
    }

    injectStyles();
    document.documentElement.classList.add(WRAP_CLS);
    _retries = 0;
    if (!mountPage()) schedule();
  }

  /* ─── SPA navigation hooks ──────────────────────────────────────── */
  function hookSpaNav() {
    var origPush    = history.pushState;
    var origReplace = history.replaceState;
    function onNav() {
      _retries = 0;
      if (_retryTimer) clearTimeout(_retryTimer);
      setTimeout(mount, 80);
    }
    history.pushState    = function () { origPush.apply(this, arguments);    onNav(); };
    history.replaceState = function () { origReplace.apply(this, arguments); onNav(); };
    window.addEventListener('popstate', onNav);
  }

  function attachObserver() {
    new MutationObserver(function (muts) {
      if (!isPlanetsRoute()) return;
      var ours = muts.every(function (m) {
        var id = (m.target && m.target.id) || '';
        return id === PAGE_ID || id === CLOCK_ID || id === STYLE_ID || id === BG_ID;
      });
      if (!ours) schedule();
    }).observe(document.documentElement, {
      subtree:   true,
      childList: true,
      attributes: false
    });
  }

  /* ─── Boot ──────────────────────────────────────────────────────── */
  function boot() {
    if (!window.__ppPlanetsV5) {
      window.__ppPlanetsV5 = true;
      hookSpaNav();
      attachObserver();
    }
    mount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
