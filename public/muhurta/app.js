/* eslint-disable */
// Muhurta sub-page renderer.
// Reads the slug from URL, fetches the menu (for sub-nav links), then renders
// the appropriate computed tables / content into #muhurta-app.
(function () {
  const I18N = window.MUHURTA_I18N;
  const NAMES = window.MUHURTA_NAMES;
  const PAGES = window.MUHURTA_PAGES;
  const LANGS = I18N.langs;
  const SLUGS = Object.keys(PAGES);

  const CHOGHADIYA_DAY = {
    0: ['Udveg','Char','Labh','Amrit','Kaal','Shubh','Rog','Udveg'],
    1: ['Amrit','Kaal','Shubh','Rog','Udveg','Char','Labh','Amrit'],
    2: ['Rog','Udveg','Char','Labh','Amrit','Kaal','Shubh','Rog'],
    3: ['Labh','Amrit','Kaal','Shubh','Rog','Udveg','Char','Labh'],
    4: ['Shubh','Rog','Udveg','Char','Labh','Amrit','Kaal','Shubh'],
    5: ['Char','Labh','Amrit','Kaal','Shubh','Rog','Udveg','Char'],
    6: ['Kaal','Shubh','Rog','Udveg','Char','Labh','Amrit','Kaal'],
  };
  const CHOGHADIYA_NIGHT = {
    0: ['Shubh','Amrit','Char','Rog','Kaal','Labh','Udveg','Shubh'],
    1: ['Char','Rog','Kaal','Labh','Udveg','Shubh','Amrit','Char'],
    2: ['Kaal','Labh','Udveg','Shubh','Amrit','Char','Rog','Kaal'],
    3: ['Udveg','Shubh','Amrit','Char','Rog','Kaal','Labh','Udveg'],
    4: ['Amrit','Char','Rog','Kaal','Labh','Udveg','Shubh','Amrit'],
    5: ['Rog','Kaal','Labh','Udveg','Shubh','Amrit','Char','Rog'],
    6: ['Labh','Udveg','Shubh','Amrit','Char','Rog','Kaal','Labh'],
  };
  const GOWRI_DAY = {
    0: ['Udhi','Sugam','Rogam','Labha','Dhanam','Soram','Amirtha','Kaalam'],
    1: ['Amirtha','Kaalam','Sugam','Soram','Rogam','Udhi','Labha','Dhanam'],
    2: ['Rogam','Labha','Dhanam','Sugam','Soram','Amirtha','Kaalam','Udhi'],
    3: ['Labha','Dhanam','Sugam','Soram','Amirtha','Kaalam','Udhi','Rogam'],
    4: ['Soram','Amirtha','Kaalam','Sugam','Rogam','Udhi','Labha','Dhanam'],
    5: ['Sugam','Soram','Amirtha','Kaalam','Udhi','Rogam','Labha','Dhanam'],
    6: ['Kaalam','Udhi','Rogam','Labha','Dhanam','Sugam','Soram','Amirtha'],
  };
  const GOWRI_NIGHT = {
    0: ['Sugam','Rogam','Labha','Dhanam','Soram','Amirtha','Kaalam','Udhi'],
    1: ['Soram','Amirtha','Kaalam','Udhi','Sugam','Rogam','Labha','Dhanam'],
    2: ['Sugam','Rogam','Labha','Dhanam','Soram','Amirtha','Kaalam','Udhi'],
    3: ['Soram','Amirtha','Kaalam','Udhi','Sugam','Rogam','Labha','Dhanam'],
    4: ['Sugam','Rogam','Labha','Dhanam','Soram','Amirtha','Kaalam','Udhi'],
    5: ['Soram','Amirtha','Kaalam','Udhi','Sugam','Rogam','Labha','Dhanam'],
    6: ['Sugam','Rogam','Labha','Dhanam','Soram','Amirtha','Kaalam','Udhi'],
  };
  const HORA_DAY = {0:'Sun',1:'Moon',2:'Mars',3:'Mercury',4:'Jupiter',5:'Venus',6:'Saturn'};
  const HORA_SEQ = ['Sun','Venus','Mercury','Moon','Saturn','Jupiter','Mars']; // Chaldean order
  const RAHU_PART      = {0:8, 1:2, 2:7, 3:5, 4:6, 5:4, 6:3};
  const YAMAGANDA_PART = {0:5, 1:4, 2:3, 3:2, 4:1, 5:7, 6:6};
  const GULIKA_PART    = {0:7, 1:6, 2:5, 3:4, 4:3, 5:2, 6:1};

  // Pancha Pakshi — Tamil bird-based timing (drikpanchang.com reference).
  // Each weekday is "ruled" by one of 5 birds. The day (sunrise→sunset) and
  // night (sunset→next sunrise) are split into 5 unequal yamas using the
  // weighted ratio 30 : 24 : 18 : 12 : 6, and each bird performs one of five
  // activities (Eat, Walk, Rule, Sleep, Die) in a specific rotating sequence.
  const PAKSHI_BIRD = {
    0:'Vulture', 1:'Owl', 2:'Crow', 3:'Cock', 4:'Peacock', 5:'Vulture', 6:'Owl',
  };
  const PAKSHI_ACTIVITIES = ['Eat','Walk','Rule','Sleep','Die'];
  const PAKSHI_QUALITY = { Eat:'good', Walk:'neutral', Rule:'good', Sleep:'bad', Die:'bad' };
  const PAKSHI_RATIOS = [30, 24, 18, 12, 6]; // weighted yama lengths

  // Day activity sequences — what each bird does during the 5 day yamas.
  const PAKSHI_DAY_SEQ = {
    Vulture: ['Eat',  'Walk', 'Rule', 'Sleep','Die'  ],
    Owl:     ['Walk', 'Rule', 'Sleep','Die',  'Eat'  ],
    Crow:    ['Rule', 'Sleep','Die',  'Eat',  'Walk' ],
    Cock:    ['Sleep','Die',  'Eat',  'Walk', 'Rule' ],
    Peacock: ['Die',  'Eat',  'Walk', 'Rule', 'Sleep'],
  };
  // Night activity sequences (different rotation).
  const PAKSHI_NIGHT_SEQ = {
    Vulture: ['Eat',  'Sleep','Walk', 'Die',  'Rule' ],
    Owl:     ['Sleep','Walk', 'Die',  'Rule', 'Eat'  ],
    Crow:    ['Walk', 'Die',  'Rule', 'Eat',  'Sleep'],
    Cock:    ['Die',  'Rule', 'Eat',  'Sleep','Walk' ],
    Peacock: ['Rule', 'Eat',  'Sleep','Walk', 'Die'  ],
  };
  const PAKSHI_BIRDS_ORDER = ['Vulture','Owl','Crow','Cock','Peacock'];

  const PAKSHI_BIRD_META = {
    Vulture: { icon:'🦅', name:{ en:'Vulture',  hi:'गिद्ध',     te:'రాబందు',     ta:'பருந்து',  bn:'শকুন',   gu:'ગીધ',   mr:'गिधाड',   kn:'ಹದ್ದು',    ml:'കഴുകൻ',   pa:'ਗਿੱਧ',    or:'ଶକୁନ' } },
    Owl:     { icon:'🦉', name:{ en:'Owl',      hi:'उल्लू',     te:'గుడ్లగూబ',   ta:'ஆந்தை',   bn:'পেঁচা',  gu:'ઘુવડ',  mr:'घुबड',    kn:'ಗೂಬೆ',     ml:'മൂങ്ങ',    pa:'ਉੱਲੂ',    or:'ପେଚା' } },
    Crow:    { icon:'🐦‍⬛',name:{ en:'Crow',     hi:'कौआ',      te:'కాకి',       ta:'காகம்',   bn:'কাক',    gu:'કાગડો', mr:'कावळा',   kn:'ಕಾಗೆ',     ml:'കാക്ക',    pa:'ਕਾਂ',     or:'କୁଆ' } },
    Cock:    { icon:'🐓', name:{ en:'Cock',     hi:'मुर्गा',    te:'కోడి',       ta:'சேவல்',   bn:'মোরগ',   gu:'કૂકડો', mr:'कोंबडा',  kn:'ಕೋಳಿ',     ml:'കോഴി',    pa:'ਮੁਰਗਾ',   or:'କୁକୁଡ଼ା' } },
    Peacock: { icon:'🦚', name:{ en:'Peacock',  hi:'मोर',      te:'నెమలి',      ta:'மயில்',   bn:'ময়ূর',   gu:'મોર',    mr:'मोर',     kn:'ನವಿಲು',    ml:'മയിൽ',    pa:'ਮੋਰ',     or:'ମୟୂର' } },
  };

  // Each activity: icon, Sanskrit/Tamil name, quality and a translated label.
  // Quality uses 4 levels mapped to the existing q-good / q-neut / q-bad badges
  // (rule=best→good, eat=good, walk=neutral, sleep=bad, die=bad). We keep the
  // visible badge text richer per drikpanchang's wording.
  const PAKSHI_ACT_META = {
    Eat:   { icon:'🍚', q:'good',    sk:'Bhojan',
             name:{ en:'Eat',   hi:'भोजन',  te:'భోజనం',   ta:'உண்ணும்',   bn:'ভোজন',  gu:'ભોજન',  mr:'भोजन',   kn:'ಭೋಜನ',   ml:'ഭോജനം',   pa:'ਭੋਜਨ',   or:'ଭୋଜନ' } },
    Walk:  { icon:'🚶', q:'neutral', sk:'Sancharam',
             name:{ en:'Walk',  hi:'चलना',  te:'నడక',     ta:'நடை',       bn:'হাঁটা',  gu:'ચાલવું', mr:'चालणे',  kn:'ನಡಿಗೆ',  ml:'നടത്തം',  pa:'ਚੱਲਣਾ',  or:'ଚାଲିବା' } },
    Rule:  { icon:'👑', q:'good',    sk:'Rajyam',
             name:{ en:'Rule',  hi:'राज्य', te:'రాజ్యం',  ta:'ஆட்சி',     bn:'রাজ্য',  gu:'રાજ્ય',  mr:'राज्य',  kn:'ರಾಜ್ಯ',  ml:'രാജ്യം',  pa:'ਰਾਜ',    or:'ରାଜ୍ୟ' } },
    Sleep: { icon:'😴', q:'bad',     sk:'Shayanam',
             name:{ en:'Sleep', hi:'शयन',   te:'శయనం',    ta:'உறக்கம்',   bn:'শয়ন',   gu:'શયન',   mr:'शयन',    kn:'ಶಯನ',    ml:'ശയനം',    pa:'ਸ਼ਯਨ',    or:'ଶୟନ' } },
    Die:   { icon:'☠️', q:'bad',     sk:'Maranam',
             name:{ en:'Die',   hi:'मरण',   te:'మరణం',    ta:'மரணம்',     bn:'মরণ',    gu:'મરણ',   mr:'मरण',    kn:'ಮರಣ',    ml:'മരണം',    pa:'ਮਰਨ',    or:'ମରଣ' } },
  };

  const PAKSHI_ACT_EFFECT = {
    Rule:  { en:'Highest power — most auspicious; ideal for important undertakings.',
             hi:'सर्वोच्च बल — सर्वाधिक शुभ; महत्वपूर्ण कार्यों के लिए श्रेष्ठ।',
             te:'అత్యున్నత శక్తి — అత్యంత శుభం; ముఖ్య పనులకు అనుకూలం.',
             ta:'உச்ச பலம் — மிகவும் சுபம்; முக்கியக் காரியங்களுக்கு உகந்தது.',
             bn:'সর্বোচ্চ শক্তি — শ্রেষ্ঠ শুভ; গুরুত্বপূর্ণ কাজের জন্য আদর্শ।',
             gu:'સર્વોચ્ચ બળ — સૌથી શુભ; મહત્વનાં કાર્યો માટે યોગ્ય.',
             mr:'सर्वोच्च बळ — सर्वात शुभ; महत्त्वाच्या कार्यांसाठी योग्य.',
             kn:'ಅತ್ಯುನ್ನತ ಶಕ್ತಿ — ಅತ್ಯಂತ ಶುಭ; ಮುಖ್ಯ ಕಾರ್ಯಗಳಿಗೆ ಸೂಕ್ತ.',
             ml:'പരമോന്നത ശക്തി — ഏറ്റവും ശുഭം; പ്രധാന കാര്യങ്ങൾക്കു യോജ്യം.',
             pa:'ਸਭ ਤੋਂ ਉੱਚੀ ਸ਼ਕਤੀ — ਅਤਿ ਸ਼ੁਭ; ਮਹੱਤਵਪੂਰਨ ਕੰਮਾਂ ਲਈ ਯੋਗ.',
             or:'ସର୍ବୋଚ୍ଚ ଶକ୍ତି — ଅତି ଶୁଭ; ମୁଖ୍ୟ କାର୍ଯ୍ୟ ପାଇଁ ଯୋଗ୍ୟ.' },
    Eat:   { en:'Auspicious — growth, strength, success; good for new ventures.',
             hi:'शुभ — वृद्धि, बल, सफलता; नये कार्यों हेतु अनुकूल।',
             te:'శుభం — వృద్ధి, బలం, విజయం; కొత్త కార్యాలకు అనుకూలం.',
             ta:'சுபம் — வளர்ச்சி, பலம், வெற்றி; புதிய தொடக்கங்களுக்கு உகந்தது.',
             bn:'শুভ — বৃদ্ধি, শক্তি, সাফল্য; নতুন কাজের জন্য ভাল।',
             gu:'શુભ — વૃદ્ધિ, શક્તિ, સફળતા; નવા આરંભ માટે અનુકૂળ.',
             mr:'शुभ — वाढ, बळ, यश; नवीन उपक्रमांसाठी अनुकूल.',
             kn:'ಶುಭ — ಬೆಳವಣಿಗೆ, ಶಕ್ತಿ, ಯಶಸ್ಸು; ಹೊಸ ಕಾರ್ಯಗಳಿಗೆ ಸೂಕ್ತ.',
             ml:'ശുഭം — വളർച്ച, ശക്തി, വിജയം; പുതിയ ആരംഭങ്ങൾക്കു യോജ്യം.',
             pa:'ਸ਼ੁਭ — ਵਾਧਾ, ਤਾਕਤ, ਸਫਲਤਾ; ਨਵੇਂ ਕੰਮਾਂ ਲਈ ਚੰਗਾ.',
             or:'ଶୁଭ — ବୃଦ୍ଧି, ଶକ୍ତି, ସଫଳତା; ନୂଆ କାର୍ଯ୍ୟ ପାଇଁ ଅନୁକୂଳ.' },
    Walk:  { en:'Average — slow progress; routine work, travel and movement.',
             hi:'मध्यम — धीमी प्रगति; नित्य कार्य, यात्रा एवं गति।',
             te:'మధ్యస్థం — నెమ్మదిగా పురోగతి; దైనందిన పనులు, ప్రయాణం.',
             ta:'மிதம் — மெதுவாக முன்னேற்றம்; வழக்கமான வேலை, பயணம்.',
             bn:'মধ্যম — ধীর অগ্রগতি; দৈনন্দিন কাজ, ভ্রমণ।',
             gu:'મધ્યમ — ધીમી પ્રગતિ; દૈનિક કામ, મુસાફરી.',
             mr:'मध्यम — संथ प्रगती; दैनंदिन काम, प्रवास.',
             kn:'ಮಧ್ಯಮ — ನಿಧಾನ ಪ್ರಗತಿ; ದೈನಂದಿನ ಕೆಲಸ, ಪ್ರಯಾಣ.',
             ml:'മധ്യമം — സാവധാന പുരോഗതി; ദൈനംദിന ജോലി, യാത്ര.',
             pa:'ਮੱਧਮ — ਹੌਲੀ ਤਰੱਕੀ; ਨਿਤ ਦੇ ਕੰਮ, ਯਾਤਰਾ.',
             or:'ମଧ୍ୟମ — ଧୀର ଅଗ୍ରଗତି; ଦୈନନ୍ଦିନ କାର୍ଯ୍ୟ, ଯାତ୍ରା.' },
    Sleep: { en:'Inauspicious — stagnation, delays; avoid important work.',
             hi:'अशुभ — स्थगन एवं विलम्ब; महत्वपूर्ण कार्य त्यागें।',
             te:'అశుభం — స్తబ్దత, ఆలస్యం; ముఖ్య పనులు నివారించండి.',
             ta:'அசுபம் — தடை, தாமதம்; முக்கிய காரியங்கள் தவிர்க்க.',
             bn:'অশুভ — স্থবিরতা, বিলম্ব; গুরুত্বপূর্ণ কাজ এড়ান।',
             gu:'અશુભ — સ્થગનતા, વિલંબ; મહત્વનાં કાર્યો ટાળો.',
             mr:'अशुभ — स्थगिती, विलंब; महत्त्वाची कामे टाळा.',
             kn:'ಅಶುಭ — ತಡೆ, ವಿಳಂಬ; ಮುಖ್ಯ ಕಾರ್ಯಗಳನ್ನು ತಪ್ಪಿಸಿ.',
             ml:'അശുഭം — സ്തംഭനം, വൈകൽ; പ്രധാന പ്രവർത്തനങ്ങൾ ഒഴിവാക്കുക.',
             pa:'ਅਸ਼ੁਭ — ਠਹਿਰਾਅ, ਦੇਰੀ; ਮਹੱਤਵਪੂਰਨ ਕੰਮ ਟਾਲੋ.',
             or:'ଅଶୁଭ — ସ୍ଥିରତା, ବିଳମ୍ବ; ମୁଖ୍ୟ କାର୍ଯ୍ୟ ଏଡ଼ାନ୍ତୁ.' },
    Die:   { en:'Highly inauspicious — danger, severe loss; strictly avoid.',
             hi:'अत्यंत अशुभ — संकट, गंभीर हानि; पूर्णतः त्यागें।',
             te:'అత్యంత అశుభం — ఆపద, తీవ్ర నష్టం; తప్పనిసరిగా నివారించండి.',
             ta:'மிகவும் அசுபம் — ஆபத்து, பெருங்கேடு; முற்றிலும் தவிர்க்க.',
             bn:'অত্যন্ত অশুভ — বিপদ, গুরুতর ক্ষতি; অবশ্যই এড়ান।',
             gu:'અત્યંત અશુભ — જોખમ, ગંભીર નુકસાન; સંપૂર્ણ ટાળો.',
             mr:'अत्यंत अशुभ — धोका, मोठे नुकसान; पूर्णपणे टाळा.',
             kn:'ಅತ್ಯಂತ ಅಶುಭ — ಅಪಾಯ, ತೀವ್ರ ನಷ್ಟ; ಪೂರ್ಣವಾಗಿ ತಪ್ಪಿಸಿ.',
             ml:'അത്യന്തം അശുഭം — അപകടം, ഗുരുതര നഷ്ടം; തീർച്ചയായും ഒഴിവാക്കുക.',
             pa:'ਅਤੀ ਅਸ਼ੁਭ — ਖ਼ਤਰਾ, ਭਾਰੀ ਨੁਕਸਾਨ; ਜ਼ਰੂਰ ਟਾਲੋ.',
             or:'ଅତି ଅଶୁଭ — ବିପଦ, ଗମ୍ଭୀର କ୍ଷତି; ସଂପୂର୍ଣ୍ଣ ଏଡ଼ାନ୍ତୁ.' },
  };

  // Jain Pachchakkhaan vows.
  // SUNRISE-based vows: time = sunrise → sunrise + minutes (or next sunrise if minutes >= 1440).
  // SUNSET-based vows: time = sunset → sunset + minutes (or next sunrise if minutes === 0).
  const JAIN_VOWS_DAY = [
    { key:'Navkarsi', minutes:48,
      name:{ en:'Navkarsi', hi:'नवकारसी', gu:'નવકારસી', mr:'नवकारसी', te:'నవకారసీ', ta:'நவகார்சி', bn:'নবকারসী', kn:'ನವಕಾರಸಿ', ml:'നവകാർസി', pa:'ਨਵਕਾਰਸੀ', or:'ନବକାରସୀ' },
      desc:{ en:'48 minutes after sunrise — minimum vow.', hi:'सूर्योदय के 48 मिनट पश्चात — न्यूनतम व्रत।', gu:'સૂર્યોદય પછી 48 મિનિટ — ન્યૂનતમ વ્રત.', mr:'सूर्योदयानंतर 48 मिनिटे — किमान व्रत.', te:'సూర్యోదయం తరువాత 48 నిమిషాలు — కనీస వ్రతం.', ta:'சூரிய உதயத்திற்கு 48 நிமிடம் பின் — குறைந்த நோன்பு.', bn:'সূর্যোদয়ের 48 মিনিট পরে — সর্বনিম্ন ব্রত.', kn:'ಸೂರ್ಯೋದಯದ 48 ನಿಮಿಷಗಳ ನಂತರ — ಕನಿಷ್ಠ ವ್ರತ.', ml:'സൂര്യോദയം കഴിഞ്ഞ് 48 മിനിറ്റ് — ഏറ്റവും ചെറിയ വ്രതം.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ 48 ਮਿੰਟ ਬਾਅਦ — ਘੱਟੋ-ਘੱਟ ਵਰਤ.', or:'ସୂର୍ଯ୍ୟୋଦୟର 48 ମିନିଟ୍ ପରେ — ସର୍ବନିମ୍ନ ବ୍ରତ.' } },
    { key:'Porisi', minutes:180,
      name:{ en:'Porisi', hi:'पोरसी', gu:'પોરસી', mr:'पोरसी', te:'పోరిసి', ta:'போரிசி', bn:'পোরিসী', kn:'ಪೋರಿಸಿ', ml:'പോറിസി', pa:'ਪੋਰਸੀ', or:'ପୋରସୀ' },
      desc:{ en:'¼ of the day after sunrise (~3 hours).', hi:'सूर्योदय के बाद दिन का ¼ भाग (~3 घंटे)।', gu:'સૂર્યોદય પછી દિવસનો ¼ ભાગ (~3 કલાક).', mr:'सूर्योदयानंतर दिवसाचा ¼ भाग (~3 तास).', te:'సూర్యోదయం తరువాత రోజులో ¼ భాగం (~3 గంటలు).', ta:'சூரிய உதயத்திற்கு பின் நாளின் ¼ பகுதி (~3 மணி).', bn:'সূর্যোদয়ের পরে দিনের ¼ অংশ (~3 ঘণ্টা).', kn:'ಸೂರ್ಯೋದಯದ ನಂತರ ದಿನದ ¼ ಭಾಗ (~3 ಗಂಟೆ).', ml:'സൂര്യോദയം കഴിഞ്ഞ് ദിവസത്തിന്റെ ¼ ഭാഗം (~3 മണിക്കൂർ).', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਦਿਨ ਦਾ ¼ ਹਿੱਸਾ (~3 ਘੰਟੇ).', or:'ସୂର୍ଯ୍ୟୋଦୟ ପରେ ଦିନର ¼ ଅଂଶ (~3 ଘଣ୍ଟା).' } },
    { key:'Sadh-Porisi', minutes:270,
      name:{ en:'Sadh-Porisi', hi:'साढ़-पोरसी', gu:'સાઢ-પોરસી', mr:'साढ-पोरसी', te:'సాఢ-పోరిసి', ta:'ஸாட்-போரிசி', bn:'সাঢ়-পোরিসী', kn:'ಸಾಢ-ಪೋರಿಸಿ', ml:'സാഢ-പോറിസി', pa:'ਸਾਢ-ਪੋਰਸੀ', or:'ସାଢ-ପୋରସୀ' },
      desc:{ en:'⅜ of the day after sunrise (~4½ hours).', hi:'सूर्योदय के बाद दिन का ⅜ भाग (~4½ घंटे)।', gu:'સૂર્યોદય પછી દિવસનો ⅜ ભાગ (~4½ કલાક).', mr:'सूर्योदयानंतर दिवसाचा ⅜ भाग.', te:'సూర్యోదయం తరువాత రోజులో ⅜ భాగం.', ta:'சூரிய உதயத்திற்கு பின் நாளின் ⅜ பகுதி.', bn:'সূর্যোদয়ের পরে দিনের ⅜ অংশ.', kn:'ಸೂರ್ಯೋದಯದ ನಂತರ ದಿನದ ⅜ ಭಾಗ.', ml:'സൂര്യോദയം കഴിഞ്ഞ് ദിവസത്തിന്റെ ⅜ ഭാഗം.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਦਿਨ ਦਾ ⅜ ਹਿੱਸਾ.', or:'ସୂର୍ଯ୍ୟୋଦୟ ପରେ ଦିନର ⅜ ଅଂଶ.' } },
    { key:'Purimaddh', minutes:360,
      name:{ en:'Purimaddh', hi:'पुरिमड्ढ', gu:'પુરિમડ્ઢ', mr:'पुरिमड्ढ', te:'పురిమడ్ఢ', ta:'புரிமட்ட', bn:'পুরিমড্ঢ', kn:'ಪುರಿಮಡ್ಢ', ml:'പുരിമഡ്ഢ', pa:'ਪੁਰਿਮਡ੍ਢ', or:'ପୁରିମଡ୍ଢ' },
      desc:{ en:'½ day after sunrise — until solar noon.', hi:'सूर्योदय के बाद आधा दिन — मध्याह्न तक।', gu:'સૂર્યોદય પછી અડધો દિવસ — બપોર સુધી.', mr:'सूर्योदयानंतर अर्धा दिवस — दुपारपर्यंत.', te:'సూర్యోదయం తరువాత అర్ధ రోజు — మధ్యాహ్నం వరకు.', ta:'சூரிய உதயத்திற்கு பின் அரை நாள் — மதியம் வரை.', bn:'সূর্যোদয়ের পরে অর্ধ দিন — দুপুর পর্যন্ত.', kn:'ಸೂರ್ಯೋದಯದ ನಂತರ ಅರ್ಧ ದಿನ — ಮಧ್ಯಾಹ್ನದವರೆಗೆ.', ml:'സൂര്യോദയം കഴിഞ്ഞ് അര ദിവസം — ഉച്ച വരെ.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਅੱਧਾ ਦਿਨ — ਦੁਪਹਿਰ ਤੱਕ.', or:'ସୂର୍ଯ୍ୟୋଦୟ ପରେ ଅର୍ଧ ଦିନ — ମଧ୍ୟାହ୍ନ ପର୍ଯ୍ୟନ୍ତ.' } },
    { key:'Avaddh', minutes:480,
      name:{ en:'Avaddh', hi:'अवड्ढ', gu:'અવડ્ઢ', mr:'अवड्ढ', te:'అవడ్ఢ', ta:'அவட்ட', bn:'অবড্ঢ', kn:'ಅವಡ್ಢ', ml:'അവഡ്ഢ', pa:'ਅਵਡ੍ਢ', or:'ଅବଡ୍ଢ' },
      desc:{ en:'⅔ of the day after sunrise (~8 hours).', hi:'सूर्योदय के बाद दिन का ⅔ भाग (~8 घंटे)।', gu:'સૂર્યોદય પછી દિવસનો ⅔ ભાગ.', mr:'सूर्योदयानंतर दिवसाचा ⅔ भाग.', te:'సూర్యోదయం తరువాత రోజులో ⅔ భాగం.', ta:'சூரிய உதயத்திற்கு பின் நாளின் ⅔ பகுதி.', bn:'সূর্যোদয়ের পরে দিনের ⅔ অংশ.', kn:'ಸೂರ್ಯೋದಯದ ನಂತರ ದಿನದ ⅔ ಭಾಗ.', ml:'സൂര്യോദയം കഴിഞ്ഞ് ദിവസത്തിന്റെ ⅔ ഭാഗം.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਦਿਨ ਦਾ ⅔ ਹਿੱਸਾ.', or:'ସୂର୍ଯ୍ୟୋଦୟ ପରେ ଦିନର ⅔ ଅଂଶ.' } },
    { key:'Tivihar Upvas', minutes:720,
      name:{ en:'Tivihar Upvas', hi:'तिविहार उपवास', gu:'તિવિહાર ઉપવાસ', mr:'तिविहार उपवास', te:'తివిహార ఉపవాస', ta:'திவிஹார் உபவாஸ', bn:'তিবিহার উপবাস', kn:'ತಿವಿಹಾರ ಉಪವಾಸ', ml:'തിവിഹാർ ഉപവാസ', pa:'ਤਿਵਿਹਾਰ ਉਪਵਾਸ', or:'ତିବିହାର ଉପବାସ' },
      desc:{ en:'Until sunset — full daytime fast (water allowed).', hi:'सूर्यास्त तक — दिन भर का व्रत (जल अनुज्ञेय)।', gu:'સૂર્યાસ્ત સુધી — દિવસભરનો ઉપવાસ (પાણી માન્ય).', mr:'सूर्यास्तापर्यंत — दिवसभर उपवास (पाणी मान्य).', te:'సూర్యాస్తమయం వరకు — రోజంతా ఉపవాసం (నీరు అనుమతి).', ta:'சூரிய அஸ்தமனம் வரை — நாள் முழுவதும் நோன்பு (நீர் அனுமதி).', bn:'সূর্যাস্ত পর্যন্ত — সারাদিন উপবাস (জল অনুমোদিত).', kn:'ಸೂರ್ಯಾಸ್ತದವರೆಗೆ — ಇಡೀ ದಿನ ಉಪವಾಸ (ನೀರು ಅನುಮತಿ).', ml:'സൂര്യാസ്തമയം വരെ — ദിവസം മുഴുവൻ വ്രതം (വെള്ളം അനുവദനീയം).', pa:'ਸੂਰਜ ਛਿਪਣ ਤੱਕ — ਪੂਰਾ ਦਿਨ ਵਰਤ (ਪਾਣੀ ਮਨਜ਼ੂਰ).', or:'ସୂର୍ଯ୍ୟାସ୍ତ ପର୍ଯ୍ୟନ୍ତ — ସାରାଦିନ ଉପବାସ (ଜଳ ଅନୁମୋଦିତ).' } },
    { key:'Chauvihar Upvas', minutes:1440,
      name:{ en:'Chauvihar Upvas', hi:'चौविहार उपवास', gu:'ચૌવિહાર ઉપવાસ', mr:'चौविहार उपवास', te:'చౌవిహార ఉపవాస', ta:'சௌவிஹார் உபவாஸ', bn:'চৌবিহার উপবাস', kn:'ಚೌವಿಹಾರ ಉಪವಾಸ', ml:'ചൗവിഹാർ ഉപവാസ', pa:'ਚੌਵਿਹਾਰ ਉਪਵਾਸ', or:'ଚୌବିହାର ଉପବାସ' },
      desc:{ en:'Sunrise to next sunrise — total fast, no food or water.', hi:'सूर्योदय से अगले सूर्योदय तक — पूर्ण व्रत, अन्न-जल त्याग।', gu:'સૂર્યોદયથી આગામી સૂર્યોદય સુધી — પૂર્ણ ઉપવાસ.', mr:'सूर्योदयापासून पुढच्या सूर्योदयापर्यंत — पूर्ण उपवास.', te:'సూర్యోదయం నుండి తరువాతి సూర్యోదయం వరకు — పూర్తి ఉపవాసం.', ta:'சூரிய உதயத்திலிருந்து அடுத்த உதயம் வரை — முழு நோன்பு.', bn:'সূর্যোদয় থেকে পরবর্তী সূর্যোদয় পর্যন্ত — পূর্ণ উপবাস.', kn:'ಸೂರ್ಯೋದಯದಿಂದ ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ — ಸಂಪೂರ್ಣ ಉಪವಾಸ.', ml:'സൂര്യോദയം മുതൽ അടുത്ത സൂര്യോദയം വരെ — പൂർണ്ണ വ്രതം.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਅਗਲੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੱਕ — ਪੂਰਾ ਵਰਤ.', or:'ସୂର୍ଯ୍ୟୋଦୟରୁ ପରବର୍ତ୍ତୀ ସୂର୍ଯ୍ୟୋଦୟ ପର୍ଯ୍ୟନ୍ତ — ସମ୍ପୂର୍ଣ୍ଣ ବ୍ରତ.' } },
  ];

  const JAIN_VOWS_NIGHT = [
    { key:'Paani-har', minutes:48,
      name:{ en:'Paani-har', hi:'पाणी-हार', gu:'પાણીહાર', mr:'पाणी-हार', te:'పానీహార', ta:'பாணீஹார்', bn:'পানীহার', kn:'ಪಾಣಿಹಾರ', ml:'പാണിഹാർ', pa:'ਪਾਣੀਹਾਰ', or:'ପାଣୀହାର' },
      desc:{ en:'48 minutes after sunset — water restriction begins.', hi:'सूर्यास्त के 48 मिनट पश्चात — जल त्याग आरम्भ।', gu:'સૂર્યાસ્ત પછી 48 મિનિટ — પાણી ત્યાગ આરંભ.', mr:'सूर्यास्तानंतर 48 मिनिटे — पाणी त्याग आरंभ.', te:'సూర్యాస్తమయం తరువాత 48 నిమిషాలు — నీరు త్యాగం ప్రారంభం.', ta:'சூரிய அஸ்தமனத்திற்கு 48 நிமிடம் பின் — நீர் தவிர்ப்பு ஆரம்பம்.', bn:'সূর্যাস্তের 48 মিনিট পরে — জল ত্যাগ আরম্ভ.', kn:'ಸೂರ್ಯಾಸ್ತದ 48 ನಿಮಿಷಗಳ ನಂತರ — ನೀರು ತ್ಯಾಗ ಆರಂಭ.', ml:'സൂര്യാസ്തമയം കഴിഞ്ഞ് 48 മിനിറ്റ് — ജല ത്യാഗം ആരംഭം.', pa:'ਸੂਰਜ ਛਿਪਣ ਤੋਂ 48 ਮਿੰਟ ਬਾਅਦ — ਪਾਣੀ ਤਿਆਗ ਆਰੰਭ.', or:'ସୂର୍ଯ୍ୟାସ୍ତର 48 ମିନିଟ୍ ପରେ — ଜଳ ତ୍ୟାଗ ଆରମ୍ଭ.' } },
    { key:'Duvihar', minutes:0,
      name:{ en:'Duvihar', hi:'दुविहार', gu:'દુવિહાર', mr:'दुविहार', te:'దువిహార', ta:'துவிஹார்', bn:'দুবিহার', kn:'ದುವಿಹಾರ', ml:'ദുവിഹാർ', pa:'ਦੁਵਿਹਾਰ', or:'ଦୁବିହାର' },
      desc:{ en:'Until next sunrise — no food or sweets; water and medicine allowed.', hi:'अगले सूर्योदय तक — अन्न और मिठाई वर्जित; जल व औषधि अनुज्ञेय।', gu:'આગામી સૂર્યોદય સુધી — અન્ન અને મીઠાઈ વર્જ્ય; પાણી અને ઔષધ માન્ય.', mr:'पुढच्या सूर्योदयापर्यंत — अन्न व मिठाई वर्ज्य; पाणी व औषध मान्य.', te:'తరువాతి సూర్యోదయం వరకు — ఆహారం, తీపి వర్జ్యం; నీరు, మందు అనుమతి.', ta:'அடுத்த சூரிய உதயம் வரை — உணவு, இனிப்பு தவிர்; நீர், மருந்து அனுமதி.', bn:'পরবর্তী সূর্যোদয় পর্যন্ত — খাদ্য ও মিষ্টি বর্জ্য; জল ও ঔষধ অনুমোদিত.', kn:'ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ — ಆಹಾರ, ಸಿಹಿ ತ್ಯಾಗ; ನೀರು, ಔಷಧ ಅನುಮತಿ.', ml:'അടുത്ത സൂര്യോദയം വരെ — ഭക്ഷണം, മധുരം ഒഴിവ്; വെള്ളം, ഔഷധം അനുവദനീയം.', pa:'ਅਗਲੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੱਕ — ਭੋਜਨ, ਮਿਠਾਈ ਵਰਜਿਤ; ਪਾਣੀ, ਦਵਾਈ ਮਨਜ਼ੂਰ.', or:'ପରବର୍ତ୍ତୀ ସୂର୍ଯ୍ୟୋଦୟ ପର୍ଯ୍ୟନ୍ତ — ଖାଦ୍ୟ ଓ ମିଠା ବର୍ଜିତ; ଜଳ ଓ ଔଷଧ ଅନୁମୋଦିତ.' } },
    { key:'Tivihar', minutes:0,
      name:{ en:'Tivihar', hi:'तिविहार', gu:'તિવિહાર', mr:'तिविहार', te:'తివిహార', ta:'திவிஹார்', bn:'তিবিহার', kn:'ತಿವಿಹಾರ', ml:'തിവിഹാർ', pa:'ਤਿਵਿਹਾਰ', or:'ତିବିହାର' },
      desc:{ en:'Until next sunrise — no food, no sweets, no medicine; water allowed.', hi:'अगले सूर्योदय तक — अन्न, मिठाई व औषधि वर्जित; केवल जल।', gu:'આગામી સૂર્યોદય સુધી — અન્ન, મીઠાઈ અને ઔષધ વર્જ્ય; ફક્ત પાણી.', mr:'पुढच्या सूर्योदयापर्यंत — अन्न, मिठाई व औषध वर्ज्य; फक्त पाणी.', te:'తరువాతి సూర్యోదయం వరకు — ఆహారం, తీపి, మందు వర్జ్యం; నీరు మాత్రమే.', ta:'அடுத்த சூரிய உதயம் வரை — உணவு, இனிப்பு, மருந்து தவிர்; நீர் மட்டும்.', bn:'পরবর্তী সূর্যোদয় পর্যন্ত — খাদ্য, মিষ্টি ও ঔষধ বর্জ্য; কেবল জল.', kn:'ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ — ಆಹಾರ, ಸಿಹಿ, ಔಷಧ ತ್ಯಾಗ; ಕೇವಲ ನೀರು.', ml:'അടുത്ത സൂര്യോദയം വരെ — ഭക്ഷണം, മധുരം, ഔഷധം ഒഴിവ്; വെള്ളം മാത്രം.', pa:'ਅਗਲੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੱਕ — ਭੋਜਨ, ਮਿਠਾਈ, ਦਵਾਈ ਵਰਜਿਤ; ਕੇਵਲ ਪਾਣੀ.', or:'ପରବର୍ତ୍ତୀ ସୂର୍ଯ୍ୟୋଦୟ ପର୍ଯ୍ୟନ୍ତ — ଖାଦ୍ୟ, ମିଠା, ଔଷଧ ବର୍ଜିତ; କେବଳ ଜଳ.' } },
    { key:'Chauvihar', minutes:0,
      name:{ en:'Chauvihar', hi:'चौविहार', gu:'ચૌવિહાર', mr:'चौविहार', te:'చౌవిహార', ta:'சௌவிஹார்', bn:'চৌবিহার', kn:'ಚೌವಿಹಾರ', ml:'ചൗവിഹാർ', pa:'ਚੌਵਿਹਾਰ', or:'ଚୌବିହାର' },
      desc:{ en:'Until next sunrise — total fast, nothing consumed (no food, water, sweets, or medicine).', hi:'अगले सूर्योदय तक — पूर्ण व्रत, कुछ भी ग्रहण नहीं।', gu:'આગામી સૂર્યોદય સુધી — પૂર્ણ ઉપવાસ, કંઈ પણ ગ્રહણ નહીં.', mr:'पुढच्या सूर्योदयापर्यंत — पूर्ण उपवास, काहीही न ग्रहण करता.', te:'తరువాతి సూర్యోదయం వరకు — పూర్ణ ఉపవాసం, ఏదీ తీసుకోకుండా.', ta:'அடுத்த சூரிய உதயம் வரை — முழு நோன்பு, எதுவும் உட்கொள்ளாமல்.', bn:'পরবর্তী সূর্যোদয় পর্যন্ত — পূর্ণ উপবাস, কিছুই গ্রহণ নয়.', kn:'ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ — ಸಂಪೂರ್ಣ ಉಪವಾಸ, ಏನೂ ಸ್ವೀಕರಿಸದೆ.', ml:'അടുത്ത സൂര്യോദയം വരെ — പൂർണ്ണ വ്രതം, ഒന്നും കഴിക്കാതെ.', pa:'ਅਗਲੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੱਕ — ਪੂਰਾ ਵਰਤ, ਕੁਝ ਵੀ ਨਹੀਂ ਲੈਣਾ.', or:'ପରବର୍ତ୍ତୀ ସୂର୍ଯ୍ୟୋଦୟ ପର୍ଯ୍ୟନ୍ତ — ସମ୍ପୂର୍ଣ୍ଣ ବ୍ରତ, କିଛି ବି ଗ୍ରହଣ ନୁହେଁ.' } },
  ];

  // Planet metadata for Hora visual chips: Unicode glyph + theme-aware colors.
  const HORA_PLANETS = {
    Sun:     { sym:'☉', color:'#E58A1E', dark:'#FFB36B' },
    Moon:    { sym:'☽', color:'#5C7CFF', dark:'#9DB1FF' },
    Mars:    { sym:'♂', color:'#C62828', dark:'#FF7676' },
    Mercury: { sym:'☿', color:'#1F9D55', dark:'#6EE0A0' },
    Jupiter: { sym:'♃', color:'#B7860A', dark:'#F2C44E' },
    Venus:   { sym:'♀', color:'#C03A8E', dark:'#F09BD1' },
    Saturn:  { sym:'♄', color:'#3E4B66', dark:'#9DAEC9' },
  };

  // ---------- helpers ----------
  function pathSlug() {
    const m = location.pathname.match(/\/muhurta\/([a-z0-9-]+)/i);
    return m ? m[1].toLowerCase() : null;
  }
  function pathLang() {
    const m = location.pathname.match(/^\/([a-z]{2})(?:\/|$)/i);
    if (m && LANGS.includes(m[1].toLowerCase())) return m[1].toLowerCase();
    return null;
  }
  function currentLang() {
    try {
      const stored = localStorage.getItem('panchang-lang') ||
                     localStorage.getItem('panchang-language') ||
                     localStorage.getItem('lang');
      if (stored) {
        const c = stored.toLowerCase().split('-')[0];
        if (LANGS.includes(c)) return c;
      }
    } catch(e) {}
    return pathLang() || 'en';
  }
  function setLang(l) {
    try { localStorage.setItem('panchang-lang', l); } catch(e) {}
    document.documentElement.lang = l;
    // Tell the React-shell header to re-render its menu in the new language.
    try { window.dispatchEvent(new Event('pp-lang-change')); } catch(e) {}
  }
  function tr(table) {
    const l = currentLang();
    if (table && typeof table === 'object') return table[l] || table.en || Object.values(table)[0];
    return table;
  }
  function nameTr(group, key) {
    const r = NAMES[group] && NAMES[group][key];
    if (!r) return key;
    const l = currentLang();
    return r[l] || r.en || key;
  }
  function withLangPrefix(href) {
    if (!href) return href;
    const l = currentLang();
    if (!href.startsWith('/')) href = '/' + href;
    const first = href.split('/')[1] || '';
    if (LANGS.includes(first.toLowerCase())) return href;
    if (href === '/') return '/' + l + '/';
    return '/' + l + href;
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(d) {
    let h = d.getHours(); const m = d.getMinutes();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + pad(m) + ' ' + ampm;
  }
  function rangeFmt(a, b) { return fmtTime(a) + ' – ' + fmtTime(b); }
  function timeAt(date, hh, mm) { const d = new Date(date); d.setHours(hh, mm, 0, 0); return d; }
  function parseHM(s) {
    if (!s) return null;
    const m = s.match(/^(\d{1,2}):(\d{2})/);
    return m ? { h: parseInt(m[1],10), m: parseInt(m[2],10) } : null;
  }
  function nowInRange(start, end) {
    const n = new Date(); return n >= start && n < end;
  }
  function qualityClass(q) { return q === 'good' ? 'q-good' : q === 'bad' ? 'q-bad' : 'q-neut'; }
  function qualityLabel(q) {
    const labels = {
      good: { en:'Auspicious', hi:'शुभ', te:'శుభం', ta:'நல்லது', bn:'শুভ', gu:'શુભ', mr:'शुभ', kn:'ಶುಭ', ml:'ശുഭം', pa:'ਸ਼ੁਭ', or:'ଶୁଭ' },
      bad:  { en:'Inauspicious', hi:'अशुभ', te:'అశుభం', ta:'தவிர்', bn:'অশুভ', gu:'અશુભ', mr:'अशुभ', kn:'ಅಶುಭ', ml:'അശുഭം', pa:'ਅਸ਼ੁਭ', or:'ଅଶୁଭ' },
      neutral:{ en:'Neutral', hi:'सम', te:'మధ్యమం', ta:'நடுநிலை', bn:'সাধারণ', gu:'મધ્યમ', mr:'मध्यम', kn:'ಮಧ್ಯಮ', ml:'സാധാരണ', pa:'ਸਮ', or:'ସମ' },
    };
    return tr(labels[q] || labels.neutral);
  }

  // ---------- header / topbar ----------
  function renderTopbar() {
    const slug = pathSlug();
    const lang = currentLang();
    const ui = I18N.ui;
    const homeHref = '/' + lang + '/';
    const muhurataHref = '/' + lang + '/muhurta';

    const topbar = document.createElement('header');
    topbar.className = 'muhurta-topbar';
    topbar.innerHTML = `
      <a class="muhurta-brand" href="${homeHref}">
        <span class="muhurta-brand-dot">P</span>
        <span>Panchang.pro</span>
      </a>
      <nav class="muhurta-nav" id="muhurta-subnav"></nav>
      <select class="muhurta-lang-select" id="muhurta-lang"></select>
    `;
    document.body.prepend(topbar);

    const sel = topbar.querySelector('#muhurta-lang');
    LANGS.forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l;
      const native = { en:'English', hi:'हिन्दी', te:'తెలుగు', ta:'தமிழ்', bn:'বাংলা', gu:'ગુજરાતી', mr:'मराठी', kn:'ಕನ್ನಡ', ml:'മലയാളം', pa:'ਪੰਜਾਬੀ', or:'ଓଡ଼ିଆ' };
      opt.textContent = native[l] || l.toUpperCase();
      if (l === lang) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', (e) => {
      setLang(e.target.value);
      // Reload current page with the new lang prefix.
      const newPath = '/' + e.target.value + '/muhurta/' + slug;
      location.assign(newPath);
    });

    const sub = topbar.querySelector('#muhurta-subnav');
    SLUGS.forEach((s) => {
      const a = document.createElement('a');
      a.href = '/' + lang + '/muhurta/' + s;
      a.textContent = tr(I18N.pageTitles[s]);
      if (s === slug) a.setAttribute('aria-current', 'page');
      sub.appendChild(a);
    });
  }

  // ---------- hero ----------
  function renderHero(slug) {
    const lang = currentLang();
    const cfg = PAGES[slug];
    const hero = document.createElement('section');
    hero.className = 'muhurta-hero';
    const titleObj = I18N.pageTitles[slug];
    const today = new Date();
    const todayStr = today.toISOString().slice(0,10);
    const detectLabel = tr({en:'Detect My Location',hi:'मेरी स्थिति खोजें',te:'నా స్థానం గుర్తించు',ta:'என் இடம் கண்டறி',bn:'আমার অবস্থান খুঁজুন',gu:'મારું સ્થાન શોધો',mr:'माझे स्थान शोधा',kn:'ನನ್ನ ಸ್ಥಳ ಪತ್ತೆ',ml:'എന്റെ സ്ഥലം കണ്ടെത്തുക',pa:'ਮੇਰਾ ਸਥਾਨ ਲੱਭੋ',or:'ମୋ ସ୍ଥାନ ଖୋଜ'});
    const detectingLabel = tr({en:'Detecting…',hi:'पता लगा रहे हैं…',te:'గుర్తిస్తోంది…',ta:'கண்டறிகிறது…',bn:'খুঁজছে…',gu:'શોધી રહ્યા…',mr:'शोधत आहे…',kn:'ಪತ್ತೆ ಹಚ್ಚುತ್ತಿದೆ…',ml:'കണ്ടെത്തുന്നു…',pa:'ਲੱਭ ਰਹੇ ਹਾਂ…',or:'ଖୋଜୁଛି…'});
    hero.innerHTML = `
      <div class="muhurta-crumb">
        <a href="/${lang}/">${tr(I18N.ui.home)}</a> / <a href="/${lang}/muhurta">${tr(I18N.ui.muhurat)}</a> / <span>${tr(titleObj)}</span>
      </div>
      <h1 class="muhurta-title">${tr(titleObj)}</h1>
      <p class="muhurta-sub">${tr(cfg.description) || ''}</p>
      ${cfg.showTimeControls ? `
      <div class="muhurta-controls">
        <div class="muhurta-loc-bar">
          <div class="muhurta-loc-left">
            <div class="muhurta-loc-avatar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
            </div>
            <div class="muhurta-loc-info">
              <div class="muhurta-loc-name" id="m-loc-name">${detectingLabel}</div>
              <div class="muhurta-loc-status" id="m-loc-status"></div>
            </div>
          </div>
          <button id="m-detect-btn" class="muhurta-detect-btn" type="button">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>
            <span id="m-detect-label">${detectLabel}</span>
          </button>
        </div>
        <div class="muhurta-sun-row">
          <div class="muhurta-sun-block muhurta-sr-block">
            <div class="muhurta-sun-emoji">🌅</div>
            <div class="muhurta-sun-body">
              <label for="m-sunrise" class="muhurta-sun-lbl">${tr(I18N.ui.sunrise)}</label>
              <input id="m-sunrise" type="time" value="06:00" class="muhurta-sun-input">
            </div>
          </div>
          <div class="muhurta-date-block">
            <div class="muhurta-sun-emoji">📅</div>
            <div class="muhurta-sun-body">
              <label for="m-date" class="muhurta-sun-lbl">${tr(I18N.ui.date)}</label>
              <input id="m-date" type="date" value="${todayStr}" class="muhurta-date-input">
            </div>
          </div>
          <div class="muhurta-sun-block muhurta-ss-block">
            <div class="muhurta-sun-emoji">🌇</div>
            <div class="muhurta-sun-body">
              <label for="m-sunset" class="muhurta-sun-lbl">${tr(I18N.ui.sunset)}</label>
              <input id="m-sunset" type="time" value="18:00" class="muhurta-sun-input">
            </div>
          </div>
          <button id="m-update" type="button" class="muhurta-calc-btn">${tr(I18N.ui.update)}</button>
        </div>
      </div>
      ` : ''}
    `;
    return hero;
  }

  // ---------- geolocation + sunrise-sunset API ----------
  function initLocationDetection() {
    const dateEl   = document.getElementById('m-date');
    const srEl     = document.getElementById('m-sunrise');
    const ssEl     = document.getElementById('m-sunset');
    const locName  = document.getElementById('m-loc-name');
    const locStatus= document.getElementById('m-loc-status');
    const detectBtn= document.getElementById('m-detect-btn');
    const detectLbl= document.getElementById('m-detect-label');
    if (!dateEl || !srEl || !ssEl) return;

    const detectLabel = tr({en:'Detect My Location',hi:'मेरी स्थिति खोजें',te:'నా స్థానం గుర్తించు',ta:'என் இடம் கண்டறி',bn:'আমার অবস্থান খুঁজুন',gu:'મારું સ્થાન શોધો',mr:'माझे स्थान शोधा',kn:'ನನ್ನ ಸ್ಥಳ ಪತ್ತೆ',ml:'എന്റെ സ്ഥലം കണ്ടെത്തുക',pa:'ਮੇਰਾ ਸਥਾਨ ਲੱਭੋ',or:'ମୋ ସ୍ଥାନ ଖୋଜ'});
    const autoLabel = tr({en:'Times auto-fetched for your location',hi:'आपकी स्थिति के लिए समय स्वतः लिया गया',te:'మీ స్థానానికి సమయం స్వయంచాలకంగా',ta:'உங்கள் இடத்திற்கு நேரம் தானியங்கி',bn:'আপনার অবস্থানের জন্য সময় স্বয়ংক্রিয়',gu:'તમારા સ્થાન માટે સ્વયં-સમય',mr:'तुमच्या स्थानासाठी वेळ स्वयं',kn:'ನಿಮ್ಮ ಸ್ಥಳಕ್ಕಾಗಿ ಸ್ವಯಂ ಸಮಯ',ml:'നിങ്ങളുടെ സ്ഥലത്തിന് സ്വയം സമയം',pa:'ਤੁਹਾਡੇ ਸਥਾਨ ਲਈ ਸਮੇਂ ਆਪੇ ਲਏ',or:'ଆପଣଙ୍କ ସ୍ଥାନ ପାଇଁ ସ୍ୱୟଂ ସମୟ'});

    let _lat = null, _lng = null;

    function setStatus(state, text) {
      if (detectBtn) detectBtn.classList.remove('loading','ok','err');
      if (detectBtn && state) detectBtn.classList.add(state);
      if (locStatus) locStatus.textContent = text || '';
    }
    function timeFmt(d) { return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); }

    function fetchSunTimes(lat, lng, dateStr) {
      setStatus('loading', tr({en:'Fetching sun times…',hi:'सूर्य समय प्राप्त हो रहे हैं…',te:'సూర్య సమయాలు తీసుకుంటోంది…',ta:'சூரிய நேரங்கள் பெறுகிறது…',bn:'সূর্যের সময় নেওয়া হচ্ছে…',gu:'સૂર્ય સમય લઈ રહ્યા…',mr:'सूर्य वेळ आणत आहे…',kn:'ಸೂರ್ಯ ಸಮಯ ತರುತ್ತಿದೆ…',ml:'സൂര്യ സമയം ലഭ്യമാക്കുന്നു…',pa:'ਸੂਰਜ ਸਮਾਂ ਲੈ ਰਹੇ ਹਾਂ…',or:'ସୂର୍ଯ୍ୟ ସମୟ ଆଣୁଛୁ…'}));
      const url = 'https://api.sunrise-sunset.org/json?lat=' + lat + '&lng=' + lng + '&date=' + dateStr + '&formatted=0';
      fetch(url)
        .then(function(r){ return r.json(); })
        .then(function(data){
          if (data.status === 'OK') {
            const sr = new Date(data.results.sunrise);
            const ss = new Date(data.results.sunset);
            // Convert UTC times to local device time
            srEl.value = pad(sr.getHours()) + ':' + pad(sr.getMinutes());
            ssEl.value = pad(ss.getHours()) + ':' + pad(ss.getMinutes());
            setStatus('ok', autoLabel);
            if (detectLbl) detectLbl.textContent = detectLabel;
            renderBody();
          } else {
            setStatus('err', tr({en:'Sun times unavailable for this location',hi:'इस स्थान के लिए सूर्य समय उपलब्ध नहीं'}));
          }
        })
        .catch(function(){
          setStatus('err', tr({en:'Network error — please enter times manually',hi:'नेटवर्क त्रुटि — कृपया समय स्वयं दर्ज करें'}));
        });
    }

    function reverseGeocode(lat, lng) {
      const url = 'https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lng + '&format=json&accept-language=en';
      fetch(url, { headers: { 'User-Agent': 'Panchang.pro/1.0' } })
        .then(function(r){ return r.json(); })
        .then(function(data){
          const addr = data.address || {};
          const city = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
          const state = addr.state || '';
          const country = addr.country || '';
          const parts = [city, state, country].filter(Boolean);
          const name = parts.length >= 2 ? parts.slice(0,2).join(', ') : parts.join(', ');
          if (locName) locName.textContent = name || (lat.toFixed(2) + '°N, ' + lng.toFixed(2) + '°E');
        })
        .catch(function(){
          if (locName) locName.textContent = lat.toFixed(2) + '°N, ' + lng.toFixed(2) + '°E';
        });
    }

    function doDetect() {
      if (!navigator.geolocation) {
        if (locName) locName.textContent = tr({en:'Geolocation not supported',hi:'जियोलोकेशन समर्थित नहीं'});
        setStatus('err', tr({en:'Please enter sunrise/sunset manually',hi:'कृपया सूर्योदय/अस्त मैन्युअल दर्ज करें'}));
        return;
      }
      if (locName) locName.textContent = tr({en:'Detecting location…',hi:'स्थान पता लग रहा है…',te:'స్థానం గుర్తిస్తోంది…',ta:'இடம் கண்டறிகிறது…',bn:'অবস্থান খুঁজছে…',gu:'સ્થાન શોધી રહ્યા…',mr:'स्थान शोधत आहे…',kn:'ಸ್ಥಳ ಪತ್ತೆ ಹಚ್ಚುತ್ತಿದೆ…',ml:'സ്ഥലം കണ്ടെത്തുന്നു…',pa:'ਸਥਾਨ ਲੱਭ ਰਹੇ ਹਾਂ…',or:'ସ୍ଥାନ ଖୋଜୁଛୁ…'});
      setStatus('loading', '');
      if (detectBtn) detectBtn.disabled = true;
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          _lat = pos.coords.latitude;
          _lng = pos.coords.longitude;
          if (detectBtn) detectBtn.disabled = false;
          try { localStorage.setItem('pp-mu-lat', _lat); localStorage.setItem('pp-mu-lng', _lng); } catch(e) {}
          reverseGeocode(_lat, _lng);
          fetchSunTimes(_lat, _lng, dateEl.value);
        },
        function(err) {
          if (detectBtn) detectBtn.disabled = false;
          if (locName) locName.textContent = tr({en:'Location access denied',hi:'स्थान की अनुमति नहीं मिली'});
          setStatus('err', tr({en:'Please allow location access or enter times manually',hi:'स्थान अनुमति दें या समय स्वयं दर्ज करें'}));
        },
        { timeout: 12000, maximumAge: 300000 }
      );
    }

    // Try to restore saved location from previous session
    var savedLat, savedLng;
    try {
      savedLat = parseFloat(localStorage.getItem('pp-mu-lat'));
      savedLng = parseFloat(localStorage.getItem('pp-mu-lng'));
    } catch(e) {}
    if (!isNaN(savedLat) && !isNaN(savedLng) && savedLat !== 0) {
      _lat = savedLat; _lng = savedLng;
      reverseGeocode(_lat, _lng);
      fetchSunTimes(_lat, _lng, dateEl.value);
    } else {
      doDetect();
    }

    if (detectBtn) detectBtn.addEventListener('click', doDetect);
    // Re-fetch sun times when date changes
    dateEl.addEventListener('change', function() {
      if (_lat !== null && _lng !== null) fetchSunTimes(_lat, _lng, dateEl.value);
    });
  }

  // ---------- renderers ----------
  function getInputs() {
    const dEl = document.getElementById('m-date');
    const srEl = document.getElementById('m-sunrise');
    const ssEl = document.getElementById('m-sunset');
    const date = dEl ? new Date(dEl.value + 'T00:00:00') : new Date();
    const sr = parseHM(srEl ? srEl.value : '06:00') || { h: 6, m: 0 };
    const ss = parseHM(ssEl ? ssEl.value : '18:00') || { h: 18, m: 0 };
    return { date, sunrise: timeAt(date, sr.h, sr.m), sunset: timeAt(date, ss.h, ss.m) };
  }

  function buildPeriods(start, end, count) {
    const total = end - start;
    const step = total / count;
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push({ start: new Date(start.getTime() + i * step), end: new Date(start.getTime() + (i + 1) * step) });
    }
    return out;
  }

  // Split [start, end] into len(ratios) segments whose lengths are proportional
  // to `ratios`. Used for Pancha Pakshi yamas (30:24:18:12:6).
  function buildWeightedPeriods(start, end, ratios) {
    const total = end - start;
    const sum = ratios.reduce((a,b)=>a+b, 0);
    const out = [];
    let cursor = start.getTime();
    for (let i = 0; i < ratios.length; i++) {
      const len = total * (ratios[i] / sum);
      const s = new Date(cursor);
      const e = new Date(cursor + len);
      out.push({ start: s, end: e });
      cursor += len;
    }
    return out;
  }

  function periodTable(periods, names, group) {
    const ui = I18N.ui;
    let html = `<table class="muhurta-table"><thead><tr>
      <th>#</th><th>${tr(ui.name)}</th><th>${tr(ui.time)}</th><th>${tr(ui.quality)}</th>
    </tr></thead><tbody>`;
    periods.forEach((p, i) => {
      const key = names[i];
      const meta = NAMES[group][key] || { q:'neutral' };
      const cls = nowInRange(p.start, p.end) ? 'now' : '';
      html += `<tr class="${cls}">
        <td>${i+1}</td>
        <td class="name">${nameTr(group, key)}</td>
        <td class="time">${rangeFmt(p.start, p.end)}</td>
        <td><span class="qbadge ${qualityClass(meta.q)}">${qualityLabel(meta.q)}</span></td>
      </tr>`;
    });
    html += '</tbody></table>';
    return html;
  }

  // ====================================================================
  // Choghadiya — drikpanchang-style hero / day-night columns / about layout
  // ====================================================================
  // Vaara Vela / Kaala Vela (day) and Kaala Ratri (night) special markers.
  // 1-indexed period number per weekday (Sun..Sat).
  const CHO_VAARA_VELA  = { 0:5, 1:7, 2:6, 3:4, 4:3, 5:2, 6:1 };
  const CHO_KAALA_VELA  = { 0:2, 1:6, 2:7, 3:3, 4:4, 5:8, 6:5 };
  const CHO_KAALA_RATRI = { 0:4, 1:7, 2:2, 3:5, 4:8, 5:3, 6:6 };

  // Time format toggle for Choghadiya page: '12' | '24' | '24p'
  let _choFmt = '12';

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTimeCho(d, baseDate) {
    // baseDate (start of day at sunrise) is used to compute 24+ hour overflow.
    const h = d.getHours(), m = d.getMinutes();
    if (_choFmt === '12') {
      let hh = h % 12; if (hh === 0) hh = 12;
      const ap = h >= 12 ? 'PM' : 'AM';
      return pad2(hh) + ':' + pad2(m) + ' ' + ap;
    }
    if (_choFmt === '24') return pad2(h) + ':' + pad2(m);
    // 24+: if d is past midnight (next day) relative to baseDate, add 24
    let hh = h;
    if (baseDate && d.getDate() !== baseDate.getDate()) {
      const dayDiff = Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()) - new Date(baseDate.getFullYear(),baseDate.getMonth(),baseDate.getDate())) / 86400000);
      hh = h + 24 * dayDiff;
    }
    return pad2(hh) + ':' + pad2(m);
  }
  function rangeFmtCho(a, b, baseDate) {
    return fmtTimeCho(a, baseDate) + ' to ' + fmtTimeCho(b, baseDate);
  }

  const CHO_LABELS = {
    heroTitle:    { en:'Aaj Ka Choghadiya', hi:'आज का चौघड़िया', te:'నేటి చౌఘడియ', ta:'இன்றைய சோகாதியா', bn:'আজকের চৌঘড়িয়া', gu:'આજનું ચોઘડિયું', mr:'आजचा चौघडिया', kn:'ಇಂದಿನ ಚೌಘಡಿಯ', ml:'ഇന്നത്തെ ചൗഘഡിയ', pa:'ਅੱਜ ਦਾ ਚੌਘੜੀਆ', or:'ଆଜିର ଚୌଘଡ଼ିୟା' },
    dayTitle:     { en:'Day Choghadiya', hi:'दिन का चौघड़िया', te:'పగటి చౌఘడియ', ta:'பகல் சோகாதியா', bn:'দিনের চৌঘড়িয়া', gu:'દિવસનું ચોઘડિયું', mr:'दिवस चौघडिया', kn:'ಹಗಲು ಚೌಘಡಿಯ', ml:'പകൽ ചൗഘഡിയ', pa:'ਦਿਨ ਦਾ ਚੌਘੜੀਆ', or:'ଦିନର ଚୌଘଡ଼ିୟା' },
    nightTitle:   { en:'Night Choghadiya', hi:'रात का चौघड़िया', te:'రాత్రి చౌఘడియ', ta:'இரவு சோகாதியா', bn:'রাতের চৌঘড়িয়া', gu:'રાત્રિનું ચોઘડિયું', mr:'रात्रीचा चौघडिया', kn:'ರಾತ್ರಿ ಚೌಘಡಿಯ', ml:'രാത്രി ചൗഘഡിയ', pa:'ਰਾਤ ਦਾ ਚੌਘੜੀਆ', or:'ରାତ୍ରିର ଚୌଘଡ଼ିୟା' },
    nowActive:    { en:'Currently Active', hi:'अभी चल रहा', te:'ఇప్పుడు సక్రియం', ta:'இப்போது நடப்பில்', bn:'এখন সক্রিয়', gu:'હાલ ચાલુ', mr:'सध्या सुरू', kn:'ಈಗ ಸಕ್ರಿಯ', ml:'ഇപ്പോൾ സജീവം', pa:'ਹੁਣ ਚੱਲ ਰਿਹਾ', or:'ବର୍ତ୍ତମାନ ସକ୍ରିୟ' },
    endsIn:       { en:'Ends in', hi:'इतने में समाप्त', te:'ముగుస్తుంది', ta:'முடியும்', bn:'শেষ হবে', gu:'સમાપ્ત થશે', mr:'संपेल', kn:'ಮುಗಿಯುತ್ತದೆ', ml:'അവസാനിക്കും', pa:'ਖਤਮ ਹੋਵੇਗਾ', or:'ସମାପ୍ତ ହେବ' },
    nextLabel:    { en:'Next', hi:'अगला', te:'తదుపరి', ta:'அடுத்தது', bn:'পরবর্তী', gu:'આગળ', mr:'पुढील', kn:'ಮುಂದಿನ', ml:'അടുത്തത്', pa:'ਅਗਲਾ', or:'ପରବର୍ତ୍ତୀ' },
    qGood:        { en:'Good', hi:'शुभ', te:'శుభం', ta:'நல்லது', bn:'শুভ', gu:'શુભ', mr:'शुभ', kn:'ಶುಭ', ml:'നല്ലത്', pa:'ਸ਼ੁਭ', or:'ଶୁଭ' },
    qBad:         { en:'Bad', hi:'अशुभ', te:'అశుభం', ta:'தவிர்', bn:'অশুভ', gu:'અશુભ', mr:'अशुभ', kn:'ಅಶುಭ', ml:'അശുഭം', pa:'ਅਸ਼ੁਭ', or:'ଅଶୁଭ' },
    qNeutral:     { en:'Neutral', hi:'सम', te:'మధ్యమం', ta:'நடுநிலை', bn:'সাধারণ', gu:'મધ્યમ', mr:'मध्यम', kn:'ಮಧ್ಯಮ', ml:'സാധാരണ', pa:'ਸਮ', or:'ସମ' },
    vaaraVela:    { en:'Vaar Vela', hi:'वार वेला', te:'వార వేళ', ta:'வார வேளை', bn:'বার বেলা', gu:'વાર વેળા', mr:'वार वेळा', kn:'ವಾರ ವೇಳೆ', ml:'വാര വേള', pa:'ਵਾਰ ਵੇਲਾ', or:'ବାର ବେଳା' },
    kaalaVela:    { en:'Kaal Vela', hi:'काल वेला', te:'కాల వేళ', ta:'கால வேளை', bn:'কাল বেলা', gu:'કાલ વેળા', mr:'काळ वेळा', kn:'ಕಾಲ ವೇಳೆ', ml:'കാല വേള', pa:'ਕਾਲ ਵੇਲਾ', or:'କାଳ ବେଳା' },
    kaalaRatri:   { en:'Kaal Ratri', hi:'काल रात्रि', te:'కాల రాత్రి', ta:'கால ராத்திரி', bn:'কাল রাত্রি', gu:'કાલ રાત્રિ', mr:'काळ रात्र', kn:'ಕಾಲ ರಾತ್ರಿ', ml:'കാല രാത്രി', pa:'ਕਾਲ ਰਾਤਰੀ', or:'କାଳ ରାତ୍ରି' },
    fmt12:        { en:'12 Hour', hi:'12 घंटा', te:'12 గంటలు', ta:'12 மணி', bn:'12 ঘণ্টা', gu:'12 કલાક', mr:'12 तास', kn:'12 ಗಂಟೆ', ml:'12 മണി', pa:'12 ਘੰਟਾ', or:'12 ଘଣ୍ଟା' },
    fmt24:        { en:'24 Hour', hi:'24 घंटा', te:'24 గంటలు', ta:'24 மணி', bn:'24 ঘণ্টা', gu:'24 કલાક', mr:'24 तास', kn:'24 ಗಂಟೆ', ml:'24 മണി', pa:'24 ਘੰਟਾ', or:'24 ଘଣ୍ଟା' },
    fmt24p:       { en:'24+ Hour', hi:'24+ घंटा', te:'24+ గంటలు', ta:'24+ மணி', bn:'24+ ঘণ্টা', gu:'24+ કલાક', mr:'24+ तास', kn:'24+ ಗಂಟೆ', ml:'24+ മണി', pa:'24+ ਘੰਟਾ', or:'24+ ଘଣ୍ଟା' },
    prevDay:      { en:'Prev Day', hi:'पिछला दिन', te:'క్రితం రోజు', ta:'முந்தைய நாள்', bn:'আগের দিন', gu:'પાછલો દિવસ', mr:'मागील दिवस', kn:'ಹಿಂದಿನ ದಿನ', ml:'മുൻ ദിവസം', pa:'ਪਿਛਲਾ ਦਿਨ', or:'ପୂର୍ବ ଦିନ' },
    today:        { en:'Today', hi:'आज', te:'ఈ రోజు', ta:'இன்று', bn:'আজ', gu:'આજે', mr:'आज', kn:'ಇಂದು', ml:'ഇന്ന്', pa:'ਅੱਜ', or:'ଆଜି' },
    nextDay:      { en:'Next Day', hi:'अगला दिन', te:'తదుపరి రోజు', ta:'அடுத்த நாள்', bn:'পরের দিন', gu:'આગલો દિવસ', mr:'पुढील दिवस', kn:'ಮುಂದಿನ ದಿನ', ml:'അടുത്ത ദിവസം', pa:'ਅਗਲਾ ਦਿਨ', or:'ପରବର୍ତ୍ତୀ ଦିନ' },
    auspicious:   { en:'Auspicious', hi:'शुभ', te:'శుభం', ta:'நல்லது', bn:'শুভ', gu:'શુભ', mr:'शुभ', kn:'ಶುಭ', ml:'ശുഭം', pa:'ਸ਼ੁਭ', or:'ଶୁଭ' },
    inauspicious: { en:'Inauspicious', hi:'अशुभ', te:'అశుభం', ta:'தவிர்', bn:'অশুভ', gu:'અશુભ', mr:'अशुभ', kn:'ಅಶುಭ', ml:'അശുഭം', pa:'ਅਸ਼ੁਭ', or:'ଅଶୁଭ' },
    normal:       { en:'Normal', hi:'सामान्य', te:'సాధారణ', ta:'சாதாரண', bn:'সাধারণ', gu:'સામાન્ય', mr:'सामान्य', kn:'ಸಾಧಾರಣ', ml:'സാധാരണ', pa:'ਸਧਾਰਨ', or:'ସାଧାରଣ' },
    legendTitle:  { en:'Legend & Notes', hi:'संकेत और टिप्पणी', te:'సంకేతాలు & గమనికలు', ta:'குறியீடுகள் & குறிப்புகள்', bn:'প্রতীক ও নোট', gu:'સંકેત અને નોંધ', mr:'चिन्हे व टीप', kn:'ಸಂಕೇತ ಮತ್ತು ಟಿಪ್ಪಣಿ', ml:'അടയാളങ്ങൾ & കുറിപ്പ്', pa:'ਨਿਸ਼ਾਨ ਅਤੇ ਨੋਟ', or:'ସଙ୍କେତ ଓ ଟିପ୍ପଣୀ' },
    notesLine1:   { en:'All timings are represented in 24-hour format (HH:MM, optional :SS). Vaar Vela and Kaal Vela are inauspicious during the day; Kaal Ratri is inauspicious during the night.', hi:'सभी समय 24-घंटा प्रारूप में हैं। वार वेला और काल वेला दिन में अशुभ हैं; काल रात्रि रात में अशुभ है।', te:'అన్ని సమయాలు 12-గంటల ఆకారంలో. వార వేళ, కాల వేళ పగటి అశుభాలు; కాల రాత్రి రాత్రి అశుభం.', ta:'எல்லா நேரங்களும் காட்டப்படுகின்றன. வார வேளை, கால வேளை பகலில் கெடுதி; கால ராத்திரி இரவில் கெடுதி.', bn:'সমস্ত সময় দেখানো হয়েছে। বার বেলা ও কাল বেলা দিনে অশুভ; কাল রাত্রি রাতে অশুভ।', gu:'બધા સમય દર્શાવાય છે. વાર અને કાલ વેળા દિવસે અશુભ; કાલ રાત્રિ રાત્રિ અશુભ.', mr:'सर्व वेळा दर्शविल्या आहेत. वार/काळ वेळा दिवसा अशुभ; काळ रात्र रात्री अशुभ.', kn:'ಎಲ್ಲ ಸಮಯಗಳು ತೋರಿಸಲಾಗಿದೆ. ವಾರ/ಕಾಲ ವೇಳೆ ಹಗಲಿನಲ್ಲಿ ಅಶುಭ; ಕಾಲ ರಾತ್ರಿ ರಾತ್ರಿ ಅಶುಭ.', ml:'എല്ലാ സമയങ്ങളും കാണിച്ചിരിക്കുന്നു. വാര/കാല വേള പകൽ അശുഭം; കാല രാത്രി രാത്രി അശുഭം.', pa:'ਸਾਰੇ ਸਮੇਂ ਦਿਖਾਏ ਗਏ ਹਨ। ਵਾਰ/ਕਾਲ ਵੇਲਾ ਦਿਨ ਵਿੱਚ ਅਸ਼ੁਭ; ਕਾਲ ਰਾਤਰੀ ਰਾਤ ਵਿੱਚ ਅਸ਼ੁਭ।', or:'ସମସ୍ତ ସମୟ ଦର୍ଶିତ। ବାର/କାଳ ବେଳା ଦିନରେ ଅଶୁଭ; କାଳ ରାତ୍ରି ରାତ୍ରିରେ ଅଶୁଭ।' },
    aboutTitle:   { en:'About Choghadiya Table', hi:'चौघड़िया तालिका के बारे में', te:'చౌఘడియ పట్టిక గురించి', ta:'சோகாதியா அட்டவணை பற்றி', bn:'চৌঘড়িয়া টেবিল সম্পর্কে', gu:'ચોઘડિયા ટેબલ વિશે', mr:'चौघडिया तक्त्याबद्दल', kn:'ಚೌಘಡಿಯ ಕೋಷ್ಟಕದ ಬಗ್ಗೆ', ml:'ചൗഘഡിയ പട്ടികയെക്കുറിച്ച്', pa:'ਚੌਘੜੀਆ ਟੇਬਲ ਬਾਰੇ', or:'ଚୌଘଡ଼ିୟା ସାରଣୀ ବିଷୟରେ' },
    aboutP1:      { en:'Choghadiya, also spelled Chogadia, is mainly checked before starting any new auspicious work. Traditionally Choghadiya is used for travel muhurta but due to its simplicity it is now used for all muhurtas. There are four good Choghadiya — Amrit, Shubh, Labh and Char — to start an auspicious work; three bad Choghadiya — Rog, Kaal and Udveg — should be avoided.', hi:'चौघड़िया (Chogadia) मुख्यतः किसी भी शुभ कार्य आरंभ करने से पहले देखा जाता है। यह मूलतः यात्रा मुहूर्त के लिए था, परंतु सरलता के कारण अब हर मुहूर्त के लिए प्रयोग होता है। चार शुभ — अमृत, शुभ, लाभ, चर — कार्य आरंभ हेतु उत्तम; तीन अशुभ — रोग, काल, उद्वेग — से बचना चाहिए।', te:'చౌఘడియ ఏదైనా కొత్త శుభకార్యం ఆరంభించే ముందు చూస్తారు. మొదట ప్రయాణ ముహూర్తానికి, ఇప్పుడు అన్ని ముహూర్తాలకు. నాలుగు శుభ — అమృత, శుభ, లాభ, చర; మూడు అశుభ — రోగ, కాల, ఉద్వేగ — విడిచిపెట్టాలి.', ta:'சோகாதியா எந்தவொரு நற்காரியத்துக்கு முன்பும் பார்க்கப்படுகிறது. முதலில் பயணத்துக்கு, இப்போது அனைத்து முகூர்த்தங்களுக்கும். நான்கு நல்லவை — அமிர்த, சுப, லாப, சர; மூன்று கெட்டவை — ரோக, கால, உத்வேக — தவிர்க்கவும்.', bn:'চৌঘড়িয়া যেকোনো শুভ কাজ শুরু করার আগে দেখা হয়। প্রথমে ভ্রমণের জন্য, এখন সব মুহূর্তের জন্য। চারটি শুভ — অমৃত, শুভ, লাভ, চর; তিনটি অশুভ — রোগ, কাল, উদ্বেগ — পরিহারযোগ্য।', gu:'ચોઘડિયું કોઈપણ શુભ કાર્ય શરૂ કરતાં પહેલા જોવાય છે. પહેલા મુસાફરી, હવે તમામ મુહૂર્તો માટે. ચાર શુભ — અમૃત, શુભ, લાભ, ચર; ત્રણ અશુભ — રોગ, કાલ, ઉદ્વેગ — ટાળવાં.', mr:'चौघडिया कोणतेही शुभकार्य सुरू करण्यापूर्वी पाहतात. आधी प्रवासासाठी, आता सर्व मुहूर्तांसाठी. चार शुभ — अमृत, शुभ, लाभ, चर; तीन अशुभ — रोग, काळ, उद्वेग — टाळावेत.', kn:'ಚೌಘಡಿಯವನ್ನು ಯಾವುದೇ ಶುಭ ಕಾರ್ಯ ಪ್ರಾರಂಭಿಸುವ ಮುನ್ನ ನೋಡಲಾಗುತ್ತದೆ. ಮೊದಲು ಪ್ರಯಾಣಕ್ಕೆ, ಈಗ ಎಲ್ಲ ಮುಹೂರ್ತಗಳಿಗೆ. ನಾಲ್ಕು ಶುಭ — ಅಮೃತ, ಶುಭ, ಲಾಭ, ಚರ; ಮೂರು ಅಶುಭ — ರೋಗ, ಕಾಲ, ಉದ್ವೇಗ — ತಪ್ಪಿಸಬೇಕು.', ml:'ഏതെങ്കിലും ശുഭകാര്യം ആരംഭിക്കും മുമ്പ് ചൗഘഡിയ കാണുന്നു. ആദ്യം യാത്ര, ഇപ്പോൾ എല്ലാ മുഹൂർത്തങ്ങൾക്കും. നാല് ശുഭം — അമൃത, ശുഭ, ലാഭ, ചര; മൂന്ന് അശുഭം — രോഗ, കാല, ഉദ്വേഗ — ഒഴിവാക്കണം.', pa:'ਚੌਘੜੀਆ ਕਿਸੇ ਵੀ ਸ਼ੁਭ ਕੰਮ ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਦੇਖਿਆ ਜਾਂਦਾ ਹੈ। ਪਹਿਲਾਂ ਸਫ਼ਰ ਲਈ, ਹੁਣ ਸਾਰੇ ਮੁਹੂਰਤਾਂ ਲਈ। ਚਾਰ ਸ਼ੁਭ — ਅੰਮ੍ਰਿਤ, ਸ਼ੁਭ, ਲਾਭ, ਚਰ; ਤਿੰਨ ਅਸ਼ੁਭ — ਰੋਗ, ਕਾਲ, ਉਦਵੇਗ — ਟਾਲਣੇ ਚਾਹੀਦੇ ਹਨ।', or:'ଚୌଘଡ଼ିୟା ଯେ କୌଣସି ଶୁଭ କାର୍ଯ୍ୟ ଆରମ୍ଭ ପୂର୍ବେ ଦେଖାଯାଏ। ପ୍ରଥମେ ଯାତ୍ରା, ବର୍ତ୍ତମାନ ସମସ୍ତ ମୁହୂର୍ତ୍ତ ପାଇଁ। ଚାରି ଶୁଭ — ଅମୃତ, ଶୁଭ, ଲାଭ, ଚର; ତିନି ଅଶୁଭ — ରୋଗ, କାଳ, ଉଦ୍ୱେଗ — ଏଡ଼ାଯିବା ଉଚିତ୍।' },
    aboutP2:      { en:'The time between sunrise and sunset is called Day Choghadiya, and the time between sunset and next-day sunrise is called Night Choghadiya.', hi:'सूर्योदय से सूर्यास्त तक दिन का चौघड़िया, और सूर्यास्त से अगले सूर्योदय तक रात का चौघड़िया कहलाता है।', te:'సూర్యోదయం నుండి సూర్యాస్తమయం వరకు పగటి చౌఘడియ, సూర్యాస్తమయం నుండి తదుపరి సూర్యోదయం వరకు రాత్రి చౌఘడియ అంటారు.', ta:'சூரிய உதயத்திலிருந்து அஸ்தமனம் வரை பகல் சோகாதியா; அஸ்தமனத்திலிருந்து அடுத்த உதயம் வரை இரவு சோகாதியா.', bn:'সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত দিনের, এবং সূর্যাস্ত থেকে পরের সূর্যোদয় পর্যন্ত রাতের চৌঘড়িয়া।', gu:'સૂર્યોદયથી સૂર્યાસ્ત સુધી દિવસનું અને સૂર્યાસ્તથી પછીના સૂર્યોદય સુધી રાત્રિનું ચોઘડિયું.', mr:'सूर्योदय ते सूर्यास्त दिवसाचा, आणि सूर्यास्त ते पुढील सूर्योदयापर्यंत रात्रीचा चौघडिया.', kn:'ಸೂರ್ಯೋದಯದಿಂದ ಸೂರ್ಯಾಸ್ತದವರೆಗೆ ಹಗಲು; ಸೂರ್ಯಾಸ್ತದಿಂದ ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ ರಾತ್ರಿ ಚೌಘಡಿಯ.', ml:'സൂര്യോദയം മുതൽ സൂര്യാസ്തമയം വരെ പകൽ; സൂര്യാസ്തമയം മുതൽ അടുത്ത സൂര്യോദയം വരെ രാത്രി ചൗഘഡിയ.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਡੁੱਬਣ ਤੱਕ ਦਿਨ; ਡੁੱਬਣ ਤੋਂ ਅਗਲੇ ਚੜ੍ਹਨ ਤੱਕ ਰਾਤ ਦਾ ਚੌਘੜੀਆ।', or:'ସୂର୍ଯ୍ୟୋଦୟରୁ ଅସ୍ତ ପର୍ଯ୍ୟନ୍ତ ଦିନ; ଅସ୍ତରୁ ପରଦିନର ଉଦୟ ପର୍ଯ୍ୟନ୍ତ ରାତ୍ରି ଚୌଘଡ଼ିୟା।' },
    eachTitle:    { en:'Each Choghadiya — what it signifies', hi:'प्रत्येक चौघड़िया का अर्थ', te:'ప్రతి చౌఘడియ అర్థం', ta:'ஒவ்வொரு சோகாதியாவின் பொருள்', bn:'প্রতি চৌঘড়িয়ার অর্থ', gu:'દરેક ચોઘડિયાનો અર્થ', mr:'प्रत्येक चौघडियाचा अर्थ', kn:'ಪ್ರತಿ ಚೌಘಡಿಯದ ಅರ್ಥ', ml:'ഓരോ ചൗഘഡിയയുടെ അർത്ഥം', pa:'ਹਰ ਚੌਘੜੀਏ ਦਾ ਅਰਥ', or:'ପ୍ରତ୍ୟେକ ଚୌଘଡ଼ିୟାର ଅର୍ଥ' },
    vvTitle:      { en:'About Vaar Vela and Kaal Ratri', hi:'वार वेला और काल रात्रि के बारे में', te:'వార వేళ, కాల రాత్రి గురించి', ta:'வார வேளை, கால ராத்திரி பற்றி', bn:'বার বেলা ও কাল রাত্রি সম্পর্কে', gu:'વાર વેળા અને કાલ રાત્રિ વિશે', mr:'वार वेळा आणि काळ रात्र', kn:'ವಾರ ವೇಳೆ ಮತ್ತು ಕಾಲ ರಾತ್ರಿ', ml:'വാര വേള, കാല രാത്രി', pa:'ਵਾਰ ਵੇਲਾ ਅਤੇ ਕਾਲ ਰਾਤਰੀ ਬਾਰੇ', or:'ବାର ବେଳା ଓ କାଳ ରାତ୍ରି ବିଷୟରେ' },
    vvP:          { en:'It is believed that no auspicious work should be done during Vaar Vela, Kaal Vela and Kaal Ratri. Vaar Vela and Kaal Vela prevail during the daytime while Kaal Ratri prevails during the nighttime. It is believed that all Mangalik works done during these timings are not fruitful.', hi:'मान्यता है कि वार वेला, काल वेला और काल रात्रि में कोई शुभ कार्य न करें। वार और काल वेला दिन में, काल रात्रि रात में होती है। इन समयों में किए गए मांगलिक कार्य फलदायी नहीं माने जाते।', te:'వార వేళ, కాల వేళ, కాల రాత్రిలో శుభకార్యం చేయరాదు. వార/కాల వేళ పగలు, కాల రాత్రి రాత్రి ఉంటాయి.', ta:'வார, கால வேளை, கால ராத்திரியில் நற்காரியம் செய்யக் கூடாது. வார/கால வேளை பகலில், கால ராத்திரி இரவில்.', bn:'বার বেলা, কাল বেলা ও কাল রাত্রিতে কোনো শুভ কাজ করা উচিত নয়।', gu:'વાર/કાલ વેળા અને કાલ રાત્રિમાં શુભ કાર્ય ન કરવું.', mr:'वार/काळ वेळा व काळ रात्रीत शुभकार्य करू नये.', kn:'ವಾರ/ಕಾಲ ವೇಳೆ ಮತ್ತು ಕಾಲ ರಾತ್ರಿಯಲ್ಲಿ ಶುಭ ಕಾರ್ಯ ಮಾಡಬಾರದು.', ml:'വാര/കാല വേള, കാല രാത്രിയിൽ ശുഭ കാര്യം ചെയ്യരുത്.', pa:'ਵਾਰ/ਕਾਲ ਵੇਲਾ ਅਤੇ ਕਾਲ ਰਾਤਰੀ ਵਿੱਚ ਸ਼ੁਭ ਕਾਰਜ ਨਾ ਕਰੋ।', or:'ବାର/କାଳ ବେଳା ଓ କାଳ ରାତ୍ରିରେ ଶୁଭ କାର୍ଯ୍ୟ କରିବା ଉଚିତ୍ ନୁହେଁ।' },
    whyTitle:     { en:'Why Choghadiya Name?', hi:'चौघड़िया नाम क्यों?', te:'ఎందుకు చౌఘడియ?', ta:'ஏன் சோகாதியா என்று பெயர்?', bn:'কেন চৌঘড়িয়া নাম?', gu:'ચોઘડિયું નામ કેમ?', mr:'चौघडिया नाव का?', kn:'ಚೌಘಡಿಯ ಎಂಬ ಹೆಸರು ಏಕೆ?', ml:'എന്തുകൊണ്ട് ചൗഘഡിയ?', pa:'ਚੌਘੜੀਆ ਨਾਮ ਕਿਉਂ?', or:'କାହିଁକି ଚୌଘଡ଼ିୟା?' },
    whyP:         { en:'In Hindu division of the day, the time between Sunrise to Sunset is divided into 30 Ghati. For Choghadiya Muhurta, the same time duration is divided into 8 parts, which results in 8 Choghadiya Muhurta during the daytime as well as during the night. Each Choghadiya Muhurta approximates to 4 Ghati, hence known as "Chau-ghadiya" — Chau (Four) + Ghadiya (Ghati). Choghadiya Muhurta is also known as Chaturshthika Muhurta.', hi:'हिन्दू दिन-विभाजन में सूर्योदय से सूर्यास्त तक 30 घटी होती हैं। चौघड़िया मुहूर्त के लिए यही समय 8 भागों में बाँटा जाता है — दिन में 8, रात में 8 चौघड़िया मुहूर्त होते हैं। प्रत्येक चौघड़िया लगभग 4 घटी का होता है, इसलिए "चौ-घड़िया" नाम पड़ा। इसे चतुर्ष्थिका मुहूर्त भी कहते हैं।', te:'హిందూ దిన విభజనలో సూర్యోదయం నుండి సూర్యాస్తమయం వరకు 30 ఘటి. చౌఘడియ ముహూర్తం కోసం 8 భాగాలుగా విభజిస్తారు. ఒక్కో చౌఘడియ ≈ 4 ఘటి కాబట్టి "చౌ-ఘడియ" అని పేరు.', ta:'இந்து நாள் பிரிவில் சூரிய உதயம் முதல் அஸ்தமனம் வரை 30 கடிகை. சோகாதியா முகூர்த்தத்துக்கு 8 பகுதிகளாகப் பிரிக்கப்படுகிறது. ஒவ்வொன்றும் ≈ 4 கடிகை.', bn:'হিন্দু দিন বিভাগে সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত 30 ঘটিতে ভাগ। চৌঘড়িয়ার জন্য 8 ভাগে — প্রতিটি ≈ 4 ঘটি।', gu:'હિન્દુ દિન વિભાજનમાં સૂર્યોદયથી સૂર્યાસ્ત સુધી 30 ઘટી. ચોઘડિયા માટે 8 ભાગ, દરેક ≈ 4 ઘટી.', mr:'हिंदू दिन विभाजनात सूर्योदय ते सूर्यास्त 30 घटी. चौघडियासाठी 8 भाग, प्रत्येक ≈ 4 घटी.', kn:'ಸೂರ್ಯೋದಯದಿಂದ ಸೂರ್ಯಾಸ್ತದವರೆಗೆ 30 ಘಟಿ. ಚೌಘಡಿಯಕ್ಕೆ 8 ಭಾಗ, ಪ್ರತಿಯೊಂದು ≈ 4 ಘಟಿ.', ml:'സൂര്യോദയം മുതൽ അസ്തമയം വരെ 30 ഘടി. ചൗഘഡിയക്ക് 8 ഭാഗം, ഓരോന്നും ≈ 4 ഘടി.', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਡੁੱਬਣ ਤੱਕ 30 ਘੜੀਆਂ। ਚੌਘੜੀਏ ਲਈ 8 ਭਾਗ, ਹਰ ਇੱਕ ≈ 4 ਘੜੀ।', or:'ସୂର୍ଯ୍ୟୋଦୟରୁ ଅସ୍ତ ପର୍ଯ୍ୟନ୍ତ 30 ଘଟି। ଚୌଘଡ଼ିୟା ପାଇଁ 8 ଭାଗ, ପ୍ରତ୍ୟେକ ≈ 4 ଘଟି।' },
    rkOverlapTitle:{ en:'What if auspicious Choghadiya overlaps with Rahu Kaal?', hi:'यदि शुभ चौघड़िया राहु काल से मिल जाए?', te:'శుభ చౌఘడియ రాహు కాలంతో కలిసిపోతే?', ta:'சுப சோகாதியா ராகு காலத்துடன் சேர்ந்தால்?', bn:'শুভ চৌঘড়িয়া রাহু কালের সাথে মিললে?', gu:'શુભ ચોઘડિયું રાહુ કાળ સાથે મળે તો?', mr:'शुभ चौघडिया राहू काळासोबत आल्यास?', kn:'ಶುಭ ಚೌಘಡಿಯ ರಾಹು ಕಾಲದೊಂದಿಗೆ ಬಂದರೆ?', ml:'ശുഭ ചൗഘഡിയ രാഹു കാലവുമായി ചേർന്നാൽ?', pa:'ਸ਼ੁਭ ਚੌਘੜੀਆ ਰਾਹੂ ਕਾਲ ਨਾਲ ਮਿਲੇ ਤਾਂ?', or:'ଶୁଭ ଚୌଘଡ଼ିୟା ରାହୁ କାଳ ସହିତ ମିଳିଲେ?' },
    rkOverlapP:   { en:'It is quite possible that auspicious Choghadiya might overlap with Rahu Kaal. Rahu Kaal is considered highly malefic. In south India, it is given utmost importance while selecting any Muhurta. Although many authoritative works on Muhurta don\'t have any reference to Rahu Kaal, it is always better to abandon that auspicious Choghadiya Muhurta which overlaps with Rahu Kaal.', hi:'संभव है कि शुभ चौघड़िया राहु काल से मिल जाए। राहु काल अत्यंत अशुभ माना जाता है, विशेषतः दक्षिण भारत में। अधिकांश मुहूर्त ग्रंथों में राहु काल का उल्लेख नहीं, फिर भी राहु काल से मेल खाते शुभ चौघड़िया से बचना उत्तम।', te:'శుభ చౌఘడియ రాహు కాలంతో కలవవచ్చు. రాహు కాలం అత్యంత అశుభం, ముఖ్యంగా దక్షిణ భారతంలో. అలాంటి శుభ చౌఘడియను వదిలివేయటం మంచిది.', ta:'சுப சோகாதியா ராகு காலத்துடன் சேரலாம். ராகு காலம் மிகவும் அசுபம் — அதை தவிர்க்கவும்.', bn:'শুভ চৌঘড়িয়া রাহু কালে পড়লে এড়ানো ভালো। রাহু কাল অতি অশুভ।', gu:'શુભ ચોઘડિયું રાહુ કાળ સાથે મળે તો ટાળવું ઉત્તમ.', mr:'शुभ चौघडिया राहू काळासोबत आल्यास टाळावा.', kn:'ಶುಭ ಚೌಘಡಿಯ ರಾಹು ಕಾಲದೊಂದಿಗೆ ಬಂದರೆ ತಪ್ಪಿಸಬೇಕು.', ml:'ശുഭ ചൗഘഡിയ രാഹു കാലവുമായി ചേർന്നാൽ ഒഴിവാക്കണം.', pa:'ਸ਼ੁਭ ਚੌਘੜੀਆ ਰਾਹੂ ਕਾਲ ਨਾਲ ਮਿਲੇ ਤਾਂ ਟਾਲਣਾ ਠੀਕ।', or:'ଶୁଭ ଚୌଘଡ଼ିୟା ରାହୁ କାଳ ସହିତ ମିଳିଲେ ଏଡ଼ାଯିବା ଉଚିତ୍।' },
    vvOverlapTitle:{ en:'What if auspicious Choghadiya overlaps with Vara, Kala and Ratri Vela?', hi:'यदि शुभ चौघड़िया वार/काल/रात्रि वेला से मिले?', te:'శుభ చౌఘడియ వార/కాల/రాత్రి వేళతో కలిసిపోతే?', ta:'சுப சோகாதியா வார/கால/ராத்திரி வேளையுடன் சேர்ந்தால்?', bn:'শুভ চৌঘড়িয়া বার/কাল/রাত্রি বেলার সাথে মিললে?', gu:'શુભ ચોઘડિયું વાર/કાલ/રાત્રિ વેળા સાથે મળે તો?', mr:'शुभ चौघडिया वार/काळ/रात्र वेळेसोबत आल्यास?', kn:'ಶುಭ ಚೌಘಡಿಯ ವಾರ/ಕಾಲ/ರಾತ್ರಿ ವೇಳೆಯೊಂದಿಗೆ ಬಂದರೆ?', ml:'ശുഭ ചൗഘഡിയ വാര/കാല/രാത്രി വേളയുമായി ചേർന്നാൽ?', pa:'ਸ਼ੁਭ ਚੌਘੜੀਆ ਵਾਰ/ਕਾਲ/ਰਾਤਰੀ ਵੇਲਾ ਨਾਲ ਮਿਲੇ ਤਾਂ?', or:'ଶୁଭ ଚୌଘଡ଼ିୟା ବାର/କାଳ/ରାତ୍ରି ବେଳା ସହିତ ମିଳିଲେ?' },
    vvOverlapP:   { en:'It is quite possible that auspicious Choghadiya might overlap with Vara, Kala and Kaal Ratri Vela. While selecting Choghadiya Muhurta, the adverse time of Vara Vela, Kala Vela and Kaal Ratri should be rejected. It is believed that all Mangalik works done during Vara Vela, Kala Vela and Kala Ratri are not fruitful and don\'t give the desired results.', hi:'शुभ चौघड़िया वार वेला, काल वेला और काल रात्रि वेला से मिल सकता है। चौघड़िया मुहूर्त चयन के समय इन अवधियों को त्यागना चाहिए। इन समयों में मांगलिक कार्य फलित नहीं होते।', te:'శుభ చౌఘడియ వార/కాల వేళ, కాల రాత్రితో కలవవచ్చు. ఈ సమయాలలో చేసిన మంగళకార్యాలు ఫలించవు.', ta:'இந்த அவகாசங்களில் செய்யும் மங்கள காரியங்கள் பலன் தராது.', bn:'এই সময়গুলিতে শুভ কাজ ফলদায়ী হয় না।', gu:'આ સમય દરમિયાન શુભ કાર્યો ફળદાયી નથી.', mr:'या वेळांत मांगलिक कार्ये फलदायी ठरत नाहीत.', kn:'ಈ ಸಮಯಗಳಲ್ಲಿ ಮಾಡುವ ಮಾಂಗಲಿಕ ಕೆಲಸಗಳು ಫಲಪ್ರದವಲ್ಲ.', ml:'ഈ സമയങ്ങളിൽ ചെയ്യുന്ന മംഗള കാര്യങ്ങൾ ഫലം നൽകില്ല.', pa:'ਇਨ੍ਹਾਂ ਸਮਿਆਂ ਵਿੱਚ ਸ਼ੁਭ ਕਾਰਜ ਫਲਦਾਇਕ ਨਹੀਂ ਹੁੰਦੇ।', or:'ଏହି ସମୟ ଗୁଡ଼ିକରେ କରାଯାଇଥିବା ମାଙ୍ଗଳିକ କାର୍ଯ୍ୟ ଫଳପ୍ରଦ ନୁହେଁ।' },
    markTitle:    { en:'How to mark Choghadiya Good or Bad?', hi:'चौघड़िया को शुभ/अशुभ कैसे तय करें?', te:'చౌఘడియ శుభమా లేక అశుభమా ఎలా నిర్ధారించాలి?', ta:'சோகாதியாவை நல்லது/கெட்டது என்று எப்படி குறிப்பது?', bn:'চৌঘড়িয়া শুভ/অশুভ কীভাবে চিহ্নিত করবেন?', gu:'ચોઘડિયું શુભ/અશુભ કેવી રીતે જાણવું?', mr:'चौघडिया शुभ/अशुभ कसा ठरवावा?', kn:'ಚೌಘಡಿಯವನ್ನು ಶುಭ/ಅಶುಭ ಎಂದು ಹೇಗೆ ಗುರುತಿಸುವುದು?', ml:'ചൗഘഡിയ ശുഭം/അശുഭം എങ്ങനെ കണ്ടെത്താം?', pa:'ਚੌਘੜੀਏ ਨੂੰ ਸ਼ੁਭ/ਅਸ਼ੁਭ ਕਿਵੇਂ ਨਿਰਧਾਰਤ ਕਰੀਏ?', or:'ଚୌଘଡ଼ିୟାକୁ ଶୁଭ/ଅଶୁଭ ଭାବେ କିପରି ଚିହ୍ନଟ କରିବେ?' },
    markP:        { en:'The first Muhurta on each weekday is ruled by the weekday lord. For example, on Sunday, the first Choghadiya Muhurta is ruled by the Sun followed by Venus, Mercury, Moon, Saturn, Jupiter and Mars respectively. The last Muhurta of the daytime is also ruled by the day lord. Hence the effect of each Choghadiya, either bad or good, is marked based on the nature of the ruling planet. In Vedic Astrology, the time period under the influence of Venus, Mercury, Moon and Jupiter is usually considered auspicious; while the time period under the influence of Sun, Mars and Saturn is usually considered inauspicious.', hi:'प्रत्येक वार का पहला मुहूर्त उस वार के स्वामी ग्रह से शासित होता है। उदाहरण: रविवार का प्रथम चौघड़िया सूर्य-शासित, फिर शुक्र, बुध, चन्द्र, शनि, गुरु और मंगल। शुक्र, बुध, चन्द्र और गुरु के समय शुभ, सूर्य/मंगल/शनि के समय अशुभ माने जाते हैं।', te:'ప్రతి వారం మొదటి ముహూర్తం ఆ వార అధిపతి అధీనంలో. శుక్ర/బుధ/చంద్ర/గురు శుభ; సూర్య/మంగళ/శని అశుభ.', ta:'வாரத்தின் முதல் சோகாதியா அதன் அதிபதி ஆட்சியில். சுக்கிரன்/புதன்/சந்திரன்/குரு சுபம்; சூரியன்/செவ்வாய்/சனி அசுபம்.', bn:'প্রতিটি বারের প্রথম মুহূর্ত সেই বারের অধিপতির অধীন। শুক্র/বুধ/চন্দ্র/বৃহস্পতি শুভ; সূর্য/মঙ্গল/শনি অশুভ।', gu:'દરેક વારના પહેલા મુહૂર્તના અધિપતિ તે વારના ગ્રહ. શુક્ર/બુધ/ચંદ્ર/ગુરુ શુભ; સૂર્ય/મંગળ/શનિ અશુભ.', mr:'प्रत्येक वाराच्या पहिल्या मुहूर्ताचा अधिपती तो वार. शुक्र/बुध/चंद्र/गुरु शुभ; सूर्य/मंगळ/शनि अशुभ.', kn:'ಪ್ರತಿ ವಾರದ ಮೊದಲ ಮುಹೂರ್ತಕ್ಕೆ ಆ ವಾರದ ಅಧಿಪತಿ. ಶುಕ್ರ/ಬುಧ/ಚಂದ್ರ/ಗುರು ಶುಭ; ಸೂರ್ಯ/ಮಂಗಳ/ಶನಿ ಅಶುಭ.', ml:'ഓരോ വാരത്തിന്റെ ആദ്യ മുഹൂർത്തം ആ വാര അധിപതിയുടേത്. ശുക്ര/ബുധ/ചന്ദ്ര/ഗുരു ശുഭം; സൂര്യ/ചൊവ്വ/ശനി അശുഭം.', pa:'ਹਰ ਵਾਰ ਦਾ ਪਹਿਲਾ ਮੁਹੂਰਤ ਉਸ ਵਾਰ ਦੇ ਅਧਿਪਤੀ ਦਾ। ਸ਼ੁੱਕਰ/ਬੁੱਧ/ਚੰਦ/ਗੁਰੂ ਸ਼ੁਭ; ਸੂਰਜ/ਮੰਗਲ/ਸ਼ਨੀ ਅਸ਼ੁਭ।', or:'ପ୍ରତ୍ୟେକ ବାରର ପ୍ରଥମ ମୁହୂର୍ତ୍ତ ସେହି ବାରର ଅଧିପତିଙ୍କ ଅଧୀନରେ। ଶୁକ୍ର/ବୁଧ/ଚନ୍ଦ୍ର/ଗୁରୁ ଶୁଭ; ସୂର୍ଯ୍ୟ/ମଙ୍ଗଳ/ଶନି ଅଶୁଭ।' },
    perDescriptions: {
      Udveg: { en:'Udveg Choghadiya is ruled by the Sun. It is suitable for government-related work and dealings with authorities.', hi:'उद्वेग चौघड़िया का स्वामी सूर्य है। यह सरकारी कार्यों के लिए उपयुक्त है।', te:'ఉద్వేగ చౌఘడియ సూర్యుని అధీనంలో; ప్రభుత్వ పనులకు అనుకూలం.', ta:'உத்வேக சோகாதியா சூரியனின் ஆதிக்கம்; அரசு தொடர்பான வேலைகளுக்கு உகந்தது.', bn:'উদ্বেগ চৌঘড়িয়ার অধিপতি সূর্য; সরকারি কাজের জন্য উপযুক্ত।', gu:'ઉદ્વેગનો અધિપતિ સૂર્ય; સરકારી કામ માટે યોગ્ય.', mr:'उद्वेगचा अधिपती सूर्य; सरकारी कामांसाठी योग्य.', kn:'ಉದ್ವೇಗ ಸೂರ್ಯನ ಅಧಿಪತ್ಯ; ಸರ್ಕಾರಿ ಕೆಲಸಕ್ಕೆ ಸೂಕ್ತ.', ml:'ഉദ്വേഗത്തിന്റെ അധിപതി സൂര്യൻ; സർക്കാർ ജോലിക്ക് യോജ്യം.', pa:'ਉਦਵੇਗ ਦਾ ਅਧਿਪਤੀ ਸੂਰਜ; ਸਰਕਾਰੀ ਕੰਮਾਂ ਲਈ ਯੋਗ।', or:'ଉଦ୍ୱେଗର ଅଧିପତି ସୂର୍ଯ୍ୟ; ସରକାରୀ କାର୍ଯ୍ୟ ପାଇଁ ଯୋଗ୍ୟ।' },
      Char:  { en:'Char Choghadiya is ruled by Venus. It is auspicious for travel and movement.', hi:'चर चौघड़िया का स्वामी शुक्र है; यात्रा और गतिशील कार्यों हेतु शुभ।', te:'చర చౌఘడియ శుక్రుని అధీనంలో; ప్రయాణానికి శుభం.', ta:'சர சோகாதியா சுக்கிரனின் ஆதிக்கம்; பயணத்துக்கு சுபம்.', bn:'চর চৌঘড়িয়ার অধিপতি শুক্র; ভ্রমণের জন্য শুভ।', gu:'ચરનો અધિપતિ શુક્ર; મુસાફરી માટે શુભ.', mr:'चरचा अधिपती शुक्र; प्रवासासाठी शुभ.', kn:'ಚರ ಶುಕ್ರನ ಅಧಿಪತ್ಯ; ಪ್ರಯಾಣಕ್ಕೆ ಶುಭ.', ml:'ചരത്തിന്റെ അധിപതി ശുക്രൻ; യാത്രയ്ക്ക് ശുഭം.', pa:'ਚਰ ਦਾ ਅਧਿਪਤੀ ਸ਼ੁੱਕਰ; ਸਫ਼ਰ ਲਈ ਸ਼ੁਭ।', or:'ଚରର ଅଧିପତି ଶୁକ୍ର; ଯାତ୍ରା ପାଇଁ ଶୁଭ।' },
      Labh:  { en:'Labh Choghadiya is ruled by Mercury. Auspicious for starting new business and acquiring new skills.', hi:'लाभ चौघड़िया का स्वामी बुध है; नया व्यवसाय व विद्या आरंभ हेतु शुभ।', te:'లాభ చౌఘడియ బుధుని అధీనంలో; కొత్త వ్యాపారం ప్రారంభానికి శుభం.', ta:'லாப சோகாதியா புதனின் ஆதிக்கம்; புதிய தொழில் தொடங்க சுபம்.', bn:'লাভ চৌঘড়িয়ার অধিপতি বুধ; নতুন ব্যবসার জন্য শুভ।', gu:'લાભનો અધિપતિ બુધ; નવો વ્યવસાય શરૂ કરવા શુભ.', mr:'लाभचा अधिपती बुध; नवा व्यवसाय व कौशल्यासाठी शुभ.', kn:'ಲಾಭ ಬುಧನ ಅಧಿಪತ್ಯ; ಹೊಸ ವ್ಯಾಪಾರಕ್ಕೆ ಶುಭ.', ml:'ലാഭത്തിന്റെ അധിപതി ബുധൻ; പുതിയ വ്യാപാരത്തിന് ശുഭം.', pa:'ਲਾਭ ਦਾ ਅਧਿਪਤੀ ਬੁੱਧ; ਨਵੇਂ ਕੰਮ ਲਈ ਸ਼ੁਭ।', or:'ଲାଭର ଅଧିପତି ବୁଧ; ନୂତନ ବ୍ୟବସାୟ ପାଇଁ ଶୁଭ।' },
      Amrit: { en:'Amrit Choghadiya is ruled by the Moon. Highly auspicious for all types of work.', hi:'अमृत चौघड़िया का स्वामी चंद्र है; सभी प्रकार के कार्यों हेतु अत्यंत शुभ।', te:'అమృత చౌఘడియ చంద్రుని అధీనంలో; అన్ని పనులకు అత్యంత శుభం.', ta:'அமிர்த சோகாதியா சந்திரனின் ஆதிக்கம்; எல்லா வேலைகளுக்கும் மிக சுபம்.', bn:'অমৃত চৌঘড়িয়ার অধিপতি চন্দ্র; সব ধরনের কাজের জন্য অতি শুভ।', gu:'અમૃતનો અધિપતિ ચંદ્ર; બધાં કાર્યો માટે અત્યંત શુભ.', mr:'अमृतचा अधिपती चंद्र; सर्व कामांसाठी अत्यंत शुभ.', kn:'ಅಮೃತ ಚಂದ್ರನ ಅಧಿಪತ್ಯ; ಎಲ್ಲ ಕಾರ್ಯಗಳಿಗೆ ಅತ್ಯಂತ ಶುಭ.', ml:'അമൃതത്തിന്റെ അധിപതി ചന്ദ്രൻ; എല്ലാ ജോലികൾക്കും ശുഭം.', pa:'ਅੰਮ੍ਰਿਤ ਦਾ ਅਧਿਪਤੀ ਚੰਦ; ਸਾਰੇ ਕੰਮਾਂ ਲਈ ਅਤਿ ਸ਼ੁਭ।', or:'ଅମୃତର ଅଧିପତି ଚନ୍ଦ୍ର; ସମସ୍ତ କାର୍ଯ୍ୟ ପାଇଁ ଅତ୍ୟନ୍ତ ଶୁଭ।' },
      Kaal:  { en:'Kaal Choghadiya is ruled by Saturn. Inauspicious — best avoided for important new work.', hi:'काल चौघड़िया का स्वामी शनि है; अशुभ — महत्वपूर्ण कार्यों से बचें।', te:'కాల చౌఘడియ శని అధీనంలో; అశుభం — ముఖ్యమైన పనులు మానాలి.', ta:'கால சோகாதியா சனியின் ஆதிக்கம்; அசுபம் — முக்கியக் காரியங்களைத் தவிர்க்கவும்.', bn:'কাল চৌঘড়িয়ার অধিপতি শনি; অশুভ — গুরুত্বপূর্ণ কাজ এড়ানো উচিত।', gu:'કાલનો અધિપતિ શનિ; અશુભ — મહત્વનાં કાર્યો ટાળવાં.', mr:'काळचा अधिपती शनि; अशुभ — महत्त्वाची कामे टाळावी.', kn:'ಕಾಲ ಶನಿಯ ಅಧಿಪತ್ಯ; ಅಶುಭ — ಮುಖ್ಯ ಕಾರ್ಯ ತಪ್ಪಿಸಬೇಕು.', ml:'കാലത്തിന്റെ അധിപതി ശനി; അശുഭം — പ്രധാന കാര്യങ്ങൾ ഒഴിവാക്കണം.', pa:'ਕਾਲ ਦਾ ਅਧਿਪਤੀ ਸ਼ਨੀ; ਅਸ਼ੁਭ — ਮਹੱਤਵਪੂਰਨ ਕੰਮ ਟਾਲਣੇ।', or:'କାଳର ଅଧିପତି ଶନି; ଅଶୁଭ — ମୁଖ୍ୟ କାର୍ଯ୍ୟ ଏଡ଼ାଯିବା।' },
      Shubh: { en:'Shubh Choghadiya is ruled by Jupiter. Auspicious for marriage ceremonies and religious functions.', hi:'शुभ चौघड़िया का स्वामी गुरु है; विवाह व धार्मिक कार्यों हेतु शुभ।', te:'శుభ చౌఘడియ గురువు అధీనంలో; వివాహం, మతపరమైన పనులకు శుభం.', ta:'சுப சோகாதியா குருவின் ஆதிக்கம்; திருமணம், மத காரியங்களுக்கு சுபம்.', bn:'শুভ চৌঘড়িয়ার অধিপতি বৃহস্পতি; বিবাহ ও ধর্মীয় কাজের জন্য শুভ।', gu:'શુભનો અધિપતિ ગુરુ; લગ્ન અને ધાર્મિક કાર્યો માટે શુભ.', mr:'शुभचा अधिपती गुरु; विवाह व धार्मिक कार्यांसाठी शुभ.', kn:'ಶುಭ ಗುರುವಿನ ಅಧಿಪತ್ಯ; ವಿವಾಹ ಮತ್ತು ಧಾರ್ಮಿಕ ಕಾರ್ಯಗಳಿಗೆ ಶುಭ.', ml:'ശുഭത്തിന്റെ അധിപതി ഗുരു; വിവാഹം, മതപരമായ കാര്യങ്ങൾക്ക് ശുഭം.', pa:'ਸ਼ੁਭ ਦਾ ਅਧਿਪਤੀ ਗੁਰੂ; ਵਿਆਹ ਅਤੇ ਧਾਰਮਿਕ ਕੰਮਾਂ ਲਈ ਸ਼ੁਭ।', or:'ଶୁଭର ଅଧିପତି ଗୁରୁ; ବିବାହ ଓ ଧାର୍ମିକ କାର୍ଯ୍ୟ ପାଇଁ ଶୁଭ।' },
      Rog:   { en:'Rog Choghadiya is ruled by Mars. Inauspicious — recommended only for war and to defeat enemies.', hi:'रोग चौघड़िया का स्वामी मंगल है; अशुभ — केवल युद्ध व शत्रु पर विजय हेतु।', te:'రోగ చౌఘడియ కుజుని అధీనంలో; అశుభం — యుద్ధం, శత్రు విజయానికి మాత్రమే.', ta:'ரோக சோகாதியா செவ்வாயின் ஆதிக்கம்; அசுபம் — போர், எதிரியை வெற்றி பெற மட்டுமே.', bn:'রোগ চৌঘড়িয়ার অধিপতি মঙ্গল; অশুভ — কেবল যুদ্ধ ও শত্রু পরাজয়ের জন্য।', gu:'રોગનો અધિપતિ મંગળ; અશુભ — યુદ્ધ અને શત્રુ વિજય માટે.', mr:'रोगचा अधिपती मंगळ; अशुभ — युद्ध व शत्रू पराभवासाठीच.', kn:'ರೋಗ ಮಂಗಳನ ಅಧಿಪತ್ಯ; ಅಶುಭ — ಯುದ್ಧ ಮತ್ತು ಶತ್ರು ಜಯಕ್ಕಷ್ಟೇ.', ml:'രോഗത്തിന്റെ അധിപതി ചൊവ്വ; അശുഭം — യുദ്ധം, ശത്രു വിജയത്തിന് മാത്രം.', pa:'ਰੋਗ ਦਾ ਅਧਿਪਤੀ ਮੰਗਲ; ਅਸ਼ੁਭ — ਜੰਗ ਅਤੇ ਦੁਸ਼ਮਨ ਜਿੱਤ ਲਈ।', or:'ରୋଗର ଅଧିପତି ମଙ୍ଗଳ; ଅଶୁଭ — କେବଳ ଯୁଦ୍ଧ ଓ ଶତ୍ରୁ ବିଜୟ ପାଇଁ।' },
    },
  };

  function renderChoghadiya(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const lang = currentLang();
    const ui = I18N.ui;
    const nextDawn = new Date(sunrise.getTime() + 24*60*60*1000);
    const dayPeriods = buildPeriods(sunrise, sunset, 8);
    const nightPeriods = buildPeriods(sunset, nextDawn, 8);
    const dayNames = CHOGHADIYA_DAY[wd];
    const nightNames = CHOGHADIYA_NIGHT[wd];

    const now = new Date();
    let activePeriod = null, activeKey = null, activeIsNight = false, activeIdx = -1;
    for (let i = 0; i < 8; i++) {
      if (now >= dayPeriods[i].start && now < dayPeriods[i].end) {
        activePeriod = dayPeriods[i]; activeKey = dayNames[i]; activeIdx = i; break;
      }
      if (now >= nightPeriods[i].start && now < nightPeriods[i].end) {
        activePeriod = nightPeriods[i]; activeKey = nightNames[i]; activeIdx = i; activeIsNight = true; break;
      }
    }

    function tagsFor(idx, isNight) {
      const tags = [];
      if (!isNight) {
        if (CHO_VAARA_VELA[wd] === idx + 1) tags.push({ k:'vaaraVela', cls:'pp-cho-tag-vv' });
        if (CHO_KAALA_VELA[wd] === idx + 1) tags.push({ k:'kaalaVela', cls:'pp-cho-tag-kv' });
      } else {
        if (CHO_KAALA_RATRI[wd] === idx + 1) tags.push({ k:'kaalaRatri', cls:'pp-cho-tag-kr' });
      }
      return tags;
    }
    function qShortLabel(q) {
      // For drikpanchang-style "Labha - Gain", "Amrita - Best" etc — keep a simple short
      const map = { good: 'Good', bad: 'Bad', neutral: 'Neutral' };
      return tr(NAMES.choghadiya[Object.keys(NAMES.choghadiya)[0]] && CHO_LABELS['q' + (q === 'good' ? 'Good' : q === 'bad' ? 'Bad' : 'Neutral')]);
    }

    function buildRow(p, key, idx, isNight, baseDate) {
      const meta = NAMES.choghadiya[key] || { q:'neutral' };
      const q = meta.q;
      const isNow = nowInRange(p.start, p.end);
      const tags = tagsFor(idx, isNight);
      const tagHtml = tags.map(t => `<span class="pp-cho-tag ${t.cls}">${tr(CHO_LABELS[t.k])}</span>`).join('');
      const qLbl = q === 'good' ? tr(CHO_LABELS.qGood) : q === 'bad' ? tr(CHO_LABELS.qBad) : tr(CHO_LABELS.qNeutral);
      return `<div class="pp-cho-row pp-cho-row-${q}${isNow ? ' is-now' : ''}">
        <div class="pp-cho-row-name-col">
          <span class="pp-cho-row-name">${nameTr('choghadiya', key)}</span>
          <span class="pp-cho-row-sep">-</span>
          <span class="pp-cho-row-q">${qLbl}</span>
        </div>
        <div class="pp-cho-row-time">${rangeFmtCho(p.start, p.end, baseDate)}</div>
        ${tagHtml ? `<div class="pp-cho-row-tags">${tagHtml}</div>` : ''}
      </div>`;
    }

    let dayHtml = '', nightHtml = '';
    for (let i = 0; i < 8; i++) {
      dayHtml += buildRow(dayPeriods[i], dayNames[i], i, false, sunrise);
      nightHtml += buildRow(nightPeriods[i], nightNames[i], i, true, sunrise);
    }

    // Active period summary for hero
    let activeName = '', activeQ = '', activeTime = '';
    if (activePeriod && activeKey) {
      const q = (NAMES.choghadiya[activeKey] || {}).q || 'neutral';
      const qLbl = q === 'good' ? tr(CHO_LABELS.qGood) : q === 'bad' ? tr(CHO_LABELS.qBad) : tr(CHO_LABELS.qNeutral);
      activeName = nameTr('choghadiya', activeKey);
      activeQ = qLbl;
      activeTime = rangeFmtCho(activePeriod.start, activePeriod.end, sunrise);
    }

    // Date labels
    const monthsLong = { en:['January','February','March','April','May','June','July','August','September','October','November','December'], hi:['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'] };
    const mLong = (monthsLong[lang] || monthsLong.en)[date.getMonth()];
    const weekdayName = I18N.ui.weekday[lang][wd];
    const dayNum = date.getDate();
    const yearNum = date.getFullYear();

    // Build calendar day strip (1..N for current month)
    const daysInMonth = new Date(yearNum, date.getMonth() + 1, 0).getDate();
    let stripHtml = '';
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === dayNum;
      stripHtml += `<button type="button" class="pp-cho-strip-day${isToday ? ' is-today' : ''}" data-day="${d}">${d}</button>`;
    }

    // Format toggle pills
    const fmtPill = (k, lbl) => `<button type="button" class="pp-cho-fmt-btn${_choFmt === k ? ' is-active' : ''}" data-fmt="${k}">${lbl}</button>`;
    const fmtBar = `<div class="pp-cho-fmt-bar">
      ${fmtPill('12', tr(CHO_LABELS.fmt12))}
      ${fmtPill('24', tr(CHO_LABELS.fmt24))}
      ${fmtPill('24p', tr(CHO_LABELS.fmt24p))}
    </div>`;

    // Location label (read from #m-loc / #m-status if available, fallback empty)
    const locEl = document.getElementById('m-loc-name');
    const locText = locEl && locEl.textContent.trim() ? locEl.textContent.trim() : '';

    // Per-Choghadiya about cards (7)
    const periodOrder = ['Udveg','Char','Labh','Amrit','Kaal','Shubh','Rog'];
    const periodDescHtml = periodOrder.map(k => {
      const meta = NAMES.choghadiya[k];
      const q = meta.q;
      return `<div class="pp-cho-about-period pp-cho-about-period-${q}">
        <h4 class="pp-cho-about-period-name">
          <span class="pp-cho-about-dot pp-cho-row-${q}"></span>
          ${nameTr('choghadiya', k)} ${tr(CHO_LABELS.heroTitle).split(' ').slice(-1)[0] || 'Choghadiya'}
        </h4>
        <p>${tr(CHO_LABELS.perDescriptions[k])}</p>
      </div>`;
    }).join('');

    root.innerHTML = `
      <section class="pp-cho2-hero">
        <div class="pp-cho2-hero-band">
          <div class="pp-cho2-hero-side pp-cho2-hero-loc">${locText || ''}</div>
          <div class="pp-cho2-hero-center">
            <div class="pp-cho2-hero-title">${tr(CHO_LABELS.heroTitle)}</div>
            ${activeName ? `<div class="pp-cho2-hero-active">${activeName} - ${activeQ}</div>` : ''}
            ${activeTime ? `<div class="pp-cho2-hero-active-time">${activeTime}</div>` : ''}
          </div>
          <div class="pp-cho2-hero-side pp-cho2-hero-date">
            <div class="pp-cho2-hero-day">${dayNum}</div>
            <div class="pp-cho2-hero-month">${mLong} ${yearNum}</div>
            <div class="pp-cho2-hero-weekday">${weekdayName}</div>
          </div>
        </div>
      </section>

      ${fmtBar}

      <div class="pp-cho-strip">${stripHtml}</div>

      <div class="pp-cho-daynav">
        <span class="pp-cho-daynav-loc">${locText || ''}</span>
        <span class="pp-cho-daynav-date">${pad2(dayNum)}/${pad2(date.getMonth()+1)}/${yearNum}</span>
        <button type="button" class="pp-cho-daynav-btn" data-nav="prev">‹ ${tr(CHO_LABELS.prevDay)}</button>
        <button type="button" class="pp-cho-daynav-btn pp-cho-daynav-today" data-nav="today">${tr(CHO_LABELS.today)}</button>
        <button type="button" class="pp-cho-daynav-btn" data-nav="next">${tr(CHO_LABELS.nextDay)} ›</button>
      </div>

      <div class="pp-cho2-subhead">${mLong} ${dayNum}, ${yearNum}, ${weekdayName}</div>

      <section class="muhurta-card pp-cho-tables-card">
        <div class="pp-cho-tables">
          <div class="pp-cho-col">
            <div class="pp-cho-col-head pp-cho-col-head-day">
              <span class="pp-cho-col-icon">☀</span>
              <span class="pp-cho-col-title">${tr(CHO_LABELS.dayTitle)}</span>
              <span class="pp-cho-col-sub">${fmtTimeCho(sunrise, sunrise)}</span>
            </div>
            <div class="pp-cho-rows">${dayHtml}</div>
          </div>
          <div class="pp-cho-col">
            <div class="pp-cho-col-head pp-cho-col-head-night">
              <span class="pp-cho-col-icon">☾</span>
              <span class="pp-cho-col-title">${tr(CHO_LABELS.nightTitle)}</span>
              <span class="pp-cho-col-sub">${fmtTimeCho(sunset, sunrise)}</span>
            </div>
            <div class="pp-cho-rows">${nightHtml}</div>
          </div>
        </div>
      </section>

      <p class="pp-cho-notes">${tr(CHO_LABELS.notesLine1)}</p>

      <div class="pp-cho-legend">
        <span class="pp-cho-legend-item"><span class="pp-cho-legend-swatch pp-cho-row-good"></span>${tr(CHO_LABELS.auspicious)}</span>
        <span class="pp-cho-legend-item"><span class="pp-cho-legend-swatch pp-cho-row-bad"></span>${tr(CHO_LABELS.inauspicious)}</span>
        <span class="pp-cho-legend-item"><span class="pp-cho-legend-swatch pp-cho-row-neutral"></span>${tr(CHO_LABELS.normal)}</span>
      </div>

      <section class="pp-cho2-about">
        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.aboutTitle)}</h3>
        <p>${tr(CHO_LABELS.aboutP1)}</p>
        <p>${tr(CHO_LABELS.aboutP2)}</p>

        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.vvTitle)}</h3>
        <p>${tr(CHO_LABELS.vvP)}</p>

        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.whyTitle)}</h3>
        <p>${tr(CHO_LABELS.whyP)}</p>

        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.rkOverlapTitle)}</h3>
        <p>${tr(CHO_LABELS.rkOverlapP)}</p>

        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.vvOverlapTitle)}</h3>
        <p>${tr(CHO_LABELS.vvOverlapP)}</p>

        <h3 class="pp-cho2-about-h">${tr(CHO_LABELS.markTitle)}</h3>
        <p>${tr(CHO_LABELS.markP)}</p>

        <div class="pp-cho-period-grid">${periodDescHtml}</div>
      </section>
    `;

    // Wire up format toggle, day strip, and day navigation
    root.querySelectorAll('.pp-cho-fmt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        _choFmt = btn.getAttribute('data-fmt');
        renderChoghadiya(root);
      });
    });
    function applyDateChange(target) {
      const dEl = document.getElementById('m-date');
      if (dEl) {
        dEl.value = target.getFullYear() + '-' + pad2(target.getMonth() + 1) + '-' + pad2(target.getDate());
        // Dispatch change so the sun-times listener refetches for the new date.
        // fetchSunTimes will call renderBody() once data is ready.
        dEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      // Render immediately so the layout updates even if the location is
      // unavailable and no fetch is triggered. If a fetch is in flight, the
      // page will re-render again with fresh sun times shortly.
      renderChoghadiya(root);
    }
    root.querySelectorAll('.pp-cho-strip-day').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = parseInt(btn.getAttribute('data-day'), 10);
        applyDateChange(new Date(yearNum, date.getMonth(), d));
      });
    });
    root.querySelectorAll('.pp-cho-daynav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nav = btn.getAttribute('data-nav');
        let target;
        if (nav === 'today') target = new Date();
        else if (nav === 'prev') target = new Date(date.getTime() - 86400000);
        else target = new Date(date.getTime() + 86400000);
        applyDateChange(target);
      });
    });
  }

  function renderGowri(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const nextDawn = new Date(sunrise.getTime() + 24*60*60*1000);
    const dayPeriods = buildPeriods(sunrise, sunset, 8);
    const nightPeriods = buildPeriods(sunset, nextDawn, 8);

    root.innerHTML = `
      <div class="muhurta-grid">
        <section class="muhurta-card muhurta-half">
          <h2>${tr(I18N.ui.dayPeriods)} <span class="pill">${I18N.ui.weekday[currentLang()][wd]}</span></h2>
          ${periodTable(dayPeriods, GOWRI_DAY[wd], 'gowri')}
        </section>
        <section class="muhurta-card muhurta-half">
          <h2>${tr(I18N.ui.nightPeriods)}</h2>
          ${periodTable(nightPeriods, GOWRI_NIGHT[wd], 'gowri')}
        </section>
      </div>
    `;
  }

  function renderHora(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const lang = currentLang();
    const ui = I18N.ui;

    const startPlanet = HORA_DAY[wd];
    const idx = HORA_SEQ.indexOf(startPlanet);

    // Day Hora: 12 horas from sunrise to sunset (variable length).
    const dayHoraLen = (sunset - sunrise) / 12;
    // Night Hora: 12 horas from sunset to next sunrise.
    const nextSunrise = new Date(sunrise.getTime() + 24 * 60 * 60 * 1000);
    const nightHoraLen = (nextSunrise - sunset) / 12;

    function buildTbl(startTime, horaLen, startIdx) {
      let cur = new Date(startTime);
      let html = `<table class="muhurta-table pp-hora-table"><thead><tr>
        <th>#</th><th>${tr(ui.name)}</th><th>${tr(ui.time)}</th><th>${tr(ui.quality)}</th>
      </tr></thead><tbody>`;
      for (let i = 0; i < 12; i++) {
        const planet = HORA_SEQ[(startIdx + i) % 7];
        const meta = NAMES.hora[planet];
        const pl = HORA_PLANETS[planet];
        const start = new Date(cur);
        const end = new Date(cur.getTime() + horaLen);
        const cls = nowInRange(start, end) ? 'now' : '';
        html += `<tr class="${cls}" data-planet="${planet}">
          <td>${i + 1}</td>
          <td class="name">
            <div class="pp-hora-cell">
              <span class="pp-hora-dot" data-planet="${planet}"
                    style="--pp-hora-c:${pl.color};--pp-hora-cd:${pl.dark}">${pl.sym}</span>
              <div class="pp-hora-meta">
                <div class="pp-hora-name">${nameTr('hora', planet)}</div>
                <div class="pp-hora-note">${meta.note || ''}</div>
              </div>
            </div>
          </td>
          <td class="time">${rangeFmt(start, end)}</td>
          <td><span class="qbadge ${qualityClass(meta.q)}">${qualityLabel(meta.q)}</span></td>
        </tr>`;
        cur = end;
      }
      html += '</tbody></table>';
      return html;
    }

    const dayHtml = buildTbl(sunrise, dayHoraLen, idx);
    // Night sequence continues: after 12 day horas, next planet is HORA_SEQ[(idx+12)%7].
    const nightStartIdx = (idx + 12) % 7;
    const nightHtml = buildTbl(sunset, nightHoraLen, nightStartIdx);

    const dayHoraLbl = tr({ en:'Day Hora', hi:'दिन की होरा', te:'పగటి హోర', ta:'பகல் ஹோரை', bn:'দিনের হোরা', gu:'દિવસ હોરા', mr:'दिवस होरा', kn:'ಹಗಲು ಹೋರಾ', ml:'പകൽ ഹോര', pa:'ਦਿਨ ਹੋਰਾ', or:'ଦିନ ହୋରା' });
    const nightHoraLbl = tr({ en:'Night Hora', hi:'रात्रि की होरा', te:'రాత్రి హోర', ta:'இரவு ஹோரை', bn:'রাতের হোরা', gu:'રાત્રિ હોરા', mr:'रात्र होरा', kn:'ರಾತ್ರಿ ಹೋರಾ', ml:'രാത്രി ഹോര', pa:'ਰਾਤ ਹੋਰਾ', or:'ରାତ୍ରି ହୋରା' });
    const lordOfDayLbl = tr({ en:'Lord of the Day', hi:'दिन के स्वामी', te:'దిన అధిపతి', ta:'இன்றைய ஆட்சியாளர்', bn:'আজকের অধিপতি', gu:'આજનો અધિપતિ', mr:'आजचा अधिपती', kn:'ದಿನದ ಅಧಿಪತಿ', ml:'ദിന അധിപതി', pa:'ਅੱਜ ਦਾ ਅਧਿਪਤੀ', or:'ଦିନର ଅଧିପତି' });
    const wdName = I18N.ui.weekday[lang][wd];
    const lordMeta = HORA_PLANETS[startPlanet];
    const lordName = nameTr('hora', startPlanet);
    const lordNote = NAMES.hora[startPlanet].note || '';

    root.innerHTML = `
      <div class="muhurta-grid pp-hora-grid">
        <section class="muhurta-card pp-hora-lord">
          <div class="pp-hora-lord-inner">
            <div class="pp-hora-lord-badge"
                 style="--pp-hora-c:${lordMeta.color};--pp-hora-cd:${lordMeta.dark}">
              <span class="pp-hora-lord-sym">${lordMeta.sym}</span>
            </div>
            <div class="pp-hora-lord-text">
              <div class="pp-hora-lord-label">${lordOfDayLbl} · ${wdName}</div>
              <div class="pp-hora-lord-name">${lordName}</div>
              <div class="pp-hora-lord-note">${lordNote}</div>
            </div>
          </div>
        </section>
        <section class="muhurta-card muhurta-half pp-hora-section pp-hora-day">
          <h2><span class="pp-hora-icon">🌅</span>${dayHoraLbl}</h2>
          ${dayHtml}
        </section>
        <section class="muhurta-card muhurta-half pp-hora-section pp-hora-night">
          <h2><span class="pp-hora-icon">🌙</span>${nightHoraLbl}</h2>
          ${nightHtml}
        </section>
      </div>
    `;
  }

  function renderInauspicious(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const ui = I18N.ui;
    const lang = currentLang();
    const dayParts = buildPeriods(sunrise, sunset, 8);
    const rahu = dayParts[RAHU_PART[wd] - 1];
    const yama = dayParts[YAMAGANDA_PART[wd] - 1];
    const gulika = dayParts[GULIKA_PART[wd] - 1];

    // Abhijit muhurat: middle muhurat of the day (~24 min around solar noon).
    const noon = new Date((sunrise.getTime() + sunset.getTime()) / 2);
    const muhuratLen = (sunset - sunrise) / 15;
    const abhStart = new Date(noon.getTime() - muhuratLen / 2);
    const abhEnd   = new Date(noon.getTime() + muhuratLen / 2);

    function row(label, p, q) {
      return `<tr><td class="name">${label}</td><td class="time">${rangeFmt(p.start, p.end)}</td>
        <td><span class="qbadge ${qualityClass(q)}">${qualityLabel(q)}</span></td></tr>`;
    }

    root.innerHTML = `<div class="muhurta-grid">
      <section class="muhurta-card">
        <h2>${tr(I18N.pageTitles['rahu-kalam'])} <span class="pill">${I18N.ui.weekday[lang][wd]}</span></h2>
        <table class="muhurta-table">
          <thead><tr><th>${tr(ui.name)}</th><th>${tr(ui.time)}</th><th>${tr(ui.quality)}</th></tr></thead>
          <tbody>
            ${row(tr(ui.rahuKalam), rahu, 'bad')}
            ${row(tr(ui.yamaganda), yama, 'bad')}
            ${row(tr(ui.gulika), gulika, 'bad')}
            ${row(tr(ui.abhijit), { start: abhStart, end: abhEnd }, 'good')}
          </tbody>
        </table>
      </section>
    </div>`;
  }

  // ====================================================================
  // Rahu Kalam — drikpanchang-style hero / weekly chart / about layout
  // ====================================================================
  const RK_LABELS = {
    heroTitle:    { en:'Rahu Kaal Timing', hi:'राहु काल समय', te:'రాహు కాలం సమయం', ta:'ராகு கால நேரம்', bn:'রাহু কাল সময়', gu:'રાહુ કાલ સમય', mr:'राहू काळ वेळ', kn:'ರಾಹು ಕಾಲ ಸಮಯ', ml:'രാഹു കാലം സമയം', pa:'ਰਾਹੂ ਕਾਲ ਸਮਾਂ', or:'ରାହୁ କାଳ ସମୟ' },
    duration:     { en:'Duration', hi:'अवधि', te:'వ్యవధి', ta:'காலஅளவு', bn:'সময়কাল', gu:'સમયગાળો', mr:'कालावधी', kn:'ಅವಧಿ', ml:'കാലദൈർഘ്യം', pa:'ਮਿਆਦ', or:'ଅବଧି' },
    hour:         { en:'Hour', hi:'घंटा', te:'గంట', ta:'மணி', bn:'ঘণ্টা', gu:'કલાક', mr:'तास', kn:'ಗಂಟೆ', ml:'മണിക്കൂർ', pa:'ਘੰਟਾ', or:'ଘଣ୍ଟା' },
    hours:        { en:'Hours', hi:'घंटे', te:'గంటలు', ta:'மணி', bn:'ঘণ্টা', gu:'કલાક', mr:'तास', kn:'ಗಂಟೆಗಳು', ml:'മണിക്കൂറുകൾ', pa:'ਘੰਟੇ', or:'ଘଣ୍ଟା' },
    mins:         { en:'Mins', hi:'मिनट', te:'నిమిషాలు', ta:'நிமிடம்', bn:'মিনিট', gu:'મિનિટ', mr:'मिनिटे', kn:'ನಿಮಿಷಗಳು', ml:'മിനിറ്റ്', pa:'ਮਿੰਟ', or:'ମିନିଟ୍' },
    statusActive: { en:'Active Now', hi:'अभी सक्रिय', te:'ఇప్పుడు సక్రియం', ta:'இப்போது இயங்குகிறது', bn:'এখন সক্রিয়', gu:'હાલ સક્રિય', mr:'आता सक्रिय', kn:'ಈಗ ಸಕ್ರಿಯ', ml:'ഇപ്പോൾ സജീവം', pa:'ਹੁਣ ਚੱਲ ਰਿਹਾ', or:'ବର୍ତ୍ତମାନ ସକ୍ରିୟ' },
    statusPending:{ en:'Pending', hi:'आगामी', te:'రాబోతుంది', ta:'வரவிருக்கிறது', bn:'আসন্ন', gu:'આવનાર', mr:'आगामी', kn:'ಬರಲಿರುವ', ml:'വരാനിരിക്കുന്നു', pa:'ਆਉਣ ਵਾਲਾ', or:'ଆସୁଛି' },
    statusEnded:  { en:'Ended', hi:'समाप्त', te:'ముగిసింది', ta:'முடிந்தது', bn:'শেষ', gu:'સમાપ્ત', mr:'संपले', kn:'ಮುಗಿದಿದೆ', ml:'അവസാനിച്ചു', pa:'ਖਤਮ', or:'ସମାପ୍ତ' },
    startsIn:     { en:'Starts in', hi:'इतने में शुरू', te:'ప్రారంభం అవుతుంది', ta:'தொடங்கும்', bn:'শুরু হবে', gu:'શરૂ થશે', mr:'सुरू होईल', kn:'ಆರಂಭವಾಗುತ್ತದೆ', ml:'തുടങ്ങും', pa:'ਸ਼ੁਰੂ ਹੋਵੇਗਾ', or:'ଆରମ୍ଭ ହେବ' },
    endsIn:       { en:'Ends in', hi:'इतने में समाप्त', te:'ముగుస్తుంది', ta:'முடியும்', bn:'শেষ হবে', gu:'સમાપ્ત થશે', mr:'संपेल', kn:'ಮುಗಿಯುತ್ತದೆ', ml:'അവസാനിക്കും', pa:'ਖਤਮ ਹੋਵੇਗਾ', or:'ସମାପ୍ତ ହେବ' },
    endedAgo:     { en:'Ended', hi:'समाप्त हुआ', te:'ముగిసింది', ta:'முடிந்தது', bn:'শেষ হয়েছে', gu:'સમાપ્ત', mr:'संपले', kn:'ಮುಗಿದಿದೆ', ml:'അവസാനിച്ചു', pa:'ਖਤਮ', or:'ସମାପ୍ତ' },
    ago:          { en:'ago', hi:'पहले', te:'క్రితం', ta:'முன்', bn:'আগে', gu:'પહેલા', mr:'पूर्वी', kn:'ಹಿಂದೆ', ml:'മുമ്പ്', pa:'ਪਹਿਲਾਂ', or:'ପୂର୍ବେ' },
    weekChartTitle:{ en:'Rahu Kaal — Weekly Chart', hi:'राहु काल — साप्ताहिक चार्ट', te:'రాహు కాలం — వారపు చార్ట్', ta:'ராகு காலம் — வாராந்திர விளக்கப்படம்', bn:'রাহু কাল — সাপ্তাহিক চার্ট', gu:'રાહુ કાલ — સાપ્તાહિક ચાર્ટ', mr:'राहू काळ — साप्ताहिक तक्ता', kn:'ರಾಹು ಕಾಲ — ಸಾಪ್ತಾಹಿಕ ಚಾರ್ಟ್', ml:'രാഹു കാലം — സാപ്താഹിക ചാർട്ട്', pa:'ਰਾਹੂ ਕਾਲ — ਹਫ਼ਤਾਵਾਰੀ ਚਾਰਟ', or:'ରାହୁ କାଳ — ସାପ୍ତାହିକ ଚାର୍ଟ' },
    weekChartNote:{ en:'Approximate timings for each weekday based on today\u2019s sunrise & sunset.', hi:'आज के सूर्योदय व सूर्यास्त के अनुसार प्रत्येक वार के अनुमानित समय।', te:'నేటి సూర్యోదయం & సూర్యాస్తమయం ఆధారంగా ప్రతి వారం యొక్క ఉజ్జాయింపు సమయాలు.', ta:'இன்றைய சூரிய உதயம் & அஸ்தமனத்தை அடிப்படையாகக் கொண்டு ஒவ்வொரு கிழமைக்கும் தோராயமான நேரங்கள்.', bn:'আজকের সূর্যোদয় ও সূর্যাস্তের ভিত্তিতে প্রতিটি দিনের আনুমানিক সময়।', gu:'આજના સૂર્યોદય & સૂર્યાસ્તના આધારે દરેક વારના આશરે સમય.', mr:'आजच्या सूर्योदय व सूर्यास्ताच्या आधारे प्रत्येक वाराचे अंदाजे वेळ.', kn:'ಇಂದಿನ ಸೂರ್ಯೋದಯ & ಸೂರ್ಯಾಸ್ತಮಾನವನ್ನು ಆಧರಿಸಿ ಪ್ರತಿ ವಾರದ ಅಂದಾಜು ಸಮಯ.', ml:'ഇന്നത്തെ സൂര്യോദയം & സൂര്യാസ്തമയം അടിസ്ഥാനമാക്കി ഓരോ ദിവസത്തെയും ഏകദേശ സമയം.', pa:'ਅੱਜ ਦੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੇ ਛਿਪਣ ਅਨੁਸਾਰ ਹਰ ਵਾਰ ਦੇ ਲਗਭਗ ਸਮੇਂ.', or:'ଆଜିର ସୂର୍ଯ୍ୟୋଦୟ ଓ ସୂର୍ଯ୍ୟାସ୍ତ ଆଧାରରେ ପ୍ରତ୍ୟେକ ବାରର ଆନୁମାନିକ ସମୟ।' },
    otherInauspicious:{ en:'Other Inauspicious Periods Today', hi:'आज के अन्य अशुभ काल', te:'నేటి ఇతర అశుభ కాలాలు', ta:'இன்றைய மற்ற அசுப காலங்கள்', bn:'আজকের অন্যান্য অশুভ সময়', gu:'આજના અન્ય અશુભ કાળ', mr:'आजचे इतर अशुभ काळ', kn:'ಇಂದಿನ ಇತರ ಅಶುಭ ಕಾಲಗಳು', ml:'ഇന്നത്തെ മറ്റ് അശുഭ കാലങ്ങൾ', pa:'ਅੱਜ ਦੇ ਹੋਰ ਅਸ਼ੁਭ ਸਮੇਂ', or:'ଆଜିର ଅନ୍ୟ ଅଶୁଭ କାଳ' },
    auspiciousBalance:{ en:'Auspicious Counterbalance', hi:'शुभ संतुलन', te:'శుభ సమతుల్యత', ta:'நற்காலம்', bn:'শুভ ভারসাম্য', gu:'શુભ સંતુલન', mr:'शुभ संतुलन', kn:'ಶುಭ ಸಮತೋಲನ', ml:'ശുഭ സന്തുലനം', pa:'ਸ਼ੁਭ ਸੰਤੁਲਨ', or:'ଶୁଭ ସନ୍ତୁଳନ' },
    period:       { en:'Period', hi:'काल', te:'కాలం', ta:'காலம்', bn:'সময়', gu:'કાળ', mr:'काळ', kn:'ಕಾಲ', ml:'കാലം', pa:'ਸਮਾਂ', or:'କାଳ' },
    aboutTitle:   { en:'About Rahu Kaal', hi:'राहु काल के बारे में', te:'రాహు కాలం గురించి', ta:'ராகு காலம் பற்றி', bn:'রাহু কাল সম্পর্কে', gu:'રાહુ કાલ વિશે', mr:'राहू काळाविषयी', kn:'ರಾಹು ಕಾಲದ ಬಗ್ಗೆ', ml:'രാഹു കാലത്തെപ്പറ്റി', pa:'ਰਾਹੂ ਕਾਲ ਬਾਰੇ', or:'ରାହୁ କାଳ ବିଷୟରେ' },
    locationNote: { en:'Timings shown for the date / sunrise / sunset above. Adjust them in the controls to see Rahu Kaal for any location.', hi:'ऊपर दिए गए दिनांक / सूर्योदय / सूर्यास्त के अनुसार समय। किसी भी स्थान के लिए राहु काल देखने हेतु नियंत्रण बदलें।', te:'పైన ఇచ్చిన తేదీ / సూర్యోదయం / సూర్యాస్తమయం ప్రకారం సమయాలు. ఏ ప్రదేశానికైనా రాహు కాలాన్ని చూడడానికి నియంత్రణలను సర్దుబాటు చేయండి.', ta:'மேலே உள்ள தேதி / சூரிய உதயம் / அஸ்தமனத்தின் அடிப்படையில் நேரங்கள். எந்த இடத்திற்கும் ராகு காலத்தைக் காண கட்டுப்பாடுகளை சரிசெய்யுங்கள்.', bn:'উপরের তারিখ / সূর্যোদয় / সূর্যাস্ত অনুযায়ী সময়। যেকোনো স্থানের জন্য রাহু কাল দেখতে নিয়ন্ত্রণগুলি সমন্বয় করুন।', gu:'ઉપરના તારીખ / સૂર્યોદય / સૂર્યાસ્ત મુજબ સમય. કોઈપણ સ્થાન માટે રાહુ કાલ જોવા નિયંત્રણો બદલો.', mr:'वरील दिनांक / सूर्योदय / सूर्यास्तानुसार वेळ. कोणत्याही स्थानासाठी राहू काळ पाहण्यासाठी नियंत्रणे समायोजित करा.', kn:'ಮೇಲಿನ ದಿನಾಂಕ / ಸೂರ್ಯೋದಯ / ಸೂರ್ಯಾಸ್ತದ ಪ್ರಕಾರ ಸಮಯ. ಯಾವುದೇ ಸ್ಥಳಕ್ಕೆ ರಾಹು ಕಾಲ ನೋಡಲು ನಿಯಂತ್ರಣಗಳನ್ನು ಸರಿಹೊಂದಿಸಿ.', ml:'മുകളിൽ നൽകിയ തീയതി / സൂര്യോദയം / സൂര്യാസ്തമയം അനുസരിച്ച് സമയം. ഏത് സ്ഥലത്തിനും രാഹു കാലം കാണാൻ നിയന്ത്രണങ്ങൾ ക്രമീകരിക്കുക.', pa:'ਉੱਪਰ ਦਿੱਤੀ ਤਾਰੀਖ਼ / ਸੂਰਜ ਚੜ੍ਹਨ / ਛਿਪਣ ਅਨੁਸਾਰ ਸਮੇਂ। ਕਿਸੇ ਵੀ ਥਾਂ ਲਈ ਰਾਹੂ ਕਾਲ ਵੇਖਣ ਲਈ ਕੰਟਰੋਲ ਬਦਲੋ।', or:'ଉପର ଦିଆଯାଇଥିବା ତାରିଖ / ସୂର୍ଯ୍ୟୋଦୟ / ସୂର୍ଯ୍ୟାସ୍ତ ଅନୁଯାୟୀ ସମୟ। ଯେକୌଣସି ସ୍ଥାନ ପାଇଁ ରାହୁ କାଳ ଦେଖିବାକୁ ନିୟନ୍ତ୍ରଣ ସଜାଡ଼ନ୍ତୁ।' },
    aboutP1:      { en:'According to Vedic astrology, Rahu is an inauspicious shadow planet. The time under the influence of Rahu should be avoided for any auspicious work. Performing puja, hawan or yagya during this period is interfered with by Rahu, and desired results may not be achieved.', hi:'वैदिक ज्योतिष के अनुसार राहु एक अशुभ छाया ग्रह है। राहु के प्रभाव वाले समय में किसी भी शुभ कार्य से बचना चाहिए। इस अवधि में पूजा, हवन या यज्ञ में राहु बाधा डालता है और इच्छित फल नहीं मिल पाते।', te:'వేద జ్యోతిష్యం ప్రకారం రాహువు ఒక అశుభ ఛాయా గ్రహం. రాహు ప్రభావం ఉన్న సమయంలో ఏ శుభ కార్యాన్ని చేయకూడదు. ఈ సమయంలో పూజ, హోమం, యజ్ఞాలకు రాహువు ఆటంకం కలిగిస్తాడు మరియు కోరుకున్న ఫలితాలు రావు.', ta:'வேத ஜோதிடப்படி ராகு ஒரு அசுப நிழல் கிரகம். ராகுவின் ஆதிக்கத்திலுள்ள நேரத்தில் எந்தவொரு சுபகாரியத்திற்கும் தவிர்க்கப்பட வேண்டும். இந்த காலத்தில் பூஜை, ஹோமம் அல்லது யாகம் ராகுவால் தடைப்படும், விரும்பிய பலன் கிடைக்காது.', bn:'বৈদিক জ্যোতিষ অনুযায়ী রাহু একটি অশুভ ছায়া গ্রহ। রাহুর প্রভাবাধীন সময়ে কোনো শুভ কাজ এড়ানো উচিত। এই সময়ে পূজা, হবন বা যজ্ঞে রাহু বাধা সৃষ্টি করে এবং কাঙ্ক্ষিত ফল পাওয়া যায় না।', gu:'વૈદિક જ્યોતિષ અનુસાર રાહુ એક અશુભ છાયા ગ્રહ છે. રાહુના પ્રભાવ હેઠળ સમયમાં કોઈપણ શુભ કાર્ય ટાળવું જોઈએ. આ સમય દરમિયાન પૂજા, હવન કે યજ્ઞમાં રાહુ અવરોધ ઉભો કરે છે અને ઇચ્છિત ફળ મળતા નથી.', mr:'वैदिक ज्योतिषानुसार राहू हा एक अशुभ छाया ग्रह आहे. राहूच्या प्रभावाखालील वेळेत कोणतेही शुभ कार्य टाळावे. या काळात पूजा, हवन किंवा यज्ञात राहू अडथळा निर्माण करतो व इच्छित फल मिळत नाही.', kn:'ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯದ ಪ್ರಕಾರ ರಾಹು ಒಂದು ಅಶುಭ ಛಾಯಾ ಗ್ರಹ. ರಾಹುವಿನ ಪ್ರಭಾವದ ಸಮಯದಲ್ಲಿ ಯಾವುದೇ ಶುಭ ಕಾರ್ಯವನ್ನು ತಪ್ಪಿಸಬೇಕು. ಈ ಸಮಯದಲ್ಲಿ ಪೂಜೆ, ಹೋಮ ಅಥವಾ ಯಜ್ಞಕ್ಕೆ ರಾಹು ಅಡ್ಡಿಪಡಿಸುತ್ತಾನೆ ಮತ್ತು ಬಯಸಿದ ಫಲಿತಾಂಶಗಳು ಸಿಗುವುದಿಲ್ಲ.', ml:'വേദ ജ്യോതിഷ പ്രകാരം രാഹു ഒരു അശുഭ ഛായാ ഗ്രഹമാണ്. രാഹുവിന്റെ സ്വാധീനത്തിലുള്ള സമയത്ത് ഏതൊരു ശുഭ കാര്യവും ഒഴിവാക്കണം. ഈ സമയത്ത് പൂജ, ഹോമം അല്ലെങ്കിൽ യാഗത്തെ രാഹു തടസ്സപ്പെടുത്തുകയും ആഗ്രഹിച്ച ഫലങ്ങൾ ലഭിക്കാതിരിക്കുകയും ചെയ്യും.', pa:'ਵੈਦਿਕ ਜੋਤਿਸ਼ ਅਨੁਸਾਰ ਰਾਹੂ ਇੱਕ ਅਸ਼ੁਭ ਛਾਯਾ ਗ੍ਰਹਿ ਹੈ। ਰਾਹੂ ਦੇ ਪ੍ਰਭਾਵ ਅਧੀਨ ਸਮੇਂ ਵਿੱਚ ਕੋਈ ਵੀ ਸ਼ੁਭ ਕਾਰਜ ਟਾਲਣਾ ਚਾਹੀਦਾ ਹੈ। ਇਸ ਸਮੇਂ ਪੂਜਾ, ਹਵਨ ਜਾਂ ਯੱਗ ਵਿੱਚ ਰਾਹੂ ਰੁਕਾਵਟ ਪਾਉਂਦਾ ਹੈ ਅਤੇ ਚਾਹੇ ਨਤੀਜੇ ਨਹੀਂ ਮਿਲਦੇ।', or:'ବୈଦିକ ଜ୍ୟୋତିଷ ଅନୁଯାୟୀ ରାହୁ ଏକ ଅଶୁଭ ଛାୟା ଗ୍ରହ। ରାହୁର ପ୍ରଭାବାଧୀନ ସମୟରେ କୌଣସି ଶୁଭ କାର୍ଯ୍ୟ ଏଡ଼ାଇବା ଉଚିତ। ଏହି ସମୟରେ ପୂଜା, ହବନ ବା ଯଜ୍ଞରେ ରାହୁ ବାଧା ସୃଷ୍ଟି କରେ ଓ ଇଚ୍ଛିତ ଫଳ ମିଳେ ନାହିଁ।' },
    aboutP2:      { en:'Auspicious activities like marriage, engagement, Griha Pravesh, purchase of stocks, gold, home, vehicle and starting a new business or trade are best avoided during Rahu Kaal. Rahu Kaal is considered only for undertaking new work — already-started work can continue.', hi:'विवाह, सगाई, गृह प्रवेश, शेयर/स्वर्ण/घर/वाहन की खरीद और नया व्यवसाय अथवा व्यापार शुरू करने जैसे शुभ कार्य राहु काल में टालने चाहिए। राहु काल केवल नया कार्य प्रारंभ करने हेतु देखा जाता है — पहले से चल रहा कार्य जारी रखा जा सकता है।', te:'వివాహం, నిశ్చితార్థం, గృహ ప్రవేశం, స్టాక్/బంగారం/ఇల్లు/వాహనం కొనుగోలు మరియు కొత్త వ్యాపారం లేదా వాణిజ్యం ప్రారంభించడం వంటి శుభ కార్యాలను రాహు కాలంలో తప్పక నివారించాలి. రాహు కాలాన్ని కేవలం కొత్త పని ప్రారంభించడానికి మాత్రమే పరిగణిస్తారు — ఇప్పటికే ప్రారంభమైన పని కొనసాగవచ్చు.', ta:'திருமணம், நிச்சயதார்த்தம், கிரஹ பிரவேசம், பங்கு/தங்கம்/வீடு/வாகனம் வாங்குதல் மற்றும் புதிய வணிகம் தொடங்குதல் போன்ற சுப கார்யங்களை ராகு காலத்தில் தவிர்க்கவும். ராகு காலம் புதிய பணி தொடங்க மட்டுமே கருதப்படும் — ஏற்கனவே தொடங்கப்பட்ட பணி தொடரலாம்.', bn:'বিবাহ, বাগদান, গৃহ প্রবেশ, স্টক/স্বর্ণ/বাড়ি/গাড়ি কেনা এবং নতুন ব্যবসা বা বাণিজ্য শুরু করার মতো শুভ কাজ রাহু কালে এড়ানো উচিত। রাহু কাল কেবল নতুন কাজ শুরুর জন্য বিবেচ্য — চলমান কাজ চালু রাখা যায়।', gu:'લગ્ન, સગાઈ, ગૃહ પ્રવેશ, શેર/સોનું/ઘર/વાહન ખરીદી અને નવો વેપાર શરૂ કરવા જેવા શુભ કાર્યો રાહુ કાલમાં ટાળવા જોઈએ. રાહુ કાલ માત્ર નવું કામ શરૂ કરવા માટે જ ગણાય છે — ચાલુ કામ ચાલુ રાખી શકાય.', mr:'विवाह, साखरपुडा, गृह प्रवेश, शेअर/सोने/घर/वाहन खरेदी आणि नवीन व्यवसाय सुरू करणे यांसारखी शुभ कामे राहू काळात टाळावीत. राहू काळ केवळ नवीन कामासाठी विचारात घेतला जातो — चालू असलेले काम सुरू ठेवता येते.', kn:'ಮದುವೆ, ನಿಶ್ಚಿತಾರ್ಥ, ಗೃಹ ಪ್ರವೇಶ, ಷೇರು/ಚಿನ್ನ/ಮನೆ/ವಾಹನ ಖರೀದಿ ಮತ್ತು ಹೊಸ ವ್ಯಾಪಾರ ಪ್ರಾರಂಭಿಸುವಂತಹ ಶುಭ ಕಾರ್ಯಗಳನ್ನು ರಾಹು ಕಾಲದಲ್ಲಿ ತಪ್ಪಿಸಬೇಕು. ರಾಹು ಕಾಲವನ್ನು ಹೊಸ ಕೆಲಸ ಪ್ರಾರಂಭಿಸಲು ಮಾತ್ರ ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ — ಈಗಾಗಲೇ ಪ್ರಾರಂಭವಾದ ಕೆಲಸ ಮುಂದುವರಿಸಬಹುದು.', ml:'വിവാഹം, വാഗ്ദാനം, ഗൃഹ പ്രവേശം, ഓഹരി/സ്വർണ്ണം/വീട്/വാഹനം വാങ്ങൽ, പുതിയ ബിസിനസ് ആരംഭിക്കൽ എന്നീ ശുഭ കാര്യങ്ങൾ രാഹു കാലത്ത് ഒഴിവാക്കണം. രാഹു കാലം പുതിയ ജോലി തുടങ്ങാൻ മാത്രമേ പരിഗണിക്കൂ — ഇതിനകം ആരംഭിച്ച ജോലി തുടരാം.', pa:'ਵਿਆਹ, ਮੰਗਣੀ, ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼, ਸਟਾਕ/ਸੋਨਾ/ਘਰ/ਵਾਹਨ ਖਰੀਦਣਾ ਅਤੇ ਨਵਾਂ ਕਾਰੋਬਾਰ ਸ਼ੁਰੂ ਕਰਨ ਵਰਗੇ ਸ਼ੁਭ ਕਾਰਜ ਰਾਹੂ ਕਾਲ ਵਿੱਚ ਟਾਲਣੇ ਚਾਹੀਦੇ ਹਨ। ਰਾਹੂ ਕਾਲ ਸਿਰਫ਼ ਨਵਾਂ ਕੰਮ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਵਿਚਾਰਿਆ ਜਾਂਦਾ ਹੈ — ਪਹਿਲਾਂ ਤੋਂ ਚੱਲ ਰਿਹਾ ਕੰਮ ਜਾਰੀ ਰੱਖਿਆ ਜਾ ਸਕਦਾ ਹੈ।', or:'ବିବାହ, ବାଗ୍ଦାନ, ଗୃହ ପ୍ରବେଶ, ଷେୟାର/ସୁନା/ଘର/ଯାନ କିଣିବା ଏବଂ ନୂତନ ବ୍ୟବସାୟ ଆରମ୍ଭ କରିବା ପରି ଶୁଭ କାର୍ଯ୍ୟ ରାହୁ କାଳରେ ଏଡ଼ାଇବା ଉଚିତ୍। ରାହୁ କାଳ କେବଳ ନୂତନ କାର୍ଯ୍ୟ ପାଇଁ ବିଚାର କରାଯାଏ — ପୂର୍ବରୁ ଆରମ୍ଭ ହୋଇଥିବା କାର୍ଯ୍ୟ ଚାଲୁ ରଖାଯାଇପାରେ।' },
    aboutP3:      { en:'Rahu Kaal lasts approximately one and a half hours every day. It is one of eight equal segments between sunrise and sunset. Timings differ by location and date because sunrise and sunset shift throughout the year.', hi:'राहु काल प्रतिदिन लगभग डेढ़ घंटे का होता है। यह सूर्योदय से सूर्यास्त तक के आठ बराबर भागों में से एक है। स्थान और तिथि के अनुसार समय भिन्न होता है क्योंकि सूर्योदय और सूर्यास्त वर्ष भर बदलते रहते हैं।', te:'రాహు కాలం ప్రతిరోజు సుమారు ఒకటిన్నర గంట ఉంటుంది. ఇది సూర్యోదయం నుండి సూర్యాస్తమయం వరకు ఎనిమిది సమాన భాగాలలో ఒకటి. సంవత్సరమంతా సూర్యోదయం, సూర్యాస్తమయం మారుతుండడంతో ప్రదేశం, తేదీ ప్రకారం సమయం మారుతుంది.', ta:'ராகு காலம் ஒவ்வொரு நாளும் சுமார் ஒன்றரை மணி நேரம். இது சூரிய உதயத்திலிருந்து அஸ்தமனம் வரையான எட்டு சம பாகங்களில் ஒன்று. ஆண்டு முழுவதும் சூரிய உதய அஸ்தமனம் மாறுவதால் இடம் மற்றும் தேதிக்கேற்ப நேரம் மாறுபடும்.', bn:'রাহু কাল প্রতিদিন প্রায় দেড় ঘণ্টা স্থায়ী হয়। এটি সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত আটটি সমান অংশের একটি। সূর্যোদয় ও সূর্যাস্ত বছরভর পরিবর্তিত হওয়ায় স্থান ও তারিখ অনুযায়ী সময় ভিন্ন হয়।', gu:'રાહુ કાલ રોજ આશરે દોઢ કલાક ચાલે છે. તે સૂર્યોદયથી સૂર્યાસ્ત સુધીના આઠ સમાન ભાગો પૈકી એક છે. વર્ષભર સૂર્યોદય-સૂર્યાસ્ત બદલાતા હોવાથી સ્થાન અને તારીખ પ્રમાણે સમય બદલાય છે.', mr:'राहू काळ दररोज सुमारे दीड तास असतो. तो सूर्योदय ते सूर्यास्त यामधील आठ समान भागांपैकी एक आहे. वर्षभर सूर्योदय व सूर्यास्त बदलत असल्याने स्थान व तारखेनुसार वेळ बदलते.', kn:'ರಾಹು ಕಾಲ ಪ್ರತಿದಿನ ಸುಮಾರು ಒಂದೂವರೆ ಗಂಟೆ ಇರುತ್ತದೆ. ಇದು ಸೂರ್ಯೋದಯದಿಂದ ಸೂರ್ಯಾಸ್ತದವರೆಗಿನ ಎಂಟು ಸಮಾನ ಭಾಗಗಳಲ್ಲಿ ಒಂದು. ವರ್ಷವಿಡೀ ಸೂರ್ಯೋದಯ ಮತ್ತು ಸೂರ್ಯಾಸ್ತ ಬದಲಾಗುವುದರಿಂದ ಸ್ಥಳ ಮತ್ತು ದಿನಾಂಕಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಸಮಯ ಬದಲಾಗುತ್ತದೆ.', ml:'രാഹു കാലം ഓരോ ദിവസവും ഏകദേശം ഒന്നര മണിക്കൂർ നീണ്ടുനിൽക്കുന്നു. ഇത് സൂര്യോദയം മുതൽ സൂര്യാസ്തമയം വരെയുള്ള എട്ട് തുല്യ ഭാഗങ്ങളിൽ ഒന്നാണ്. വർഷം മുഴുവനും സൂര്യോദയ-സൂര്യാസ്തമയങ്ങൾ മാറുന്നതിനാൽ സ്ഥലവും തീയതിയും അനുസരിച്ച് സമയം മാറുന്നു.', pa:'ਰਾਹੂ ਕਾਲ ਹਰ ਰੋਜ਼ ਲਗਭਗ ਡੇਢ ਘੰਟਾ ਚੱਲਦਾ ਹੈ। ਇਹ ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਛਿਪਣ ਤੱਕ ਦੇ ਅੱਠ ਬਰਾਬਰ ਹਿੱਸਿਆਂ ਵਿੱਚੋਂ ਇੱਕ ਹੈ। ਸਾਲ ਭਰ ਸੂਰਜ ਚੜ੍ਹਨ-ਛਿਪਣ ਬਦਲਦੇ ਹਨ ਇਸ ਲਈ ਥਾਂ ਅਤੇ ਤਾਰੀਖ਼ ਅਨੁਸਾਰ ਸਮਾਂ ਵੱਖਰਾ ਹੁੰਦਾ ਹੈ।', or:'ରାହୁ କାଳ ପ୍ରତିଦିନ ପ୍ରାୟ ଦେଢ଼ ଘଣ୍ଟା ରହିଥାଏ। ଏହା ସୂର୍ଯ୍ୟୋଦୟରୁ ସୂର୍ଯ୍ୟାସ୍ତ ପର୍ଯ୍ୟନ୍ତର ଆଠ ସମାନ ଭାଗ ମଧ୍ୟରୁ ଗୋଟିଏ। ବର୍ଷଯାକ ସୂର୍ଯ୍ୟୋଦୟ ଓ ସୂର୍ଯ୍ୟାସ୍ତ ବଦଳୁଥିବାରୁ ସ୍ଥାନ ଓ ତାରିଖ ଅନୁଯାୟୀ ସମୟ ଭିନ୍ନ ହୁଏ।' },
    patternTitle: { en:'Day-of-Week Pattern', hi:'वार के अनुसार पैटर्न', te:'వారం వారీ నమూనా', ta:'வாரக்கிழமை முறை', bn:'বার অনুযায়ী প্যাটার্ন', gu:'વાર પ્રમાણે પેટર્ન', mr:'वारानुसार नमुना', kn:'ವಾರದ ಮಾದರಿ', ml:'വാര പാറ്റേൺ', pa:'ਵਾਰ ਅਨੁਸਾਰ ਪੈਟਰਨ', or:'ବାର ଅନୁସାରେ ପ୍ୟାଟର୍ନ' },
    patternIntro: { en:'After sunrise the day is divided into eight equal periods. The first period is always free of Rahu. Rahu Kaal falls on a different period each weekday:', hi:'सूर्योदय के पश्चात दिन को आठ बराबर भागों में बाँटा जाता है। पहला भाग सदैव राहु से मुक्त होता है। प्रत्येक वार पर राहु काल अलग-अलग भाग में आता है:', te:'సూర్యోదయం తర్వాత పగటిని ఎనిమిది సమాన భాగాలుగా విభజిస్తారు. మొదటి భాగం ఎప్పుడూ రాహు ముక్తంగా ఉంటుంది. ప్రతి వారంలో రాహు కాలం వేర్వేరు భాగంలో వస్తుంది:', ta:'சூரிய உதயத்திற்குப் பின்னர் பகல் எட்டு சம பாகங்களாகப் பிரிக்கப்படுகிறது. முதல் பாகம் எப்போதும் ராகுவிலிருந்து விடுபட்டது. ஒவ்வொரு வாரத்திலும் ராகு காலம் வேறு பாகத்தில் வரும்:', bn:'সূর্যোদয়ের পর দিনকে আটটি সমান ভাগে ভাগ করা হয়। প্রথম ভাগ সর্বদাই রাহুমুক্ত। প্রতিটি বারে রাহু কাল ভিন্ন ভাগে পড়ে:', gu:'સૂર્યોદય પછી દિવસને આઠ સમાન ભાગોમાં વહેંચવામાં આવે છે. પહેલો ભાગ હંમેશા રાહુથી મુક્ત હોય છે. દરેક વારે રાહુ કાલ અલગ ભાગમાં આવે છે:', mr:'सूर्योदयानंतर दिवस आठ समान भागांत विभागला जातो. पहिला भाग नेहमी राहूमुक्त असतो. प्रत्येक वारी राहू काळ वेगळ्या भागात येतो:', kn:'ಸೂರ್ಯೋದಯದ ನಂತರ ಹಗಲನ್ನು ಎಂಟು ಸಮಾನ ಭಾಗಗಳಾಗಿ ವಿಂಗಡಿಸಲಾಗುತ್ತದೆ. ಮೊದಲ ಭಾಗ ಯಾವಾಗಲೂ ರಾಹುವಿನಿಂದ ಮುಕ್ತ. ಪ್ರತಿ ವಾರದಲ್ಲಿ ರಾಹು ಕಾಲ ಬೇರೆ ಭಾಗದಲ್ಲಿ ಬರುತ್ತದೆ:', ml:'സൂര്യോദയത്തിനു ശേഷം പകലിനെ എട്ട് തുല്യ ഭാഗങ്ങളായി വിഭജിക്കുന്നു. ആദ്യ ഭാഗം എപ്പോഴും രാഹു മുക്തമാണ്. ഓരോ ദിവസവും രാഹു കാലം വ്യത്യസ്ത ഭാഗത്തു വരുന്നു:', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਬਾਅਦ ਦਿਨ ਨੂੰ ਅੱਠ ਬਰਾਬਰ ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡਿਆ ਜਾਂਦਾ ਹੈ। ਪਹਿਲਾ ਹਿੱਸਾ ਹਮੇਸ਼ਾ ਰਾਹੂ ਮੁਕਤ ਹੁੰਦਾ ਹੈ। ਹਰ ਵਾਰ ਰਾਹੂ ਕਾਲ ਵੱਖਰੇ ਹਿੱਸੇ ਵਿੱਚ ਆਉਂਦਾ ਹੈ:', or:'ସୂର୍ଯ୍ୟୋଦୟ ପରେ ଦିନକୁ ଆଠ ସମାନ ଭାଗରେ ବିଭକ୍ତ କରାଯାଏ। ପ୍ରଥମ ଭାଗ ସର୍ବଦା ରାହୁ ମୁକ୍ତ। ପ୍ରତ୍ୟେକ ବାରରେ ରାହୁ କାଳ ଭିନ୍ନ ଭାଗରେ ପଡ଼େ:' },
    ordinal2:     { en:'2nd', hi:'दूसरे', te:'2వ', ta:'2வது', bn:'2য়', gu:'2જા', mr:'2रा', kn:'2ನೇ', ml:'2-ാം', pa:'2ਜਾ', or:'2ୟ' },
    ordinal3:     { en:'3rd', hi:'तीसरे', te:'3వ', ta:'3வது', bn:'3য়', gu:'3જા', mr:'3रा', kn:'3ನೇ', ml:'3-ാം', pa:'3ਜਾ', or:'3ୟ' },
    ordinal4:     { en:'4th', hi:'चौथे', te:'4వ', ta:'4வது', bn:'4র্থ', gu:'4થા', mr:'4था', kn:'4ನೇ', ml:'4-ാം', pa:'4ਥਾ', or:'4ର୍ଥ' },
    ordinal5:     { en:'5th', hi:'पाँचवें', te:'5వ', ta:'5வது', bn:'5ম', gu:'5મા', mr:'5वा', kn:'5ನೇ', ml:'5-ാം', pa:'5ਵਾਂ', or:'5ମ' },
    ordinal6:     { en:'6th', hi:'छठे', te:'6వ', ta:'6வது', bn:'6ষ্ঠ', gu:'6ઠા', mr:'6वा', kn:'6ನೇ', ml:'6-ാം', pa:'6ਵਾਂ', or:'6ଷ୍ଠ' },
    ordinal7:     { en:'7th', hi:'सातवें', te:'7వ', ta:'7வது', bn:'7ম', gu:'7મા', mr:'7वा', kn:'7ನೇ', ml:'7-ാം', pa:'7ਵਾਂ', or:'7ମ' },
    ordinal8:     { en:'8th', hi:'आठवें', te:'8వ', ta:'8வது', bn:'8ম', gu:'8મા', mr:'8वा', kn:'8ನೇ', ml:'8-ാം', pa:'8ਵਾਂ', or:'8ମ' },
    onWeekday:    { en:'on', hi:'पर', te:'రోజున', ta:'அன்று', bn:'এ', gu:'ના રોજ', mr:'ला', kn:'ರಂದು', ml:'ദിവസം', pa:'ਨੂੰ', or:'ଦିନ' },
    periodWord:   { en:'period', hi:'भाग', te:'భాగంలో', ta:'பாகத்தில்', bn:'অংশ', gu:'ભાગે', mr:'भागात', kn:'ಭಾಗದಲ್ಲಿ', ml:'ഭാഗത്ത്', pa:'ਹਿੱਸੇ ਵਿੱਚ', or:'ଭାଗରେ' },
    todayBadge:   { en:'Today', hi:'आज', te:'నేడు', ta:'இன்று', bn:'আজ', gu:'આજે', mr:'आज', kn:'ಇಂದು', ml:'ഇന്ന്', pa:'ਅੱਜ', or:'ଆଜି' },
  };

  const RK_MONTH_LONG = {
    en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    hi: ['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],
    te: ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జూలై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'],
    ta: ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'],
    bn: ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
    gu: ['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઑગસ્ટ','સપ્ટેમ્બર','ઑક્ટોબર','નવેમ્બર','ડિસેમ્બર'],
    mr: ['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'],
    kn: ['ಜನವರಿ','ಫೆಬ್ರವರಿ','ಮಾರ್ಚ್','ಏಪ್ರಿಲ್','ಮೇ','ಜೂನ್','ಜುಲೈ','ಆಗಸ್ಟ್','ಸೆಪ್ಟೆಂಬರ್','ಅಕ್ಟೋಬರ್','ನವೆಂಬರ್','ಡಿಸೆಂಬರ್'],
    ml: ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'],
    pa: ['ਜਨਵਰੀ','ਫ਼ਰਵਰੀ','ਮਾਰਚ','ਅਪ੍ਰੈਲ','ਮਈ','ਜੂਨ','ਜੁਲਾਈ','ਅਗਸਤ','ਸਤੰਬਰ','ਅਕਤੂਬਰ','ਨਵੰਬਰ','ਦਸੰਬਰ'],
    or: ['ଜାନୁଆରୀ','ଫେବୃଆରୀ','ମାର୍ଚ୍ଚ','ଏପ୍ରିଲ','ମେ','ଜୁନ','ଜୁଲାଇ','ଅଗଷ୍ଟ','ସେପ୍ଟେମ୍ବର','ଅକ୍ଟୋବର','ନଭେମ୍ବର','ଡିସେମ୍ବର'],
  };

  function rkFmtLongDate(date, lang) {
    const months = RK_MONTH_LONG[lang] || RK_MONTH_LONG.en;
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }

  function rkFmtDuration(ms, lang) {
    const totalMin = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const hourLbl = h === 1 ? tr(RK_LABELS.hour) : tr(RK_LABELS.hours);
    const minLbl = tr(RK_LABELS.mins);
    if (h <= 0) return `${m} ${minLbl}`;
    return `${String(h).padStart(2,'0')} ${hourLbl} ${String(m).padStart(2,'0')} ${minLbl}`;
  }

  function renderRahuKalam(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const lang = currentLang();
    const ui = I18N.ui;
    const dayParts = buildPeriods(sunrise, sunset, 8);

    const rahuIdx  = RAHU_PART[wd] - 1;
    const rahu     = dayParts[rahuIdx];
    const yama     = dayParts[YAMAGANDA_PART[wd] - 1];
    const gulika   = dayParts[GULIKA_PART[wd] - 1];

    // Abhijit muhurat: middle muhurat of the day (~24 min around solar noon).
    const noon = new Date((sunrise.getTime() + sunset.getTime()) / 2);
    const muhuratLen = (sunset - sunrise) / 15;
    const abhStart = new Date(noon.getTime() - muhuratLen / 2);
    const abhEnd   = new Date(noon.getTime() + muhuratLen / 2);

    const now = new Date();
    let statusKey, statusClass, statusDetail;
    if (now < rahu.start) {
      statusKey = 'statusPending';
      statusClass = 'pp-rk-status-pending';
      statusDetail = `${tr(RK_LABELS.startsIn)} ${rkFmtDuration(rahu.start - now, lang)}`;
    } else if (now >= rahu.start && now < rahu.end) {
      statusKey = 'statusActive';
      statusClass = 'pp-rk-status-active';
      statusDetail = `${tr(RK_LABELS.endsIn)} ${rkFmtDuration(rahu.end - now, lang)}`;
    } else {
      statusKey = 'statusEnded';
      statusClass = 'pp-rk-status-ended';
      statusDetail = `${rkFmtDuration(now - rahu.end, lang)} ${tr(RK_LABELS.ago)}`;
    }

    const longDate = rkFmtLongDate(date, lang);
    const weekdayName = I18N.ui.weekday[lang][wd];

    // Weekly chart: compute Rahu period for each weekday using today's sunrise/sunset
    const weekHtml = [0,1,2,3,4,5,6].map(d => {
      const idx = RAHU_PART[d] - 1;
      const period = dayParts[idx];
      const isToday = d === wd;
      const ord = tr(RK_LABELS['ordinal' + (idx + 1)]);
      return `<div class="pp-rk-week-card${isToday ? ' is-today' : ''}">
        <div class="pp-rk-week-day">${I18N.ui.weekday[lang][d]}${isToday ? ` <span class="pp-rk-today-mini">${tr(RK_LABELS.todayBadge)}</span>` : ''}</div>
        <div class="pp-rk-week-time">${rangeFmt(period.start, period.end)}</div>
        <div class="pp-rk-week-period">${ord} ${tr(RK_LABELS.periodWord)}</div>
      </div>`;
    }).join('');

    // Day-of-week pattern list (canonical order from drikpanchang)
    const patternRows = [
      { wdIdx: 1, partIdx: 2 }, // Monday → 2nd
      { wdIdx: 6, partIdx: 3 }, // Saturday → 3rd
      { wdIdx: 5, partIdx: 4 }, // Friday → 4th
      { wdIdx: 3, partIdx: 5 }, // Wednesday → 5th
      { wdIdx: 4, partIdx: 6 }, // Thursday → 6th
      { wdIdx: 2, partIdx: 7 }, // Tuesday → 7th
      { wdIdx: 0, partIdx: 8 }, // Sunday → 8th
    ];
    const patternHtml = patternRows.map(r => {
      const isToday = r.wdIdx === wd;
      return `<li class="pp-rk-pattern-item${isToday ? ' is-today' : ''}">
        <span class="pp-rk-pattern-day">${I18N.ui.weekday[lang][r.wdIdx]}</span>
        <span class="pp-rk-pattern-arrow">→</span>
        <span class="pp-rk-pattern-period">${tr(RK_LABELS['ordinal' + r.partIdx])} ${tr(RK_LABELS.periodWord)}</span>
      </li>`;
    }).join('');

    function inausCard(label, period, qclass) {
      return `<div class="pp-gp-mu-card pp-rk-secondary-card">
        <div class="pp-gp-mu-head pp-rk-mu-head-${qclass}">
          <div class="pp-gp-mu-head-left">
            <span class="pp-gp-mu-kalash">${qclass === 'good' ? '🪔' : '⏳'}</span>
            <span>${label}</span>
          </div>
          <div class="pp-gp-mu-head-right">
            <div class="pp-gp-mu-head-date">${rangeFmt(period.start, period.end)}</div>
            <div class="pp-gp-mu-head-day">${rkFmtDuration(period.end - period.start, lang)}</div>
          </div>
        </div>
      </div>`;
    }

    root.innerHTML = `
      <section class="muhurta-card pp-gp-hero-card pp-rk-hero">
        <div class="pp-rk-hero-status ${statusClass}">${tr(RK_LABELS[statusKey])}</div>
        <h2 class="pp-rk-hero-title">${tr(RK_LABELS.heroTitle)}</h2>
        <div class="pp-rk-hero-time">${rangeFmt(rahu.start, rahu.end)}</div>
        <div class="pp-rk-hero-meta">${weekdayName}, ${longDate}</div>
        <div class="pp-rk-hero-stats">
          <div class="pp-rk-hero-stat">
            <div class="pp-rk-hero-stat-label">${tr(RK_LABELS.duration)}</div>
            <div class="pp-rk-hero-stat-value">${rkFmtDuration(rahu.end - rahu.start, lang)}</div>
          </div>
          <div class="pp-rk-hero-stat">
            <div class="pp-rk-hero-stat-label">${tr(RK_LABELS.period)}</div>
            <div class="pp-rk-hero-stat-value">${tr(RK_LABELS['ordinal' + (rahuIdx + 1)])} / 8</div>
          </div>
          <div class="pp-rk-hero-stat">
            <div class="pp-rk-hero-stat-label">${tr(ui.sunrise)} → ${tr(ui.sunset)}</div>
            <div class="pp-rk-hero-stat-value">${rangeFmt(sunrise, sunset)}</div>
          </div>
        </div>
        <div class="pp-rk-hero-detail">${statusDetail}</div>
      </section>

      <p class="pp-gp-loc-note">${tr(RK_LABELS.locationNote)}</p>

      <section class="pp-gp-mu-section">
        <h3 class="pp-gp-mu-sec-title">${tr(RK_LABELS.weekChartTitle)}</h3>
        <p class="pp-rk-week-note">${tr(RK_LABELS.weekChartNote)}</p>
        <div class="pp-rk-week-grid">${weekHtml}</div>
      </section>

      <section class="pp-gp-mu-section">
        <h3 class="pp-gp-mu-sec-title">${tr(RK_LABELS.otherInauspicious)}</h3>
        <div class="pp-gp-mu-list pp-rk-secondary-list">
          ${inausCard(tr(ui.yamaganda), yama, 'bad')}
          ${inausCard(tr(ui.gulika), gulika, 'bad')}
        </div>
      </section>

      <section class="pp-gp-mu-section">
        <h3 class="pp-gp-mu-sec-title">${tr(RK_LABELS.auspiciousBalance)}</h3>
        <div class="pp-gp-mu-list pp-rk-secondary-list">
          ${inausCard(tr(ui.abhijit), { start: abhStart, end: abhEnd }, 'good')}
        </div>
      </section>

      <section class="pp-gp-mu-section pp-rk-about-section">
        <h3 class="pp-gp-mu-sec-title">${tr(RK_LABELS.aboutTitle)}</h3>
        <div class="pp-rk-about-content">
          <p>${tr(RK_LABELS.aboutP1)}</p>
          <p>${tr(RK_LABELS.aboutP2)}</p>
          <p>${tr(RK_LABELS.aboutP3)}</p>
          <h4 class="pp-rk-pattern-title">${tr(RK_LABELS.patternTitle)}</h4>
          <p>${tr(RK_LABELS.patternIntro)}</p>
          <ul class="pp-rk-pattern-list">${patternHtml}</ul>
        </div>
      </section>
    `;
  }

  function renderJain(root) {
    const { sunrise, sunset } = getInputs();
    const ui = I18N.ui;
    const nextSunrise = new Date(sunrise.getTime() + 24 * 60 * 60 * 1000);
    const sunriseLbl = tr(ui.sunrise);
    const sunsetLbl = tr(ui.sunset);

    function rowsDay() {
      let h = '';
      JAIN_VOWS_DAY.forEach((v, i) => {
        const end = v.minutes >= 1440
          ? nextSunrise
          : new Date(sunrise.getTime() + v.minutes * 60 * 1000);
        const endLbl = v.minutes >= 1440 ? sunriseLbl : fmtTime(end);
        const cls = nowInRange(sunrise, end) ? 'now' : '';
        h += `<tr class="${cls}">
          <td>${i + 1}</td>
          <td class="name">
            <div class="pp-jain-name">${tr(v.name)}</div>
            <div class="pp-jain-desc">${tr(v.desc)}</div>
          </td>
          <td class="time">${sunriseLbl} → ${endLbl}</td>
        </tr>`;
      });
      return h;
    }

    function rowsNight() {
      let h = '';
      JAIN_VOWS_NIGHT.forEach((v, i) => {
        const end = v.minutes > 0
          ? new Date(sunset.getTime() + v.minutes * 60 * 1000)
          : nextSunrise;
        const endLbl = v.minutes > 0 ? fmtTime(end) : sunriseLbl;
        const cls = nowInRange(sunset, end) ? 'now' : '';
        h += `<tr class="${cls}">
          <td>${i + 1}</td>
          <td class="name">
            <div class="pp-jain-name">${tr(v.name)}</div>
            <div class="pp-jain-desc">${tr(v.desc)}</div>
          </td>
          <td class="time">${sunsetLbl} → ${endLbl}</td>
        </tr>`;
      });
      return h;
    }

    const sunriseTitle = tr({ en:'Sunrise Pachchakkhaan', hi:'सूर्योदय पच्चक्खाण', te:'సూర్యోదయ పచ్చక్ఖాణ', ta:'சூரிய உதய பச்சக்காண்', bn:'সূর্যোদয় পচ্চক্ষাণ', gu:'સૂર્યોદય પચ્ચક્ખાણ', mr:'सूर्योदय पच्चक्खाण', kn:'ಸೂರ್ಯೋದಯ ಪಚ್ಚಕ್ಖಾಣ', ml:'സൂര്യോദയ പച്ചക്ഖാൺ', pa:'ਸੂਰਜ ਚੜ੍ਹਨ ਪਚਕਖਾਣ', or:'ସୂର୍ଯ୍ୟୋଦୟ ପଚ୍ଚକ୍ଖାଣ' });
    const sunsetTitle  = tr({ en:'Sunset Pachchakkhaan',  hi:'सूर्यास्त पच्चक्खाण', te:'సూర్యాస్తమయ పచ్చక్ఖాణ', ta:'சூரிய அஸ்தமன பச்சக்காண்', bn:'সূর্যাস্ত পচ্চক্ষাণ', gu:'સૂર્યાસ્ત પચ્ચક્ખાણ', mr:'सूर्यास्त पच्चक्खाण', kn:'ಸೂರ್ಯಾಸ್ತ ಪಚ್ಚಕ್ಖಾಣ', ml:'സൂര്യാസ്തമയ പച്ചക്ഖാൺ', pa:'ਸੂਰਜ ਛਿਪਣ ਪਚਕਖਾਣ', or:'ସୂର୍ଯ୍ୟାସ୍ତ ପଚ୍ଚକ୍ଖାଣ' });

    const intro = tr({
      en: 'Pachchakkhaan are time-bound vows of fasting and abstinence taken in the Jain tradition. Sunrise vows begin at sunrise and span part of the day; Sunset vows begin at sunset and extend into the night, restricting food, water, sweets and medicine to varying degrees.',
      hi: 'पच्चक्खाण जैन परंपरा में लिए जाने वाले समय-बद्ध व्रत हैं। सूर्योदय व्रत सूर्योदय से प्रारम्भ होकर दिन के किसी अंश तक चलते हैं; सूर्यास्त व्रत सूर्यास्त से आरम्भ होकर रात्रि भर चलते हैं, जिनमें अन्न, जल, मिठाई एवं औषधि का त्याग विभिन्न मात्रा में होता है।',
      te: 'పచ్చక్ఖాణ అనేవి జైన సంప్రదాయంలోని సమయ-బద్ధ వ్రతాలు. సూర్యోదయ వ్రతాలు సూర్యోదయం నుండి ఆరంభం; సూర్యాస్తమయ వ్రతాలు సూర్యాస్తమయం నుండి రాత్రి వరకు ఉంటాయి.',
      ta: 'பச்சக்காண் என்பவை ஜைன மரபில் உள்ள நேர-நிர்ணய நோன்புகள். சூரிய உதய நோன்புகள் உதயத்திலிருந்து; சூரிய அஸ்தமன நோன்புகள் அஸ்தமனத்திலிருந்து இரவு வரை நீள்கின்றன.',
      bn: 'পচ্চক্ষাণ হল জৈন ঐতিহ্যে নেওয়া সময়বদ্ধ ব্রত। সূর্যোদয় ব্রত সূর্যোদয় থেকে; সূর্যাস্ত ব্রত সূর্যাস্ত থেকে রাত পর্যন্ত চলে।',
      gu: 'પચ્ચક્ખાણ એ જૈન પરંપરાના સમય-બદ્ધ વ્રતો છે. સૂર્યોદય વ્રતો સૂર્યોદયથી શરૂ થાય છે; સૂર્યાસ્ત વ્રતો સૂર્યાસ્તથી રાત્રિ સુધી ચાલે છે, જેમાં અન્ન, જળ, મીઠાઈ અને ઔષધનો ત્યાગ વિવિધ માત્રામાં થાય છે.',
      mr: 'पच्चक्खाण म्हणजे जैन परंपरेतील वेळ-बद्ध व्रत. सूर्योदय व्रत सूर्योदयापासून; सूर्यास्त व्रत सूर्यास्तापासून रात्रीपर्यंत चालतात.',
      kn: 'ಪಚ್ಚಕ್ಖಾಣ ಎಂಬುವು ಜೈನ ಸಂಪ್ರದಾಯದ ಸಮಯ-ಬದ್ಧ ವ್ರತಗಳು. ಸೂರ್ಯೋದಯ ವ್ರತಗಳು ಸೂರ್ಯೋದಯದಿಂದ; ಸೂರ್ಯಾಸ್ತ ವ್ರತಗಳು ಸೂರ್ಯಾಸ್ತದಿಂದ ರಾತ್ರಿಯವರೆಗೆ ನಡೆಯುತ್ತವೆ.',
      ml: 'പച്ചക്ഖാൺ എന്നത് ജൈന പാരമ്പര്യത്തിലെ സമയ-ബദ്ധ വ്രതങ്ങളാണ്. സൂര്യോദയ വ്രതങ്ങൾ സൂര്യോദയം മുതൽ; സൂര്യാസ്തമയ വ്രതങ്ങൾ സൂര്യാസ്തമയം മുതൽ രാത്രി വരെ നീളുന്നു.',
      pa: 'ਪਚਕਖਾਣ ਜੈਨ ਪਰੰਪਰਾ ਦੇ ਸਮੇਂ-ਬੱਧ ਵਰਤ ਹਨ। ਸੂਰਜ ਚੜ੍ਹਨ ਵਾਲੇ ਵਰਤ ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ; ਸੂਰਜ ਛਿਪਣ ਵਾਲੇ ਵਰਤ ਸੂਰਜ ਛਿਪਣ ਤੋਂ ਰਾਤ ਤੱਕ ਚਲਦੇ ਹਨ।',
      or: 'ପଚ୍ଚକ୍ଖାଣ ଜୈନ ପରମ୍ପରାର ସମୟ-ବଦ୍ଧ ବ୍ରତ। ସୂର୍ଯ୍ୟୋଦୟ ବ୍ରତ ସୂର୍ଯ୍ୟୋଦୟରୁ; ସୂର୍ଯ୍ୟାସ୍ତ ବ୍ରତ ସୂର୍ଯ୍ୟାସ୍ତରୁ ରାତି ପର୍ଯ୍ୟନ୍ତ ଚାଲେ।'
    });

    root.innerHTML = `
      <div class="muhurta-grid pp-jain-grid">
        <section class="muhurta-card pp-jain-intro-card">
          <p class="pp-jain-intro">${intro}</p>
        </section>
        <section class="muhurta-card muhurta-half pp-jain-section pp-jain-day">
          <h2><span class="pp-jain-icon">🌅</span>${sunriseTitle}</h2>
          <table class="muhurta-table pp-jain-table">
            <thead><tr><th>#</th><th>${tr(ui.name)}</th><th>${tr(ui.time)}</th></tr></thead>
            <tbody>${rowsDay()}</tbody>
          </table>
        </section>
        <section class="muhurta-card muhurta-half pp-jain-section pp-jain-night">
          <h2><span class="pp-jain-icon">🌇</span>${sunsetTitle}</h2>
          <table class="muhurta-table pp-jain-table">
            <thead><tr><th>#</th><th>${tr(ui.name)}</th><th>${tr(ui.time)}</th></tr></thead>
            <tbody>${rowsNight()}</tbody>
          </table>
        </section>
      </div>
    `;
  }

  function renderPanchaka(root) {
    const lang = currentLang();
    const ui = I18N.ui;
    const wdNames = ui.weekday[lang];

    const naks = [
      { name:{ en:'Dhanishta (latter half)', hi:'धनिष्ठा (उत्तरार्ध)', te:'ధనిష్ఠ (ఉత్తర భాగం)', ta:'தனிஷ்டா (பின் பகுதி)', bn:'ধনিষ্ঠা (পশ্চিমার্ধ)', gu:'ધનિષ્ઠા (ઉત્તરાર્ધ)', mr:'धनिष्ठा (उत्तरार्ध)', kn:'ಧನಿಷ್ಠಾ (ಉತ್ತರಾರ್ಧ)', ml:'ധനിഷ്ഠ (ഉത്തരാർദ്ധം)', pa:'ਧਨਿਸ਼ਟਾ (ਪਿਛਲਾ ਅੱਧ)', or:'ଧନିଷ୍ଠା (ଉତ୍ତରାର୍ଧ)' }, range:'296°40′ – 300°', lord:'Mars' },
      { name:{ en:'Shatabhisha', hi:'शतभिषा', te:'శతభిష', ta:'சதயம்', bn:'শতভিষা', gu:'શતભિષા', mr:'शततारका', kn:'ಶತಭಿಷ', ml:'ചതയം', pa:'ਸ਼ਤਭਿਸ਼ਾ', or:'ଶତଭିଷା' }, range:'306°40′ – 320°', lord:'Rahu' },
      { name:{ en:'Purva Bhadrapada', hi:'पूर्व भाद्रपद', te:'పూర్వ భాద్రపద', ta:'பூரட்டாதி', bn:'পূর্ব ভাদ্রপদ', gu:'પૂર્વ ભાદ્રપદ', mr:'पूर्वा भाद्रपदा', kn:'ಪೂರ್ವ ಭಾದ್ರಪದ', ml:'പൂരുരുട്ടാതി', pa:'ਪੂਰਵ ਭਾਦਰਪਦ', or:'ପୂର୍ବ ଭାଦ୍ରପଦ' }, range:'320° – 333°20′', lord:'Jupiter' },
      { name:{ en:'Uttara Bhadrapada', hi:'उत्तर भाद्रपद', te:'ఉత్తర భాద్రపద', ta:'உத்தரட்டாதி', bn:'উত্তর ভাদ্রপদ', gu:'ઉત્તર ભાદ્રપદ', mr:'उत्तरा भाद्रपदा', kn:'ಉತ್ತರ ಭಾದ್ರಪದ', ml:'ഉത്രട്ടാതി', pa:'ਉੱਤਰ ਭਾਦਰਪਦ', or:'ଉତ୍ତର ଭାଦ୍ରପଦ' }, range:'333°20′ – 346°40′', lord:'Saturn' },
      { name:{ en:'Revati', hi:'रेवती', te:'రేవతి', ta:'ரேவதி', bn:'রেবতী', gu:'રેવતી', mr:'रेवती', kn:'ರೇವತಿ', ml:'രേവതി', pa:'ਰੇਵਤੀ', or:'ରେବତୀ' }, range:'346°40′ – 360°', lord:'Mercury' },
    ];

    const types = [
      { key:'Roga',   day:1, color:'#C62828',
        name:{ en:'Roga Panchak',  hi:'रोग पंचक',   gu:'રોગ પંચક',   mr:'रोग पंचक',   te:'రోగ పంచక',   ta:'ரோக பஞ்சக',   bn:'রোগ পঞ্চক',   kn:'ರೋಗ ಪಂಚಕ',   ml:'രോഗ പഞ്ചക',   pa:'ਰੋਗ ਪੰਚਕ',  or:'ରୋଗ ପଞ୍ଚକ' },
        effect:{ en:'May cause illness or health problems. Avoid medical procedures and surgeries during this period.', hi:'रोग एवं स्वास्थ्य समस्याओं की संभावना। चिकित्सा कार्य व शल्यक्रिया से बचें।', gu:'આરોગ્ય સંબંધી તકલીફો. વૈદકીય કાર્ય અને શસ્ત્રક્રિયા ટાળો.', mr:'आजारपण होण्याची शक्यता. वैद्यकीय कार्य व शस्त्रक्रिया टाळा.', te:'ఆరోగ్య సమస్యలు. వైద్య కార్యాలు, శస్త్రచికిత్సలు చేయవద్దు.', ta:'நோய் வரக்கூடும். மருத்துவ செயல்கள், அறுவை சிகிச்சை தவிர்க்க.', bn:'অসুস্থতার সম্ভাবনা। চিকিৎসা ও অস্ত্রোপচার এড়িয়ে চলুন।', kn:'ಅನಾರೋಗ್ಯದ ಸಂಭಾವನೆ. ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆ ತಪ್ಪಿಸಿ.', ml:'അസുഖം ഉണ്ടായേക്കാം. ചികിത്സയും ശസ്ത്രക്രിയയും ഒഴിവാക്കുക.', pa:'ਬਿਮਾਰੀ ਦੀ ਸੰਭਾਵਨਾ। ਡਾਕਟਰੀ ਕੰਮ ਅਤੇ ਸਰਜਰੀ ਟਾਲੋ।', or:'ଅସୁସ୍ଥତାର ସମ୍ଭାବନା। ଚିକିତ୍ସା ଓ ଶଲ୍ୟକ୍ରିୟା ଏଡ଼ାନ୍ତୁ।' } },
      { key:'Raja',   day:5, color:'#1F9D55',
        name:{ en:'Raja Panchak',  hi:'राज पंचक',   gu:'રાજ પંચક',   mr:'राज पंचक',   te:'రాజ పంచక',   ta:'ராஜ பஞ்சக',   bn:'রাজ পঞ্চক',   kn:'ರಾಜ ಪಂಚಕ',   ml:'രാജ പഞ്ചക',   pa:'ਰਾਜ ਪੰਚਕ',  or:'ରାଜ ପଞ୍ଚକ' },
        effect:{ en:'Generally favourable. Government work, official matters and policy decisions yield success.', hi:'सामान्यतः शुभ। राज्य कार्य, शासकीय कार्य व नीतिगत निर्णय लाभकारी।', gu:'સામાન્ય રીતે શુભ. સરકારી કાર્ય તથા નીતિગત નિર્ણય શુભ ફળ આપે છે.', mr:'सामान्यतः शुभ. राज्यकार्य व नीतिगत निर्णय लाभदायक.', te:'సాధారణంగా శుభం. ప్రభుత్వ కార్యాలు, నిర్ణయాలు ఫలవంతం.', ta:'பொதுவாக நல்லது. அரசாங்க வேலை, கொள்கை முடிவுகள் வெற்றி தரும்.', bn:'সাধারণত শুভ। সরকারি কাজ ও নীতিগত সিদ্ধান্ত সফল।', kn:'ಸಾಮಾನ್ಯವಾಗಿ ಶುಭ. ಸರ್ಕಾರಿ ಕಾರ್ಯಗಳು ಫಲಪ್ರದ.', ml:'പൊതുവെ ശുഭം. സർക്കാർ കാര്യങ്ങൾ വിജയിക്കും.', pa:'ਆਮ ਤੌਰ ਤੇ ਸ਼ੁਭ। ਸਰਕਾਰੀ ਕੰਮ ਸਫਲ ਹੁੰਦੇ ਹਨ।', or:'ସାଧାରଣତଃ ଶୁଭ। ସରକାରୀ କାର୍ଯ୍ୟ ଫଳପ୍ରଦ।' } },
      { key:'Agni',   day:2, color:'#E58A1E',
        name:{ en:'Agni Panchak',  hi:'अग्नि पंचक', gu:'અગ્નિ પંચક', mr:'अग्नि पंचक', te:'అగ్ని పంచక', ta:'அக்னி பஞ்சக', bn:'অগ্নি পঞ্চক', kn:'ಅಗ್ನಿ ಪಂಚಕ', ml:'അഗ്നി പഞ്ചക', pa:'ਅਗਨੀ ਪੰਚਕ', or:'ଅଗ୍ନି ପଞ୍ଚକ' },
        effect:{ en:'Risk of fire and accidents. Avoid yajna, kitchen renovation, gas/electrical work and weapon-related activity.', hi:'अग्नि एवं दुर्घटना का भय। हवन, चूल्हा-नवीनीकरण, गैस-विद्युत व शस्त्र-कार्य न करें।', gu:'આગ અને અકસ્માતનો ભય. હવન, રસોડા-સુધારણા, ગેસ-વીજળી કાર્ય ટાળો.', mr:'आग व अपघातांचा धोका. हवन, स्वयंपाकघर नूतनीकरण व विद्युत कार्य टाळा.', te:'అగ్ని, ప్రమాదాల భయం. యజ్ఞం, వంటగది మరమ్మతు, విద్యుత్ పని వద్దు.', ta:'நெருப்பு, விபத்து ஆபத்து. யாகம், சமையலறை வேலை, மின் வேலை தவிர்க்க.', bn:'আগুন ও দুর্ঘটনার ঝুঁকি। যজ্ঞ, রান্নাঘরের কাজ ও বিদ্যুৎ কাজ এড়ান।', kn:'ಬೆಂಕಿ, ಅಪಘಾತದ ಭಯ. ಯಜ್ಞ, ಅಡುಗೆಮನೆ ಕಾರ್ಯ ತಪ್ಪಿಸಿ.', ml:'അഗ്നി, അപകടഭയം. യജ്ഞം, അടുക്കള-വൈദ്യുത പണി ഒഴിവാക്കുക.', pa:'ਅੱਗ ਤੇ ਹਾਦਸੇ ਦਾ ਖ਼ਤਰਾ। ਹਵਨ, ਰਸੋਈ ਅਤੇ ਬਿਜਲੀ ਕੰਮ ਟਾਲੋ।', or:'ଅଗ୍ନି ଓ ଦୁର୍ଘଟଣାର ଭୟ। ହୋମ, ରୋଷେଇ ଓ ବିଦ୍ୟୁତ୍ କାର୍ଯ୍ୟ ଏଡ଼ାନ୍ତୁ।' } },
      { key:'Mrityu', day:0, color:'#7E22CE',
        name:{ en:'Mrityu Panchak', hi:'मृत्यु पंचक', gu:'મૃત્યુ પંચક', mr:'मृत्यु पंचक', te:'మృత్యు పంచక', ta:'மிருத்யு பஞ்சக', bn:'মৃত্যু পঞ্চক', kn:'ಮೃತ್ಯು ಪಂಚಕ', ml:'മൃത്യു പഞ്ചക', pa:'ਮ੍ਰਿਤਯੂ ਪੰਚਕ', or:'ମୃତ୍ୟୁ ପଞ୍ଚକ' },
        effect:{ en:'Most inauspicious. Avoid travel — especially towards south — major purchases and risky ventures.', hi:'अति अशुभ। यात्रा (विशेषतः दक्षिण), बड़ी खरीदारी व जोखिम भरे कार्य से बचें।', gu:'અતિ અશુભ. પ્રવાસ (ખાસ કરીને દક્ષિણ), મોટી ખરીદી અને જોખમી કાર્ય ટાળો.', mr:'अति अशुभ. प्रवास (विशेषतः दक्षिण), मोठ्या खरेदी व धोकादायक कार्य टाळा.', te:'అతి అశుభం. ప్రయాణం (ముఖ్యంగా దక్షిణం), పెద్ద కొనుగోళ్లు వద్దు.', ta:'மிக அசுபம். பயணம் (குறிப்பாக தெற்கு), பெரிய கொள்முதல் தவிர்க்க.', bn:'অত্যন্ত অশুভ। ভ্রমণ (বিশেষত দক্ষিণে), বড় কেনাকাটা এড়ান।', kn:'ಅತಿ ಅಶುಭ. ಪ್ರಯಾಣ (ವಿಶೇಷವಾಗಿ ದಕ್ಷಿಣ), ದೊಡ್ಡ ಖರೀದಿ ತಪ್ಪಿಸಿ.', ml:'അതി അശുഭം. യാത്ര (പ്രത്യേകിച്ച് തെക്ക്), വലിയ വാങ്ങലുകൾ ഒഴിവാക്കുക.', pa:'ਅਤਿ ਅਸ਼ੁਭ। ਯਾਤਰਾ (ਖਾਸਕਰ ਦੱਖਣ), ਵੱਡੀ ਖਰੀਦ ਟਾਲੋ।', or:'ଅତି ଅଶୁଭ। ଯାତ୍ରା (ବିଶେଷତଃ ଦକ୍ଷିଣ), ବଡ଼ କିଣିବା ଏଡ଼ାନ୍ତୁ।' } },
      { key:'Chora',  day:6, color:'#3E4B66',
        name:{ en:'Chora Panchak', hi:'चोर पंचक',   gu:'ચોર પંચક',   mr:'चोर पंचक',   te:'చోర పంచక',   ta:'சோர பஞ்சக',   bn:'চোর পঞ্চক',   kn:'ಚೋರ ಪಂಚಕ',   ml:'ചോര പഞ്ചക',   pa:'ਚੋਰ ਪੰਚਕ',  or:'ଚୋର ପଞ୍ଚକ' },
        effect:{ en:'Risk of theft and financial loss. Avoid storing valuables, large transactions and travel.', hi:'चोरी एवं आर्थिक हानि का भय। मूल्यवान वस्तु संचय, बड़े लेन-देन व यात्रा से बचें।', gu:'ચોરી અને નાણાકીય નુકસાનનો ભય. કિંમતી વસ્તુ સંગ્રહ, મોટા વ્યવહાર અને પ્રવાસ ટાળો.', mr:'चोरी व आर्थिक नुकसानीचा धोका. मौल्यवान वस्तू, मोठे व्यवहार व प्रवास टाळा.', te:'దొంగతనం, ఆర్థిక నష్టం. విలువైన వస్తువులు, పెద్ద లావాదేవీలు, ప్రయాణం వద్దు.', ta:'திருட்டு, பண இழப்பு ஆபத்து. மதிப்புள்ள பொருட்கள், பெரிய பரிவர்த்தனை, பயணம் தவிர்.', bn:'চুরি ও আর্থিক ক্ষতির ঝুঁকি। মূল্যবান বস্তু সংরক্ষণ, বড় লেনদেন ও ভ্রমণ এড়ান।', kn:'ಕಳ್ಳತನ, ಆರ್ಥಿಕ ನಷ್ಟದ ಭಯ. ಬೆಲೆಬಾಳುವ ವಸ್ತುಗಳು, ಪ್ರಯಾಣ ತಪ್ಪಿಸಿ.', ml:'മോഷണം, സാമ്പത്തിക നഷ്ടഭയം. വിലപിടിപ്പുള്ളവ, വലിയ ഇടപാടുകൾ, യാത്ര ഒഴിവാക്കുക.', pa:'ਚੋਰੀ ਅਤੇ ਆਰਥਿਕ ਨੁਕਸਾਨ ਦਾ ਖ਼ਤਰਾ। ਕੀਮਤੀ ਚੀਜ਼ਾਂ, ਵੱਡੇ ਲੈਣ-ਦੇਣ ਅਤੇ ਯਾਤਰਾ ਟਾਲੋ।', or:'ଚୋରି ଓ ଆର୍ଥିକ କ୍ଷତିର ଭୟ। ମୂଲ୍ୟବାନ ଜିନିଷ, ବଡ଼ ଲେନଦେନ ଓ ଯାତ୍ରା ଏଡ଼ାନ୍ତୁ।' } },
    ];

    const avoid = [
      { en:'Wood gathering or cutting timber for any construction', hi:'किसी भी निर्माण हेतु लकड़ी काटना या एकत्र करना', gu:'કોઈ પણ બાંધકામ માટે લાકડું કાપવું', mr:'बांधकामासाठी लाकूड कापणे', te:'నిర్మాణం కోసం కలప కొట్టడం', ta:'கட்டுமானத்திற்கு மரம் வெட்டுவது', bn:'নির্মাণের জন্য কাঠ কাটা', kn:'ನಿರ್ಮಾಣಕ್ಕಾಗಿ ಮರ ಕಡಿಯುವುದು', ml:'നിർമ്മാണത്തിനായി മരം മുറിക്കൽ', pa:'ਉਸਾਰੀ ਲਈ ਲੱਕੜ ਕੱਟਣਾ', or:'ନିର୍ମାଣ ପାଇଁ କାଠ କାଟିବା' },
      { en:'Roof construction or laying iron beams', hi:'छत निर्माण या लोहे की धरन बैठाना', gu:'છત બાંધવી અથવા લોખંડના ગાંડા મૂકવા', mr:'छत बांधणे किंवा लोखंडी तुळया बसवणे', te:'పైకప్పు నిర్మాణం లేదా ఇనుప కిరణాలు పెట్టడం', ta:'கூரை கட்டுவது அல்லது இரும்பு உத்தரம் பதிப்பது', bn:'ছাদ নির্মাণ বা লোহার বিম স্থাপন', kn:'ಮೇಲ್ಛಾವಣಿ ನಿರ್ಮಾಣ ಅಥವಾ ಕಬ್ಬಿಣದ ಬೀಮ್ ಹಾಕುವುದು', ml:'മേൽക്കൂര നിർമ്മാണം അല്ലെങ്കിൽ ഇരുമ്പ് ബീം സ്ഥാപിക്കൽ', pa:'ਛੱਤ ਬਣਾਉਣਾ ਜਾਂ ਲੋਹੇ ਦੇ ਗਾਡਰ ਲਾਉਣਾ', or:'ଛାତ ନିର୍ମାଣ କିମ୍ବା ଲୌହ ଦଣ୍ଡ ସ୍ଥାପନ' },
      { en:'Funeral rites or cremation (special prayers required)', hi:'अंत्येष्टि या दाह संस्कार (विशेष शान्ति आवश्यक)', gu:'અંતિમ સંસ્કાર (વિશેષ શાંતિ-વિધિ આવશ્યક)', mr:'अंत्यसंस्कार (विशेष शांती आवश्यक)', te:'అంత్యక్రియలు (ప్రత్యేక శాంతి అవసరం)', ta:'இறுதி சடங்கு (சிறப்பு சாந்தி தேவை)', bn:'অন্ত্যেষ্টি (বিশেষ শান্তি প্রয়োজন)', kn:'ಅಂತ್ಯಸಂಸ್ಕಾರ (ವಿಶೇಷ ಶಾಂತಿ ಅಗತ್ಯ)', ml:'അന്ത്യകർമ്മം (പ്രത്യേക ശാന്തി ആവശ്യം)', pa:'ਅੰਤਿਮ ਸੰਸਕਾਰ (ਵਿਸ਼ੇਸ਼ ਸ਼ਾਂਤੀ ਜਰੂਰੀ)', or:'ଅନ୍ତ୍ୟେଷ୍ଟି (ବିଶେଷ ଶାନ୍ତି ଆବଶ୍ୟକ)' },
      { en:'Travelling towards the south direction', hi:'दक्षिण दिशा की यात्रा', gu:'દક્ષિણ દિશાની યાત્રા', mr:'दक्षिण दिशेची यात्रा', te:'దక్షిణ దిశ ప్రయాణం', ta:'தெற்கு திசை பயணம்', bn:'দক্ষিণ দিকে ভ্রমণ', kn:'ದಕ್ಷಿಣ ದಿಕ್ಕಿಗೆ ಪ್ರಯಾಣ', ml:'തെക്ക് ദിശയിലേക്കുള്ള യാത്ര', pa:'ਦੱਖਣ ਵੱਲ ਯਾਤਰਾ', or:'ଦକ୍ଷିଣ ଦିଗକୁ ଯାତ୍ରା' },
      { en:'Filling fuel, gas or water storage tanks', hi:'ईंधन, गैस या जल भंडारण टंकी भरना', gu:'ઈંધણ, ગેસ કે પાણીની ટાંકી ભરવી', mr:'इंधन, गॅस वा पाण्याची टाकी भरणे', te:'ఇంధనం, గ్యాస్ లేదా నీటి ట్యాంక్ నింపడం', ta:'எரிபொருள், எரிவாயு அல்லது நீர் தொட்டி நிரப்புதல்', bn:'জ্বালানি, গ্যাস বা জলাধার ভর্তি করা', kn:'ಇಂಧನ, ಅನಿಲ ಅಥವಾ ನೀರಿನ ಟ್ಯಾಂಕ್ ತುಂಬಿಸುವುದು', ml:'ഇന്ധനം, വാതകം അല്ലെങ്കിൽ ജല ടാങ്ക് നിറയ്ക്കൽ', pa:'ਈਂਧਨ, ਗੈਸ ਜਾਂ ਪਾਣੀ ਦੀ ਟੈਂਕੀ ਭਰਨਾ', or:'ଇନ୍ଧନ, ଗ୍ୟାସ୍ କିମ୍ବା ଜଳ ଟାଙ୍କି ଭର୍ତ୍ତି କରିବା' },
      { en:'Bed-making or assembling new furniture', hi:'नया पलंग बनाना या फ़र्नीचर जोड़ना', gu:'નવો પલંગ બનાવવો કે ફર્નિચર જોડવું', mr:'नवीन पलंग बनवणे किंवा फर्निचर जोडणे', te:'కొత్త మంచం లేదా ఫర్నిచర్ తయారీ', ta:'புதிய படுக்கை அல்லது தளவாட சேர்க்கை', bn:'নতুন বিছানা বা আসবাবপত্র সংযোজন', kn:'ಹೊಸ ಮಂಚ ಅಥವಾ ಫರ್ನಿಚರ್ ಜೋಡಣೆ', ml:'പുതിയ കിടക്ക അല്ലെങ്കിൽ ഫർണിച്ചർ കൂട്ടിച്ചേർക്കൽ', pa:'ਨਵਾਂ ਪਲੰਘ ਜਾਂ ਫਰਨੀਚਰ ਜੋੜਨਾ', or:'ନୂଆ ଖଟ କିମ୍ବା ଫର୍ନିଚର ଯୋଡ଼ିବା' },
    ];

    const allowed = [
      { en:'Daily prayers, japa and meditation', hi:'नित्य पूजन, जप और ध्यान', gu:'નિત્ય પૂજા, જપ અને ધ્યાન', mr:'नित्य पूजा, जप व ध्यान', te:'నిత్య పూజలు, జపం, ధ్యానం', ta:'தினசரி பூஜை, ஜபம், தியானம்', bn:'নিত্য পূজা, জপ ও ধ্যান', kn:'ನಿತ್ಯ ಪೂಜೆ, ಜಪ ಮತ್ತು ಧ್ಯಾನ', ml:'നിത്യ പൂജ, ജപം, ധ്യാനം', pa:'ਨਿੱਤ ਪੂਜਾ, ਜਪ ਅਤੇ ਧਿਆਨ', or:'ନିତ୍ୟ ପୂଜା, ଜପ ଓ ଧ୍ୟାନ' },
      { en:'Religious discourses, charity and donations', hi:'धर्मोपदेश, दान और सेवा', gu:'ધાર્મિક ઉપદેશ, દાન અને સેવા', mr:'धर्मोपदेश, दान व सेवा', te:'ధర్మ ప్రవచనం, దానం, సేవ', ta:'மத பிரசங்கம், தானம், சேவை', bn:'ধর্মোপদেশ, দান ও সেবা', kn:'ಧರ್ಮ ಪ್ರವಚನ, ದಾನ ಮತ್ತು ಸೇವೆ', ml:'ധർമ്മോപദേശം, ദാനം, സേവനം', pa:'ਧਾਰਮਿਕ ਉਪਦੇਸ਼, ਦਾਨ ਅਤੇ ਸੇਵਾ', or:'ଧର୍ମୋପଦେଶ, ଦାନ ଓ ସେବା' },
      { en:'Marriage ceremony (if no other doshas present)', hi:'विवाह संस्कार (यदि अन्य दोष न हों)', gu:'વિવાહ સંસ્કાર (અન્ય દોષ ન હોય તો)', mr:'विवाह संस्कार (इतर दोष नसल्यास)', te:'వివాహం (ఇతర దోషాలు లేకుంటే)', ta:'திருமண சடங்கு (வேறு தோஷங்கள் இல்லாவிட்டால்)', bn:'বিবাহ সংস্কার (অন্য দোষ না থাকলে)', kn:'ವಿವಾಹ ಸಂಸ್ಕಾರ (ಇತರ ದೋಷಗಳಿಲ್ಲದಿದ್ದರೆ)', ml:'വിവാഹം (മറ്റ് ദോഷങ്ങൾ ഇല്ലെങ്കിൽ)', pa:'ਵਿਆਹ (ਹੋਰ ਦੋਸ਼ ਨਾ ਹੋਣ ਤੇ)', or:'ବିବାହ (ଅନ୍ୟ ଦୋଷ ନଥିଲେ)' },
      { en:'Government and administrative work (especially in Raja Panchak)', hi:'राजकार्य व प्रशासनिक कार्य (विशेषतः राज पंचक में)', gu:'સરકારી અને વહીવટી કાર્ય (ખાસ કરીને રાજ પંચકમાં)', mr:'राजकीय व प्रशासकीय कार्य (विशेषतः राज पंचकात)', te:'ప్రభుత్వ, పరిపాలనా కార్యాలు (ముఖ్యంగా రాజ పంచకలో)', ta:'அரசாங்க, நிர்வாக வேலைகள் (குறிப்பாக ராஜ பஞ்சகத்தில்)', bn:'সরকারি ও প্রশাসনিক কাজ (বিশেষত রাজ পঞ্চকে)', kn:'ಸರ್ಕಾರಿ ಮತ್ತು ಆಡಳಿತ ಕಾರ್ಯಗಳು (ವಿಶೇಷವಾಗಿ ರಾಜ ಪಂಚಕದಲ್ಲಿ)', ml:'സർക്കാർ, ഭരണ കാര്യങ്ങൾ (പ്രത്യേകിച്ച് രാജ പഞ്ചകത്തിൽ)', pa:'ਸਰਕਾਰੀ ਅਤੇ ਪ੍ਰਸ਼ਾਸਕੀ ਕੰਮ (ਖਾਸ ਕਰਕੇ ਰਾਜ ਪੰਚਕ ਵਿੱਚ)', or:'ସରକାରୀ ଓ ପ୍ରଶାସନିକ କାର୍ଯ୍ୟ (ବିଶେଷତଃ ରାଜ ପଞ୍ଚକରେ)' },
      { en:'Educational pursuits and starting new studies', hi:'शिक्षा प्रारम्भ व नवीन अध्ययन', gu:'શિક્ષણ આરંભ અને નવા અભ્યાસ', mr:'शिक्षण आरंभ व नवीन अभ्यास', te:'విద్యా ప్రారంభం, కొత్త అధ్యయనం', ta:'கல்வி தொடக்கம், புதிய படிப்பு', bn:'শিক্ষা শুরু ও নতুন অধ্যয়ন', kn:'ಶಿಕ್ಷಣ ಆರಂಭ, ಹೊಸ ಅಧ್ಯಯನ', ml:'വിദ്യാഭ്യാസം ആരംഭം, പുതിയ പഠനം', pa:'ਵਿੱਦਿਆ ਆਰੰਭ ਅਤੇ ਨਵੀਂ ਪੜ੍ਹਾਈ', or:'ଶିକ୍ଷା ଆରମ୍ଭ ଓ ନୂତନ ଅଧ୍ୟୟନ' },
      { en:'Spiritual journeys and pilgrimage', hi:'आध्यात्मिक यात्रा एवं तीर्थाटन', gu:'આધ્યાત્મિક યાત્રા અને તીર્થાટન', mr:'आध्यात्मिक यात्रा व तीर्थाटन', te:'ఆధ్యాత్మిక యాత్ర, తీర్థయాత్ర', ta:'ஆன்மீக யாத்திரை, தீர்த்த யாத்திரை', bn:'আধ্যাত্মিক যাত্রা ও তীর্থযাত্রা', kn:'ಆಧ್ಯಾತ್ಮಿಕ ಯಾತ್ರೆ, ತೀರ್ಥಯಾತ್ರೆ', ml:'ആത്മീയ യാത്ര, തീർത്ഥാടനം', pa:'ਆਤਮਿਕ ਯਾਤਰਾ, ਤੀਰਥ ਯਾਤਰਾ', or:'ଆଧ୍ୟାତ୍ମିକ ଯାତ୍ରା, ତୀର୍ଥାଟନ' },
    ];

    const intro = tr({
      en: 'Panchak refers to a five-day period when the Moon transits through five specific nakshatras — Dhanishta (latter half), Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada and Revati. Activities started during Panchak may yield negative results. Panchaka Rahita Muhurat is the auspicious time chosen outside these nakshatras for new ventures, weddings, travel and major work.',
      hi: 'पंचक वह पाँच दिवसीय अवधि है जब चन्द्रमा पाँच विशिष्ट नक्षत्रों — धनिष्ठा (उत्तरार्ध), शतभिषा, पूर्व भाद्रपद, उत्तर भाद्रपद एवं रेवती — से होकर गुजरता है। इस अवधि में आरम्भ कार्य प्रायः अशुभ फलप्रद होते हैं। पंचक रहित मुहूर्त इन नक्षत्रों के अतिरिक्त समय में नये कार्यों, विवाह, यात्रा एवं बड़े कार्य हेतु चुना जाता है।',
      te: 'పంచక అంటే చంద్రుడు ఐదు విశిష్ట నక్షత్రాలను — ధనిష్ఠ (ఉత్తర భాగం), శతభిష, పూర్వ భాద్రపద, ఉత్తర భాద్రపద మరియు రేవతి — గుండా దాటే ఐదు రోజుల కాలం. ఈ కాలంలో ప్రారంభించిన పనులు ప్రతికూల ఫలితాలు ఇవ్వవచ్చు. పంచక రహిత ముహూర్తం ఈ నక్షత్రాల వెలుపలి శుభ సమయం.',
      ta: 'பஞ்சகம் என்பது நிலா ஐந்து குறிப்பிட்ட நட்சத்திரங்களை — தனிஷ்டா (பின் பகுதி), சதயம், பூரட்டாதி, உத்தரட்டாதி மற்றும் ரேவதி — கடக்கும் ஐந்து நாள் காலம். இந்த காலத்தில் தொடங்கும் செயல்கள் தீய பலன்களைத் தரக்கூடும். பஞ்சக ரஹித முகூர்த்தம் என்பது இந்த நட்சத்திரங்களுக்கு வெளியே தேர்ந்தெடுக்கப்படும் சுப நேரம்.',
      bn: 'পঞ্চক হল সেই পাঁচ দিনের সময়কাল যখন চাঁদ পাঁচটি নির্দিষ্ট নক্ষত্র — ধনিষ্ঠা (পশ্চিমার্ধ), শতভিষা, পূর্ব ভাদ্রপদ, উত্তর ভাদ্রপদ ও রেবতী — অতিক্রম করে। এই সময়ে শুরু করা কাজ অশুভ ফল দিতে পারে। পঞ্চক রহিত মুহূর্ত হল এই নক্ষত্রের বাইরে শুভ সময়।',
      gu: 'પંચક એ પાંચ દિવસનો સમય છે જ્યારે ચંદ્ર પાંચ વિશિષ્ટ નક્ષત્રો — ધનિષ્ઠા (ઉત્તરાર્ધ), શતભિષા, પૂર્વ ભાદ્રપદ, ઉત્તર ભાદ્રપદ અને રેવતી — માંથી પસાર થાય છે. આ સમયમાં શરૂ કરેલા કાર્યો અશુભ ફળ આપી શકે છે. પંચક રહિત મુહૂર્ત આ નક્ષત્રો સિવાયનો શુભ સમય છે.',
      mr: 'पंचक म्हणजे चंद्र पाच विशिष्ट नक्षत्रांतून — धनिष्ठा (उत्तरार्ध), शततारका, पूर्वा भाद्रपदा, उत्तरा भाद्रपदा व रेवती — जातो तो पाच दिवसांचा काळ. या काळात सुरू केलेली कामे अशुभ फळ देऊ शकतात. पंचक रहित मुहूर्त म्हणजे या नक्षत्रांबाहेरचा शुभ काळ.',
      kn: 'ಪಂಚಕ ಎಂದರೆ ಚಂದ್ರನು ಐದು ವಿಶಿಷ್ಟ ನಕ್ಷತ್ರಗಳನ್ನು — ಧನಿಷ್ಠಾ (ಉತ್ತರಾರ್ಧ), ಶತಭಿಷ, ಪೂರ್ವ ಭಾದ್ರಪದ, ಉತ್ತರ ಭಾದ್ರಪದ ಮತ್ತು ರೇವತಿ — ದಾಟುವ ಐದು ದಿನಗಳ ಅವಧಿ. ಈ ಸಮಯದಲ್ಲಿ ಪ್ರಾರಂಭಿಸಿದ ಕಾರ್ಯಗಳು ಪ್ರತಿಕೂಲ ಫಲ ನೀಡಬಹುದು. ಪಂಚಕ ರಹಿತ ಮುಹೂರ್ತ ಈ ನಕ್ಷತ್ರಗಳ ಹೊರಗಿನ ಶುಭ ಸಮಯ.',
      ml: 'പഞ്ചക എന്നത് ചന്ദ്രൻ അഞ്ച് വിശിഷ്ട നക്ഷത്രങ്ങൾ — ധനിഷ്ഠ (ഉത്തരാർദ്ധം), ചതയം, പൂരുരുട്ടാതി, ഉത്രട്ടാതി, രേവതി — കടന്നുപോകുന്ന അഞ്ച് ദിവസത്തെ കാലയളവ്. ഈ കാലത്ത് തുടങ്ങുന്ന കാര്യങ്ങൾ പ്രതികൂല ഫലം നൽകാം. പഞ്ചക രഹിത മുഹൂർത്തം ഈ നക്ഷത്രങ്ങൾക്ക് പുറത്തുള്ള ശുഭ സമയം.',
      pa: 'ਪੰਚਕ ਉਹ ਪੰਜ ਦਿਨਾਂ ਦਾ ਸਮਾਂ ਹੈ ਜਦੋਂ ਚੰਦ ਪੰਜ ਖਾਸ ਨਛੱਤਰਾਂ — ਧਨਿਸ਼ਟਾ (ਪਿਛਲਾ ਅੱਧ), ਸ਼ਤਭਿਸ਼ਾ, ਪੂਰਵ ਭਾਦਰਪਦ, ਉੱਤਰ ਭਾਦਰਪਦ ਅਤੇ ਰੇਵਤੀ — ਵਿੱਚੋਂ ਲੰਘਦਾ ਹੈ। ਇਸ ਸਮੇਂ ਸ਼ੁਰੂ ਕੀਤੇ ਕੰਮ ਅਸ਼ੁਭ ਫਲ ਦੇ ਸਕਦੇ ਹਨ। ਪੰਚਕ ਰਹਿਤ ਮੁਹੂਰਤ ਇਹਨਾਂ ਨਛੱਤਰਾਂ ਤੋਂ ਬਾਹਰ ਦਾ ਸ਼ੁਭ ਸਮਾਂ ਹੈ।',
      or: 'ପଞ୍ଚକ ହେଉଛି ଚନ୍ଦ୍ର ପାଞ୍ଚ ବିଶିଷ୍ଟ ନକ୍ଷତ୍ର — ଧନିଷ୍ଠା (ଉତ୍ତରାର୍ଧ), ଶତଭିଷା, ପୂର୍ବ ଭାଦ୍ରପଦ, ଉତ୍ତର ଭାଦ୍ରପଦ ଓ ରେବତୀ — ମଧ୍ୟରେ ଗତି କରୁଥିବା ପାଞ୍ଚ ଦିନର ସମୟ। ଏହି ସମୟରେ ଆରମ୍ଭ କରାଯାଇଥିବା କାର୍ଯ୍ୟଗୁଡ଼ିକ ଅଶୁଭ ଫଳ ଦେଇପାରେ। ପଞ୍ଚକ ରହିତ ମୁହୂର୍ତ୍ତ ଏହି ନକ୍ଷତ୍ର ବାହାରେ ଶୁଭ ସମୟ।'
    });

    const titles = {
      naks:  tr({ en:'Five Panchak Nakshatras', hi:'पाँच पंचक नक्षत्र', te:'ఐదు పంచక నక్షత్రాలు', ta:'ஐந்து பஞ்சக நட்சத்திரங்கள்', bn:'পাঁচ পঞ্চক নক্ষত্র', gu:'પાંચ પંચક નક્ષત્ર', mr:'पाच पंचक नक्षत्रे', kn:'ಐದು ಪಂಚಕ ನಕ್ಷತ್ರಗಳು', ml:'അഞ്ച് പഞ്ചക നക്ഷത്രങ്ങൾ', pa:'ਪੰਜ ਪੰਚਕ ਨਛੱਤਰ', or:'ପାଞ୍ଚ ପଞ୍ଚକ ନକ୍ଷତ୍ର' }),
      types: tr({ en:'Five Types of Panchak', hi:'पंचक के पाँच प्रकार', te:'పంచక ఐదు రకాలు', ta:'பஞ்சக ஐந்து வகைகள்', bn:'পঞ্চকের পাঁচ প্রকার', gu:'પંચકના પાંચ પ્રકાર', mr:'पंचकाचे पाच प्रकार', kn:'ಪಂಚಕದ ಐದು ಪ್ರಕಾರಗಳು', ml:'പഞ്ചകത്തിന്റെ അഞ്ച് തരം', pa:'ਪੰਚਕ ਦੇ ਪੰਜ ਪ੍ਰਕਾਰ', or:'ପଞ୍ଚକର ପାଞ୍ଚ ପ୍ରକାର' }),
      avoid: tr({ en:'Activities to Avoid During Panchak', hi:'पंचक में वर्जित कार्य', te:'పంచకలో త్యజింపదగిన పనులు', ta:'பஞ்சகத்தில் தவிர்க்க வேண்டியவை', bn:'পঞ্চকে বর্জনীয় কার্য', gu:'પંચકમાં ટાળવાનાં કાર્ય', mr:'पंचकात टाळावी ती कामे', kn:'ಪಂಚಕದಲ್ಲಿ ತಪ್ಪಿಸಬೇಕಾದ ಕಾರ್ಯಗಳು', ml:'പഞ്ചകത്തിൽ ഒഴിവാക്കേണ്ട കാര്യങ്ങൾ', pa:'ਪੰਚਕ ਵਿੱਚ ਟਾਲਣ ਯੋਗ ਕੰਮ', or:'ପଞ୍ଚକରେ ବର୍ଜନୀୟ କାର୍ଯ୍ୟ' }),
      allowed: tr({ en:'Activities Allowed (Panchak Rahita Muhurat)', hi:'अनुज्ञेय कार्य (पंचक रहित मुहूर्त)', te:'అనుమతించబడిన పనులు (పంచక రహిత ముహూర్తం)', ta:'அனுமதிக்கப்பட்டவை (பஞ்சக ரஹித முகூர்த்தம்)', bn:'অনুমোদিত কার্য (পঞ্চক রহিত মুহূর্ত)', gu:'માન્ય કાર્ય (પંચક રહિત મુહૂર્ત)', mr:'अनुज्ञेय कामे (पंचक रहित मुहूर्त)', kn:'ಅನುಮತಿಸಲಾದ ಕಾರ್ಯಗಳು (ಪಂಚಕ ರಹಿತ ಮುಹೂರ್ತ)', ml:'അനുവദനീയ കാര്യങ്ങൾ (പഞ്ചക രഹിത മുഹൂർത്തം)', pa:'ਮਨਜ਼ੂਰ ਕੰਮ (ਪੰਚਕ ਰਹਿਤ ਮੁਹੂਰਤ)', or:'ଅନୁମୋଦିତ କାର୍ଯ୍ୟ (ପଞ୍ଚକ ରହିତ ମୁହୂର୍ତ୍ତ)' }),
      lord:  tr({ en:'Ruling Lord', hi:'अधिपति', te:'అధిపతి', ta:'ஆட்சியாளர்', bn:'অধিপতি', gu:'અધિપતિ', mr:'अधिपती', kn:'ಅಧಿಪತಿ', ml:'അധിപതി', pa:'ਅਧਿਪਤੀ', or:'ଅଧିପତି' }),
      range: tr({ en:'Range', hi:'पारिधि', te:'పరిధి', ta:'எல்லை', bn:'পরিসর', gu:'પરિધિ', mr:'परिघ', kn:'ವ್ಯಾಪ್ತಿ', ml:'പരിധി', pa:'ਪਰਿਧੀ', or:'ପରିଧି' }),
      effect:tr({ en:'Effect & Cautions', hi:'प्रभाव एवं सावधानी', te:'ప్రభావం మరియు జాగ్రత్త', ta:'விளைவு மற்றும் எச்சரிக்கை', bn:'প্রভাব ও সতর্কতা', gu:'પ્રભાવ અને સાવધાની', mr:'प्रभाव व सावधानी', kn:'ಪರಿಣಾಮ ಮತ್ತು ಎಚ್ಚರಿಕೆ', ml:'പ്രഭാവവും മുൻകരുതലും', pa:'ਪ੍ਰਭਾਵ ਤੇ ਸਾਵਧਾਨੀ', or:'ପ୍ରଭାବ ଓ ସତର୍କତା' }),
      startsOn: tr({ en:'Starts on', hi:'प्रारम्भ', te:'ప్రారంభం', ta:'தொடக்கம்', bn:'শুরু', gu:'શરૂઆત', mr:'सुरुवात', kn:'ಆರಂಭ', ml:'ആരംഭം', pa:'ਆਰੰਭ', or:'ଆରମ୍ଭ' }),
    };

    root.innerHTML = `
      <div class="muhurta-grid pp-panchak-grid">
        <section class="muhurta-card pp-panchak-intro-card">
          <p class="pp-panchak-intro">${intro}</p>
        </section>

        <section class="muhurta-card">
          <h2><span class="pp-panchak-icon">⭐</span>${titles.naks}</h2>
          <table class="muhurta-table pp-panchak-naks">
            <thead><tr><th>#</th><th>${tr(ui.name)}</th><th>${titles.range}</th><th>${titles.lord}</th></tr></thead>
            <tbody>
              ${naks.map((n, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td class="name">${tr(n.name)}</td>
                  <td class="time">${n.range}</td>
                  <td>${n.lord}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </section>

        <section class="muhurta-card">
          <h2><span class="pp-panchak-icon">🪐</span>${titles.types}</h2>
          <div class="pp-panchak-types">
            ${types.map(t => `
              <div class="pp-panchak-type">
                <div class="pp-panchak-type-head" style="background:${t.color}">
                  <span class="pp-panchak-type-name">${tr(t.name)}</span>
                  <span class="pp-panchak-type-day">${titles.startsOn}: ${wdNames[t.day]}</span>
                </div>
                <div class="pp-panchak-type-body">
                  <div class="pp-panchak-type-effect">${tr(t.effect)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="muhurta-card muhurta-half pp-panchak-avoid-card">
          <h2><span class="pp-panchak-icon">🚫</span>${titles.avoid}</h2>
          <ul class="muhurta-info-list pp-panchak-list pp-panchak-list-bad">
            ${avoid.map(a => `<li>${tr(a)}</li>`).join('')}
          </ul>
        </section>

        <section class="muhurta-card muhurta-half pp-panchak-allowed-card">
          <h2><span class="pp-panchak-icon">✅</span>${titles.allowed}</h2>
          <ul class="muhurta-info-list pp-panchak-list pp-panchak-list-good">
            ${allowed.map(a => `<li>${tr(a)}</li>`).join('')}
          </ul>
        </section>
      </div>
    `;
  }

  function renderPakshi(root) {
    const { date, sunrise, sunset } = getInputs();
    const wd = date.getDay();
    const lang = currentLang();
    const ui = I18N.ui;

    const ruling = PAKSHI_BIRD[wd];                       // ruling bird (English key)
    const nextSunrise = new Date(sunrise.getTime() + 24*60*60*1000);
    const dayPeriods = buildWeightedPeriods(sunrise, sunset, PAKSHI_RATIOS);
    const nightPeriods = buildWeightedPeriods(sunset, nextSunrise, PAKSHI_RATIOS);

    // ── helpers ──
    const birdLbl = (b) => tr(PAKSHI_BIRD_META[b].name);
    const actLbl  = (a) => tr(PAKSHI_ACT_META[a].name);
    const actSk   = (a) => PAKSHI_ACT_META[a].sk;
    const actEffect = (a) => tr(PAKSHI_ACT_EFFECT[a]);
    const wdNames = ui.weekday[lang];

    // ── 1. Hero / ruling-bird card ──
    const rulingTitle = tr({
      en:'Ruling Bird Today', hi:'आज का स्वामी पक्षी', te:'నేటి అధిపతి పక్షి',
      ta:'இன்றைய ஆட்சிப் பறவை', bn:'আজকের শাসক পাখি', gu:'આજનું શાસક પક્ષી',
      mr:'आजचा सत्ताधारी पक्षी', kn:'ಇಂದಿನ ಆಡಳಿತ ಪಕ್ಷಿ', ml:'ഇന്നത്തെ ഭരണ പക്ഷി',
      pa:'ਅੱਜ ਦਾ ਰਾਜ ਪੰਛੀ', or:'ଆଜିର ଶାସକ ପକ୍ଷୀ'
    });
    const subTextRuling = tr({
      en:`Today is ${wdNames[wd]} — the ${birdLbl(ruling)} rules the day, performing the activities listed below from sunrise through next sunrise.`,
      hi:`आज ${wdNames[wd]} है — ${birdLbl(ruling)} दिन का स्वामी है और सूर्योदय से अगले सूर्योदय तक नीचे दी गयी गतिविधियाँ करता है।`,
      te:`నేడు ${wdNames[wd]} — ${birdLbl(ruling)} రోజును పాలిస్తుంది, సూర్యోదయం నుంచి తదుపరి సూర్యోదయం వరకు ఈ క్రింది కార్యకలాపాలను చేస్తుంది.`,
      ta:`இன்று ${wdNames[wd]} — ${birdLbl(ruling)} நாளை ஆளுகிறது; சூரிய உதயம் முதல் அடுத்த சூரிய உதயம் வரை கீழ்க்கண்ட செயல்களை செய்கிறது.`,
      bn:`আজ ${wdNames[wd]} — ${birdLbl(ruling)} দিন শাসন করে এবং সূর্যোদয় থেকে পরবর্তী সূর্যোদয় পর্যন্ত নিচের কাজগুলি করে।`,
      gu:`આજે ${wdNames[wd]} — ${birdLbl(ruling)} દિવસ પર શાસન કરે છે અને સૂર્યોદયથી આગામી સૂર્યોદય સુધી નીચે મુજબ પ્રવૃત્તિઓ કરે છે.`,
      mr:`आज ${wdNames[wd]} — ${birdLbl(ruling)} दिवसावर सत्ता करतो; सूर्योदयापासून पुढच्या सूर्योदयापर्यंत खालील कृती करतो.`,
      kn:`ಇಂದು ${wdNames[wd]} — ${birdLbl(ruling)} ದಿನವನ್ನು ಆಳುತ್ತದೆ ಮತ್ತು ಸೂರ್ಯೋದಯದಿಂದ ಮುಂದಿನ ಸೂರ್ಯೋದಯದವರೆಗೆ ಕೆಳಗಿನ ಚಟುವಟಿಕೆಗಳನ್ನು ನಡೆಸುತ್ತದೆ.`,
      ml:`ഇന്ന് ${wdNames[wd]} — ${birdLbl(ruling)} ദിവസം ഭരിക്കുന്നു; സൂര്യോദയം മുതൽ അടുത്ത സൂര്യോദയം വരെ താഴെ പറയുന്ന പ്രവൃത്തികൾ ചെയ്യുന്നു.`,
      pa:`ਅੱਜ ${wdNames[wd]} — ${birdLbl(ruling)} ਦਿਨ ਦਾ ਰਾਜ ਕਰਦਾ ਹੈ ਅਤੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਅਗਲੇ ਸੂਰਜ ਚੜ੍ਹਨ ਤੱਕ ਹੇਠਾਂ ਦਿੱਤੀਆਂ ਕਿਰਿਆਵਾਂ ਕਰਦਾ ਹੈ.`,
      or:`ଆଜି ${wdNames[wd]} — ${birdLbl(ruling)} ଦିନ ଶାସନ କରେ ଏବଂ ସୂର୍ଯ୍ୟୋଦୟରୁ ପରବର୍ତ୍ତୀ ସୂର୍ଯ୍ୟୋଦୟ ପର୍ଯ୍ୟନ୍ତ ନିମ୍ନଲିଖିତ କାର୍ଯ୍ୟ କରେ.`
    });
    const labelWeekdayBirds = tr({
      en:'Weekday → Ruling Bird', hi:'वार → स्वामी पक्षी', te:'వారం → పాలక పక్షి',
      ta:'நாள் → ஆட்சிப் பறவை', bn:'দিন → শাসক পাখি', gu:'વાર → શાસક પક્ષી',
      mr:'वार → सत्ताधारी पक्षी', kn:'ವಾರ → ಆಡಳಿತ ಪಕ್ಷಿ', ml:'ദിവസം → ഭരണ പക്ഷി',
      pa:'ਦਿਨ → ਰਾਜ ਪੰਛੀ', or:'ବାର → ଶାସକ ପକ୍ଷୀ'
    });

    // weekday→bird strip
    let weekdayStrip = '<div class="pp-pakshi-wd">';
    for (let d = 0; d < 7; d++) {
      const b = PAKSHI_BIRD[d];
      const isToday = d === wd;
      weekdayStrip += `
        <div class="pp-pakshi-wd-cell ${isToday ? 'today' : ''}">
          <div class="pp-pakshi-wd-day">${wdNames[d]}</div>
          <div class="pp-pakshi-wd-bird"><span class="pp-pakshi-icon">${PAKSHI_BIRD_META[b].icon}</span>${birdLbl(b)}</div>
        </div>`;
    }
    weekdayStrip += '</div>';

    // ── 2. Activity legend card ──
    const legendTitle = tr({
      en:'Activity Meanings', hi:'क्रियाओं के अर्थ', te:'కార్యకలాపాల అర్థాలు',
      ta:'செயல்களின் பொருள்', bn:'কর্মের অর্থ', gu:'ક્રિયાઓના અર્થ',
      mr:'क्रियांचे अर्थ', kn:'ಚಟುವಟಿಕೆಗಳ ಅರ್ಥ', ml:'പ്രവൃത്തികളുടെ അർത്ഥം',
      pa:'ਕਿਰਿਆਵਾਂ ਦੇ ਅਰਥ', or:'କାର୍ଯ୍ୟର ଅର୍ଥ'
    });
    let legendHtml = '<div class="pp-pakshi-legend">';
    PAKSHI_ACTIVITIES.forEach(a => {
      const meta = PAKSHI_ACT_META[a];
      legendHtml += `
        <div class="pp-pakshi-legend-item">
          <div class="pp-pakshi-legend-head">
            <span class="pp-pakshi-icon">${meta.icon}</span>
            <span class="pp-pakshi-legend-name">${actLbl(a)}</span>
            <span class="pp-pakshi-legend-sk">${meta.sk}</span>
            <span class="qbadge ${qualityClass(meta.q)}">${qualityLabel(meta.q)}</span>
          </div>
          <div class="pp-pakshi-legend-desc">${actEffect(a)}</div>
        </div>`;
    });
    legendHtml += '</div>';

    // ── 3. Day / Night activity tables for the ruling bird ──
    function rulingBirdTable(periods, seq) {
      let html = `<table class="muhurta-table pp-pakshi-table"><thead><tr>
        <th>#</th>
        <th>${tr(ui.time)}</th>
        <th>${tr({en:'Activity',hi:'क्रिया',te:'కార్యం',ta:'செயல்',bn:'কর্ম',gu:'ક્રિયા',mr:'क्रिया',kn:'ಚಟುವಟಿಕೆ',ml:'പ്രവൃത്തി',pa:'ਕਿਰਿਆ',or:'କାର୍ଯ୍ୟ'})}</th>
        <th>${tr(ui.quality)}</th>
      </tr></thead><tbody>`;
      periods.forEach((p, i) => {
        const a = seq[i];
        const meta = PAKSHI_ACT_META[a];
        const cls = nowInRange(p.start, p.end) ? 'now' : '';
        html += `<tr class="${cls}">
          <td>${i+1}</td>
          <td class="time">${rangeFmt(p.start, p.end)}</td>
          <td class="name">
            <div class="pp-pakshi-cell">
              <span class="pp-pakshi-icon">${meta.icon}</span>
              <div class="pp-pakshi-meta">
                <span class="pp-pakshi-act-name">${actLbl(a)}</span>
                <span class="pp-pakshi-act-sk">${meta.sk}</span>
              </div>
            </div>
          </td>
          <td><span class="qbadge ${qualityClass(meta.q)}">${qualityLabel(meta.q)}</span></td>
        </tr>`;
      });
      html += '</tbody></table>';
      return html;
    }

    const dayTitle = tr({
      en:'Day Activities (Sunrise → Sunset)', hi:'दिन की क्रियाएँ (सूर्योदय → सूर्यास्त)',
      te:'పగటి కార్యకలాపాలు', ta:'பகல் செயல்கள்', bn:'দিনের কার্যকলাপ',
      gu:'દિવસની ક્રિયાઓ', mr:'दिवसाच्या क्रिया', kn:'ಹಗಲಿನ ಚಟುವಟಿಕೆಗಳು',
      ml:'പകൽ പ്രവൃത്തികൾ', pa:'ਦਿਨ ਦੀਆਂ ਕਿਰਿਆਵਾਂ', or:'ଦିନର କାର୍ଯ୍ୟ'
    });
    const nightTitle = tr({
      en:'Night Activities (Sunset → Next Sunrise)', hi:'रात्रि की क्रियाएँ (सूर्यास्त → अगला सूर्योदय)',
      te:'రాత్రి కార్యకలాపాలు', ta:'இரவு செயல்கள்', bn:'রাতের কার্যকলাপ',
      gu:'રાત્રિ ક્રિયાઓ', mr:'रात्रीच्या क्रिया', kn:'ರಾತ್ರಿ ಚಟುವಟಿಕೆಗಳು',
      ml:'രാത്രി പ്രവൃത്തികൾ', pa:'ਰਾਤ ਦੀਆਂ ਕਿਰਿਆਵਾਂ', or:'ରାତ୍ରିର କାର୍ଯ୍ୟ'
    });

    // ── 4. All-birds matrix (5 birds × 5 yamas) for both day and night ──
    function allBirdsTable(seqMap, periods) {
      let html = `<div class="pp-pakshi-matrix-wrap"><table class="muhurta-table pp-pakshi-matrix"><thead><tr>
        <th>${tr({en:'Bird',hi:'पक्षी',te:'పక్షి',ta:'பறவை',bn:'পাখি',gu:'પક્ષી',mr:'पक्षी',kn:'ಪಕ್ಷಿ',ml:'പക്ഷി',pa:'ਪੰਛੀ',or:'ପକ୍ଷୀ'})}</th>`;
      periods.forEach((p, i) => {
        html += `<th>${i+1}<br><span class="pp-pakshi-yama-time">${rangeFmt(p.start, p.end)}</span></th>`;
      });
      html += '</tr></thead><tbody>';
      PAKSHI_BIRDS_ORDER.forEach(b => {
        const isRuling = b === ruling;
        html += `<tr class="${isRuling ? 'ruling' : ''}"><td class="name"><span class="pp-pakshi-icon">${PAKSHI_BIRD_META[b].icon}</span>${birdLbl(b)}</td>`;
        const seq = seqMap[b];
        seq.forEach((a, i) => {
          const meta = PAKSHI_ACT_META[a];
          const cls = nowInRange(periods[i].start, periods[i].end) ? 'now' : '';
          html += `<td class="${cls} q-cell ${qualityClass(meta.q)}">
            <span class="pp-pakshi-icon-sm">${meta.icon}</span>
            <span>${actLbl(a)}</span>
          </td>`;
        });
        html += '</tr>';
      });
      html += '</tbody></table></div>';
      return html;
    }

    const matrixDayTitle = tr({
      en:'All Birds — Day Yamas', hi:'सभी पक्षी — दिन यम',
      te:'అన్ని పక్షులు — పగటి యమాలు', ta:'அனைத்து பறவைகள் — பகல் யாமம்',
      bn:'সব পাখি — দিন যাম', gu:'બધાં પક્ષી — દિવસ યમ',
      mr:'सर्व पक्षी — दिवस याम', kn:'ಎಲ್ಲಾ ಪಕ್ಷಿಗಳು — ಹಗಲಿನ ಯಾಮ',
      ml:'എല്ലാ പക്ഷികളും — പകൽ യാമം', pa:'ਸਾਰੇ ਪੰਛੀ — ਦਿਨ ਯਾਮ', or:'ସମସ୍ତ ପକ୍ଷୀ — ଦିନ ଯାମ'
    });
    const matrixNightTitle = tr({
      en:'All Birds — Night Yamas', hi:'सभी पक्षी — रात्रि यम',
      te:'అన్ని పక్షులు — రాత్రి యమాలు', ta:'அனைத்து பறவைகள் — இரவு யாமம்',
      bn:'সব পাখি — রাত যাম', gu:'બધાં પક્ષી — રાત્રિ યમ',
      mr:'सर्व पक्षी — रात्र याम', kn:'ಎಲ್ಲಾ ಪಕ್ಷಿಗಳು — ರಾತ್ರಿ ಯಾಮ',
      ml:'എല്ലാ പക്ഷികളും — രാത്രി യാമം', pa:'ਸਾਰੇ ਪੰਛੀ — ਰਾਤ ਯਾਮ', or:'ସମସ୍ତ ପକ୍ଷୀ — ରାତ୍ରି ଯାମ'
    });

    // ── 5. Best & avoid summary for the ruling bird ──
    const bestAct = ['Rule','Eat'];
    const avoidAct = ['Die','Sleep'];
    function summaryList(periods, seq, acts, kind) {
      const rows = [];
      periods.forEach((p, i) => {
        if (acts.includes(seq[i])) {
          const meta = PAKSHI_ACT_META[seq[i]];
          rows.push(`<li class="pp-pakshi-summary-li ${kind}">
            <span class="pp-pakshi-icon">${meta.icon}</span>
            <span class="pp-pakshi-summary-time">${rangeFmt(p.start, p.end)}</span>
            <span class="pp-pakshi-summary-act">${actLbl(seq[i])} <em>(${meta.sk})</em></span>
          </li>`);
        }
      });
      return rows.length ? `<ul class="pp-pakshi-summary-ul">${rows.join('')}</ul>`
                         : `<p class="pp-pakshi-empty">—</p>`;
    }
    const dayRulingSeq = PAKSHI_DAY_SEQ[ruling];
    const nightRulingSeq = PAKSHI_NIGHT_SEQ[ruling];
    const bestRows  = summaryList(dayPeriods, dayRulingSeq, bestAct, 'best')
                    + summaryList(nightPeriods, nightRulingSeq, bestAct, 'best');
    const avoidRows = summaryList(dayPeriods, dayRulingSeq, avoidAct, 'avoid')
                    + summaryList(nightPeriods, nightRulingSeq, avoidAct, 'avoid');

    const bestTitle = tr({
      en:'Most Auspicious Times Today', hi:'आज के सर्वाधिक शुभ समय',
      te:'నేటి అత్యంత శుభ సమయాలు', ta:'இன்றைய மிகச் சுபமான நேரங்கள்',
      bn:'আজকের সবচেয়ে শুভ সময়', gu:'આજનાં શ્રેષ્ઠ શુભ સમય',
      mr:'आजच्या सर्वोत्तम शुभ वेळा', kn:'ಇಂದಿನ ಅತ್ಯಂತ ಶುಭ ಸಮಯಗಳು',
      ml:'ഇന്നത്തെ ഏറ്റവും ശുഭ സമയങ്ങൾ', pa:'ਅੱਜ ਦੇ ਸਭ ਤੋਂ ਸ਼ੁਭ ਸਮੇਂ', or:'ଆଜିର ଅତି ଶୁଭ ସମୟ'
    });
    const avoidTitle = tr({
      en:'Times to Avoid Today', hi:'आज त्यागने योग्य समय',
      te:'నేటి నివారించాల్సిన సమయాలు', ta:'இன்று தவிர்க்க வேண்டிய நேரங்கள்',
      bn:'আজ এড়ানোর সময়', gu:'આજે ટાળવા જેવા સમય',
      mr:'आज टाळण्याच्या वेळा', kn:'ಇಂದು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು',
      ml:'ഇന്ന് ഒഴിവാക്കേണ്ട സമയങ്ങൾ', pa:'ਅੱਜ ਟਾਲਣ ਯੋਗ ਸਮੇਂ', or:'ଆଜି ଏଡ଼ାଇବାକୁ ସମୟ'
    });

    // ── compose ──
    root.innerHTML = `
      <div class="muhurta-grid pp-pakshi-grid">
        <section class="muhurta-card pp-pakshi-hero">
          <div class="pp-pakshi-hero-inner">
            <div class="pp-pakshi-hero-bird">
              <span class="pp-pakshi-hero-icon">${PAKSHI_BIRD_META[ruling].icon}</span>
              <div>
                <div class="pp-pakshi-hero-label">${rulingTitle}</div>
                <div class="pp-pakshi-hero-name">${birdLbl(ruling)}</div>
                <div class="pp-pakshi-hero-day">${wdNames[wd]}</div>
              </div>
            </div>
            <p class="pp-pakshi-hero-text">${subTextRuling}</p>
          </div>
          <div class="pp-pakshi-wd-label">${labelWeekdayBirds}</div>
          ${weekdayStrip}
        </section>

        <section class="muhurta-card pp-pakshi-legend-card">
          <h2><span class="pp-pakshi-icon">📖</span>${legendTitle}</h2>
          ${legendHtml}
        </section>

        <section class="muhurta-card muhurta-half pp-pakshi-day">
          <h2><span class="pp-pakshi-icon">🌅</span>${dayTitle}</h2>
          ${rulingBirdTable(dayPeriods, dayRulingSeq)}
        </section>
        <section class="muhurta-card muhurta-half pp-pakshi-night">
          <h2><span class="pp-pakshi-icon">🌙</span>${nightTitle}</h2>
          ${rulingBirdTable(nightPeriods, nightRulingSeq)}
        </section>

        <section class="muhurta-card pp-pakshi-matrix-card">
          <h2><span class="pp-pakshi-icon">🦅</span>${matrixDayTitle}</h2>
          ${allBirdsTable(PAKSHI_DAY_SEQ, dayPeriods)}
        </section>
        <section class="muhurta-card pp-pakshi-matrix-card">
          <h2><span class="pp-pakshi-icon">🦉</span>${matrixNightTitle}</h2>
          ${allBirdsTable(PAKSHI_NIGHT_SEQ, nightPeriods)}
        </section>

        <section class="muhurta-card muhurta-half pp-pakshi-best">
          <h2><span class="pp-pakshi-icon">✨</span>${bestTitle}</h2>
          ${bestRows}
        </section>
        <section class="muhurta-card muhurta-half pp-pakshi-avoid">
          <h2><span class="pp-pakshi-icon">⚠️</span>${avoidTitle}</h2>
          ${avoidRows}
        </section>
      </div>`;
  }

  // ---------------------------------------------------------------
  // PANCHANG ASTRONOMY (lightweight, browser-side)
  // Computes sun & moon ecliptic longitudes from Julian Day using
  // simplified Meeus formulas (good to ~0.01° / 0.3°), then derives
  // tithi (1-30), nakshatra (1-27), paksha and the Amanta lunar
  // month for any date in any year. Used by the dynamic Griha
  // Pravesh date finder below.
  // ---------------------------------------------------------------
  function gpJD(date) {
    let y = date.getUTCFullYear(), m = date.getUTCMonth() + 1;
    const d = date.getUTCDate() + (date.getUTCHours() + date.getUTCMinutes()/60 + date.getUTCSeconds()/3600) / 24;
    if (m <= 2) { y -= 1; m += 12; }
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  }
  function gpNorm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function gpRad(d) { return d * Math.PI / 180; }
  function gpSunLong(jd) {
    const T = (jd - 2451545.0) / 36525;
    const L0 = gpNorm(280.46646 + 36000.76983 * T + 0.0003032 * T*T);
    const M  = gpNorm(357.52911 + 35999.05029 * T - 0.0001537 * T*T);
    const Mr = gpRad(M);
    const C = (1.914602 - 0.004817*T - 0.000014*T*T) * Math.sin(Mr)
            + (0.019993 - 0.000101*T) * Math.sin(2*Mr)
            + 0.000289 * Math.sin(3*Mr);
    return gpNorm(L0 + C);
  }
  function gpMoonLong(jd) {
    const T = (jd - 2451545.0) / 36525;
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T*T;
    const D  = 297.8501921 + 445267.1114034  * T - 0.0018819 * T*T;
    const M  = 357.5291092 + 35999.0502909   * T;
    const Mp = 134.9633964 + 477198.8675055  * T + 0.0087414 * T*T;
    const F  = 93.2720950  + 483202.0175233  * T - 0.0036539 * T*T;
    const r = Math.PI / 180;
    let lon = Lp
      + 6.288774 * Math.sin(Mp * r)
      + 1.274027 * Math.sin((2*D - Mp) * r)
      + 0.658314 * Math.sin(2*D * r)
      + 0.213618 * Math.sin(2*Mp * r)
      - 0.185116 * Math.sin(M * r)
      - 0.114332 * Math.sin(2*F * r)
      + 0.058793 * Math.sin((2*D - 2*Mp) * r)
      + 0.057066 * Math.sin((2*D - M - Mp) * r)
      + 0.053322 * Math.sin((2*D + Mp) * r)
      + 0.045758 * Math.sin((2*D - M) * r)
      - 0.040923 * Math.sin((M - Mp) * r)
      - 0.034720 * Math.sin(D * r)
      - 0.030383 * Math.sin((M + Mp) * r);
    return gpNorm(lon);
  }
  function gpAyanamsha(jd) {
    // Lahiri ayanamsha — linear approximation (good to ~0.05°).
    return 23.85 + ((jd - 2451545.0) / 365.25) * 0.013967;
  }
  // Returns { tithi:1..30, paksha:'Shukla'|'Krishna', nakshatra:1..27, hMonth:1..12 }
  function gpPanchang(date) {
    const jd = gpJD(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 6, 0, 0)));
    const ay = gpAyanamsha(jd);
    const sunNS = gpSunLong(jd);                  // tropical
    const moonNS = gpMoonLong(jd);                // tropical
    const sunNi  = gpNorm(sunNS - ay);            // sidereal (Lahiri)
    const moonNi = gpNorm(moonNS - ay);           // sidereal (Lahiri)
    // Tithi: 12° elongation per tithi.
    const elong = gpNorm(moonNS - sunNS);
    const tithi = Math.floor(elong / 12) + 1;     // 1..30
    const paksha = tithi <= 15 ? 'Shukla' : 'Krishna';
    // Nakshatra: 27 divisions of 13°20' each on sidereal moon.
    const nakshatra = Math.floor(moonNi / (360 / 27)) + 1; // 1..27
    // Amanta lunar month derived from sun's nirayana rasi.
    // Sun in rasi 0 (Mesha) → Vaishakha, +1 each rasi (mod 12).
    const sunRasi = Math.floor(sunNi / 30);              // 0..11
    const hMonth = ((sunRasi + 1 - 1) % 12) + 1;         // 1..12 (1=Chaitra)
    return { tithi, paksha, nakshatra, hMonth };
  }

  // Multilingual panchang labels — used by the dynamic date finder.
  const GP_TITHI_NAMES = [
    null,
    { en:'Pratipada', hi:'प्रतिपदा', te:'పాడ్యమి', ta:'பிரதமை', bn:'প্রতিপদ', gu:'પ્રતિપદા', mr:'प्रतिपदा', kn:'ಪಾಡ್ಯ', ml:'പ്രതിപദം', pa:'ਪ੍ਰਤਿਪਦਾ', or:'ପ୍ରତିପଦା' },
    { en:'Dwitiya',  hi:'द्वितीया', te:'విదియ',   ta:'துவிதியை', bn:'দ্বিতীয়া', gu:'દ્વિતીયા', mr:'द्वितीया', kn:'ಬಿದಿಗೆ', ml:'ദ്വിതീയ', pa:'ਦੁਤਿਆ', or:'ଦ୍ୱିତୀୟା' },
    { en:'Tritiya',  hi:'तृतीया',  te:'తదియ',     ta:'திருதியை', bn:'তৃতীয়া', gu:'તૃતીયા', mr:'तृतीया', kn:'ತದಿಗೆ', ml:'തൃതീയ', pa:'ਤ੍ਰਿਤੀਆ', or:'ତୃତୀୟା' },
    { en:'Chaturthi',hi:'चतुर्थी', te:'చవితి',    ta:'சதுர்த்தி', bn:'চতুর্থী', gu:'ચતુર્થી', mr:'चतुर्थी', kn:'ಚೌತಿ', ml:'ചതുർത്ഥി', pa:'ਚਤੁਰਥੀ', or:'ଚତୁର୍ଥୀ' },
    { en:'Panchami', hi:'पञ्चमी',  te:'పంచమి',    ta:'பஞ்சமி',   bn:'পঞ্চমী', gu:'પંચમી', mr:'पंचमी', kn:'ಪಂಚಮಿ', ml:'പഞ്ചമി', pa:'ਪੰਚਮੀ', or:'ପଞ୍ଚମୀ' },
    { en:'Shashthi', hi:'षष्ठी',   te:'షష్ఠి',    ta:'ஷஷ்டி',    bn:'ষষ্ঠী', gu:'ષષ્ઠી', mr:'षष्ठी', kn:'ಷಷ್ಠಿ', ml:'ഷഷ്ഠി', pa:'ਛੇਵੀਂ', or:'ଷଷ୍ଠୀ' },
    { en:'Saptami',  hi:'सप्तमी',  te:'సప్తమి',    ta:'சப்தமி',   bn:'সপ্তমী', gu:'સપ્તમી', mr:'सप्तमी', kn:'ಸಪ್ತಮಿ', ml:'സപ്തമി', pa:'ਸਪਤਮੀ', or:'ସପ୍ତମୀ' },
    { en:'Ashtami',  hi:'अष्टमी',  te:'అష్టమి',    ta:'அஷ்டமி',   bn:'অষ্টমী', gu:'અષ્ટમી', mr:'अष्टमी', kn:'ಅಷ್ಟಮಿ', ml:'അഷ്ടമി', pa:'ਅਸ਼ਟਮੀ', or:'ଅଷ୍ଟମୀ' },
    { en:'Navami',   hi:'नवमी',    te:'నవమి',      ta:'நவமி',     bn:'নবমী', gu:'નવમી', mr:'नवमी', kn:'ನವಮಿ', ml:'നവമി', pa:'ਨਵਮੀ', or:'ନବମୀ' },
    { en:'Dashami',  hi:'दशमी',    te:'దశమి',      ta:'தசமி',     bn:'দশমী', gu:'દશમી', mr:'दशमी', kn:'ದಶಮಿ', ml:'ദശമി', pa:'ਦਸ਼ਮੀ', or:'ଦଶମୀ' },
    { en:'Ekadashi', hi:'एकादशी',  te:'ఏకాదశి',    ta:'ஏகாதசி',  bn:'একাদশী', gu:'એકાદશી', mr:'एकादशी', kn:'ಏಕಾದಶಿ', ml:'ഏകാദശി', pa:'ਇਕਾਦਸ਼ੀ', or:'ଏକାଦଶୀ' },
    { en:'Dwadashi', hi:'द्वादशी',  te:'ద్వాదశి',   ta:'துவாதசி',  bn:'দ্বাদশী', gu:'દ્વાદશી', mr:'द्वादशी', kn:'ದ್ವಾದಶಿ', ml:'ദ്വാദശി', pa:'ਦੁਆਦਸ਼ੀ', or:'ଦ୍ୱାଦଶୀ' },
    { en:'Trayodashi',hi:'त्रयोदशी', te:'త్రయోదశి', ta:'த்ரயோதசி', bn:'ত্রয়োদশী', gu:'ત્રયોદશી', mr:'त्रयोदशी', kn:'ತ್ರಯೋದಶಿ', ml:'ത്രയോദശി', pa:'ਤ੍ਰਯੋਦਸ਼ੀ', or:'ତ୍ରୟୋଦଶୀ' },
    { en:'Chaturdashi',hi:'चतुर्दशी', te:'చతుర్దశి', ta:'சதுர்த்தசி', bn:'চতুর্দশী', gu:'ચતુર્દશી', mr:'चतुर्दशी', kn:'ಚತುರ್ದಶಿ', ml:'ചതുർദശി', pa:'ਚਤੁਰਦਸ਼ੀ', or:'ଚତୁର୍ଦଶୀ' },
    { en:'Purnima',  hi:'पूर्णिमा', te:'పౌర్ణమి',   ta:'பௌர்ணமி', bn:'পূর্ণিমা', gu:'પૂર્ણિમા', mr:'पौर्णिमा', kn:'ಹುಣ್ಣಿಮೆ', ml:'പൗർണമി', pa:'ਪੂਰਨਮਾਸ਼ੀ', or:'ପୂର୍ଣ୍ଣିମା' },
    { en:'Pratipada (K)', hi:'प्रतिपदा (कृ)', te:'పాడ్యమి (కృ)', ta:'பிரதமை (கி)', bn:'প্রতিপদ (কৃ)', gu:'પ્રતિપદા (કૃ)', mr:'प्रतिपदा (कृ)', kn:'ಪಾಡ್ಯ (ಕೃ)', ml:'പ്രതിപദം (കൃ)', pa:'ਪ੍ਰਤਿਪਦਾ (ਕ੍ਰਿ)', or:'ପ୍ରତିପଦା (କୃ)' },
    { en:'Dwitiya (K)',  hi:'द्वितीया (कृ)', te:'విదియ (కృ)', ta:'துவிதியை (கி)', bn:'দ্বিতীয়া (কৃ)', gu:'દ્વિતીયા (કૃ)', mr:'द्वितीया (कृ)', kn:'ಬಿದಿಗೆ (ಕೃ)', ml:'ദ്വിതീയ (കൃ)', pa:'ਦੁਤਿਆ (ਕ੍ਰਿ)', or:'ଦ୍ୱିତୀୟା (କୃ)' },
    { en:'Tritiya (K)',  hi:'तृतीया (कृ)',   te:'తదియ (కృ)',   ta:'திருதியை (கி)', bn:'তৃতীয়া (কৃ)', gu:'તૃતીયા (કૃ)', mr:'तृतीया (कृ)', kn:'ತದಿಗೆ (ಕೃ)', ml:'തൃതീയ (കൃ)', pa:'ਤ੍ਰਿਤੀਆ (ਕ੍ਰਿ)', or:'ତୃତୀୟା (କୃ)' },
    { en:'Chaturthi (K)',hi:'चतुर्थी (कृ)',  te:'చవితి (కృ)',  ta:'சதுர்த்தி (கி)', bn:'চতুর্থী (কৃ)', gu:'ચતુર્થી (કૃ)', mr:'चतुर्थी (कृ)', kn:'ಚೌತಿ (ಕೃ)', ml:'ചതുർത്ഥി (കൃ)', pa:'ਚਤੁਰਥੀ (ਕ੍ਰਿ)', or:'ଚତୁର୍ଥୀ (କୃ)' },
    { en:'Panchami (K)', hi:'पञ्चमी (कृ)',   te:'పంచమి (కృ)',  ta:'பஞ்சமி (கி)',   bn:'পঞ্চমী (কৃ)', gu:'પંચમી (કૃ)', mr:'पंचमी (कृ)', kn:'ಪಂಚಮಿ (ಕೃ)', ml:'പഞ്ചമി (കൃ)', pa:'ਪੰਚਮੀ (ਕ੍ਰਿ)', or:'ପଞ୍ଚମୀ (କୃ)' },
    { en:'Shashthi (K)', hi:'षष्ठी (कृ)',    te:'షష్ఠి (కృ)',  ta:'ஷஷ்டி (கி)',    bn:'ষষ্ঠী (কৃ)', gu:'ષષ્ઠી (કૃ)', mr:'षष्ठी (कृ)', kn:'ಷಷ್ಠಿ (ಕೃ)', ml:'ഷഷ്ഠി (കൃ)', pa:'ਛੇਵੀਂ (ਕ੍ਰਿ)', or:'ଷଷ୍ଠୀ (କୃ)' },
    { en:'Saptami (K)',  hi:'सप्तमी (कृ)',   te:'సప్తమి (కృ)', ta:'சப்தமி (கி)',   bn:'সপ্তমী (কৃ)', gu:'સપ્તમી (કૃ)', mr:'सप्तमी (कृ)', kn:'ಸಪ್ತಮಿ (ಕೃ)', ml:'സപ്തമി (കൃ)', pa:'ਸਪਤਮੀ (ਕ੍ਰਿ)', or:'ସପ୍ତମୀ (କୃ)' },
    { en:'Ashtami (K)',  hi:'अष्टमी (कृ)',   te:'అష్టమి (కృ)', ta:'அஷ்டமி (கி)',   bn:'অষ্টমী (কৃ)', gu:'અષ્ટમી (કૃ)', mr:'अष्टमी (कृ)', kn:'ಅಷ್ಟಮಿ (ಕೃ)', ml:'അഷ്ടമി (കൃ)', pa:'ਅਸ਼ਟਮੀ (ਕ੍ਰਿ)', or:'ଅଷ୍ଟମୀ (କୃ)' },
    { en:'Navami (K)',   hi:'नवमी (कृ)',     te:'నవమి (కృ)',   ta:'நவமி (கி)',     bn:'নবমী (কৃ)', gu:'નવમી (કૃ)', mr:'नवमी (कृ)', kn:'ನವಮಿ (ಕೃ)', ml:'നവമി (കൃ)', pa:'ਨਵਮੀ (ਕ੍ਰਿ)', or:'ନବମୀ (କୃ)' },
    { en:'Dashami (K)',  hi:'दशमी (कृ)',     te:'దశమి (కృ)',   ta:'தசமி (கி)',     bn:'দশমী (কৃ)', gu:'દશમી (કૃ)', mr:'दशमी (कृ)', kn:'ದಶಮಿ (ಕೃ)', ml:'ദശമി (കൃ)', pa:'ਦਸ਼ਮੀ (ਕ੍ਰਿ)', or:'ଦଶମୀ (କୃ)' },
    { en:'Ekadashi (K)', hi:'एकादशी (कृ)',   te:'ఏకాదశి (కృ)', ta:'ஏகாதசி (கி)',  bn:'একাদশী (কৃ)', gu:'એકાદશી (કૃ)', mr:'एकादशी (कृ)', kn:'ಏಕಾದಶಿ (ಕೃ)', ml:'ഏകാദശി (കൃ)', pa:'ਇਕਾਦਸ਼ੀ (ਕ੍ਰਿ)', or:'ଏକାଦଶୀ (କୃ)' },
    { en:'Dwadashi (K)', hi:'द्वादशी (कृ)',  te:'ద్వాదశి (కృ)',ta:'துவாதசி (கி)',  bn:'দ্বাদশী (কৃ)', gu:'દ્વાદશી (કૃ)', mr:'द्वादशी (कृ)', kn:'ದ್ವಾದಶಿ (ಕೃ)', ml:'ദ്വാദശി (കൃ)', pa:'ਦੁਆਦਸ਼ੀ (ਕ੍ਰਿ)', or:'ଦ୍ୱାଦଶୀ (କୃ)' },
    { en:'Trayodashi (K)',hi:'त्रयोदशी (कृ)',te:'త్రయోదశి (కృ)',ta:'த்ரயோதசி (கி)',bn:'ত্রয়োদশী (কৃ)', gu:'ત્રયોદશી (કૃ)', mr:'त्रयोदशी (कृ)', kn:'ತ್ರಯೋದಶಿ (ಕೃ)', ml:'ത്രയോദശി (കൃ)', pa:'ਤ੍ਰਯੋਦਸ਼ੀ (ਕ੍ਰਿ)', or:'ତ୍ରୟୋଦଶୀ (କୃ)' },
    { en:'Chaturdashi (K)',hi:'चतुर्दशी (कृ)',te:'చతుర్దశి (కృ)',ta:'சதுர்த்தசி (கி)',bn:'চতুর্দশী (কৃ)', gu:'ચતુર્દશી (કૃ)', mr:'चतुर्दशी (कृ)', kn:'ಚತುರ್ದಶಿ (ಕೃ)', ml:'ചതുർദശി (കൃ)', pa:'ਚਤੁਰਦਸ਼ੀ (ਕ੍ਰਿ)', or:'ଚତୁର୍ଦଶୀ (କୃ)' },
    { en:'Amavasya', hi:'अमावस्या', te:'అమావాస్య', ta:'அமாவாசை',  bn:'অমাবস্যা', gu:'અમાસ', mr:'अमावस्या', kn:'ಅಮಾವಾಸ್ಯೆ', ml:'അമാവാസി', pa:'ਮੱਸਿਆ', or:'ଅମାବାସ୍ୟା' },
  ];
  const GP_NAK_NAMES = [
    null,
    { en:'Ashwini',          hi:'अश्विनी',         te:'అశ్విని',          ta:'அசுவினி',     bn:'অশ্বিনী',     gu:'અશ્વિની',     mr:'अश्विनी',     kn:'ಅಶ್ವಿನಿ',     ml:'അശ്വതി',      pa:'ਅਸ਼ਵਿਨੀ',     or:'ଅଶ୍ୱିନୀ' },
    { en:'Bharani',          hi:'भरणी',           te:'భరణి',             ta:'பரணி',        bn:'ভরণী',       gu:'ભરણી',       mr:'भरणी',        kn:'ಭರಣಿ',        ml:'ഭരണി',        pa:'ਭਰਣੀ',        or:'ଭରଣୀ' },
    { en:'Krittika',         hi:'कृत्तिका',        te:'కృత్తిక',          ta:'கார்த்திகை', bn:'কৃত্তিকা',   gu:'કૃત્તિકા',   mr:'कृत्तिका',    kn:'ಕೃತ್ತಿಕ',     ml:'കാർത്തിക',    pa:'ਕ੍ਰਿਤਿਕਾ',    or:'କୃତ୍ତିକା' },
    { en:'Rohini',           hi:'रोहिणी',         te:'రోహిణి',           ta:'ரோகிணி',      bn:'রোহিণী',     gu:'રોહિણી',     mr:'रोहिणी',      kn:'ರೋಹಿಣಿ',      ml:'രോഹിണി',      pa:'ਰੋਹਿਣੀ',      or:'ରୋହିଣୀ' },
    { en:'Mrigashira',       hi:'मृगशिरा',        te:'మృగశిర',           ta:'மிருகசீரிடம்', bn:'মৃগশিরা',  gu:'મૃગશીર્ષ',    mr:'मृगशीर्ष',     kn:'ಮೃಗಶಿರ',     ml:'മകയിരം',      pa:'ਮ੍ਰਿਗਸ਼ਿਰਾ',  or:'ମୃଗଶିରା' },
    { en:'Ardra',            hi:'आर्द्रा',         te:'ఆరుద్ర',           ta:'திருவாதிரை',  bn:'আর্দ্রা',     gu:'આર્દ્રા',     mr:'आर्द्रा',     kn:'ಆರ್ದ್ರ',      ml:'തിരുവാതിര',  pa:'ਆਰਦ੍ਰਾ',      or:'ଆର୍ଦ୍ରା' },
    { en:'Punarvasu',        hi:'पुनर्वसु',        te:'పునర్వసు',         ta:'புனர்பூசம்',  bn:'পুনর্বসু',   gu:'પુનર્વસુ',    mr:'पुनर्वसु',    kn:'ಪುನರ್ವಸು',   ml:'പുണർതം',     pa:'ਪੁਨਰਵਸੁ',    or:'ପୁନର୍ବସୁ' },
    { en:'Pushya',           hi:'पुष्य',           te:'పుష్యమి',          ta:'பூசம்',       bn:'পুষ্যা',     gu:'પુષ્ય',      mr:'पुष्य',       kn:'ಪುಷ್ಯ',       ml:'പൂയം',        pa:'ਪੁਸ਼ਯ',       or:'ପୁଷ୍ୟା' },
    { en:'Ashlesha',         hi:'आश्लेषा',         te:'ఆశ్లేష',          ta:'ஆயில்யம்',     bn:'অশ্লেষা',    gu:'આશ્લેષા',    mr:'आश्लेषा',     kn:'ಆಶ್ಲೇಷ',     ml:'ആയില്യം',    pa:'ਆਸ਼ਲੇਸ਼ਾ',     or:'ଅଶ୍ଳେଷା' },
    { en:'Magha',            hi:'मघा',            te:'మఖ',               ta:'மகம்',        bn:'মঘা',        gu:'મઘા',        mr:'मघा',         kn:'ಮಖ',          ml:'മകം',         pa:'ਮਘਾ',         or:'ମଘା' },
    { en:'Purva Phalguni',   hi:'पूर्व फाल्गुनी',   te:'పూర్వ ఫల్గుణి',     ta:'பூரம்',       bn:'পূর্ব ফাল্গুনী', gu:'પૂર્વ ફાલ્ગુની', mr:'पूर्वा फाल्गुनी', kn:'ಪೂರ್ವ ಫಲ್ಗುಣಿ', ml:'പൂരം',     pa:'ਪੂਰਵ ਫਲਗੁਣੀ', or:'ପୂର୍ବ ଫାଲ୍ଗୁନୀ' },
    { en:'Uttara Phalguni',  hi:'उत्तर फाल्गुनी',   te:'ఉత్తర ఫల్గుణి',     ta:'உத்திரம்',     bn:'উত্তর ফাল্গুনী', gu:'ઉત્તર ફાલ્ગુની', mr:'उत्तरा फाल्गुनी', kn:'ಉತ್ತರ ಫಲ್ಗುಣಿ', ml:'ഉത്രം',    pa:'ਉੱਤਰ ਫਲਗੁਣੀ', or:'ଉତ୍ତର ଫାଲ୍ଗୁନୀ' },
    { en:'Hasta',            hi:'हस्त',            te:'హస్త',              ta:'அஸ்தம்',      bn:'হস্তা',      gu:'હસ્ત',        mr:'हस्त',         kn:'ಹಸ್ತ',        ml:'അത്തം',       pa:'ਹਸਤ',         or:'ହସ୍ତା' },
    { en:'Chitra',           hi:'चित्रा',          te:'చిత్త',             ta:'சித்திரை',    bn:'চিত্রা',     gu:'ચિત્રા',     mr:'चित्रा',      kn:'ಚಿತ್ತ',       ml:'ചിത്ര',       pa:'ਚਿਤ੍ਰਾ',      or:'ଚିତ୍ରା' },
    { en:'Swati',            hi:'स्वाति',         te:'స్వాతి',            ta:'சுவாதி',      bn:'স্বাতী',     gu:'સ્વાતિ',     mr:'स्वाती',      kn:'ಸ್ವಾತಿ',      ml:'ചോതി',        pa:'ਸ੍ਵਾਤੀ',      or:'ସ୍ୱାତୀ' },
    { en:'Vishakha',         hi:'विशाखा',         te:'విశాఖ',             ta:'விசாகம்',     bn:'বিশাখা',     gu:'વિશાખા',     mr:'विशाखा',      kn:'ವಿಶಾಖ',       ml:'വിശാഖം',     pa:'ਵਿਸ਼ਾਖਾ',     or:'ବିଶାଖା' },
    { en:'Anuradha',         hi:'अनुराधा',         te:'అనురాధ',           ta:'அனுஷம்',      bn:'অনুরাধা',    gu:'અનુરાધા',    mr:'अनुराधा',     kn:'ಅನುರಾಧ',     ml:'അനിഴം',       pa:'ਅਨੁਰਾਧਾ',     or:'ଅନୁରାଧା' },
    { en:'Jyeshtha',         hi:'ज्येष्ठा',         te:'జ్యేష్ఠ',          ta:'கேட்டை',      bn:'জ্যেষ্ঠা',    gu:'જ્યેષ્ઠા',    mr:'ज्येष्ठा',     kn:'ಜ್ಯೇಷ್ಠ',     ml:'കേട്ട',       pa:'ਜੇਸ਼ਟਾ',      or:'ଜ୍ୟେଷ୍ଠା' },
    { en:'Mula',             hi:'मूल',             te:'మూల',               ta:'மூலம்',       bn:'মূলা',       gu:'મૂળ',         mr:'मूळ',         kn:'ಮೂಲ',         ml:'മൂലം',        pa:'ਮੂਲ',         or:'ମୂଳା' },
    { en:'Purva Ashadha',    hi:'पूर्व आषाढ़ा',     te:'పూర్వాషాఢ',        ta:'பூராடம்',     bn:'পূর্বাষাঢ়া',gu:'પૂર્વાષાઢા',  mr:'पूर्वाषाढा',  kn:'ಪೂರ್ವಾಷಾಢ',  ml:'പൂരാടം',     pa:'ਪੂਰਵ ਅਸ਼ਾੜਾ', or:'ପୂର୍ବାଷାଢ଼ା' },
    { en:'Uttara Ashadha',   hi:'उत्तर आषाढ़ा',     te:'ఉత్తరాషాఢ',        ta:'உத்திராடம்',  bn:'উত্তরাষাঢ়া',gu:'ઉત્તરાષાઢા', mr:'उत्तराषाढा',  kn:'ಉತ್ತರಾಷಾಢ',  ml:'ഉത്രാടം',    pa:'ਉੱਤਰ ਅਸ਼ਾੜਾ', or:'ଉତ୍ତରାଷାଢ଼ା' },
    { en:'Shravana',         hi:'श्रवण',           te:'శ్రవణ',             ta:'திருவோணம்',   bn:'শ্রবণা',     gu:'શ્રવણ',       mr:'श्रवण',        kn:'ಶ್ರವಣ',       ml:'തിരുവോണം',  pa:'ਸ਼੍ਰਵਣ',       or:'ଶ୍ରବଣା' },
    { en:'Dhanishta',        hi:'धनिष्ठा',         te:'ధనిష్ఠ',            ta:'அவிட்டம்',    bn:'ধনিষ্ঠা',    gu:'ધનિષ્ઠા',    mr:'धनिष्ठा',     kn:'ಧನಿಷ್ಠ',      ml:'അവിട്ടം',     pa:'ਧਨਿਸ਼ਠਾ',     or:'ଧନିଷ୍ଠା' },
    { en:'Shatabhisha',      hi:'शतभिषा',          te:'శతభిష',            ta:'சதயம்',       bn:'শতভিষা',     gu:'શતભિષા',    mr:'शततारका',     kn:'ಶತಭಿಷ',      ml:'ചതയം',        pa:'ਸ਼ਤਭਿਸ਼ਾ',     or:'ଶତଭିଷା' },
    { en:'Purva Bhadrapada', hi:'पूर्व भाद्रपद',    te:'పూర్వాభాద్ర',       ta:'பூரட்டாதி',   bn:'পূর্ব ভাদ্রপদ',gu:'પૂર્વ ભાદ્રપદ',mr:'पूर्वा भाद्रपदा',kn:'ಪೂರ್ವ ಭಾದ್ರಪದ',ml:'പൂരുരുട്ടാതി',pa:'ਪੂਰਵ ਭਾਦ੍ਰਪਦ',or:'ପୂର୍ବ ଭାଦ୍ରପଦ' },
    { en:'Uttara Bhadrapada',hi:'उत्तर भाद्रपद',    te:'ఉత్తరాభాద్ర',       ta:'உத்திரட்டாதி',bn:'উত্তর ভাদ্রপদ',gu:'ઉત્તર ભાદ્રપદ',mr:'उत्तरा भाद्रपदा',kn:'ಉತ್ತರ ಭಾದ್ರಪದ',ml:'ഉത്രട്ടാതി', pa:'ਉੱਤਰ ਭਾਦ੍ਰਪਦ',or:'ଉତ୍ତର ଭାଦ୍ରପଦ' },
    { en:'Revati',           hi:'रेवती',           te:'రేవతి',             ta:'ரேவதி',       bn:'রেবতী',      gu:'રેવતી',      mr:'रेवती',        kn:'ರೇವತಿ',       ml:'രേവതി',       pa:'ਰੇਵਤੀ',       or:'ରେବତୀ' },
  ];
  // Hindu Amanta lunar months: 1=Chaitra .. 12=Phalguna.
  const GP_MONTH_NAMES = [
    null,
    { en:'Chaitra',     hi:'चैत्र',     te:'చైత్రం',     ta:'சித்திரை',  bn:'চৈত্র',     gu:'ચૈત્ર',     mr:'चैत्र',     kn:'ಚೈತ್ರ',     ml:'ചൈത്രം',    pa:'ਚੇਤ',       or:'ଚୈତ୍ର' },
    { en:'Vaishakha',   hi:'वैशाख',     te:'వైశాఖం',    ta:'வைகாசி',    bn:'বৈশাখ',     gu:'વૈશાખ',     mr:'वैशाख',     kn:'ವೈಶಾಖ',     ml:'വൈശാഖം',    pa:'ਵਿਸਾਖ',      or:'ବୈଶାଖ' },
    { en:'Jyeshtha',    hi:'ज्येष्ठ',   te:'జ్యేష్ఠం',  ta:'ஆனி',        bn:'জ্যৈষ্ঠ',   gu:'જ્યેષ્ઠ',   mr:'ज्येष्ठ',    kn:'ಜ್ಯೇಷ್ಠ',    ml:'ജ്യേഷ്ഠം',  pa:'ਜੇਠ',        or:'ଜ୍ୟେଷ୍ଠ' },
    { en:'Ashadha',     hi:'आषाढ़',     te:'ఆషాఢం',     ta:'ஆடி',        bn:'আষাঢ়',     gu:'અષાઢ',     mr:'आषाढ',      kn:'ಆಷಾಢ',       ml:'ആഷാഢം',     pa:'ਹਾੜ',        or:'ଆଷାଢ଼' },
    { en:'Shravana',    hi:'श्रावण',    te:'శ్రావణం',   ta:'ஆவணி',       bn:'শ্রাবণ',    gu:'શ્રાવણ',    mr:'श्रावण',     kn:'ಶ್ರಾವಣ',     ml:'ശ്രാവണം',   pa:'ਸਾਵਣ',       or:'ଶ୍ରାବଣ' },
    { en:'Bhadrapada',  hi:'भाद्रपद',   te:'భాద్రపదం',  ta:'புரட்டாசி',  bn:'ভাদ্র',     gu:'ભાદ્રપદ',  mr:'भाद्रपद',    kn:'ಭಾದ್ರಪದ',    ml:'ഭാദ്രപദം',  pa:'ਭਾਦੋਂ',      or:'ଭାଦ୍ର' },
    { en:'Ashwin',      hi:'आश्विन',    te:'ఆశ్వయుజం',  ta:'ஐப்பசி',     bn:'আশ্বিন',    gu:'આસો',       mr:'आश्विन',     kn:'ಆಶ್ವಯುಜ',    ml:'ആശ്വിനം',   pa:'ਅੱਸੂ',       or:'ଆଶ୍ୱିନ' },
    { en:'Kartika',     hi:'कार्तिक',   te:'కార్తీకం',  ta:'கார்த்திகை', bn:'কার্তিক',   gu:'કાર્તિક',   mr:'कार्तिक',    kn:'ಕಾರ್ತಿಕ',    ml:'കാർത്തികം', pa:'ਕੱਤਕ',       or:'କାର୍ତ୍ତିକ' },
    { en:'Margashirsha',hi:'मार्गशीर्ष',te:'మార్గశిరం', ta:'மார்கழி',    bn:'অগ্রহায়ণ', gu:'માર્ગશીર્ષ',mr:'मार्गशीर्ष', kn:'ಮಾರ್ಗಶಿರ',  ml:'മാർഗശീർഷം', pa:'ਮੱਘਰ',       or:'ମାର୍ଗଶିର' },
    { en:'Pausha',      hi:'पौष',       te:'పుష్యం',    ta:'தை',         bn:'পৌষ',       gu:'પોષ',        mr:'पौष',        kn:'ಪುಷ್ಯ',       ml:'പൗഷം',      pa:'ਪੋਹ',        or:'ପୌଷ' },
    { en:'Magha',       hi:'माघ',       te:'మాఘం',      ta:'மாசி',       bn:'মাঘ',        gu:'મહા',        mr:'माघ',        kn:'ಮಾಘ',         ml:'മാഘം',      pa:'ਮਾਘ',        or:'ମାଘ' },
    { en:'Phalguna',    hi:'फाल्गुन',    te:'ఫాల్గుణం',  ta:'பங்குனி',    bn:'ফাল্গুন',   gu:'ફાગણ',       mr:'फाल्गुन',    kn:'ಫಾಲ್ಗುಣ',     ml:'ഫാൽഗുനം',   pa:'ਫੱਗਣ',       or:'ଫାଲ୍ଗୁନ' },
  ];

  // Griha Pravesh authoritative rules (per Vedic shastra references —
  // Brihat-Samhita and Muhurta-chintamani as cited by drikpanchang):
  //   • Auspicious lunar months:  Magha, Phalguna, Vaishakha, Jyeshtha
  //   • Auspicious tithis:        Dwitiya, Tritiya, Panchami, Saptami,
  //                               Dashami, Ekadashi, Trayodashi (Shukla)
  //   • Auspicious nakshatras:    Rohini, Mrigashira, Anuradha, Chitra,
  //                               Uttara Phalguni, Uttara Ashadha,
  //                               Uttara Bhadrapada, Revati
  //   • Allowed weekdays:         Mon, Wed, Thu, Fri (Tue & Sat are avoided)
  //   • Required: Shukla Paksha (waxing moon)
  const GP_GRIHA_RULES = {
    months:     [11, 12, 2, 3],                               // Magha, Phalguna, Vaishakha, Jyeshtha
    tithis:     [2, 3, 5, 7, 10, 11, 13],                     // shukla paksha tithi numbers
    nakshatras: [4, 5, 12, 14, 17, 21, 26, 27],               // Rohini..Revati
    weekdays:   [1, 3, 4, 5],                                 // Mon, Wed, Thu, Fri
  };

  function gpFindGrihaPraveshDates(year) {
    const out = [];
    const start = new Date(year, 0, 1);
    const end   = new Date(year, 11, 31);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      if (!GP_GRIHA_RULES.weekdays.includes(wd)) continue;
      const p = gpPanchang(d);
      if (p.paksha !== 'Shukla') continue;
      if (!GP_GRIHA_RULES.tithis.includes(p.tithi)) continue;
      if (!GP_GRIHA_RULES.nakshatras.includes(p.nakshatra)) continue;
      if (!GP_GRIHA_RULES.months.includes(p.hMonth)) continue;
      const sr  = gpSunriseSunset(d);
      const tEnd = gpTithiEnd(d, p.tithi);
      const nEnd = gpNakshatraEnd(d, p.nakshatra);
      out.push({ date: new Date(d), ...p, weekday: wd,
                 sunrise: sr.sunrise, sunset: sr.sunset,
                 tithiEnd: tEnd, nakshatraEnd: nEnd });
    }
    return out;
  }

  // Sunrise/sunset for India default location (lat 23°N, lon 78°E, IST=UTC+5:30).
  // Uses standard NOAA approximation; output is local IST Date object on the
  // same calendar day as `date`.
  function gpSunriseSunset(date) {
    const lat = 23.0, lon = 78.0;
    const N = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
                          Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
    const gamma = 2 * Math.PI / 365 * (N - 1);
    const decl = 0.006918
      - 0.399912 * Math.cos(gamma)   + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2*gamma) + 0.000907 * Math.sin(2*gamma)
      - 0.002697 * Math.cos(3*gamma) + 0.001480 * Math.sin(3*gamma);
    const eqt = 229.18 * (0.000075
      + 0.001868 * Math.cos(gamma)   - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2*gamma) - 0.040849 * Math.sin(2*gamma));
    const latR = lat * Math.PI / 180;
    const cosH = (Math.cos(90.833 * Math.PI/180) - Math.sin(latR) * Math.sin(decl))
                / (Math.cos(latR) * Math.cos(decl));
    if (cosH > 1 || cosH < -1) return { sunrise: null, sunset: null };
    const ha = Math.acos(cosH) * 180 / Math.PI;     // degrees
    // Solar noon (UTC minutes) = 720 - 4*lon - eqt
    const noon = 720 - 4 * lon - eqt;
    const srUtcMin = noon - 4 * ha;
    const ssUtcMin = noon + 4 * ha;
    // Convert UTC minutes → IST Date (UTC+5:30)
    const mkLocal = (utcMin) => {
      const ms = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0)
               + utcMin * 60000 + (5*60 + 30) * 60000;
      return new Date(ms);
    };
    return { sunrise: mkLocal(srUtcMin), sunset: mkLocal(ssUtcMin) };
  }

  // Find the moment in the next ~36h when the current tithi ends (elongation
  // crosses the next 12° boundary). Returns a JS Date in local IST.
  function gpTithiEnd(date, currentTithi) {
    // Step in 30-minute increments and find the boundary crossing.
    const target = currentTithi * 12;   // upper boundary of this tithi
    const startMs = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 30, 0);
    for (let k = 0; k < 96; k++) {
      const t = new Date(startMs + k * 30 * 60000);
      const jd = gpJD(t);
      const e = gpNorm(gpMoonLong(jd) - gpSunLong(jd));
      // tithi count at this moment
      const tNow = Math.floor(e / 12) + 1;
      if (tNow !== currentTithi) {
        // Refine to the nearest minute
        let lo = new Date(startMs + (k-1) * 30 * 60000);
        let hi = t;
        for (let j = 0; j < 30; j++) {
          const mid = new Date((lo.getTime() + hi.getTime()) / 2);
          const eM = gpNorm(gpMoonLong(gpJD(mid)) - gpSunLong(gpJD(mid)));
          const tM = Math.floor(eM / 12) + 1;
          if (tM === currentTithi) lo = mid; else hi = mid;
        }
        // Convert to IST Date
        return new Date(hi.getTime() + (5*60+30) * 60000);
      }
    }
    return null;
  }

  // Find when the current nakshatra ends (sidereal moon crosses next 13°20').
  function gpNakshatraEnd(date, currentNak) {
    const startMs = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 30, 0);
    for (let k = 0; k < 96; k++) {
      const t = new Date(startMs + k * 30 * 60000);
      const jd = gpJD(t);
      const moonNi = gpNorm(gpMoonLong(jd) - gpAyanamsha(jd));
      const nNow = Math.floor(moonNi / (360/27)) + 1;
      if (nNow !== currentNak) {
        let lo = new Date(startMs + (k-1) * 30 * 60000);
        let hi = t;
        for (let j = 0; j < 30; j++) {
          const mid = new Date((lo.getTime() + hi.getTime()) / 2);
          const moonM = gpNorm(gpMoonLong(gpJD(mid)) - gpAyanamsha(gpJD(mid)));
          const nM = Math.floor(moonM / (360/27)) + 1;
          if (nM === currentNak) lo = mid; else hi = mid;
        }
        return new Date(hi.getTime() + (5*60+30) * 60000);
      }
    }
    return null;
  }

  // Multilingual labels for the Griha Pravesh page UI.
  const GP_LABELS = {
    intro:      { en:'Auspicious dates and Muhurat timings for Griha Pravesh — the Hindu housewarming ceremony performed when entering a new home. Dates below are computed live for your selected year using the classical rules.', hi:'गृह प्रवेश हेतु शुभ तिथियाँ एवं मुहूर्त समय। नीचे की तिथियाँ चयनित वर्ष के लिए शास्त्रीय नियमों के अनुसार स्वतः निकाली गई हैं।', te:'గృహ ప్రవేశానికి శుభ తేదీలు మరియు ముహూర్త సమయాలు. క్రింది తేదీలు ఎంచుకున్న సంవత్సరానికి శాస్త్రీయ నియమాల ప్రకారం స్వయంచాలకంగా లెక్కించబడతాయి.', ta:'கிரஹ பிரவேசத்திற்கான சுப தேதிகள் மற்றும் முகூர்த்த நேரங்கள். கீழ் உள்ள தேதிகள் தேர்ந்தெடுத்த ஆண்டிற்கான சாஸ்திர விதிகளின்படி தானாகவே கணக்கிடப்படுகின்றன.', bn:'গৃহ প্রবেশের জন্য শুভ তারিখ ও মুহূর্ত সময়। নিচের তারিখগুলি নির্বাচিত বছরের জন্য শাস্ত্রীয় নিয়ম অনুযায়ী স্বয়ংক্রিয়ভাবে গণনা করা হয়েছে।', gu:'ગૃહ પ્રવેશ માટે શુભ તારીખો અને મુહૂર્ત સમય. નીચેની તારીખો પસંદ કરેલ વર્ષ માટે શાસ્ત્રીય નિયમો અનુસાર સ્વયંચાલિત રીતે ગણવામાં આવે છે.', mr:'गृह प्रवेशासाठी शुभ तारखा व मुहूर्त वेळा. खालील तारखा निवडलेल्या वर्षासाठी शास्त्रीय नियमांनुसार आपोआप काढलेल्या आहेत.', kn:'ಗೃಹ ಪ್ರವೇಶಕ್ಕೆ ಶುಭ ದಿನಾಂಕಗಳು ಮತ್ತು ಮುಹೂರ್ತ ಸಮಯಗಳು. ಕೆಳಗಿನ ದಿನಾಂಕಗಳು ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಷಕ್ಕಾಗಿ ಶಾಸ್ತ್ರೀಯ ನಿಯಮಗಳ ಪ್ರಕಾರ ಸ್ವಯಂ-ಲೆಕ್ಕಾಚಾರ ಮಾಡಲಾಗಿದೆ.', ml:'ഗൃഹ പ്രവേശത്തിനുള്ള ശുഭ തീയതികളും മുഹൂർത്ത സമയങ്ങളും. താഴെയുള്ള തീയതികൾ തിരഞ്ഞെടുത്ത വർഷത്തിന് ശാസ്ത്രീയ നിയമങ്ങൾ പ്രകാരം സ്വയം കണക്കാക്കിയിട്ടുള്ളവയാണ്.', pa:'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਲਈ ਸ਼ੁਭ ਤਾਰੀਖਾਂ ਅਤੇ ਮੁਹੂਰਤ ਸਮੇਂ. ਹੇਠਾਂ ਦਿੱਤੀਆਂ ਤਾਰੀਖਾਂ ਚੁਣੇ ਹੋਏ ਸਾਲ ਲਈ ਸ਼ਾਸਤਰੀ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਆਪਣੇ-ਆਪ ਗਣਨਾ ਕੀਤੀਆਂ ਗਈਆਂ ਹਨ.', or:'ଗୃହ ପ୍ରବେଶ ପାଇଁ ଶୁଭ ତାରିଖ ଓ ମୁହୂର୍ତ୍ତ ସମୟ। ତଳର ତାରିଖଗୁଡ଼ିକ ଚୟନିତ ବର୍ଷ ପାଇଁ ଶାସ୍ତ୍ରୀୟ ନିୟମ ଅନୁଯାୟୀ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଗଣନା କରାଯାଇଛି।' },
    selectYear: { en:'Select Year', hi:'वर्ष चुनें', te:'సంవత్సరం ఎంచుకోండి', ta:'ஆண்டு தேர்வு', bn:'বছর নির্বাচন', gu:'વર્ષ પસંદ કરો', mr:'वर्ष निवडा', kn:'ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ', ml:'വർഷം തിരഞ്ഞെടുക്കുക', pa:'ਸਾਲ ਚੁਣੋ', or:'ବର୍ଷ ଚୟନ କରନ୍ତୁ' },
    rules:      { en:'Muhurat Rules', hi:'मुहूर्त नियम', te:'ముహూర్త నియమాలు', ta:'முகூர்த்த விதிகள்', bn:'মুহূর্ত নিয়ম', gu:'મુહૂર્ત નિયમો', mr:'मुहूर्त नियम', kn:'ಮುಹೂರ್ತ ನಿಯಮಗಳು', ml:'മുഹൂർത്ത നിയമങ്ങൾ', pa:'ਮੁਹੂਰਤ ਨਿਯਮ', or:'ମୁହୂର୍ତ୍ତ ନିୟମ' },
    upcoming:   { en:'Upcoming Auspicious Dates', hi:'आगामी शुभ तिथियाँ', te:'రాబోయే శుభ తేదీలు', ta:'வரவிருக்கும் சுப தேதிகள்', bn:'আসন্ন শুভ তারিখ', gu:'આવનાર શુભ તારીખો', mr:'आगामी शुभ तारखा', kn:'ಮುಂಬರುವ ಶುಭ ದಿನಾಂಕಗಳು', ml:'വരുന്ന ശുഭ തീയതികൾ', pa:'ਆਉਣ ਵਾਲੀਆਂ ਸ਼ੁਭ ਤਾਰੀਖਾਂ', or:'ଆଗାମୀ ଶୁଭ ତାରିଖ' },
    past:       { en:'Past Dates', hi:'बीती तिथियाँ', te:'గత తేదీలు', ta:'கடந்த தேதிகள்', bn:'অতীত তারিখ', gu:'ભૂતકાળની તારીખો', mr:'मागील तारखा', kn:'ಹಿಂದಿನ ದಿನಾಂಕಗಳು', ml:'കഴിഞ്ഞ തീയതികൾ', pa:'ਬੀਤ ਚੁੱਕੀਆਂ ਤਾਰੀਖਾਂ', or:'ଅତୀତ ତାରିଖ' },
    noDates:    { en:'No dates match the classical Griha Pravesh rules in this year.', hi:'इस वर्ष शास्त्रीय गृह प्रवेश नियमों के अनुरूप कोई तिथि नहीं मिली।', te:'ఈ సంవత్సరం శాస్త్రీయ గృహ ప్రవేశ నియమాలకు తగిన తేదీలు లేవు.', ta:'இந்த ஆண்டில் சாஸ்திர கிரஹ பிரவேச விதிகளுக்கு பொருந்தும் தேதி இல்லை.', bn:'এই বছরে শাস্ত্রীয় গৃহ প্রবেশ নিয়ম অনুযায়ী কোনো তারিখ নেই।', gu:'આ વર્ષમાં શાસ્ત્રીય ગૃહ પ્રવેશ નિયમો અનુરૂપ કોઈ તારીખ નથી.', mr:'या वर्षात शास्त्रीय गृहप्रवेश नियमांना अनुसरून कोणतीही तारीख नाही.', kn:'ಈ ವರ್ಷ ಶಾಸ್ತ್ರೀಯ ಗೃಹ ಪ್ರವೇಶ ನಿಯಮಗಳಿಗೆ ಹೊಂದುವ ದಿನಾಂಕಗಳಿಲ್ಲ.', ml:'ഈ വർഷം ശാസ്ത്രീയ ഗൃഹ പ്രവേശ നിയമങ്ങൾക്ക് അനുയോജ്യമായ തീയതികളില്ല.', pa:'ਇਸ ਸਾਲ ਸ਼ਾਸਤਰੀ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਕੋਈ ਤਾਰੀਖ ਨਹੀਂ ਮਿਲੀ.', or:'ଏହି ବର୍ଷ ଶାସ୍ତ୍ରୀୟ ଗୃହ ପ୍ରବେଶ ନିୟମ ଅନୁଯାୟୀ କୌଣସି ତାରିଖ ନାହିଁ।' },
    colDate:    { en:'Date', hi:'दिनांक', te:'తేదీ', ta:'தேதி', bn:'তারিখ', gu:'તારીખ', mr:'दिनांक', kn:'ದಿನಾಂಕ', ml:'തീയതി', pa:'ਤਾਰੀਖ਼', or:'ତାରିଖ' },
    colDay:     { en:'Day', hi:'वार', te:'వారం', ta:'நாள்', bn:'বার', gu:'વાર', mr:'वार', kn:'ವಾರ', ml:'ദിവസം', pa:'ਦਿਨ', or:'ବାର' },
    colTithi:   { en:'Tithi', hi:'तिथि', te:'తిథి', ta:'திதி', bn:'তিথি', gu:'તિથિ', mr:'तिथी', kn:'ತಿಥಿ', ml:'തിഥി', pa:'ਤਿਥੀ', or:'ତିଥି' },
    colNak:     { en:'Nakshatra', hi:'नक्षत्र', te:'నక్షత్రం', ta:'நட்சத்திரம்', bn:'নক্ষত্র', gu:'નક્ષત્ર', mr:'नक्षत्र', kn:'ನಕ್ಷತ್ರ', ml:'നക്ഷത്രം', pa:'ਨਛੱਤਰ', or:'ନକ୍ଷତ୍ର' },
    colMonth:   { en:'Hindu Month', hi:'हिन्दू मास', te:'హిందూ మాసం', ta:'இந்து மாதம்', bn:'হিন্দু মাস', gu:'હિંદુ માસ', mr:'हिंदू महिना', kn:'ಹಿಂದೂ ಮಾಸ', ml:'ഹിന്ദു മാസം', pa:'ਹਿੰਦੂ ਮਹੀਨਾ', or:'ହିନ୍ଦୁ ମାସ' },
    colWindow:  { en:'Muhurat Window', hi:'मुहूर्त समय', te:'ముహూర్త సమయం', ta:'முகூர்த்த நேரம்', bn:'মুহূর্ত সময়', gu:'મુહૂર્ત સમય', mr:'मुहूर्त वेळ', kn:'ಮುಹೂರ್ತ ಸಮಯ', ml:'മുഹൂർത്ത സമയം', pa:'ਮੁਹੂਰਤ ਸਮਾਂ', or:'ମୁହୂର୍ତ୍ତ ସମୟ' },
    sunriseToSunset: { en:'Sunrise → Sunset (consult local panchang for exact muhurat)', hi:'सूर्योदय → सूर्यास्त (सटीक मुहूर्त के लिए स्थानीय पंचांग देखें)', te:'సూర్యోదయం → సూర్యాస్తమయం (ఖచ్చితమైన ముహూర్తం కోసం స్థానిక పంచాంగం చూడండి)', ta:'சூரிய உதயம் → அஸ்தமனம் (சரியான முகூர்த்தத்திற்கு உள்ளூர் பஞ்சாங்கம் பார்க்கவும்)', bn:'সূর্যোদয় → সূর্যাস্ত (সঠিক মুহূর্তের জন্য স্থানীয় পঞ্জিকা দেখুন)', gu:'સૂર્યોદય → સૂર્યાસ્ત (ચોક્કસ મુહૂર્ત માટે સ્થાનિક પંચાંગ જુઓ)', mr:'सूर्योदय → सूर्यास्त (अचूक मुहूर्तासाठी स्थानिक पंचांग पहा)', kn:'ಸೂರ್ಯೋದಯ → ಸೂರ್ಯಾಸ್ತ (ನಿಖರ ಮುಹೂರ್ತಕ್ಕಾಗಿ ಸ್ಥಳೀಯ ಪಂಚಾಂಗ ನೋಡಿ)', ml:'സൂര്യോദയം → സൂര്യാസ്തമയം (കൃത്യ മുഹൂർത്തത്തിന് പ്രാദേശിക പഞ്ചാംഗം നോക്കുക)', pa:'ਸੂਰਜ ਚੜ੍ਹਨਾ → ਸੂਰਜ ਛਿਪਣਾ (ਸਹੀ ਮੁਹੂਰਤ ਲਈ ਸਥਾਨਕ ਪੰਚਾਂਗ ਵੇਖੋ)', or:'ସୂର୍ଯ୍ୟୋଦୟ → ସୂର୍ଯ୍ୟାସ୍ତ (ସଠିକ ମୁହୂର୍ତ୍ତ ପାଇଁ ସ୍ଥାନୀୟ ପଞ୍ଚାଙ୍ଗ ଦେଖନ୍ତୁ)' },
    avoidNote:  { en:'Avoid: Bhadra, Rahu Kalam, Yamaganda, Krishna Paksha (waning moon), Tuesdays and Saturdays.', hi:'त्याज्य: भद्रा, राहु काल, यमगण्ड, कृष्ण पक्ष (अवरोही चंद्र), मंगलवार एवं शनिवार।', te:'నివారణీయం: భద్ర, రాహు కాలం, యమగండం, కృష్ణ పక్షం (క్షీణ చంద్రుడు), మంగళవారం, శనివారం.', ta:'தவிர்க்க: பத்திரை, ராகு காலம், யமகண்டம், கிருஷ்ண பக்ஷம் (தேய்பிறை), செவ்வாய் மற்றும் சனிக்கிழமைகள்.', bn:'এড়ান: ভদ্রা, রাহু কাল, যমগণ্ড, কৃষ্ণ পক্ষ (ক্ষীয়মাণ চাঁদ), মঙ্গল ও শনিবার.', gu:'ટાળો: ભદ્રા, રાહુ કાલ, યમગંડ, કૃષ્ણ પક્ષ (ક્ષય ચંદ્ર), મંગળવાર અને શનિવાર.', mr:'टाळा: भद्रा, राहू काळ, यमगंड, कृष्ण पक्ष (क्षीण चंद्र), मंगळवार व शनिवार.', kn:'ತಪ್ಪಿಸಿ: ಭದ್ರ, ರಾಹು ಕಾಲ, ಯಮಗಂಡ, ಕೃಷ್ಣ ಪಕ್ಷ (ಕ್ಷೀಣ ಚಂದ್ರ), ಮಂಗಳವಾರ ಮತ್ತು ಶನಿವಾರ.', ml:'ഒഴിവാക്കുക: ഭദ്ര, രാഹു കാലം, യമഗണ്ഡം, കൃഷ്ണ പക്ഷം (ക്ഷീണ ചന്ദ്രൻ), ചൊവ്വ, ശനി ദിവസങ്ങൾ.', pa:'ਟਾਲੋ: ਭਦ੍ਰਾ, ਰਾਹੂ ਕਾਲ, ਯਮਗੰਡ, ਕ੍ਰਿਸ਼ਨ ਪੱਖ (ਘਟਦਾ ਚੰਦਰਮਾ), ਮੰਗਲਵਾਰ ਅਤੇ ਸ਼ਨੀਵਾਰ.', or:'ଏଡ଼ାନ୍ତୁ: ଭଦ୍ରା, ରାହୁ କାଳ, ଯମଗଣ୍ଡ, କୃଷ୍ଣ ପକ୍ଷ (କ୍ଷୟ ଚନ୍ଦ୍ର), ମଙ୍ଗଳବାର ଓ ଶନିବାର।' },
    todayBadge: { en:'Today', hi:'आज', te:'ఈరోజు', ta:'இன்று', bn:'আজ', gu:'આજે', mr:'आज', kn:'ಇಂದು', ml:'ഇന്ന്', pa:'ਅੱਜ', or:'ଆଜି' },
    legend:     { en:'These dates satisfy all five classical conditions: lunar month, tithi, nakshatra, weekday and Shukla Paksha.', hi:'ये तिथियाँ सभी पाँच शास्त्रीय शर्तें पूरी करती हैं: लुनार मास, तिथि, नक्षत्र, वार और शुक्ल पक्ष।', te:'ఈ తేదీలు ఐదు శాస్త్రీయ షరతులను తీర్చుతాయి: చాంద్ర మాసం, తిథి, నక్షత్రం, వారం, శుక్ల పక్షం.', ta:'இந்த தேதிகள் ஐந்து சாஸ்திர நிபந்தனைகளை பூர்த்தி செய்கின்றன: சந்திர மாதம், திதி, நட்சத்திரம், கிழமை, சுக்ல பக்ஷம்.', bn:'এই তারিখগুলি সমস্ত পাঁচটি শাস্ত্রীয় শর্ত পূরণ করে: চান্দ্র মাস, তিথি, নক্ষত্র, বার ও শুক্ল পক্ষ।', gu:'આ તારીખો બધી પાંચ શાસ્ત્રીય શરતો પૂરી કરે છે: ચાંદ્ર માસ, તિથિ, નક્ષત્ર, વાર અને શુક્લ પક્ષ.', mr:'या तारखा सर्व पाच शास्त्रीय अटी पूर्ण करतात: चांद्र महिना, तिथी, नक्षत्र, वार व शुक्ल पक्ष.', kn:'ಈ ದಿನಾಂಕಗಳು ಎಲ್ಲಾ ಐದು ಶಾಸ್ತ್ರೀಯ ಷರತ್ತುಗಳನ್ನು ಪೂರೈಸುತ್ತವೆ: ಚಾಂದ್ರ ಮಾಸ, ತಿಥಿ, ನಕ್ಷತ್ರ, ವಾರ ಮತ್ತು ಶುಕ್ಲ ಪಕ್ಷ.', ml:'ഈ തീയതികൾ അഞ്ച് ശാസ്ത്രീയ വ്യവസ്ഥകളും പാലിക്കുന്നു: ചാന്ദ്ര മാസം, തിഥി, നക്ഷത്രം, വാരം, ശുക്ല പക്ഷം.', pa:'ਇਹ ਤਾਰੀਖਾਂ ਪੰਜੇ ਸ਼ਾਸਤਰੀ ਸ਼ਰਤਾਂ ਪੂਰੀਆਂ ਕਰਦੀਆਂ ਹਨ: ਚੰਦਰ ਮਹੀਨਾ, ਤਿਥੀ, ਨਛੱਤਰ, ਵਾਰ ਅਤੇ ਸ਼ੁਕਲ ਪੱਖ.', or:'ଏହି ତାରିଖଗୁଡ଼ିକ ସମସ୍ତ ପାଞ୍ଚ ଶାସ୍ତ୍ରୀୟ ସର୍ତ୍ତ ପୂରଣ କରନ୍ତି: ଚାନ୍ଦ୍ର ମାସ, ତିଥି, ନକ୍ଷତ୍ର, ବାର ଓ ଶୁକ୍ଳ ପକ୍ଷ।' },
    rule1:      { en:'Auspicious Months: Magha, Phalguna, Vaishakha, Jyeshtha', hi:'शुभ मास: माघ, फाल्गुन, वैशाख, ज्येष्ठ', te:'శుభ మాసాలు: మాఘ, ఫాల్గుణ, వైశాఖ, జ్యేష్ఠ', ta:'சுப மாதங்கள்: மாசி, பங்குனி, வைகாசி, ஆனி', bn:'শুভ মাস: মাঘ, ফাল্গুন, বৈশাখ, জ্যৈষ্ঠ', gu:'શુભ માસ: માઘ, ફાગણ, વૈશાખ, જ્યેષ્ઠ', mr:'शुभ मास: माघ, फाल्गुन, वैशाख, ज्येष्ठ', kn:'ಶುಭ ಮಾಸಗಳು: ಮಾಘ, ಫಾಲ್ಗುಣ, ವೈಶಾಖ, ಜ್ಯೇಷ್ಠ', ml:'ശുഭ മാസങ്ങൾ: മാഘം, ഫാൽഗുനം, വൈശാഖം, ജ്യേഷ്ഠം', pa:'ਸ਼ੁਭ ਮਹੀਨੇ: ਮਾਘ, ਫੱਗਣ, ਵਿਸਾਖ, ਜੇਠ', or:'ଶୁଭ ମାସ: ମାଘ, ଫାଲ୍ଗୁନ, ବୈଶାଖ, ଜ୍ୟେଷ୍ଠ' },
    rule2:      { en:'Auspicious Tithis: 2, 3, 5, 7, 10, 11, 13 (Shukla Paksha)', hi:'शुभ तिथियाँ: द्वितीया, तृतीया, पञ्चमी, सप्तमी, दशमी, एकादशी, त्रयोदशी (शुक्ल पक्ष)', te:'శుభ తిథులు: విదియ, తదియ, పంచమి, సప్తమి, దశమి, ఏకాదశి, త్రయోదశి (శుక్ల పక్షం)', ta:'சுப திதிகள்: துவிதியை, திருதியை, பஞ்சமி, சப்தமி, தசமி, ஏகாதசி, த்ரயோதசி (சுக்ல பக்ஷம்)', bn:'শুভ তিথি: দ্বিতীয়া, তৃতীয়া, পঞ্চমী, সপ্তমী, দশমী, একাদশী, ত্রয়োদশী (শুক্ল পক্ষ)', gu:'શુભ તિથિ: દ્વિતીયા, તૃતીયા, પંચમી, સપ્તમી, દશમી, એકાદશી, ત્રયોદશી (શુક્લ પક્ષ)', mr:'शुभ तिथी: द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, त्रयोदशी (शुक्ल पक्ष)', kn:'ಶುಭ ತಿಥಿಗಳು: ಬಿದಿಗೆ, ತದಿಗೆ, ಪಂಚಮಿ, ಸಪ್ತಮಿ, ದಶಮಿ, ಏಕಾದಶಿ, ತ್ರಯೋದಶಿ (ಶುಕ್ಲ ಪಕ್ಷ)', ml:'ശുഭ തിഥികൾ: ദ്വിതീയ, തൃതീയ, പഞ്ചമി, സപ്തമി, ദശമി, ഏകാദശി, ത്രയോദശി (ശുക്ല പക്ഷം)', pa:'ਸ਼ੁਭ ਤਿਥੀਆਂ: ਦੁਤਿਆ, ਤ੍ਰਿਤੀਆ, ਪੰਚਮੀ, ਸਪਤਮੀ, ਦਸ਼ਮੀ, ਇਕਾਦਸ਼ੀ, ਤ੍ਰਯੋਦਸ਼ੀ (ਸ਼ੁਕਲ ਪੱਖ)', or:'ଶୁଭ ତିଥି: ଦ୍ୱିତୀୟା, ତୃତୀୟା, ପଞ୍ଚମୀ, ସପ୍ତମୀ, ଦଶମୀ, ଏକାଦଶୀ, ତ୍ରୟୋଦଶୀ (ଶୁକ୍ଳ ପକ୍ଷ)' },
    rule3:      { en:'Auspicious Nakshatras: Rohini, Mrigashira, Uttara Phalguni, Chitra, Anuradha, Uttara Ashadha, Uttara Bhadrapada, Revati', hi:'शुभ नक्षत्र: रोहिणी, मृगशिरा, उत्तर फाल्गुनी, चित्रा, अनुराधा, उत्तर आषाढ़ा, उत्तर भाद्रपद, रेवती', te:'శుభ నక్షత్రాలు: రోహిణి, మృగశిర, ఉత్తర ఫల్గుణి, చిత్త, అనురాధ, ఉత్తరాషాఢ, ఉత్తరాభాద్ర, రేవతి', ta:'சுப நட்சத்திரங்கள்: ரோகிணி, மிருகசீரிடம், உத்திரம், சித்திரை, அனுஷம், உத்திராடம், உத்திரட்டாதி, ரேவதி', bn:'শুভ নক্ষত্র: রোহিণী, মৃগশিরা, উত্তর ফাল্গুনী, চিত্রা, অনুরাধা, উত্তরাষাঢ়া, উত্তর ভাদ্রপদ, রেবতী', gu:'શુભ નક્ષત્ર: રોહિણી, મૃગશીર્ષ, ઉત્તર ફાલ્ગુની, ચિત્રા, અનુરાધા, ઉત્તરાષાઢા, ઉત્તર ભાદ્રપદ, રેવતી', mr:'शुभ नक्षत्रे: रोहिणी, मृगशीर्ष, उत्तरा फाल्गुनी, चित्रा, अनुराधा, उत्तराषाढा, उत्तरा भाद्रपदा, रेवती', kn:'ಶುಭ ನಕ್ಷತ್ರಗಳು: ರೋಹಿಣಿ, ಮೃಗಶಿರ, ಉತ್ತರ ಫಲ್ಗುಣಿ, ಚಿತ್ತ, ಅನುರಾಧ, ಉತ್ತರಾಷಾಢ, ಉತ್ತರ ಭಾದ್ರಪದ, ರೇವತಿ', ml:'ശുഭ നക്ഷത്രങ്ങൾ: രോഹിണി, മകയിരം, ഉത്രം, ചിത്ര, അനിഴം, ഉത്രാടം, ഉത്രട്ടാതി, രേവതി', pa:'ਸ਼ੁਭ ਨਛੱਤਰ: ਰੋਹਿਣੀ, ਮ੍ਰਿਗਸ਼ਿਰਾ, ਉੱਤਰ ਫਲਗੁਣੀ, ਚਿਤ੍ਰਾ, ਅਨੁਰਾਧਾ, ਉੱਤਰ ਅਸ਼ਾੜਾ, ਉੱਤਰ ਭਾਦ੍ਰਪਦ, ਰੇਵਤੀ', or:'ଶୁଭ ନକ୍ଷତ୍ର: ରୋହିଣୀ, ମୃଗଶିରା, ଉତ୍ତର ଫାଲ୍ଗୁନୀ, ଚିତ୍ରା, ଅନୁରାଧା, ଉତ୍ତରାଷାଢ଼ା, ଉତ୍ତର ଭାଦ୍ରପଦ, ରେବତୀ' },
    rule4:      { en:'Allowed Weekdays: Monday, Wednesday, Thursday, Friday', hi:'शुभ वार: सोमवार, बुधवार, गुरुवार, शुक्रवार', te:'శుభ వారాలు: సోమవారం, బుధవారం, గురువారం, శుక్రవారం', ta:'சுப கிழமைகள்: திங்கள், புதன், வியாழன், வெள்ளி', bn:'শুভ বার: সোম, বুধ, বৃহস্পতি, শুক্রবার', gu:'શુભ વાર: સોમ, બુધ, ગુરુ, શુક્ર', mr:'शुभ वार: सोमवार, बुधवार, गुरुवार, शुक्रवार', kn:'ಶುಭ ವಾರಗಳು: ಸೋಮ, ಬುಧ, ಗುರು, ಶುಕ್ರವಾರ', ml:'ശുഭ ദിവസങ്ങൾ: തിങ്കൾ, ബുധൻ, വ്യാഴം, വെള്ളി', pa:'ਸ਼ੁਭ ਵਾਰ: ਸੋਮਵਾਰ, ਬੁੱਧਵਾਰ, ਵੀਰਵਾਰ, ਸ਼ੁੱਕਰਵਾਰ', or:'ଶୁଭ ବାର: ସୋମବାର, ବୁଧବାର, ଗୁରୁବାର, ଶୁକ୍ରବାର' },
  };

  // Extra labels used by the drikpanchang-style card layout.
  const GP_CARD_LABELS = {
    titleYear:  { en:'Griha Pravesh Muhurat in {Y}', hi:'गृह प्रवेश मुहूर्त — {Y}', te:'గృహ ప్రవేశ ముహూర్తం — {Y}', ta:'கிரஹ பிரவேச முகூர்த்தம் — {Y}', bn:'গৃহ প্রবেশ মুহূর্ত — {Y}', gu:'ગૃહ પ્રવેશ મુહૂર્ત — {Y}', mr:'गृह प्रवेश मुहूर्त — {Y}', kn:'ಗೃಹ ಪ್ರವೇಶ ಮುಹೂರ್ತ — {Y}', ml:'ഗൃഹ പ്രവേശ മുഹൂർത്തം — {Y}', pa:'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਮੁਹੂਰਤ — {Y}', or:'ଗୃହ ପ୍ରବେଶ ମୁହୂର୍ତ୍ତ — {Y}' },
    cardTitle:  { en:'Griha Pravesh Muhurat', hi:'गृह प्रवेश मुहूर्त', te:'గృహ ప్రవేశ ముహూర్తం', ta:'கிரஹ பிரவேச முகூர்த்தம்', bn:'গৃহ প্রবেশ মুহূর্ত', gu:'ગૃહ પ્રવેશ મુહૂર્ત', mr:'गृह प्रवेश मुहूर्त', kn:'ಗೃಹ ಪ್ರವೇಶ ಮುಹೂರ್ತ', ml:'ഗൃഹ പ്രവേശ മുഹൂർത്തം', pa:'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਮੁਹੂਰਤ', or:'ଗୃହ ପ୍ରବେଶ ମୁହୂର୍ତ୍ତ' },
    rowMuhurat: { en:'Muhurat',     hi:'मुहूर्त',  te:'ముహూర్తం', ta:'முகூர்த்தம்', bn:'মুহূর্ত',  gu:'મુહૂર્ત',  mr:'मुहूर्त',   kn:'ಮುಹೂರ್ತ',   ml:'മുഹൂർത്തം', pa:'ਮੁਹੂਰਤ', or:'ମୁହୂର୍ତ୍ତ' },
    rowTithi:   { en:'Tithi',       hi:'तिथि',    te:'తిథి',     ta:'திதி',      bn:'তিথি',    gu:'તિથિ',    mr:'तिथी',     kn:'ತಿಥಿ',     ml:'തിഥി',    pa:'ਤਿਥੀ',  or:'ତିଥି' },
    rowNak:     { en:'Nakshatra',   hi:'नक्षत्र',  te:'నక్షత్రం', ta:'நட்சத்திரம்', bn:'নক্ষত্র',  gu:'નક્ષત્ર',  mr:'नक्षत्र',  kn:'ನಕ್ಷತ್ರ',   ml:'നക്ഷത്രം', pa:'ਨਛੱਤਰ', or:'ନକ୍ଷତ୍ର' },
    rowMonth:   { en:'Hindu Month', hi:'हिन्दू मास', te:'హిందూ మాసం', ta:'இந்து மாதம்', bn:'হিন্দু মাস', gu:'હિંદુ માસ', mr:'हिंदू महिना', kn:'ಹಿಂದೂ ಮಾಸ', ml:'ഹിന്ദു മാസം', pa:'ਹਿੰਦੂ ਮਹੀਨਾ', or:'ହିନ୍ଦୁ ମାସ' },
    rowDay:     { en:'Day',         hi:'वार',     te:'వారం',    ta:'நாள்',     bn:'বার',     gu:'વાર',     mr:'वार',     kn:'ವಾರ',     ml:'ദിവസം',  pa:'ਦਿਨ',  or:'ବାର' },
    upto:       { en:'upto',        hi:'तक',      te:'వరకు',    ta:'வரை',     bn:'পর্যন্ত', gu:'સુધી',    mr:'पर्यंत',   kn:'ವರೆಗೆ',    ml:'വരെ',    pa:'ਤੱਕ',   or:'ପର୍ଯ୍ୟନ୍ତ' },
    to:         { en:'to',          hi:'से',      te:'నుండి',    ta:'முதல்',    bn:'থেকে',   gu:'થી',     mr:'ते',      kn:'ರಿಂದ',     ml:'മുതൽ',   pa:'ਤੋਂ',   or:'ରୁ' },
    location:   { en:'Timings shown for Bhopal, India (IST). Muhurat varies by city — for exact local timings consult a panchang for your location.', hi:'समय भोपाल, भारत (IST) के लिए दिखाए गए हैं। मुहूर्त नगर अनुसार बदलता है — सटीक स्थानीय समय के लिए अपने नगर का पंचांग देखें।', te:'సమయాలు భోపాల్, భారతదేశం (IST) కోసం చూపబడ్డాయి. ముహూర్తం నగరాన్ని బట్టి మారుతుంది — ఖచ్చితమైన స్థానిక సమయాల కోసం మీ నగర పంచాంగాన్ని చూడండి.', ta:'நேரங்கள் போபால், இந்தியா (IST)-க்காக காட்டப்பட்டுள்ளன. முகூர்த்தம் நகரத்திற்கேற்ப மாறுபடும் — சரியான உள்ளூர் நேரங்களுக்கு உங்கள் நகர பஞ்சாங்கத்தைப் பார்க்கவும்.', bn:'সময় ভোপাল, ভারত (IST)-এর জন্য দেখানো হয়েছে। মুহূর্ত শহর অনুসারে ভিন্ন হয় — সঠিক স্থানীয় সময়ের জন্য আপনার শহরের পঞ্জিকা দেখুন।', gu:'સમય ભોપાલ, ભારત (IST) માટે દર્શાવેલ છે. મુહૂર્ત શહેર પ્રમાણે બદલાય છે — ચોક્કસ સ્થાનિક સમય માટે તમારા શહેરનો પંચાંગ જુઓ.', mr:'वेळा भोपाळ, भारत (IST) साठी दाखवल्या आहेत. मुहूर्त शहरानुसार बदलतो — अचूक स्थानिक वेळांसाठी आपल्या शहराचा पंचांग पहा.', kn:'ಸಮಯಗಳು ಭೋಪಾಲ್, ಭಾರತ (IST) ಗೆ ತೋರಿಸಲಾಗಿದೆ. ಮುಹೂರ್ತ ನಗರವನ್ನು ಅವಲಂಬಿಸಿ ಬದಲಾಗುತ್ತದೆ — ನಿಖರ ಸ್ಥಳೀಯ ಸಮಯಕ್ಕಾಗಿ ನಿಮ್ಮ ನಗರದ ಪಂಚಾಂಗ ನೋಡಿ.', ml:'സമയങ്ങൾ ഭോപാൽ, ഇന്ത്യ (IST)-ന് പ്രദർശിപ്പിച്ചിരിക്കുന്നു. മുഹൂർത്തം നഗരത്തിനനുസരിച്ച് മാറുന്നു — കൃത്യ പ്രാദേശിക സമയത്തിന് നിങ്ങളുടെ നഗരത്തിന്റെ പഞ്ചാംഗം നോക്കുക.', pa:'ਸਮੇਂ ਭੋਪਾਲ, ਭਾਰਤ (IST) ਲਈ ਦਿਖਾਏ ਗਏ ਹਨ। ਮੁਹੂਰਤ ਸ਼ਹਿਰ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ — ਸਹੀ ਸਥਾਨਕ ਸਮਿਆਂ ਲਈ ਆਪਣੇ ਸ਼ਹਿਰ ਦਾ ਪੰਚਾਂਗ ਵੇਖੋ.', or:'ସମୟ ଭୋପାଳ, ଭାରତ (IST) ପାଇଁ ଦେଖାଯାଇଛି। ମୁହୂର୍ତ୍ତ ସହର ଅନୁଯାୟୀ ବଦଳେ — ସଠିକ ସ୍ଥାନୀୟ ସମୟ ପାଇଁ ଆପଣଙ୍କ ସହରର ପଞ୍ଚାଙ୍ଗ ଦେଖନ୍ତୁ।' },
  };

  // ====================================================================
  // Udaya Lagna (Ascendant) — drikpanchang-style table layout.
  // The 12 zodiac signs (rashis) rise on the eastern horizon over a
  // 24-hour cycle. We use a textbook approximation: 12 lagnas of 2 hours
  // each starting from sunrise, beginning with the lagna of the day
  // (the rashi the Sun currently occupies in the sidereal year).
  // ====================================================================
  const LAGNA_KEYS = [
    'mesha','vrishabha','mithuna','karka','simha','kanya',
    'tula','vrischika','dhanu','makara','kumbha','meena'
  ];
  const LAGNA_META = {
    mesha:     { sym:'♈', lord:'Mars',     element:'Fire',  color:'#E83E5A', dark:'#7a1424' },
    vrishabha: { sym:'♉', lord:'Venus',    element:'Earth', color:'#43A65A', dark:'#1f6b32' },
    mithuna:   { sym:'♊', lord:'Mercury',  element:'Air',   color:'#5DA8B8', dark:'#2c5b66' },
    karka:     { sym:'♋', lord:'Moon',     element:'Water', color:'#7AB6E8', dark:'#2a5e8a' },
    simha:     { sym:'♌', lord:'Sun',      element:'Fire',  color:'#E89B3A', dark:'#7a531a' },
    kanya:     { sym:'♍', lord:'Mercury',  element:'Earth', color:'#8BB94A', dark:'#3f5b1d' },
    tula:      { sym:'♎', lord:'Venus',    element:'Air',   color:'#D89BC8', dark:'#6b3559' },
    vrischika: { sym:'♏', lord:'Mars',     element:'Water', color:'#A0455F', dark:'#54172a' },
    dhanu:     { sym:'♐', lord:'Jupiter',  element:'Fire',  color:'#C97A2C', dark:'#6b3d10' },
    makara:    { sym:'♑', lord:'Saturn',   element:'Earth', color:'#5C6E78', dark:'#2a363c' },
    kumbha:    { sym:'♒', lord:'Saturn',   element:'Air',   color:'#6E7CC9', dark:'#2f3870' },
    meena:     { sym:'♓', lord:'Jupiter',  element:'Water', color:'#7CB6A8', dark:'#2f5b51' },
  };
  // Page-title style multilingual names per lagna (covers 11 langs).
  const LAGNA_NAMES = {
    mesha:     { en:'Mesha (Aries)',       hi:'मेष',         te:'మేషం',        ta:'மேஷம்',       bn:'মেষ',        gu:'મેષ',        mr:'मेष',        kn:'ಮೇಷ',       ml:'മേടം',      pa:'ਮੇਖ',       or:'ମେଷ' },
    vrishabha: { en:'Vrishabha (Taurus)',  hi:'वृषभ',        te:'వృషభం',       ta:'ரிஷபம்',      bn:'বৃষ',        gu:'વૃષભ',       mr:'वृषभ',       kn:'ವೃಷಭ',      ml:'ഇടവം',      pa:'ਬਿਰਖ',      or:'ବୃଷ' },
    mithuna:   { en:'Mithuna (Gemini)',    hi:'मिथुन',        te:'మిథునం',      ta:'மிதுனம்',     bn:'মিথুন',      gu:'મિથુન',      mr:'मिथुन',      kn:'ಮಿಥುನ',     ml:'മിഥുനം',    pa:'ਮਿਥੁਨ',     or:'ମିଥୁନ' },
    karka:     { en:'Karka (Cancer)',      hi:'कर्क',         te:'కర్కాటకం',     ta:'கடகம்',        bn:'কর্কট',      gu:'કર્ક',       mr:'कर्क',       kn:'ಕರ್ಕಾಟಕ',   ml:'കർക്കടകം',  pa:'ਕਰਕ',       or:'କର୍କଟ' },
    simha:     { en:'Simha (Leo)',         hi:'सिंह',         te:'సింహం',        ta:'சிம்மம்',     bn:'সিংহ',       gu:'સિંહ',       mr:'सिंह',       kn:'ಸಿಂಹ',      ml:'ചിങ്ങം',    pa:'ਸਿੰਘ',      or:'ସିଂହ' },
    kanya:     { en:'Kanya (Virgo)',       hi:'कन्या',        te:'కన్య',         ta:'கன்னி',       bn:'কন্যা',      gu:'કન્યા',      mr:'कन्या',      kn:'ಕನ್ಯಾ',     ml:'കന്നി',     pa:'ਕੰਨਿਆ',     or:'କନ୍ୟା' },
    tula:      { en:'Tula (Libra)',        hi:'तुला',         te:'తుల',          ta:'துலாம்',       bn:'তুলা',       gu:'તુલા',       mr:'तूळ',        kn:'ತುಲಾ',      ml:'തുലാം',     pa:'ਤੁਲਾ',      or:'ତୁଳା' },
    vrischika: { en:'Vrischika (Scorpio)', hi:'वृश्चिक',       te:'వృశ్చికం',      ta:'விருச்சிகம்', bn:'বৃশ্চিক',    gu:'વૃશ્ચિક',    mr:'वृश्चिक',    kn:'ವೃಶ್ಚಿಕ',   ml:'വൃശ്ചികം',  pa:'ਬਿਛੂਆ',     or:'ବୃଶ୍ଚିକ' },
    dhanu:     { en:'Dhanu (Sagittarius)', hi:'धनु',          te:'ధనుస్సు',       ta:'தனுசு',       bn:'ধনু',        gu:'ધનુ',        mr:'धनु',        kn:'ಧನು',       ml:'ധനു',       pa:'ਧਨੁ',       or:'ଧନୁ' },
    makara:    { en:'Makara (Capricorn)',  hi:'मकर',          te:'మకరం',         ta:'மகரம்',        bn:'মকর',        gu:'મકર',        mr:'मकर',        kn:'ಮಕರ',       ml:'മകരം',      pa:'ਮਕਰ',       or:'ମକର' },
    kumbha:    { en:'Kumbha (Aquarius)',   hi:'कुम्भ',         te:'కుంభం',        ta:'கும்பம்',     bn:'কুম্ভ',      gu:'કુંભ',       mr:'कुंभ',       kn:'ಕುಂಭ',      ml:'കുംഭം',     pa:'ਕੁੰਭ',      or:'କୁମ୍ଭ' },
    meena:     { en:'Meena (Pisces)',      hi:'मीन',          te:'మీనం',         ta:'மீனம்',        bn:'মীন',        gu:'મીન',        mr:'मीन',        kn:'ಮೀನ',       ml:'മീനം',      pa:'ਮੀਨ',       or:'ମୀନ' },
  };
  const LAGNA_LABELS = {
    heroTitle:    { en:'Udaya Lagna — Ascendant Timing', hi:'उदय लग्न — लग्न समय',           te:'ఉదయ లగ్నం — లగ్న సమయం',       ta:'உதய லக்னம் — லக்ன நேரம்',     bn:'উদয় লগ্ন — লগ্ন সময়',         gu:'ઉદય લગ્ન — લગ્ન સમય',           mr:'उदय लग्न — लग्न वेळ',           kn:'ಉದಯ ಲಗ್ನ — ಲಗ್ನ ಸಮಯ',           ml:'ഉദയ ലഗ്നം — ലഗ്ന സമയം',          pa:'ਉਦੈ ਲਗਨ — ਲਗਨ ਸਮਾਂ',           or:'ଉଦୟ ଲଗ୍ନ — ଲଗ୍ନ ସମୟ' },
    chartTitle:   { en:'Lagna Timings for the Day',     hi:'आज के लिए लग्न समय',              te:'నేటికి లగ్న సమయాలు',          ta:'இன்றைய லக்ன நேரங்கள்',         bn:'আজকের লগ্ন সময়',               gu:'આજના માટે લગ્ન સમય',            mr:'आजचे लग्न वेळा',                 kn:'ಇಂದಿನ ಲಗ್ನ ಸಮಯಗಳು',             ml:'ഇന്നത്തെ ലഗ്ന സമയങ്ങൾ',         pa:'ਅੱਜ ਲਈ ਲਗਨ ਸਮੇਂ',                or:'ଆଜିର ଲଗ୍ନ ସମୟ' },
    activeNow:    { en:'Currently Rising',              hi:'अभी उदित',                        te:'ఇప్పుడు ఉదయిస్తోంది',         ta:'இப்போது உதயம்',                bn:'এখন উদিত',                      gu:'હાલ ઉદય',                       mr:'सध्या उदित',                     kn:'ಈಗ ಉದಯ',                          ml:'ഇപ്പോൾ ഉദയം',                    pa:'ਹੁਣ ਉਦੈ',                        or:'ବର୍ତ୍ତମାନ ଉଦୟ' },
    lagnaCol:     { en:'Lagna',                         hi:'लग्न',                            te:'లగ్నం',                        ta:'லக்னம்',                       bn:'লগ্ন',                          gu:'લગ્ન',                          mr:'लग्न',                           kn:'ಲಗ್ನ',                            ml:'ലഗ്നം',                          pa:'ਲਗਨ',                            or:'ଲଗ୍ନ' },
    timingCol:    { en:'Timing',                        hi:'समय',                             te:'సమయం',                         ta:'நேரம்',                        bn:'সময়',                          gu:'સમય',                           mr:'वेळ',                            kn:'ಸಮಯ',                             ml:'സമയം',                           pa:'ਸਮਾਂ',                           or:'ସମୟ' },
    lordCol:      { en:'Ruling Planet',                 hi:'स्वामी',                          te:'అధిపతి',                       ta:'ஆட்சியாளர்',                   bn:'অধিপতি',                        gu:'સ્વામી',                        mr:'स्वामी',                         kn:'ಅಧಿಪತಿ',                          ml:'അധിപതി',                         pa:'ਅਧਿਪਤੀ',                         or:'ଅଧିପତି' },
    elementCol:   { en:'Element',                       hi:'तत्व',                            te:'తత్త్వం',                       ta:'பூதம்',                        bn:'উপাদান',                        gu:'તત્વ',                          mr:'तत्व',                           kn:'ಮೂಲಧಾತು',                         ml:'മൂലഘടകം',                        pa:'ਤੱਤ',                            or:'ତତ୍ତ୍ୱ' },
    sunSignToday: { en:'Sun Sign Today',                hi:'आज की राशि (सूर्य)',              te:'నేటి సూర్య రాశి',              ta:'இன்றைய சூரிய ராசி',            bn:'আজকের সূর্য রাশি',              gu:'આજની સૂર્ય રાશિ',               mr:'आजची सूर्य राशी',                kn:'ಇಂದಿನ ಸೂರ್ಯ ರಾಶಿ',                ml:'ഇന്നത്തെ സൂര്യ രാശി',           pa:'ਅੱਜ ਦੀ ਸੂਰਜ ਰਾਸ਼ੀ',              or:'ଆଜିର ସୂର୍ଯ୍ୟ ରାଶି' },
    aboutTitle:   { en:'About Udaya Lagna',             hi:'उदय लग्न के बारे में',             te:'ఉదయ లగ్నం గురించి',            ta:'உதய லக்னம் பற்றி',              bn:'উদয় লগ্ন সম্পর্কে',            gu:'ઉદય લગ્ન વિશે',                 mr:'उदय लग्नाविषयी',                 kn:'ಉದಯ ಲಗ್ನದ ಬಗ್ಗೆ',                 ml:'ഉദയ ലഗ്നത്തെപ്പറ്റി',           pa:'ਉਦੈ ਲਗਨ ਬਾਰੇ',                   or:'ଉଦୟ ଲଗ୍ନ ବିଷୟରେ' },
    aboutP1:      { en:'Udaya Lagna or Ascendant is the zodiac sign rising on the eastern horizon at any given moment. The lagna at the time of an event is one of the most important factors in muhurta (electional astrology) and is also the most personal point in a natal chart.',
                    hi:'उदय लग्न वह राशि है जो किसी भी क्षण पूर्वी क्षितिज पर उदित हो रही होती है। किसी कार्य के समय का लग्न मुहूर्त शास्त्र में सबसे महत्वपूर्ण कारकों में से एक है और जन्म कुंडली का सर्वाधिक व्यक्तिगत बिन्दु भी है।' },
    aboutP2:      { en:'Each of the twelve lagnas rules for roughly two hours over a 24-hour cycle starting from sunrise. The starting lagna of the day is the rashi the Sun currently occupies. Choosing an activity to begin in a strong, friendly lagna is believed to give it a stable foundation.',
                    hi:'बारह लग्नों में से प्रत्येक 24 घंटे के चक्र में सूर्योदय से प्रारंभ होकर लगभग दो घंटे तक रहता है। दिन का प्रारम्भिक लग्न वही राशि होती है जिसमें उस समय सूर्य स्थित होता है। शुभ और बलवान लग्न में आरम्भ किया गया कार्य स्थिर आधार पाता है।' },
    aboutP3:      { en:'Lagna durations actually vary by latitude and date — at higher latitudes some lagnas may rise in 45 minutes while others take 2.5 hours. The timings shown here use a simplified equal-2-hour model suitable for Indian latitudes.',
                    hi:'वास्तव में लग्न की अवधि अक्षांश व तिथि के अनुसार बदलती है — उच्च अक्षांशों पर कुछ लग्न 45 मिनट में उदय हो जाते हैं तो कुछ 2.5 घंटे तक रहते हैं। यहाँ दिखाए गए समय भारतीय अक्षांशों के लिए सरलीकृत 2 घंटे का मॉडल उपयोग करते हैं।' },
    fire:         { en:'Fire',  hi:'अग्नि', te:'అగ్ని',  ta:'நெருப்பு', bn:'অগ্নি',   gu:'અગ્નિ',  mr:'अग्नि',  kn:'ಅಗ್ನಿ', ml:'അഗ്നി',  pa:'ਅਗਨੀ',  or:'ଅଗ୍ନି' },
    earth:        { en:'Earth', hi:'पृथ्वी', te:'భూమి',   ta:'பூமி',     bn:'পৃথিবী',  gu:'પૃથ્વી', mr:'पृथ्वी', kn:'ಭೂಮಿ',  ml:'ഭൂമി',   pa:'ਧਰਤੀ',  or:'ପୃଥିବୀ' },
    air:          { en:'Air',   hi:'वायु',  te:'వాయువు',  ta:'காற்று',    bn:'বায়ু',    gu:'વાયુ',   mr:'वायू',   kn:'ವಾಯು',  ml:'വായു',   pa:'ਹਵਾ',   or:'ବାୟୁ' },
    water:        { en:'Water', hi:'जल',    te:'జలం',     ta:'நீர்',      bn:'জল',      gu:'જળ',     mr:'जल',     kn:'ಜಲ',    ml:'ജലം',    pa:'ਜਲ',    or:'ଜଳ' },
  };

  // Sidereal sun-sign approximation: each rashi is ~one solar month
  // beginning around the 14th of the corresponding Gregorian month
  // (Mesha begins ~Apr 14). Returns 0..11 (0 = Mesha … 11 = Meena).
  function sunRashiIndex(date) {
    const m = date.getMonth();      // 0..11 (0 = Jan)
    const d = date.getDate();
    // Index of the rashi that begins on the 14th of month m:
    // Jan→Makara(9), Feb→Kumbha(10), Mar→Meena(11), Apr→Mesha(0), …
    const idxFromMonth = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
    const after14 = idxFromMonth[m];
    return d >= 14 ? after14 : (after14 + 11) % 12;
  }

  function elementLabel(el) {
    const map = { Fire:'fire', Earth:'earth', Air:'air', Water:'water' };
    return tr(LAGNA_LABELS[map[el] || 'fire']);
  }

  function renderUdayaLagna(root) {
    const { date, sunrise } = getInputs();
    const ui = I18N.ui;
    const lang = currentLang();
    const startIdx = sunRashiIndex(date);
    const lagnaLen = 2 * 60 * 60 * 1000; // 2 hours

    // Build 12 lagna rows starting from sunrise.
    const rows = [];
    for (let i = 0; i < 12; i++) {
      const key = LAGNA_KEYS[(startIdx + i) % 12];
      const start = new Date(sunrise.getTime() + i * lagnaLen);
      const end   = new Date(sunrise.getTime() + (i + 1) * lagnaLen);
      rows.push({ key, start, end });
    }

    const sunRashiKey = LAGNA_KEYS[startIdx];
    const sunMeta = LAGNA_META[sunRashiKey];

    let tbody = '';
    rows.forEach((r, i) => {
      const meta = LAGNA_META[r.key];
      const cls = nowInRange(r.start, r.end) ? 'now' : '';
      const liveBadge = cls
        ? `<span class="qbadge q-good" style="margin-left:8px">${tr(LAGNA_LABELS.activeNow)}</span>`
        : '';
      tbody += `<tr class="${cls}">
        <td>${i + 1}</td>
        <td class="name">
          <div class="pp-hora-cell">
            <span class="pp-hora-dot" style="--pp-hora-c:${meta.color};--pp-hora-cd:${meta.dark}">${meta.sym}</span>
            <div class="pp-hora-meta">
              <div class="pp-hora-name">${tr(LAGNA_NAMES[r.key])}${liveBadge}</div>
              <div class="pp-hora-note">${meta.lord} · ${elementLabel(meta.element)}</div>
            </div>
          </div>
        </td>
        <td class="time">${rangeFmt(r.start, r.end)}</td>
        <td>${meta.lord}</td>
        <td>${elementLabel(meta.element)}</td>
      </tr>`;
    });

    root.innerHTML = `
      <div class="muhurta-grid pp-hora-grid">
        <section class="muhurta-card pp-hora-lord">
          <div class="pp-hora-lord-inner">
            <div class="pp-hora-lord-badge"
                 style="--pp-hora-c:${sunMeta.color};--pp-hora-cd:${sunMeta.dark}">
              <span class="pp-hora-lord-sym">${sunMeta.sym}</span>
            </div>
            <div class="pp-hora-lord-text">
              <div class="pp-hora-lord-label">${tr(LAGNA_LABELS.sunSignToday)} · ${I18N.ui.weekday[lang][date.getDay()]}</div>
              <div class="pp-hora-lord-name">${tr(LAGNA_NAMES[sunRashiKey])}</div>
              <div class="pp-hora-lord-note">${sunMeta.lord} · ${elementLabel(sunMeta.element)}</div>
            </div>
          </div>
        </section>

        <section class="muhurta-card">
          <h2><span class="pp-hora-icon">♈</span>${tr(LAGNA_LABELS.chartTitle)}</h2>
          <table class="muhurta-table pp-hora-table">
            <thead><tr>
              <th>#</th>
              <th>${tr(LAGNA_LABELS.lagnaCol)}</th>
              <th>${tr(LAGNA_LABELS.timingCol)}</th>
              <th>${tr(LAGNA_LABELS.lordCol)}</th>
              <th>${tr(LAGNA_LABELS.elementCol)}</th>
            </tr></thead>
            <tbody>${tbody}</tbody>
          </table>
        </section>

        <section class="muhurta-card">
          <h2>${tr(LAGNA_LABELS.aboutTitle)}</h2>
          <p>${tr(LAGNA_LABELS.aboutP1)}</p>
          <p>${tr(LAGNA_LABELS.aboutP2)}</p>
          <p>${tr(LAGNA_LABELS.aboutP3)}</p>
        </section>
      </div>
    `;
  }

  function renderGrihaPravesh(root) {
    const lang = currentLang();
    const wdNames = I18N.ui.weekday[lang] || I18N.ui.weekday.en;
    const today = new Date(); today.setHours(0,0,0,0);
    const thisYear = today.getFullYear();
    const stateKey = '__gp_year__';
    let year = window[stateKey] || thisYear;

    const MONTH_NAMES = {
      en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
      hi: ['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितम्बर','अक्तूबर','नवम्बर','दिसम्बर'],
      te: ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జులై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'],
      ta: ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'],
      bn: ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
      gu: ['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઓગસ્ટ','સપ્ટેમ્બર','ઓક્ટોબર','નવેમ્બર','ડિસેમ્બર'],
      mr: ['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'],
      kn: ['ಜನವರಿ','ಫೆಬ್ರವರಿ','ಮಾರ್ಚ್','ಏಪ್ರಿಲ್','ಮೇ','ಜೂನ್','ಜುಲೈ','ಆಗಸ್ಟ್','ಸೆಪ್ಟೆಂಬರ್','ಅಕ್ಟೋಬರ್','ನವೆಂಬರ್','ಡಿಸೆಂಬರ್'],
      ml: ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'],
      pa: ['ਜਨਵਰੀ','ਫ਼ਰਵਰੀ','ਮਾਰਚ','ਅਪ੍ਰੈਲ','ਮਈ','ਜੂਨ','ਜੁਲਾਈ','ਅਗਸਤ','ਸਤੰਬਰ','ਅਕਤੂਬਰ','ਨਵੰਬਰ','ਦਸੰਬਰ'],
      or: ['ଜାନୁଆରୀ','ଫେବୃଆରୀ','ମାର୍ଚ୍ଚ','ଏପ୍ରିଲ','ମେ','ଜୁନ','ଜୁଲାଇ','ଅଗଷ୍ଟ','ସେପ୍ଟେମ୍ବର','ଅକ୍ଟୋବର','ନଭେମ୍ବର','ଡିସେମ୍ବର'],
    };
    function fmtLongDate(d) {
      const m = MONTH_NAMES[lang] || MONTH_NAMES.en;
      return d.getDate() + ' ' + m[d.getMonth()] + ', ' + d.getFullYear();
    }
    function fmtShortDate(d) {
      const m = MONTH_NAMES[lang] || MONTH_NAMES.en;
      const sm = (m[d.getMonth()] || '').slice(0, 3);
      return d.getDate() + ' ' + sm;
    }
    function fmtClock(d) {
      if (!d) return '—';
      let h = d.getHours(), mi = d.getMinutes();
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12; if (h === 0) h = 12;
      return h + ':' + (mi < 10 ? '0' + mi : mi) + ' ' + ampm;
    }

    function buildCard(r) {
      const isToday = r.date.getTime() === today.getTime();
      const dateLong = fmtLongDate(r.date);
      const dayName  = wdNames[r.weekday];

      const muhuratText  = `${fmtClock(r.sunrise)} ${tr(GP_CARD_LABELS.to)} ${fmtClock(r.sunset)}, ${fmtShortDate(r.date)}`;
      const tithiText    = `${tr(GP_TITHI_NAMES[r.tithi])} ${tr(GP_CARD_LABELS.upto)} ${fmtClock(r.tithiEnd)}, ${fmtShortDate(r.tithiEnd || r.date)}`;
      const nakText      = `${tr(GP_NAK_NAMES[r.nakshatra])} ${tr(GP_CARD_LABELS.upto)} ${fmtClock(r.nakshatraEnd)}, ${fmtShortDate(r.nakshatraEnd || r.date)}`;
      const monthText    = tr(GP_MONTH_NAMES[r.hMonth]);

      return `
        <article class="pp-gp-mu-card${isToday ? ' is-today' : ''}">
          <header class="pp-gp-mu-head">
            <div class="pp-gp-mu-head-left">
              <span class="pp-gp-mu-kalash">🪔</span>
              <span class="pp-gp-mu-head-title">${tr(GP_CARD_LABELS.cardTitle)}</span>
            </div>
            <div class="pp-gp-mu-head-right">
              <span class="pp-gp-mu-head-date">${dateLong}</span>
              <span class="pp-gp-mu-head-day">${dayName}</span>
              ${isToday ? `<span class="pp-gp-today-pill">${tr(GP_LABELS.todayBadge)}</span>` : ''}
            </div>
          </header>
          <div class="pp-gp-mu-body">
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(GP_CARD_LABELS.rowMuhurat)}</span>
              <span class="pp-gp-mu-value pp-gp-mu-value-strong">${muhuratText}</span>
            </div>
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(GP_CARD_LABELS.rowTithi)}</span>
              <span class="pp-gp-mu-value">${tithiText}</span>
            </div>
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(GP_CARD_LABELS.rowNak)}</span>
              <span class="pp-gp-mu-value">${nakText}</span>
            </div>
            <div class="pp-gp-mu-row pp-gp-mu-row-split">
              <div>
                <span class="pp-gp-mu-label">${tr(GP_CARD_LABELS.rowMonth)}</span>
                <span class="pp-gp-mu-value">${monthText}</span>
              </div>
              <div>
                <span class="pp-gp-mu-label">${tr(GP_CARD_LABELS.rowDay)}</span>
                <span class="pp-gp-mu-value">${dayName}</span>
              </div>
            </div>
          </div>
        </article>`;
    }

    function renderAll() {
      const all = gpFindGrihaPraveshDates(year);
      const upcoming = year > thisYear ? all : all.filter(r => r.date >= today);
      const past     = year < thisYear ? all : all.filter(r => r.date <  today);

      const yearTitle = tr(GP_CARD_LABELS.titleYear).replace('{Y}', year);
      const empty = !all.length ? `<p class="pp-gp-empty">${tr(GP_LABELS.noDates)}</p>` : '';

      const renderCardSection = (rows, title, dim) => {
        if (!rows.length) return '';
        return `
          <div class="pp-gp-mu-section${dim ? ' is-dim' : ''}">
            <h3 class="pp-gp-mu-sec-title">${title}</h3>
            <div class="pp-gp-mu-list">
              ${rows.map(buildCard).join('')}
            </div>
          </div>`;
      };

      root.innerHTML = `
        <section class="muhurta-card pp-gp-hero-card">
          <div class="pp-gp-yearnav">
            <button type="button" class="pp-gp-yearnav-arrow" data-step="-1" aria-label="Previous year">‹</button>
            <div class="pp-gp-yearnav-display">
              <span class="pp-gp-yearnav-label">${tr(GP_CARD_LABELS.cardTitle)}</span>
              <span class="pp-gp-yearnav-year">${year}</span>
            </div>
            <button type="button" class="pp-gp-yearnav-arrow" data-step="1" aria-label="Next year">›</button>
          </div>
          <div class="pp-gp-quick-years">
            ${[thisYear - 1, thisYear, thisYear + 1, thisYear + 2].map(y => `
              <button type="button" class="pp-gp-year-btn ${y === year ? 'is-active' : ''}" data-year="${y}">${y}</button>
            `).join('')}
          </div>
          <p class="pp-gp-intro">${tr(GP_LABELS.intro)}</p>
          <div class="pp-gp-rule-list">
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">📅</span><span>${tr(GP_LABELS.rule1)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">🌙</span><span>${tr(GP_LABELS.rule2)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">⭐</span><span>${tr(GP_LABELS.rule3)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">🗓️</span><span>${tr(GP_LABELS.rule4)}</span></div>
            <div class="pp-gp-rule-item pp-gp-rule-avoid"><span class="pp-gp-rule-icon">⚠️</span><span>${tr(GP_LABELS.avoidNote)}</span></div>
          </div>
        </section>

        <h2 class="pp-gp-page-title">${yearTitle}</h2>
        <p class="pp-gp-loc-note">${tr(GP_CARD_LABELS.location)}</p>

        ${empty}
        ${renderCardSection(upcoming, tr(GP_LABELS.upcoming), false)}
        ${renderCardSection(past,     tr(GP_LABELS.past),     true)}
      `;

      // Wire year arrows
      root.querySelectorAll('.pp-gp-yearnav-arrow').forEach(btn => {
        btn.addEventListener('click', () => {
          year = year + parseInt(btn.dataset.step, 10);
          window[stateKey] = year;
          renderAll();
        });
      });
      // Wire year quick buttons
      root.querySelectorAll('.pp-gp-year-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          year = parseInt(btn.dataset.year, 10);
          window[stateKey] = year;
          renderAll();
        });
      });
    }

    renderAll();
  }

  // ===================================================================
  // Vehicle Purchase Muhurat — drikpanchang-style dynamic date finder.
  // Classical authority: Muhurta-chintamani / Muhurta-martanda as cited
  // by drikpanchang.com. Re-uses the same astronomy stack (gpPanchang,
  // gpSunriseSunset, gpTithiEnd, gpNakshatraEnd) and the same card CSS
  // (.pp-gp-mu-* classes) used by Griha Pravesh, so the visual design
  // matches across all "auspicious-date-finder" muhurat pages.
  //
  //   • Auspicious lunar months : All 12 months EXCEPT Chaitra, Ashadha
  //                               and Pausha (which are inauspicious for
  //                               new vehicle purchase per shastra).
  //   • Auspicious tithis       : 1, 2, 3, 5, 6, 7, 10, 11, 13 (Shukla
  //                               Paksha). Rikta tithis 4, 9, 14 and
  //                               Amavasya are avoided.
  //   • Auspicious nakshatras   : Ashwini, Rohini, Mrigashira, Punarvasu,
  //                               Pushya, Hasta, Chitra, Swati, Anuradha,
  //                               Dhanishta, Shatabhisha, Revati.
  //   • Allowed weekdays        : Mon, Wed, Thu, Fri, Sat (Sunday and
  //                               Tuesday are avoided for vehicle buying).
  //   • Required                : Shukla Paksha (waxing moon).
  // -------------------------------------------------------------------
  const VP_RULES = {
    months:     [2, 3, 5, 6, 7, 8, 9, 11, 12],                // Vaishakha, Jyeshtha, Shravana, Bhadrapada, Ashwin, Kartika, Margashirsha, Magha, Phalguna
    tithis:     [1, 2, 3, 5, 6, 7, 10, 11, 13],               // shukla paksha tithi numbers
    nakshatras: [1, 4, 5, 7, 8, 13, 14, 15, 17, 23, 24, 27],  // Ashwini..Revati
    weekdays:   [1, 3, 4, 5, 6],                              // Mon, Wed, Thu, Fri, Sat
  };

  function vpFindVehiclePurchaseDates(year) {
    const out = [];
    const start = new Date(year, 0, 1);
    const end   = new Date(year, 11, 31);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      if (!VP_RULES.weekdays.includes(wd)) continue;
      const p = gpPanchang(d);
      if (p.paksha !== 'Shukla') continue;
      if (!VP_RULES.tithis.includes(p.tithi)) continue;
      if (!VP_RULES.nakshatras.includes(p.nakshatra)) continue;
      if (!VP_RULES.months.includes(p.hMonth)) continue;
      const sr  = gpSunriseSunset(d);
      const tEnd = gpTithiEnd(d, p.tithi);
      const nEnd = gpNakshatraEnd(d, p.nakshatra);
      out.push({ date: new Date(d), ...p, weekday: wd,
                 sunrise: sr.sunrise, sunset: sr.sunset,
                 tithiEnd: tEnd, nakshatraEnd: nEnd });
    }
    return out;
  }

  // Multilingual labels (mirrors GP_LABELS / GP_CARD_LABELS structure).
  const VP_LABELS = {
    intro:      { en:'Auspicious dates and Muhurat timings for buying or registering a new Vehicle. The dates below are computed live for your selected year using the classical Vedic rules — favourable lunar month, Shukla Paksha tithi, auspicious Nakshatra and allowed weekday.',
                  hi:'नए वाहन खरीदने या पंजीकरण हेतु शुभ तिथियाँ एवं मुहूर्त समय। नीचे की तिथियाँ चयनित वर्ष के लिए शास्त्रीय वैदिक नियमों — शुभ मास, शुक्ल पक्ष तिथि, शुभ नक्षत्र एवं शुभ वार — के अनुसार स्वतः निकाली गई हैं।',
                  te:'కొత్త వాహనం కొనుగోలు లేదా రిజిస్ట్రేషన్‌కు శుభ తేదీలు మరియు ముహూర్త సమయాలు. క్రింది తేదీలు ఎంచుకున్న సంవత్సరానికి శాస్త్రీయ వైదిక నియమాల ప్రకారం స్వయంచాలకంగా లెక్కించబడతాయి.',
                  ta:'புதிய வாகனத்தை வாங்க அல்லது பதிவு செய்ய சுப தேதிகள் மற்றும் முகூர்த்த நேரங்கள். கீழ் உள்ள தேதிகள் தேர்ந்தெடுத்த ஆண்டிற்கு சாஸ்திர விதிகளின்படி தானாகவே கணக்கிடப்படுகின்றன.',
                  bn:'নতুন বাহন ক্রয় বা নিবন্ধনের জন্য শুভ তারিখ ও মুহূর্ত সময়। নিচের তারিখগুলি নির্বাচিত বছরের জন্য শাস্ত্রীয় বৈদিক নিয়ম অনুযায়ী স্বয়ংক্রিয়ভাবে গণনা করা হয়েছে।',
                  gu:'નવું વાહન ખરીદવા અથવા નોંધણી માટે શુભ તારીખો અને મુહૂર્ત સમય. નીચેની તારીખો પસંદ કરેલ વર્ષ માટે શાસ્ત્રીય નિયમો અનુસાર સ્વયંચાલિત રીતે ગણવામાં આવે છે.',
                  mr:'नवीन वाहन खरेदी अथवा नोंदणीसाठी शुभ तारखा व मुहूर्त वेळा. खालील तारखा निवडलेल्या वर्षासाठी शास्त्रीय नियमांनुसार आपोआप काढल्या आहेत.',
                  kn:'ಹೊಸ ವಾಹನ ಖರೀದಿ ಅಥವಾ ನೋಂದಣಿಗೆ ಶುಭ ದಿನಾಂಕಗಳು ಮತ್ತು ಮುಹೂರ್ತ ಸಮಯಗಳು. ಕೆಳಗಿನ ದಿನಾಂಕಗಳು ಆಯ್ಕೆಮಾಡಿದ ವರ್ಷಕ್ಕಾಗಿ ಶಾಸ್ತ್ರೀಯ ನಿಯಮಗಳ ಪ್ರಕಾರ ಸ್ವಯಂ-ಲೆಕ್ಕಾಚಾರ ಮಾಡಲಾಗಿದೆ.',
                  ml:'പുതിയ വാഹനം വാങ്ങാനോ രജിസ്റ്റർ ചെയ്യാനോ ശുഭ തീയതികളും മുഹൂർത്ത സമയങ്ങളും. താഴെയുള്ള തീയതികൾ തിരഞ്ഞെടുത്ത വർഷത്തിന് ശാസ്ത്രീയ നിയമങ്ങൾ പ്രകാരം സ്വയം കണക്കാക്കിയിട്ടുള്ളവയാണ്.',
                  pa:'ਨਵਾਂ ਵਾਹਨ ਖਰੀਦਣ ਜਾਂ ਰਜਿਸਟਰੇਸ਼ਨ ਲਈ ਸ਼ੁਭ ਤਾਰੀਖਾਂ ਅਤੇ ਮੁਹੂਰਤ ਸਮੇਂ. ਹੇਠਾਂ ਦਿੱਤੀਆਂ ਤਾਰੀਖਾਂ ਚੁਣੇ ਹੋਏ ਸਾਲ ਲਈ ਸ਼ਾਸਤਰੀ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਆਪਣੇ-ਆਪ ਗਣਨਾ ਕੀਤੀਆਂ ਗਈਆਂ ਹਨ.',
                  or:'ନୂଆ ଯାନ କିଣିବା ବା ପଞ୍ଜିକରଣ ପାଇଁ ଶୁଭ ତାରିଖ ଓ ମୁହୂର୍ତ୍ତ ସମୟ। ତଳର ତାରିଖଗୁଡ଼ିକ ଚୟନିତ ବର୍ଷ ପାଇଁ ଶାସ୍ତ୍ରୀୟ ନିୟମ ଅନୁଯାୟୀ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଗଣନା କରାଯାଇଛି।' },
    upcoming:   { en:'Upcoming Auspicious Dates', hi:'आगामी शुभ तिथियाँ', te:'రాబోయే శుభ తేదీలు', ta:'வரவிருக்கும் சுப தேதிகள்', bn:'আসন্ন শুভ তারিখ', gu:'આવનાર શુભ તારીખો', mr:'आगामी शुभ तारखा', kn:'ಮುಂಬರುವ ಶುಭ ದಿನಾಂಕಗಳು', ml:'വരുന്ന ശുഭ തീയതികൾ', pa:'ਆਉਣ ਵਾਲੀਆਂ ਸ਼ੁਭ ਤਾਰੀਖਾਂ', or:'ଆଗାମୀ ଶୁଭ ତାରିଖ' },
    past:       { en:'Past Dates', hi:'बीती तिथियाँ', te:'గత తేదీలు', ta:'கடந்த தேதிகள்', bn:'অতীত তারিখ', gu:'ભૂતકાળની તારીખો', mr:'मागील तारखा', kn:'ಹಿಂದಿನ ದಿನಾಂಕಗಳು', ml:'കഴിഞ്ഞ തീയതികൾ', pa:'ਬੀਤ ਚੁੱਕੀਆਂ ਤਾਰੀਖਾਂ', or:'ଅତୀତ ତାରିଖ' },
    noDates:    { en:'No dates match the classical Vehicle Purchase rules in this year.', hi:'इस वर्ष शास्त्रीय वाहन क्रय नियमों के अनुरूप कोई तिथि नहीं मिली।', te:'ఈ సంవత్సరం శాస్త్రీయ వాహన కొనుగోలు నియమాలకు తగిన తేదీలు లేవు.', ta:'இந்த ஆண்டில் சாஸ்திர வாகன வாங்கும் விதிகளுக்கு பொருந்தும் தேதி இல்லை.', bn:'এই বছরে শাস্ত্রীয় বাহন ক্রয় নিয়ম অনুযায়ী কোনো তারিখ নেই।', gu:'આ વર્ષમાં શાસ્ત્રીય વાહન ખરીદી નિયમો અનુરૂપ કોઈ તારીખ નથી.', mr:'या वर्षात शास्त्रीय वाहन खरेदी नियमांना अनुसरून कोणतीही तारीख नाही.', kn:'ಈ ವರ್ಷ ಶಾಸ್ತ್ರೀಯ ವಾಹನ ಖರೀದಿ ನಿಯಮಗಳಿಗೆ ಹೊಂದುವ ದಿನಾಂಕಗಳಿಲ್ಲ.', ml:'ഈ വർഷം ശാസ്ത്രീയ വാഹന വാങ്ങൽ നിയമങ്ങൾക്ക് അനുയോജ്യമായ തീയതികളില്ല.', pa:'ਇਸ ਸਾਲ ਸ਼ਾਸਤਰੀ ਵਾਹਨ ਖਰੀਦ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਕੋਈ ਤਾਰੀਖ ਨਹੀਂ ਮਿਲੀ.', or:'ଏହି ବର୍ଷ ଶାସ୍ତ୍ରୀୟ ଯାନ କିଣିବା ନିୟମ ଅନୁଯାୟୀ କୌଣସି ତାରିଖ ନାହିଁ।' },
    todayBadge: { en:'Today', hi:'आज', te:'ఈరోజు', ta:'இன்று', bn:'আজ', gu:'આજે', mr:'आज', kn:'ಇಂದು', ml:'ഇന്ന്', pa:'ਅੱਜ', or:'ଆଜି' },
    rule1:      { en:'Auspicious Months: Vaishakha, Jyeshtha, Shravana, Bhadrapada, Ashwin, Kartika, Margashirsha, Magha, Phalguna', hi:'शुभ मास: वैशाख, ज्येष्ठ, श्रावण, भाद्रपद, आश्विन, कार्तिक, मार्गशीर्ष, माघ, फाल्गुन', te:'శుభ మాసాలు: వైశాఖం, జ్యేష్ఠం, శ్రావణం, భాద్రపదం, ఆశ్వయుజం, కార్తీకం, మార్గశిరం, మాఘం, ఫాల్గుణం', ta:'சுப மாதங்கள்: வைகாசி, ஆனி, ஆவணி, புரட்டாசி, ஐப்பசி, கார்த்திகை, மார்கழி, மாசி, பங்குனி', bn:'শুভ মাস: বৈশাখ, জ্যৈষ্ঠ, শ্রাবণ, ভাদ্র, আশ্বিন, কার্তিক, অগ্রহায়ণ, মাঘ, ফাল্গুন', gu:'શુભ માસ: વૈશાખ, જ્યેષ્ઠ, શ્રાવણ, ભાદ્રપદ, આસો, કાર્તિક, માર્ગશીર્ષ, મહા, ફાગણ', mr:'शुभ मास: वैशाख, ज्येष्ठ, श्रावण, भाद्रपद, आश्विन, कार्तिक, मार्गशीर्ष, माघ, फाल्गुन', kn:'ಶುಭ ಮಾಸಗಳು: ವೈಶಾಖ, ಜ್ಯೇಷ್ಠ, ಶ್ರಾವಣ, ಭಾದ್ರಪದ, ಆಶ್ವಯುಜ, ಕಾರ್ತಿಕ, ಮಾರ್ಗಶಿರ, ಮಾಘ, ಫಾಲ್ಗುಣ', ml:'ശുഭ മാസങ്ങൾ: വൈശാഖം, ജ്യേഷ്ഠം, ശ്രാവണം, ഭാദ്രപദം, ആശ്വിനം, കാർത്തികം, മാർഗശീർഷം, മാഘം, ഫാൽഗുനം', pa:'ਸ਼ੁਭ ਮਹੀਨੇ: ਵਿਸਾਖ, ਜੇਠ, ਸਾਵਣ, ਭਾਦੋਂ, ਅੱਸੂ, ਕੱਤਕ, ਮੱਘਰ, ਮਾਘ, ਫੱਗਣ', or:'ଶୁଭ ମାସ: ବୈଶାଖ, ଜ୍ୟେଷ୍ଠ, ଶ୍ରାବଣ, ଭାଦ୍ର, ଆଶ୍ୱିନ, କାର୍ତ୍ତିକ, ମାର୍ଗଶିର, ମାଘ, ଫାଲ୍ଗୁନ' },
    rule2:      { en:'Auspicious Tithis: 1, 2, 3, 5, 6, 7, 10, 11, 13 (Shukla Paksha) — avoid Rikta (4, 9, 14) and Amavasya', hi:'शुभ तिथियाँ: 1, 2, 3, 5, 6, 7, 10, 11, 13 (शुक्ल पक्ष) — रिक्ता (4, 9, 14) एवं अमावस्या त्याज्य', te:'శుభ తిథులు: 1, 2, 3, 5, 6, 7, 10, 11, 13 (శుక్ల పక్షం) — రిక్త (4, 9, 14) మరియు అమావాస్య నివారణీయం', ta:'சுப திதிகள்: 1, 2, 3, 5, 6, 7, 10, 11, 13 (சுக்ல பக்ஷம்) — ரிக்தா (4, 9, 14) மற்றும் அமாவாசை தவிர்க்க', bn:'শুভ তিথি: 1, 2, 3, 5, 6, 7, 10, 11, 13 (শুক্ল পক্ষ) — রিক্তা (4, 9, 14) ও অমাবস্যা বর্জনীয়', gu:'શુભ તિથિ: 1, 2, 3, 5, 6, 7, 10, 11, 13 (શુક્લ પક્ષ) — રિક્તા (4, 9, 14) અને અમાસ ટાળો', mr:'शुभ तिथी: 1, 2, 3, 5, 6, 7, 10, 11, 13 (शुक्ल पक्ष) — रिक्ता (4, 9, 14) व अमावस्या टाळावी', kn:'ಶುಭ ತಿಥಿಗಳು: 1, 2, 3, 5, 6, 7, 10, 11, 13 (ಶುಕ್ಲ ಪಕ್ಷ) — ರಿಕ್ತಾ (4, 9, 14) ಮತ್ತು ಅಮಾವಾಸ್ಯೆ ತಪ್ಪಿಸಿ', ml:'ശുഭ തിഥികൾ: 1, 2, 3, 5, 6, 7, 10, 11, 13 (ശുക്ല പക്ഷം) — റിക്ത (4, 9, 14), അമാവാസി ഒഴിവാക്കുക', pa:'ਸ਼ੁਭ ਤਿਥੀਆਂ: 1, 2, 3, 5, 6, 7, 10, 11, 13 (ਸ਼ੁਕਲ ਪੱਖ) — ਰਿਕਤਾ (4, 9, 14) ਅਤੇ ਮੱਸਿਆ ਟਾਲੋ', or:'ଶୁଭ ତିଥି: 1, 2, 3, 5, 6, 7, 10, 11, 13 (ଶୁକ୍ଳ ପକ୍ଷ) — ରିକ୍ତା (4, 9, 14) ଓ ଅମାବାସ୍ୟା ବର୍ଜନୀୟ' },
    rule3:      { en:'Auspicious Nakshatras: Ashwini, Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Chitra, Swati, Anuradha, Dhanishta, Shatabhisha, Revati', hi:'शुभ नक्षत्र: अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, धनिष्ठा, शतभिषा, रेवती', te:'శుభ నక్షత్రాలు: అశ్విని, రోహిణి, మృగశిర, పునర్వసు, పుష్యమి, హస్త, చిత్త, స్వాతి, అనురాధ, ధనిష్ఠ, శతభిష, రేవతి', ta:'சுப நட்சத்திரங்கள்: அசுவினி, ரோகிணி, மிருகசீரிடம், புனர்பூசம், பூசம், அஸ்தம், சித்திரை, சுவாதி, அனுஷம், அவிட்டம், சதயம், ரேவதி', bn:'শুভ নক্ষত্র: অশ্বিনী, রোহিণী, মৃগশিরা, পুনর্বসু, পুষ্যা, হস্তা, চিত্রা, স্বাতী, অনুরাধা, ধনিষ্ঠা, শতভিষা, রেবতী', gu:'શુભ નક્ષત્ર: અશ્વિની, રોહિણી, મૃગશીર્ષ, પુનર્વસુ, પુષ્ય, હસ્ત, ચિત્રા, સ્વાતિ, અનુરાધા, ધનિષ્ઠા, શતભિષા, રેવતી', mr:'शुभ नक्षत्रे: अश्विनी, रोहिणी, मृगशीर्ष, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाती, अनुराधा, धनिष्ठा, शततारका, रेवती', kn:'ಶುಭ ನಕ್ಷತ್ರಗಳು: ಅಶ್ವಿನಿ, ರೋಹಿಣಿ, ಮೃಗಶಿರ, ಪುನರ್ವಸು, ಪುಷ್ಯ, ಹಸ್ತ, ಚಿತ್ತ, ಸ್ವಾತಿ, ಅನುರಾಧ, ಧನಿಷ್ಠ, ಶತಭಿಷ, ರೇವತಿ', ml:'ശുഭ നക്ഷത്രങ്ങൾ: അശ്വതി, രോഹിണി, മകയിരം, പുണർതം, പൂയം, അത്തം, ചിത്ര, ചോതി, അനിഴം, അവിട്ടം, ചതയം, രേവതി', pa:'ਸ਼ੁਭ ਨਛੱਤਰ: ਅਸ਼ਵਿਨੀ, ਰੋਹਿਣੀ, ਮ੍ਰਿਗਸ਼ਿਰਾ, ਪੁਨਰਵਸੁ, ਪੁਸ਼ਯ, ਹਸਤ, ਚਿਤ੍ਰਾ, ਸ੍ਵਾਤੀ, ਅਨੁਰਾਧਾ, ਧਨਿਸ਼ਠਾ, ਸ਼ਤਭਿਸ਼ਾ, ਰੇਵਤੀ', or:'ଶୁଭ ନକ୍ଷତ୍ର: ଅଶ୍ୱିନୀ, ରୋହିଣୀ, ମୃଗଶିରା, ପୁନର୍ବସୁ, ପୁଷ୍ୟା, ହସ୍ତା, ଚିତ୍ରା, ସ୍ୱାତୀ, ଅନୁରାଧା, ଧନିଷ୍ଠା, ଶତଭିଷା, ରେବତୀ' },
    rule4:      { en:'Allowed Weekdays: Monday, Wednesday, Thursday, Friday, Saturday (avoid Sunday & Tuesday)', hi:'शुभ वार: सोमवार, बुधवार, गुरुवार, शुक्रवार, शनिवार (रविवार एवं मंगलवार त्याज्य)', te:'శుభ వారాలు: సోమవారం, బుధవారం, గురువారం, శుక్రవారం, శనివారం (ఆదివారం, మంగళవారం నివారణీయం)', ta:'சுப கிழமைகள்: திங்கள், புதன், வியாழன், வெள்ளி, சனி (ஞாயிறு மற்றும் செவ்வாய் தவிர்க்க)', bn:'শুভ বার: সোম, বুধ, বৃহস্পতি, শুক্র, শনি (রবি ও মঙ্গল বর্জনীয়)', gu:'શુભ વાર: સોમ, બુધ, ગુરુ, શુક્ર, શનિ (રવિ અને મંગળ ટાળો)', mr:'शुभ वार: सोमवार, बुधवार, गुरुवार, शुक्रवार, शनिवार (रविवार व मंगळवार टाळावा)', kn:'ಶುಭ ವಾರಗಳು: ಸೋಮ, ಬುಧ, ಗುರು, ಶುಕ್ರ, ಶನಿವಾರ (ಭಾನುವಾರ ಮತ್ತು ಮಂಗಳವಾರ ತಪ್ಪಿಸಿ)', ml:'ശുഭ ദിവസങ്ങൾ: തിങ്കൾ, ബുധൻ, വ്യാഴം, വെള്ളി, ശനി (ഞായർ, ചൊവ്വ ഒഴിവാക്കുക)', pa:'ਸ਼ੁਭ ਵਾਰ: ਸੋਮਵਾਰ, ਬੁੱਧਵਾਰ, ਵੀਰਵਾਰ, ਸ਼ੁੱਕਰਵਾਰ, ਸ਼ਨੀਵਾਰ (ਐਤਵਾਰ ਅਤੇ ਮੰਗਲਵਾਰ ਟਾਲੋ)', or:'ଶୁଭ ବାର: ସୋମବାର, ବୁଧବାର, ଗୁରୁବାର, ଶୁକ୍ରବାର, ଶନିବାର (ରବିବାର ଓ ମଙ୍ଗଳବାର ବର୍ଜନୀୟ)' },
    avoidNote:  { en:'Avoid: Bhadra, Rahu Kalam, Yamaganda, Krishna Paksha (waning moon), Amavasya, Rikta tithis (4, 9, 14), Sundays and Tuesdays. Also avoid Chaitra, Ashadha and Pausha months.', hi:'त्याज्य: भद्रा, राहु काल, यमगण्ड, कृष्ण पक्ष (अवरोही चंद्र), अमावस्या, रिक्ता तिथियाँ (4, 9, 14), रविवार एवं मंगलवार। चैत्र, आषाढ़ और पौष मास भी त्याज्य।', te:'నివారణీయం: భద్ర, రాహు కాలం, యమగండం, కృష్ణ పక్షం (క్షీణ చంద్రుడు), అమావాస్య, రిక్త తిథులు (4, 9, 14), ఆదివారం, మంగళవారం. చైత్రం, ఆషాఢం, పుష్యం మాసాలు కూడా నివారణీయం.', ta:'தவிர்க்க: பத்திரை, ராகு காலம், யமகண்டம், கிருஷ்ண பக்ஷம் (தேய்பிறை), அமாவாசை, ரிக்தா திதிகள் (4, 9, 14), ஞாயிறு மற்றும் செவ்வாய்க்கிழமைகள். சித்திரை, ஆடி, தை மாதங்களும் தவிர்க்கப்பட வேண்டும்.', bn:'এড়ান: ভদ্রা, রাহু কাল, যমগণ্ড, কৃষ্ণ পক্ষ (ক্ষীয়মাণ চাঁদ), অমাবস্যা, রিক্তা তিথি (4, 9, 14), রবি ও মঙ্গলবার। চৈত্র, আষাঢ় ও পৌষ মাসও বর্জনীয়।', gu:'ટાળો: ભદ્રા, રાહુ કાલ, યમગંડ, કૃષ્ણ પક્ષ, અમાસ, રિક્તા તિથિઓ (4, 9, 14), રવિવાર અને મંગળવાર. ચૈત્ર, અષાઢ અને પોષ માસ પણ ટાળો.', mr:'टाळा: भद्रा, राहू काळ, यमगंड, कृष्ण पक्ष (क्षीण चंद्र), अमावस्या, रिक्ता तिथी (4, 9, 14), रविवार व मंगळवार. चैत्र, आषाढ व पौष महिनेसुद्धा टाळावेत.', kn:'ತಪ್ಪಿಸಿ: ಭದ್ರ, ರಾಹು ಕಾಲ, ಯಮಗಂಡ, ಕೃಷ್ಣ ಪಕ್ಷ (ಕ್ಷೀಣ ಚಂದ್ರ), ಅಮಾವಾಸ್ಯೆ, ರಿಕ್ತಾ ತಿಥಿಗಳು (4, 9, 14), ಭಾನುವಾರ ಮತ್ತು ಮಂಗಳವಾರ. ಚೈತ್ರ, ಆಷಾಢ ಮತ್ತು ಪುಷ್ಯ ಮಾಸಗಳನ್ನೂ ತಪ್ಪಿಸಿ.', ml:'ഒഴിവാക്കുക: ഭദ്ര, രാഹു കാലം, യമഗണ്ഡം, കൃഷ്ണ പക്ഷം (ക്ഷീണ ചന്ദ്രൻ), അമാവാസി, റിക്ത തിഥികൾ (4, 9, 14), ഞായർ, ചൊവ്വ ദിവസങ്ങൾ. ചൈത്രം, ആഷാഢം, പൗഷം മാസങ്ങളും ഒഴിവാക്കുക.', pa:'ਟਾਲੋ: ਭਦ੍ਰਾ, ਰਾਹੂ ਕਾਲ, ਯਮਗੰਡ, ਕ੍ਰਿਸ਼ਨ ਪੱਖ (ਘਟਦਾ ਚੰਦਰਮਾ), ਮੱਸਿਆ, ਰਿਕਤਾ ਤਿਥੀਆਂ (4, 9, 14), ਐਤਵਾਰ ਅਤੇ ਮੰਗਲਵਾਰ. ਚੇਤ, ਹਾੜ ਅਤੇ ਪੋਹ ਮਹੀਨੇ ਵੀ ਟਾਲੋ.', or:'ଏଡ଼ାନ୍ତୁ: ଭଦ୍ରା, ରାହୁ କାଳ, ଯମଗଣ୍ଡ, କୃଷ୍ଣ ପକ୍ଷ (କ୍ଷୟ ଚନ୍ଦ୍ର), ଅମାବାସ୍ୟା, ରିକ୍ତା ତିଥି (4, 9, 14), ରବିବାର ଓ ମଙ୍ଗଳବାର। ଚୈତ୍ର, ଆଷାଢ଼ ଓ ପୌଷ ମାସ ମଧ୍ୟ ବର୍ଜନୀୟ।' },
  };

  const VP_CARD_LABELS = {
    titleYear:  { en:'Vehicle Purchase Muhurat in {Y}', hi:'वाहन क्रय मुहूर्त — {Y}', te:'వాహన కొనుగోలు ముహూర్తం — {Y}', ta:'வாகனம் வாங்கும் முகூர்த்தம் — {Y}', bn:'বাহন ক্রয় মুহূর্ত — {Y}', gu:'વાહન ખરીદી મુહૂર્ત — {Y}', mr:'वाहन खरेदी मुहूर्त — {Y}', kn:'ವಾಹನ ಖರೀದಿ ಮುಹೂರ್ತ — {Y}', ml:'വാഹന വാങ്ങൽ മുഹൂർത്തം — {Y}', pa:'ਵਾਹਨ ਖਰੀਦ ਮੁਹੂਰਤ — {Y}', or:'ଯାନ କିଣିବା ମୁହୂର୍ତ୍ତ — {Y}' },
    cardTitle:  { en:'Vehicle Purchase Muhurat', hi:'वाहन क्रय मुहूर्त', te:'వాహన కొనుగోలు ముహూర్తం', ta:'வாகனம் வாங்கும் முகூர்த்தம்', bn:'বাহন ক্রয় মুহূর্ত', gu:'વાહન ખરીદી મુહૂર્ત', mr:'वाहन खरेदी मुहूर्त', kn:'ವಾಹನ ಖರೀದಿ ಮುಹೂರ್ತ', ml:'വാഹന വാങ്ങൽ മുഹൂർത്തം', pa:'ਵਾਹਨ ਖਰੀਦ ਮੁਹੂਰਤ', or:'ଯାନ କିଣିବା ମୁହୂର୍ତ୍ତ' },
    rowMuhurat: { en:'Muhurat',     hi:'मुहूर्त',  te:'ముహూర్తం', ta:'முகூர்த்தம்', bn:'মুহূর্ত',  gu:'મુહૂર્ત',  mr:'मुहूर्त',   kn:'ಮುಹೂರ್ತ',   ml:'മുഹൂർത്തം', pa:'ਮੁਹੂਰਤ', or:'ମୁହୂର୍ତ୍ତ' },
    rowTithi:   { en:'Tithi',       hi:'तिथि',    te:'తిథి',     ta:'திதி',      bn:'তিথি',    gu:'તિથિ',    mr:'तिथी',     kn:'ತಿಥಿ',     ml:'തിഥി',    pa:'ਤਿਥੀ',  or:'ତିଥି' },
    rowNak:     { en:'Nakshatra',   hi:'नक्षत्र',  te:'నక్షత్రం', ta:'நட்சத்திரம்', bn:'নক্ষত্র',  gu:'નક્ષત્ર',  mr:'नक्षत्र',  kn:'ನಕ್ಷತ್ರ',   ml:'നക്ഷത്രം', pa:'ਨਛੱਤਰ', or:'ନକ୍ଷତ୍ର' },
    rowMonth:   { en:'Hindu Month', hi:'हिन्दू मास', te:'హిందూ మాసం', ta:'இந்து மாதம்', bn:'হিন্দু মাস', gu:'હિંદુ માસ', mr:'हिंदू महिना', kn:'ಹಿಂದೂ ಮಾಸ', ml:'ഹിന്ദു മാസം', pa:'ਹਿੰਦੂ ਮਹੀਨਾ', or:'ହିନ୍ଦୁ ମାସ' },
    rowDay:     { en:'Day',         hi:'वार',     te:'వారం',    ta:'நாள்',     bn:'বার',     gu:'વાર',     mr:'वार',     kn:'ವಾರ',     ml:'ദിവസം',  pa:'ਦਿਨ',  or:'ବାର' },
    upto:       { en:'upto',        hi:'तक',      te:'వరకు',    ta:'வரை',     bn:'পর্যন্ত', gu:'સુધી',    mr:'पर्यंत',   kn:'ವರೆಗೆ',    ml:'വരെ',    pa:'ਤੱਕ',   or:'ପର୍ଯ୍ୟନ୍ତ' },
    to:         { en:'to',          hi:'से',      te:'నుండి',    ta:'முதல்',    bn:'থেকে',   gu:'થી',     mr:'ते',      kn:'ರಿಂದ',     ml:'മുതൽ',   pa:'ਤੋਂ',   or:'ରୁ' },
    location:   { en:'Timings shown for Bhopal, India (IST). Muhurat varies by city — for exact local timings consult a panchang for your location.', hi:'समय भोपाल, भारत (IST) के लिए दिखाए गए हैं। मुहूर्त नगर अनुसार बदलता है — सटीक स्थानीय समय के लिए अपने नगर का पंचांग देखें।', te:'సమయాలు భోపాల్, భారతదేశం (IST) కోసం చూపబడ్డాయి. ముహూర్తం నగరాన్ని బట్టి మారుతుంది.', ta:'நேரங்கள் போபால், இந்தியா (IST)-க்காக காட்டப்பட்டுள்ளன. முகூர்த்தம் நகரத்திற்கேற்ப மாறுபடும்.', bn:'সময় ভোপাল, ভারত (IST)-এর জন্য দেখানো হয়েছে। মুহূর্ত শহর অনুসারে ভিন্ন হয়।', gu:'સમય ભોપાલ, ભારત (IST) માટે દર્શાવેલ છે. મુહૂર્ત શહેર પ્રમાણે બદલાય છે.', mr:'वेळा भोपाळ, भारत (IST) साठी दाखवल्या आहेत. मुहूर्त शहरानुसार बदलतो.', kn:'ಸಮಯಗಳು ಭೋಪಾಲ್, ಭಾರತ (IST) ಗೆ ತೋರಿಸಲಾಗಿದೆ. ಮುಹೂರ್ತ ನಗರವನ್ನು ಅವಲಂಬಿಸಿ ಬದಲಾಗುತ್ತದೆ.', ml:'സമയങ്ങൾ ഭോപാൽ, ഇന്ത്യ (IST)-ന് പ്രദർശിപ്പിച്ചിരിക്കുന്നു. മുഹൂർത്തം നഗരത്തിനനുസരിച്ച് മാറുന്നു.', pa:'ਸਮੇਂ ਭੋਪਾਲ, ਭਾਰਤ (IST) ਲਈ ਦਿਖਾਏ ਗਏ ਹਨ। ਮੁਹੂਰਤ ਸ਼ਹਿਰ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ।', or:'ସମୟ ଭୋପାଳ, ଭାରତ (IST) ପାଇଁ ଦେଖାଯାଇଛି। ମୁହୂର୍ତ୍ତ ସହର ଅନୁଯାୟୀ ବଦଳେ।' },
  };

  function renderVehiclePurchase(root) {
    const lang = currentLang();
    const wdNames = I18N.ui.weekday[lang] || I18N.ui.weekday.en;
    const today = new Date(); today.setHours(0,0,0,0);
    const thisYear = today.getFullYear();
    const stateKey = '__vp_year__';
    let year = window[stateKey] || thisYear;

    const MONTH_NAMES = {
      en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
      hi: ['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितम्बर','अक्तूबर','नवम्बर','दिसम्बर'],
      te: ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జులై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'],
      ta: ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'],
      bn: ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
      gu: ['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઓગસ્ટ','સપ્ટેમ્બર','ઓક્ટોબર','નવેમ્બર','ડિસેમ્બર'],
      mr: ['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'],
      kn: ['ಜನವರಿ','ಫೆಬ್ರವರಿ','ಮಾರ್ಚ್','ಏಪ್ರಿಲ್','ಮೇ','ಜೂನ್','ಜುಲೈ','ಆಗಸ್ಟ್','ಸೆಪ್ಟೆಂಬರ್','ಅಕ್ಟೋಬರ್','ನವೆಂಬರ್','ಡಿಸೆಂಬರ್'],
      ml: ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'],
      pa: ['ਜਨਵਰੀ','ਫ਼ਰਵਰੀ','ਮਾਰਚ','ਅਪ੍ਰੈਲ','ਮਈ','ਜੂਨ','ਜੁਲਾਈ','ਅਗਸਤ','ਸਤੰਬਰ','ਅਕਤੂਬਰ','ਨਵੰਬਰ','ਦਸੰਬਰ'],
      or: ['ଜାନୁଆରୀ','ଫେବୃଆରୀ','ମାର୍ଚ୍ଚ','ଏପ୍ରିଲ','ମେ','ଜୁନ','ଜୁଲାଇ','ଅଗଷ୍ଟ','ସେପ୍ଟେମ୍ବର','ଅକ୍ଟୋବର','ନଭେମ୍ବର','ଡିସେମ୍ବର'],
    };
    function fmtLongDate(d) {
      const m = MONTH_NAMES[lang] || MONTH_NAMES.en;
      return d.getDate() + ' ' + m[d.getMonth()] + ', ' + d.getFullYear();
    }
    function fmtShortDate(d) {
      const m = MONTH_NAMES[lang] || MONTH_NAMES.en;
      const sm = (m[d.getMonth()] || '').slice(0, 3);
      return d.getDate() + ' ' + sm;
    }
    function fmtClock(d) {
      if (!d) return '—';
      let h = d.getHours(), mi = d.getMinutes();
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12; if (h === 0) h = 12;
      return h + ':' + (mi < 10 ? '0' + mi : mi) + ' ' + ampm;
    }

    function buildCard(r) {
      const isToday = r.date.getTime() === today.getTime();
      const dateLong = fmtLongDate(r.date);
      const dayName  = wdNames[r.weekday];

      const muhuratText  = `${fmtClock(r.sunrise)} ${tr(VP_CARD_LABELS.to)} ${fmtClock(r.sunset)}, ${fmtShortDate(r.date)}`;
      const tithiText    = `${tr(GP_TITHI_NAMES[r.tithi])} ${tr(VP_CARD_LABELS.upto)} ${fmtClock(r.tithiEnd)}, ${fmtShortDate(r.tithiEnd || r.date)}`;
      const nakText      = `${tr(GP_NAK_NAMES[r.nakshatra])} ${tr(VP_CARD_LABELS.upto)} ${fmtClock(r.nakshatraEnd)}, ${fmtShortDate(r.nakshatraEnd || r.date)}`;
      const monthText    = tr(GP_MONTH_NAMES[r.hMonth]);

      return `
        <article class="pp-gp-mu-card pp-vp-mu-card${isToday ? ' is-today' : ''}">
          <header class="pp-gp-mu-head pp-vp-mu-head">
            <div class="pp-gp-mu-head-left">
              <span class="pp-gp-mu-kalash">🚗</span>
              <span class="pp-gp-mu-head-title">${tr(VP_CARD_LABELS.cardTitle)}</span>
            </div>
            <div class="pp-gp-mu-head-right">
              <span class="pp-gp-mu-head-date">${dateLong}</span>
              <span class="pp-gp-mu-head-day">${dayName}</span>
              ${isToday ? `<span class="pp-gp-today-pill">${tr(VP_LABELS.todayBadge)}</span>` : ''}
            </div>
          </header>
          <div class="pp-gp-mu-body">
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(VP_CARD_LABELS.rowMuhurat)}</span>
              <span class="pp-gp-mu-value pp-gp-mu-value-strong">${muhuratText}</span>
            </div>
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(VP_CARD_LABELS.rowTithi)}</span>
              <span class="pp-gp-mu-value">${tithiText}</span>
            </div>
            <div class="pp-gp-mu-row">
              <span class="pp-gp-mu-label">${tr(VP_CARD_LABELS.rowNak)}</span>
              <span class="pp-gp-mu-value">${nakText}</span>
            </div>
            <div class="pp-gp-mu-row pp-gp-mu-row-split">
              <div>
                <span class="pp-gp-mu-label">${tr(VP_CARD_LABELS.rowMonth)}</span>
                <span class="pp-gp-mu-value">${monthText}</span>
              </div>
              <div>
                <span class="pp-gp-mu-label">${tr(VP_CARD_LABELS.rowDay)}</span>
                <span class="pp-gp-mu-value">${dayName}</span>
              </div>
            </div>
          </div>
        </article>`;
    }

    function renderAll() {
      const all = vpFindVehiclePurchaseDates(year);
      const upcoming = year > thisYear ? all : all.filter(r => r.date >= today);
      const past     = year < thisYear ? all : all.filter(r => r.date <  today);

      const yearTitle = tr(VP_CARD_LABELS.titleYear).replace('{Y}', year);
      const empty = !all.length ? `<p class="pp-gp-empty">${tr(VP_LABELS.noDates)}</p>` : '';

      const renderCardSection = (rows, title, dim) => {
        if (!rows.length) return '';
        return `
          <div class="pp-gp-mu-section${dim ? ' is-dim' : ''}">
            <h3 class="pp-gp-mu-sec-title">${title}</h3>
            <div class="pp-gp-mu-list">
              ${rows.map(buildCard).join('')}
            </div>
          </div>`;
      };

      root.innerHTML = `
        <section class="muhurta-card pp-gp-hero-card pp-vp-hero-card">
          <div class="pp-gp-yearnav">
            <button type="button" class="pp-gp-yearnav-arrow" data-step="-1" aria-label="Previous year">‹</button>
            <div class="pp-gp-yearnav-display">
              <span class="pp-gp-yearnav-label">${tr(VP_CARD_LABELS.cardTitle)}</span>
              <span class="pp-gp-yearnav-year">${year}</span>
            </div>
            <button type="button" class="pp-gp-yearnav-arrow" data-step="1" aria-label="Next year">›</button>
          </div>
          <div class="pp-gp-quick-years">
            ${[thisYear - 1, thisYear, thisYear + 1, thisYear + 2].map(y => `
              <button type="button" class="pp-gp-year-btn ${y === year ? 'is-active' : ''}" data-year="${y}">${y}</button>
            `).join('')}
          </div>
          <p class="pp-gp-intro">${tr(VP_LABELS.intro)}</p>
          <div class="pp-gp-rule-list">
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">📅</span><span>${tr(VP_LABELS.rule1)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">🌙</span><span>${tr(VP_LABELS.rule2)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">⭐</span><span>${tr(VP_LABELS.rule3)}</span></div>
            <div class="pp-gp-rule-item"><span class="pp-gp-rule-icon">🗓️</span><span>${tr(VP_LABELS.rule4)}</span></div>
            <div class="pp-gp-rule-item pp-gp-rule-avoid"><span class="pp-gp-rule-icon">⚠️</span><span>${tr(VP_LABELS.avoidNote)}</span></div>
          </div>
        </section>

        <h2 class="pp-gp-page-title">${yearTitle}</h2>
        <p class="pp-gp-loc-note">${tr(VP_CARD_LABELS.location)}</p>

        ${empty}
        ${renderCardSection(upcoming, tr(VP_LABELS.upcoming), false)}
        ${renderCardSection(past,     tr(VP_LABELS.past),     true)}
      `;

      root.querySelectorAll('.pp-gp-yearnav-arrow').forEach(btn => {
        btn.addEventListener('click', () => {
          year = year + parseInt(btn.dataset.step, 10);
          window[stateKey] = year;
          renderAll();
        });
      });
      root.querySelectorAll('.pp-gp-year-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          year = parseInt(btn.dataset.year, 10);
          window[stateKey] = year;
          renderAll();
        });
      });
    }

    renderAll();
  }

  function renderEvent(slug, root) {
    const cfg = PAGES[slug];
    const ui = I18N.ui;
    const lang = currentLang();
    const wdNames = ui.weekday[lang];
    root.innerHTML = `
      <div class="muhurta-grid">
        <section class="muhurta-card muhurta-half">
          <h2>${tr(ui.auspiciousMonths)}</h2>
          <div class="muhurta-chiplist">
            ${cfg.months.map(m => `<span class="muhurta-chip">${m}</span>`).join('')}
          </div>
        </section>
        <section class="muhurta-card muhurta-half">
          <h2>${tr(ui.auspiciousTithis)}</h2>
          <div class="muhurta-chiplist">
            ${cfg.tithis.map(t => `<span class="muhurta-chip">${t}</span>`).join('')}
          </div>
        </section>
        <section class="muhurta-card muhurta-half">
          <h2>${tr(ui.auspiciousNakshatras)}</h2>
          <div class="muhurta-chiplist">
            ${cfg.nakshatras.map(n => `<span class="muhurta-chip">${n}</span>`).join('')}
          </div>
        </section>
        <section class="muhurta-card muhurta-half">
          <h2>${tr(ui.auspiciousDays)}</h2>
          <div class="muhurta-chiplist">
            ${cfg.days.map(d => `<span class="muhurta-chip">${wdNames[d]}</span>`).join('')}
          </div>
        </section>
        <section class="muhurta-card">
          <h2>${tr(ui.avoid)}</h2>
          <ul class="muhurta-info-list">
            ${cfg.avoid.map(a => `<li>${a}</li>`).join('')}
          </ul>
        </section>
      </div>
    `;
  }

  // ---------- main muhurat index page ----------
  // Per-slug icon (emoji) and accent gradient used on the index card grid.
  const INDEX_META = {
    'choghadiya':         { icon:'🕉️', tint:'#FFE680' },
    'hora':               { icon:'🪐', tint:'#FFD3A5' },
    'jain-pachchakkhaan': { icon:'🙏', tint:'#FFE0F0' },
    'gowri-panchangam':   { icon:'🪔', tint:'#FFD9B0' },
    'panchaka-rahita':    { icon:'⭐', tint:'#FFF1A8' },
    'rahu-kalam':         { icon:'⏳', tint:'#FFCFCF' },
    'udaya-lagna':        { icon:'♈', tint:'#E4DBFF' },
    'pancha-pakshi':      { icon:'🦅', tint:'#D9F0FF' },
    'vivah-muhurat':      { icon:'💍', tint:'#FFE0EC' },
    'griha-pravesh':      { icon:'🏠', tint:'#E5F2D5' },
    'vehicle-purchase':   { icon:'🚗', tint:'#DDE9FF' },
    'property-purchase':  { icon:'🏞️', tint:'#FFE9C7' },
  };

  // Categories — each lists the slugs that belong to it. Matches drikpanchang's
  // muhurat.html grouping: daily auspicious, daily inauspicious, life events,
  // and purchases. Titles are translated into all 11 supported languages.
  const INDEX_CATS = [
    {
      key: 'daily-auspicious',
      slugs: ['choghadiya','hora','gowri-panchangam','jain-pachchakkhaan','panchaka-rahita','pancha-pakshi'],
      title: { en:'Daily Auspicious Muhurat', hi:'दैनिक शुभ मुहूर्त', te:'రోజువారీ శుభ ముహూర్తం', ta:'தினசரி சுப முகூர்த்தம்', bn:'দৈনিক শুভ মুহূর্ত', gu:'દૈનિક શુભ મુહૂર્ત', mr:'दैनिक शुभ मुहूर्त', kn:'ದೈನಂದಿನ ಶುಭ ಮುಹೂರ್ತ', ml:'ദൈനംദിന ശുഭ മുഹൂർത്തം', pa:'ਰੋਜ਼ਾਨਾ ਸ਼ੁਭ ਮੁਹੂਰਤ', or:'ଦୈନନ୍ଦିନ ଶୁଭ ମୁହୂର୍ତ୍ତ' },
      sub:   { en:'Daily auspicious time tables based on sunrise & sunset', hi:'सूर्योदय एवं सूर्यास्त पर आधारित दैनिक शुभ काल', te:'సూర్యోదయ సూర్యాస్తమయాల ఆధారంగా రోజువారీ శుభ కాలాలు', ta:'சூரிய உதயம் அஸ்தமனத்தை அடிப்படையாகக் கொண்ட தினசரி சுப காலங்கள்', bn:'সূর্যোদয় ও সূর্যাস্তের উপর ভিত্তি করে দৈনিক শুভ সময়', gu:'સૂર્યોદય અને સૂર્યાસ્ત આધારિત દૈનિક શુભ સમય', mr:'सूर्योदय व सूर्यास्तावर आधारित दैनिक शुभ वेळा', kn:'ಸೂರ್ಯೋದಯ-ಸೂರ್ಯಾಸ್ತ ಆಧಾರಿತ ದೈನಂದಿನ ಶುಭ ಕಾಲ', ml:'സൂര്യോദയം-സൂര്യാസ്തമയത്തിന്റെ അടിസ്ഥാനത്തിൽ ദൈനംദിന ശുഭ കാലം', pa:'ਸੂਰਜ ਚੜ੍ਹਨ-ਛਿਪਣ ਆਧਾਰਿਤ ਰੋਜ਼ਾਨਾ ਸ਼ੁਭ ਸਮਾਂ', or:'ସୂର୍ଯ୍ୟୋଦୟ-ସୂର୍ଯ୍ୟାସ୍ତ ଆଧାରିତ ଦୈନନ୍ଦିନ ଶୁଭ କାଳ' },
    },
    {
      key: 'daily-inauspicious',
      slugs: ['rahu-kalam'],
      title: { en:'Daily Inauspicious Periods', hi:'दैनिक अशुभ काल', te:'రోజువారీ అశుభ కాలాలు', ta:'தினசரி அசுப காலங்கள்', bn:'দৈনিক অশুভ সময়', gu:'દૈનિક અશુભ કાળ', mr:'दैनिक अशुभ काळ', kn:'ದೈನಂದಿನ ಅಶುಭ ಕಾಲ', ml:'ദൈനംദിന അശുഭ കാലം', pa:'ਰੋਜ਼ਾਨਾ ਅਸ਼ੁਭ ਸਮਾਂ', or:'ଦୈନନ୍ଦିନ ଅଶୁଭ କାଳ' },
      sub:   { en:'Periods of the day to avoid for important work', hi:'महत्वपूर्ण कार्यों में टाले जाने वाले दिन के काल', te:'ముఖ్యమైన పనులకు నివారించవలసిన రోజువారీ కాలాలు', ta:'முக்கிய காரியங்களுக்கு தவிர்க்க வேண்டிய தினசரி காலங்கள்', bn:'গুরুত্বপূর্ণ কাজে এড়ানোর জন্য দিনের সময়', gu:'મહત્વનાં કાર્યો માટે ટાળવાના દિવસનાં સમય', mr:'महत्त्वाच्या कामांत टाळावेत असे दिवसाचे काळ', kn:'ಮುಖ್ಯ ಕಾರ್ಯಗಳಲ್ಲಿ ತಪ್ಪಿಸಬೇಕಾದ ದಿನದ ಕಾಲ', ml:'പ്രധാന കാര്യങ്ങൾക്ക് ഒഴിവാക്കേണ്ട ദിവസത്തിലെ കാലം', pa:'ਮਹੱਤਵਪੂਰਨ ਕੰਮਾਂ ਲਈ ਟਾਲਣ ਯੋਗ ਦਿਨ ਦੇ ਸਮੇਂ', or:'ମୁଖ୍ୟ କାର୍ଯ୍ୟ ପାଇଁ ଏଡ଼ାଯିବା ଦିନର କାଳ' },
    },
    {
      key: 'life-events',
      slugs: ['vivah-muhurat','griha-pravesh'],
      title: { en:'Life-Event Muhurat', hi:'जीवन-संस्कार मुहूर्त', te:'జీవిత సంస్కార ముహూర్తం', ta:'வாழ்க்கை நிகழ்வு முகூர்த்தம்', bn:'জীবন-সংস্কার মুহূর্ত', gu:'જીવન-સંસ્કાર મુહૂર્ત', mr:'जीवन-संस्कार मुहूर्त', kn:'ಜೀವನ-ಸಂಸ್ಕಾರ ಮುಹೂರ್ತ', ml:'ജീവിത-സംസ്കാര മുഹൂർത്തം', pa:'ਜੀਵਨ-ਸੰਸਕਾਰ ਮੁਹੂਰਤ', or:'ଜୀବନ-ସଂସ୍କାର ମୁହୂର୍ତ୍ତ' },
      sub:   { en:'Auspicious times for marriage, housewarming and major ceremonies', hi:'विवाह, गृह प्रवेश एवं प्रमुख संस्कारों हेतु शुभ मुहूर्त', te:'వివాహం, గృహ ప్రవేశం, ప్రధాన సంస్కారాలకు శుభ ముహూర్తాలు', ta:'திருமணம், கிரஹ பிரவேசம் மற்றும் முக்கிய சடங்குகளுக்கான சுப முகூர்த்தங்கள்', bn:'বিবাহ, গৃহ প্রবেশ ও প্রধান অনুষ্ঠানের শুভ সময়', gu:'વિવાહ, ગૃહ પ્રવેશ અને મુખ્ય સંસ્કારો માટે શુભ મુહૂર્ત', mr:'विवाह, गृहप्रवेश व प्रमुख संस्कारांचे शुभ मुहूर्त', kn:'ವಿವಾಹ, ಗೃಹ ಪ್ರವೇಶ ಮತ್ತು ಮುಖ್ಯ ಸಂಸ್ಕಾರಗಳಿಗೆ ಶುಭ ಮುಹೂರ್ತ', ml:'വിവാഹം, ഗൃഹ പ്രവേശം, പ്രധാന ചടങ്ങുകൾക്കുള്ള ശുഭ മുഹൂർത്തം', pa:'ਵਿਆਹ, ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਅਤੇ ਮੁੱਖ ਸੰਸਕਾਰਾਂ ਲਈ ਸ਼ੁਭ ਮੁਹੂਰਤ', or:'ବିବାହ, ଗୃହ ପ୍ରବେଶ ଓ ମୁଖ୍ୟ ସଂସ୍କାର ପାଇଁ ଶୁଭ ମୁହୂର୍ତ୍ତ' },
    },
    {
      key: 'purchase',
      slugs: ['vehicle-purchase','property-purchase'],
      title: { en:'Purchase Muhurat', hi:'क्रय मुहूर्त', te:'కొనుగోలు ముహూర్తం', ta:'வாங்கும் முகூர்த்தம்', bn:'ক্রয় মুহূর্ত', gu:'ખરીદી મુહૂર્ત', mr:'खरेदी मुहूर्त', kn:'ಖರೀದಿ ಮುಹೂರ್ತ', ml:'വാങ്ങൽ മുഹൂർത്തം', pa:'ਖਰੀਦ ਮੁਹੂਰਤ', or:'କିଣିବା ମୁହୂର୍ତ୍ତ' },
      sub:   { en:'Auspicious times for buying vehicles, property and valuables', hi:'वाहन, सम्पत्ति एवं मूल्यवान वस्तुएँ खरीदने हेतु शुभ काल', te:'వాహనాలు, ఆస్తి, విలువైన వస్తువుల కొనుగోలుకు శుభ సమయాలు', ta:'வாகனம், சொத்து, விலையுயர்ந்த பொருட்கள் வாங்க சுப காலங்கள்', bn:'বাহন, সম্পত্তি ও মূল্যবান বস্তু কেনার শুভ সময়', gu:'વાહન, મિલકત અને કિંમતી વસ્તુઓ ખરીદવા માટે શુભ સમય', mr:'वाहन, मालमत्ता व मौल्यवान वस्तू खरेदीसाठी शुभ काळ', kn:'ವಾಹನ, ಆಸ್ತಿ ಮತ್ತು ಮೌಲ್ಯವತ್ತಾದ ವಸ್ತುಗಳ ಖರೀದಿಗೆ ಶುಭ ಕಾಲ', ml:'വാഹനം, വസ്തു, വിലപ്പെട്ട വസ്തുക്കൾ വാങ്ങാൻ ശുഭ കാലം', pa:'ਵਾਹਨ, ਜਾਇਦਾਦ ਅਤੇ ਕੀਮਤੀ ਚੀਜ਼ਾਂ ਖਰੀਦਣ ਲਈ ਸ਼ੁਭ ਸਮਾਂ', or:'ଯାନ, ସମ୍ପତ୍ତି ଓ ମୂଲ୍ୟବାନ ବସ୍ତୁ କିଣିବା ପାଇଁ ଶୁଭ କାଳ' },
    },
  ];

  const INDEX_LABELS = {
    pageTitle: { en:'Muhurat — Auspicious Hindu Timings', hi:'मुहूर्त — शुभ हिंदू समय', te:'ముహూర్తం — శుభ హిందూ సమయాలు', ta:'முகூர்த்தம் — சுப இந்து நேரங்கள்', bn:'মুহূর্ত — শুভ হিন্দু সময়', gu:'મુહૂર્ત — શુભ હિંદુ સમય', mr:'मुहूर्त — शुभ हिंदू वेळा', kn:'ಮುಹೂರ್ತ — ಶುಭ ಹಿಂದೂ ಸಮಯಗಳು', ml:'മുഹൂർത്തം — ശുഭ ഹിന്ദു സമയങ്ങൾ', pa:'ਮੁਹੂਰਤ — ਸ਼ੁਭ ਹਿੰਦੂ ਸਮੇਂ', or:'ମୁହୂର୍ତ୍ତ — ଶୁଭ ହିନ୍ଦୁ ସମୟ' },
    intro:     { en:'A complete reference of auspicious and inauspicious periods used in the Hindu tradition. Pick a category to view today\'s computed timings for your location.', hi:'हिंदू परंपरा में प्रयुक्त शुभ एवं अशुभ कालों का सम्पूर्ण संदर्भ। अपने स्थान के लिए आज के समय देखने हेतु एक श्रेणी चुनें।', te:'హిందూ సంప్రదాయంలో ఉపయోగించే శుభ-అశుభ కాలాల పూర్తి సూచిక. మీ స్థానానికి ఈరోజు కాలాలను చూడటానికి ఒక వర్గాన్ని ఎంచుకోండి.', ta:'இந்து பாரம்பரியத்தில் பயன்படும் சுப-அசுப காலங்களின் முழுமையான குறிப்பு. உங்கள் இடத்திற்கு இன்றைய நேரங்களைக் காண ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்.', bn:'হিন্দু ঐতিহ্যে ব্যবহৃত শুভ ও অশুভ সময়ের পূর্ণ রেফারেন্স। আপনার অবস্থানের জন্য আজকের সময় দেখতে একটি বিভাগ বেছে নিন।', gu:'હિંદુ પરંપરામાં વપરાતા શુભ-અશુભ સમયોની સંપૂર્ણ સંદર્ભ સામગ્રી. તમારા સ્થાન માટે આજના સમય જોવા માટે એક શ્રેણી પસંદ કરો.', mr:'हिंदू परंपरेत वापरल्या जाणाऱ्या शुभ-अशुभ काळांचा सर्वंकष संदर्भ. आपल्या स्थानासाठी आजचे वेळ पाहण्यासाठी श्रेणी निवडा.', kn:'ಹಿಂದೂ ಸಂಪ್ರದಾಯದಲ್ಲಿ ಬಳಸುವ ಶುಭ-ಅಶುಭ ಕಾಲಗಳ ಸಂಪೂರ್ಣ ಮಾರ್ಗದರ್ಶಿ. ನಿಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಇಂದಿನ ಕಾಲಗಳನ್ನು ನೋಡಲು ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.', ml:'ഹിന്ദു പാരമ്പര്യത്തിൽ ഉപയോഗിക്കുന്ന ശുഭ-അശുഭ കാലങ്ങളുടെ പൂർണ്ണ പരാമർശം. നിങ്ങളുടെ സ്ഥലത്തിനായി ഇന്നത്തെ കാലങ്ങൾ കാണാൻ ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക.', pa:'ਹਿੰਦੂ ਪਰੰਪਰਾ ਵਿੱਚ ਵਰਤੇ ਜਾਂਦੇ ਸ਼ੁਭ-ਅਸ਼ੁਭ ਸਮਿਆਂ ਦਾ ਪੂਰਾ ਹਵਾਲਾ। ਆਪਣੇ ਸਥਾਨ ਲਈ ਅੱਜ ਦੇ ਸਮੇਂ ਵੇਖਣ ਲਈ ਸ਼੍ਰੇਣੀ ਚੁਣੋ।', or:'ହିନ୍ଦୁ ପରମ୍ପରାରେ ବ୍ୟବହୃତ ଶୁଭ-ଅଶୁଭ କାଳର ସମ୍ପୂର୍ଣ୍ଣ ସୂଚକ। ଆପଣଙ୍କ ସ୍ଥାନ ପାଇଁ ଆଜିର କାଳ ଦେଖିବାକୁ ଏକ ବର୍ଗ ଚୟନ କରନ୍ତୁ।' },
    viewDetails:{ en:'View Details →', hi:'विवरण देखें →', te:'వివరాలు చూడండి →', ta:'விவரங்களைக் காண →', bn:'বিস্তারিত দেখুন →', gu:'વિગતો જુઓ →', mr:'तपशील पहा →', kn:'ವಿವರಗಳನ್ನು ನೋಡಿ →', ml:'വിശദാംശങ്ങൾ കാണുക →', pa:'ਵੇਰਵੇ ਵੇਖੋ →', or:'ବିବରଣୀ ଦେଖନ୍ତୁ →' },
    quickLinks:{ en:'Quick Links', hi:'त्वरित लिंक', te:'త్వరిత లింకులు', ta:'விரைவு இணைப்புகள்', bn:'দ্রুত লিঙ্ক', gu:'ઝડપી લિંક્સ', mr:'त्वरित दुवे', kn:'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು', ml:'ദ്രുത ലിങ്കുകൾ', pa:'ਤੇਜ਼ ਲਿੰਕ', or:'ଦ୍ରୁତ ଲିଙ୍କ' },
  };

  function renderIndexInto(rootEl) {
    const lang = currentLang();
    const langPrefix = lang ? '/' + lang : '';

    rootEl.innerHTML = '';

    // Hero header (no time controls — index page is a directory)
    const hero = document.createElement('section');
    hero.className = 'muhurta-hero pp-mu-index-hero';
    hero.innerHTML = `
      <div class="muhurta-crumb">
        <a href="${langPrefix}/">${tr(I18N.ui.home)}</a> /
        <span>${tr(I18N.ui.muhurat)}</span>
      </div>
      <h1 class="muhurta-title pp-mu-index-title">${tr(INDEX_LABELS.pageTitle)}</h1>
      <p class="muhurta-sub pp-mu-index-sub">${tr(INDEX_LABELS.intro)}</p>
    `;
    rootEl.appendChild(hero);

    // Quick-links pill row — every sub-page in one tap.
    const quick = document.createElement('div');
    quick.className = 'pp-mu-index-quick';
    quick.innerHTML = '<span class="pp-mu-index-quick-lbl">' + tr(INDEX_LABELS.quickLinks) + ':</span>';
    SLUGS.forEach((s) => {
      const a = document.createElement('a');
      a.className = 'pp-mu-index-quick-pill';
      a.href = langPrefix + '/muhurta/' + s;
      a.textContent = tr(I18N.pageTitles[s]);
      quick.appendChild(a);
    });
    rootEl.appendChild(quick);

    // Categorised card grid
    INDEX_CATS.forEach((cat) => {
      const section = document.createElement('section');
      section.className = 'pp-mu-index-cat';
      const titleEl = document.createElement('div');
      titleEl.className = 'pp-mu-index-cat-head';
      titleEl.innerHTML = `
        <h2 class="pp-mu-index-cat-title">${tr(cat.title)}</h2>
        <p class="pp-mu-index-cat-sub">${tr(cat.sub)}</p>
      `;
      section.appendChild(titleEl);

      const grid = document.createElement('div');
      grid.className = 'pp-mu-index-grid';
      cat.slugs.forEach((slug) => {
        const meta = INDEX_META[slug] || { icon:'🔆', tint:'#FFE680' };
        const cfg = PAGES[slug] || {};
        const desc = tr(cfg.description) || '';
        const card = document.createElement('a');
        card.className = 'pp-mu-index-card';
        card.href = langPrefix + '/muhurta/' + slug;
        card.style.setProperty('--pp-mu-card-tint', meta.tint);
        card.innerHTML = `
          <div class="pp-mu-index-card-icon" aria-hidden="true">${meta.icon}</div>
          <div class="pp-mu-index-card-body">
            <h3 class="pp-mu-index-card-title">${tr(I18N.pageTitles[slug])}</h3>
            <p class="pp-mu-index-card-desc">${desc}</p>
            <span class="pp-mu-index-card-cta">${tr(INDEX_LABELS.viewDetails)}</span>
          </div>
        `;
        grid.appendChild(card);
      });
      section.appendChild(grid);
      rootEl.appendChild(section);
    });
  }

  // ---------- main ----------
  function renderBody(slugOverride) {
    const slug = slugOverride || pathSlug();
    if (!slug || !PAGES[slug]) {
      document.getElementById('muhurta-content').innerHTML =
        '<p style="padding:24px;text-align:center;color:var(--pp-muted)">Page not found.</p>';
      return;
    }
    const cfg = PAGES[slug];
    const root = document.getElementById('muhurta-content');
    if (cfg.type === 'choghadiya') renderChoghadiya(root);
    else if (cfg.type === 'gowri') renderGowri(root);
    else if (cfg.type === 'hora') renderHora(root);
    else if (slug === 'rahu-kalam') renderRahuKalam(root);
    else if (cfg.type === 'inauspicious-kalam') renderInauspicious(root);
    else if (cfg.type === 'jain') renderJain(root);
    else if (cfg.type === 'panchaka') renderPanchaka(root);
    else if (cfg.type === 'pakshi') renderPakshi(root);
    else if (cfg.type === 'lagna') renderUdayaLagna(root);
    else if (slug === 'griha-pravesh') renderGrihaPravesh(root);
    else if (slug === 'vehicle-purchase') renderVehiclePurchase(root);
    else if (cfg.type === 'event') renderEvent(slug, root);
  }

  function init() {
    const slug = pathSlug();
    if (!slug || !PAGES[slug]) return;
    document.documentElement.lang = currentLang();
    document.title = tr(I18N.pageTitles[slug]) + ' | Panchang.pro';
    renderTopbar();

    const shell = document.createElement('main');
    shell.className = 'muhurta-shell';
    shell.appendChild(renderHero(slug));
    const content = document.createElement('div');
    content.id = 'muhurta-content';
    shell.appendChild(content);

    const footer = document.createElement('footer');
    footer.className = 'muhurta-footer';
    const lang = currentLang();
    footer.innerHTML = `<a href="/${lang}/">← Panchang.pro</a> · ${tr({en:'Computed using local sunrise/sunset. For exact astronomical timings consult an astrologer.', hi:'स्थानीय सूर्योदय/सूर्यास्त के आधार पर गणना। सटीक खगोलीय समय हेतु ज्योतिषी से परामर्श लें।'})}`;
    shell.appendChild(footer);

    document.body.appendChild(shell);
    renderBody();
    initLocationDetection();

    const upd = document.getElementById('m-update');
    if (upd) upd.addEventListener('click', handleUpdateClick);
  }

  // Update button handler: refresh sun times for the current date (if location
  // is set) and re-render. If no location is set, just re-render with the
  // manually entered sun times. The renderBody() called here ensures the page
  // updates immediately even when the location is unavailable; if a fetch is
  // triggered, fetchSunTimes will re-render again with the fresh values.
  function handleUpdateClick() {
    const dEl = document.getElementById('m-date');
    if (dEl) dEl.dispatchEvent(new Event('change', { bubbles: true }));
    renderBody();
  }

  // -------------------------------------------------------------------
  // Public API used when the page is embedded inside the React shell
  // (via /js/muhurta-overlay.js). Renders breadcrumb, title, controls,
  // sub-nav, and content into the supplied root element — without the
  // standalone topbar/footer (the React shell already provides those).
  // -------------------------------------------------------------------
  window.PanchangMuhurta = window.PanchangMuhurta || {};
  window.PanchangMuhurta.renderInto = function (rootEl, opts) {
    opts = opts || {};
    const slug = opts.slug || pathSlug();
    if (!rootEl) return false;
    if (opts.lang) setLang(opts.lang);
    document.documentElement.lang = currentLang();

    // Index page — directory of all muhurat sub-pages.
    if (slug === '__index__') {
      document.title = tr(INDEX_LABELS.pageTitle) + ' | Panchang.pro';
      renderIndexInto(rootEl);
      return true;
    }

    if (!slug || !PAGES[slug]) { rootEl.innerHTML = ''; return false; }
    document.title = tr(I18N.pageTitles[slug]) + ' | Panchang.pro';

    rootEl.innerHTML = '';
    rootEl.appendChild(renderHero(slug));
    initLocationDetection();

    const lang = currentLang();
    const subnav = document.createElement('nav');
    subnav.className = 'pp-mu-subnav';
    SLUGS.forEach((s) => {
      const a = document.createElement('a');
      a.href = '/' + lang + '/muhurta/' + s;
      a.textContent = tr(I18N.pageTitles[s]);
      a.className = 'pp-mu-subnav-item';
      if (s === slug) a.setAttribute('aria-current', 'page');
      subnav.appendChild(a);
    });
    rootEl.appendChild(subnav);

    const content = document.createElement('div');
    content.id = 'muhurta-content';
    rootEl.appendChild(content);

    renderBody();
    const upd = rootEl.querySelector('#m-update');
    if (upd) upd.addEventListener('click', handleUpdateClick);
    return true;
  };

  // Standalone page (page.html with body.muhurta-page) auto-inits the
  // self-hosted topbar + hero + footer layout. When loaded inside the
  // React shell, init() is skipped — the overlay calls renderInto().
  function shouldAutoInit() {
    return document.body && document.body.classList && document.body.classList.contains('muhurta-page');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (shouldAutoInit()) init(); });
  } else {
    if (shouldAutoInit()) init();
  }
})();
