/* eslint-disable */
// Period name labels (multilingual) and content for each muhurat sub-page.
window.MUHURTA_NAMES = {
  // Choghadiya period names with multilingual variants
  choghadiya: {
    Udveg:  { en:'Udveg',  hi:'उद्वेग',  te:'ఉద్వేగ',  ta:'உத்வேக',   bn:'উদ্বেগ',   gu:'ઉદ્વેગ',   mr:'उद्वेग',   kn:'ಉದ್ವೇಗ',   ml:'ഉദ്വേഗ',   pa:'ਉਦਵੇਗ',  or:'ଉଦ୍ୱେଗ',  q:'bad' },
    Char:   { en:'Char',   hi:'चर',     te:'చర',      ta:'சர',        bn:'চর',      gu:'ચર',      mr:'चर',      kn:'ಚರ',      ml:'ചര',      pa:'ਚਰ',    or:'ଚର',     q:'good' },
    Labh:   { en:'Labh',   hi:'लाभ',    te:'లాభ',     ta:'லாப',       bn:'লাভ',     gu:'લાભ',     mr:'लाभ',     kn:'ಲಾಭ',     ml:'ലാഭ',     pa:'ਲਾਭ',   or:'ଲାଭ',    q:'good' },
    Amrit:  { en:'Amrit',  hi:'अमृत',   te:'అమృత',    ta:'அமிர்த',     bn:'অমৃত',    gu:'અમૃત',    mr:'अमृत',    kn:'ಅಮೃತ',    ml:'അമൃത',    pa:'ਅੰਮ੍ਰਿਤ', or:'ଅମୃତ',   q:'good' },
    Kaal:   { en:'Kaal',   hi:'काल',    te:'కాల',     ta:'கால',       bn:'কাল',     gu:'કાલ',     mr:'काळ',     kn:'ಕಾಲ',     ml:'കാല',     pa:'ਕਾਲ',   or:'କାଳ',    q:'bad' },
    Shubh:  { en:'Shubh',  hi:'शुभ',    te:'శుభ',     ta:'சுப',       bn:'শুভ',     gu:'શુભ',     mr:'शुभ',     kn:'ಶುಭ',     ml:'ശുഭ',     pa:'ਸ਼ੁਭ',  or:'ଶୁଭ',    q:'good' },
    Rog:    { en:'Rog',    hi:'रोग',    te:'రోగ',     ta:'ரோக',       bn:'রোগ',     gu:'રોગ',     mr:'रोग',     kn:'ರೋಗ',     ml:'രോഗ',     pa:'ਰੋਗ',   or:'ରୋଗ',    q:'bad' },
  },
  // Gowri Panchangam (Tamil tradition) — 8 periods per day/night
  gowri: {
    Amirtha:{ en:'Amirtha', hi:'अमृत',   te:'అమృత',  ta:'அமிர்தம்',  bn:'অমৃত',   gu:'અમૃત',   mr:'अमृत',   kn:'ಅಮೃತ',   ml:'അമൃതം',  pa:'ਅੰਮ੍ਰਿਤ',or:'ଅମୃତ',  q:'good' },
    Sugam:  { en:'Sugam',   hi:'सुगम',  te:'సుగమ',  ta:'சுகம்',     bn:'সুখ',    gu:'સુખ',    mr:'सुख',    kn:'ಸುಖ',    ml:'സുഖം',   pa:'ਸੁਖ',   or:'ସୁଖ',   q:'good' },
    Labha:  { en:'Labha',   hi:'लाभ',   te:'లాభ',   ta:'லாபம்',     bn:'লাভ',    gu:'લાભ',    mr:'लाभ',    kn:'ಲಾಭ',    ml:'ലാഭം',   pa:'ਲਾਭ',   or:'ଲାଭ',   q:'good' },
    Dhanam: { en:'Dhanam',  hi:'धन',    te:'ధన',    ta:'தனம்',      bn:'ধন',     gu:'ધન',     mr:'धन',     kn:'ಧನ',     ml:'ധനം',    pa:'ਧਨ',    or:'ଧନ',    q:'good' },
    Rogam:  { en:'Rogam',   hi:'रोग',   te:'రోగ',   ta:'ரோகம்',     bn:'রোগ',    gu:'રોગ',    mr:'रोग',    kn:'ರೋಗ',    ml:'രോഗം',   pa:'ਰੋਗ',   or:'ରୋଗ',   q:'bad'  },
    Soram:  { en:'Soram',   hi:'शोक',   te:'శోక',   ta:'சோரம்',     bn:'শোক',    gu:'શોક',    mr:'शोक',    kn:'ಶೋಕ',    ml:'ശോകം',   pa:'ਸ਼ੋਕ', or:'ଶୋକ',   q:'bad'  },
    Kaalam: { en:'Kaalam',  hi:'काल',   te:'కాల',   ta:'காளம்',     bn:'কাল',    gu:'કાલ',    mr:'काळ',    kn:'ಕಾಲ',    ml:'കാലം',   pa:'ਕਾਲ',   or:'କାଳ',   q:'bad'  },
    Udhi:   { en:'Udhi',    hi:'उद्वेग',te:'ఉద్వేగ',ta:'உத்தி',     bn:'উদ্বেগ', gu:'ઉદ્વેગ', mr:'उद्वेग', kn:'ಉದ್ವೇಗ', ml:'ഉദ്വേഗം',pa:'ਉਦਵੇਗ', or:'ଉଦ୍ୱେଗ',q:'bad'  },
  },
  // Hora — planetary rulers
  hora: {
    Sun:     { en:'Sun (Surya)',     hi:'सूर्य',    te:'సూర్యుడు',  ta:'சூரியன்',  bn:'সূর্য',    gu:'સૂર્ય',  mr:'सूर्य',  kn:'ಸೂರ್ಯ',  ml:'സൂര്യൻ', pa:'ਸੂਰਜ',  or:'ସୂର୍ଯ୍ୟ',  q:'good', note:'Authority, government, health' },
    Moon:    { en:'Moon (Chandra)',  hi:'चन्द्र',  te:'చంద్రుడు',  ta:'சந்திரன்', bn:'চন্দ্র',  gu:'ચંદ્ર',  mr:'चंद्र',  kn:'ಚಂದ್ರ',  ml:'ചന്ദ്രൻ', pa:'ਚੰਦਰਮਾ', or:'ଚନ୍ଦ୍ର',   q:'good', note:'Travel, mind, water' },
    Mars:    { en:'Mars (Mangal)',   hi:'मंगल',   te:'కుజుడు',    ta:'செவ்வாய்', bn:'মঙ্গল',   gu:'મંગળ',  mr:'मंगळ',  kn:'ಮಂಗಳ',   ml:'ചൊവ്വ',  pa:'ਮੰਗਲ',  or:'ମଙ୍ଗଳ',    q:'bad',  note:'Property, bravery, conflict' },
    Mercury: { en:'Mercury (Budh)',  hi:'बुध',    te:'బుధుడు',    ta:'புதன்',    bn:'বুধ',     gu:'બુધ',   mr:'बुध',   kn:'ಬುಧ',    ml:'ബുധൻ',   pa:'ਬੁੱਧ',  or:'ବୁଧ',     q:'good', note:'Trade, learning, communication' },
    Jupiter: { en:'Jupiter (Guru)',  hi:'गुरु',   te:'గురువు',    ta:'குரு',     bn:'বৃহস্পতি', gu:'ગુરુ',   mr:'गुरु',   kn:'ಗುರು',    ml:'ഗുരു',   pa:'ਗੁਰੂ',  or:'ଗୁରୁ',    q:'good', note:'Wisdom, education, religious acts' },
    Venus:   { en:'Venus (Shukra)',  hi:'शुक्र',  te:'శుక్రుడు',   ta:'சுக்கிரன்', bn:'শুক্র',  gu:'શુક્ર',  mr:'शुक्र',  kn:'ಶುಕ್ರ',  ml:'ശുക്രൻ', pa:'ਸ਼ੁੱਕਰ',or:'ଶୁକ୍ର',   q:'good', note:'Love, art, marriage, luxury' },
    Saturn:  { en:'Saturn (Shani)',  hi:'शनि',    te:'శని',       ta:'சனி',      bn:'শনি',     gu:'શનિ',   mr:'शनि',   kn:'ಶನಿ',    ml:'ശനി',    pa:'ਸ਼ਨੀ', or:'ଶନି',     q:'bad',  note:'Discipline, slow work, iron' },
  },
};

// Long-form descriptions and rule sets for each sub-page.
// Used by app.js to render each muhurat type.
window.MUHURTA_PAGES = {
  'choghadiya': {
    showTimeControls: true,
    type: 'choghadiya',
    description: {
      en: 'Choghadiya divides each day and night into 8 periods of approximately 90 minutes each. Each period carries an auspicious or inauspicious quality used to choose suitable times for activities.',
      hi: 'चौघड़िया प्रत्येक दिन और रात को लगभग 90 मिनट के 8 भागों में बाँटता है। हर अवधि का शुभ या अशुभ फल किसी कार्य का उपयुक्त समय चुनने में सहायक है।',
    },
    refs: ['Amrit', 'Shubh', 'Labh', 'Char']
  },
  'hora': {
    showTimeControls: true,
    type: 'hora',
    description: {
      en: 'Each day is divided into 24 Horas (planetary hours), starting from sunrise. Each Hora is ruled by one of seven planets and carries that planet\'s influence.',
      hi: 'प्रत्येक दिन सूर्योदय से 24 होरा में विभाजित होता है। प्रत्येक होरा का स्वामी सात ग्रहों में से एक होता है और उसी का प्रभाव रहता है।',
    }
  },
  'rahu-kalam': {
    showTimeControls: true,
    type: 'inauspicious-kalam',
    description: {
      en: 'Rahu Kalam, Yamaganda and Gulika Kalam are inauspicious periods of the day to be avoided for starting new ventures, travel, and important work.',
      hi: 'राहु काल, यमगण्ड और गुलिक काल दिन के अशुभ काल हैं जिनमें नया कार्य, यात्रा और महत्वपूर्ण कार्य आरम्भ नहीं करने चाहिए।',
    }
  },
  'gowri-panchangam': {
    showTimeControls: true,
    type: 'gowri',
    description: {
      en: 'Gowri Panchangam (Nalla Neram) is the Tamil tradition of dividing day and night into auspicious (Nalla Neram) and inauspicious (Kettavellai) periods.',
      ta: 'கௌரி பஞ்சாங்கம் (நல்ல நேரம்) தமிழ் பாரம்பரியத்தில் பகலையும் இரவையும் நல்ல மற்றும் கெட்ட நேரங்களாகப் பிரிக்கிறது.',
    }
  },
  'jain-pachchakkhaan': {
    showTimeControls: true,
    type: 'jain',
    description: {
      en: 'Pachchakkhaan are time-bound vows of fasting taken in the Jain tradition. The duration of each vow is measured from sunrise.',
      hi: 'पच्चक्खाण जैन परंपरा में लिए जाने वाले समय-बद्ध व्रत हैं। प्रत्येक व्रत की अवधि सूर्योदय से मापी जाती है।',
    }
  },
  'panchaka-rahita': {
    showTimeControls: false,
    type: 'panchaka',
    description: {
      en: 'Panchaka are five inauspicious nakshatras (Dhanishta last half, Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada, Revati). Activities done in Panchaka may give negative results — Panchaka Rahita Muhurat means timing chosen outside these nakshatras.',
      hi: 'पंचक पाँच अशुभ नक्षत्र हैं — धनिष्ठा (उत्तरार्ध), शतभिषा, पूर्व भाद्रपद, उत्तर भाद्रपद और रेवती। पंचक रहित मुहूर्त इन नक्षत्रों से अलग चुना जाता है।',
    }
  },
  'udaya-lagna': {
    showTimeControls: true,
    type: 'lagna',
    description: {
      en: 'Udaya Lagna (Ascendant) is the zodiac sign rising on the eastern horizon at any given moment. Each lagna rules for roughly two hours and influences the energy of activities started during that period — used to pick auspicious moments in muhurta selection.',
      hi: 'उदय लग्न वह राशि है जो किसी भी क्षण पूर्वी क्षितिज पर उदित हो रही होती है। प्रत्येक लग्न लगभग दो घंटे तक रहता है और उस अवधि में आरम्भ किए गए कार्यों की ऊर्जा को प्रभावित करता है — मुहूर्त चयन में इसका विशेष महत्व है।',
      te: 'ఉదయ లగ్నం అంటే ఏదైనా క్షణంలో తూర్పు దిగంతంలో ఉదయిస్తున్న రాశి. ప్రతి లగ్నం సుమారు రెండు గంటలు కొనసాగుతుంది మరియు ఆ సమయంలో ప్రారంభించిన కార్యాల శక్తిని ప్రభావితం చేస్తుంది — ఇది ముహూర్త ఎంపికలో ముఖ్యమైనది.',
      ta: 'உதய லக்னம் என்பது எந்த ஒரு நேரத்தில் கிழக்கு திசையில் உதயமாகும் ராசியாகும். ஒவ்வொரு லக்னமும் சுமார் இரண்டு மணி நேரம் நடக்கிறது மற்றும் அந்த காலத்தில் தொடங்கப்பட்ட செயல்களின் சக்தியை பாதிக்கிறது — முகூர்த்த தேர்வில் இது முக்கியமானது.',
    }
  },
  'pancha-pakshi': {
    showTimeControls: true,
    type: 'pakshi',
    description: {
      en: 'Pancha Pakshi is a Tamil bird-based timing system. Each weekday is ruled by one of five birds — Vulture, Owl, Crow, Cock and Peacock — and each bird performs one of five activities (Eat, Walk, Rule, Sleep, Die) in five unequal yamas split using a 30:24:18:12:6 ratio across day and night. Rule and Eat are auspicious; Sleep and Die are best avoided for important work.',
      hi: 'पंच पक्षी एक तमिल पक्षी-आधारित समय प्रणाली है। प्रत्येक वार पाँच पक्षियों — गिद्ध, उल्लू, कौआ, मुर्गा, मोर — में से किसी एक के अधीन होता है, और प्रत्येक पक्षी 30:24:18:12:6 के अनुपात में बँटे पाँच असमान यामों में पाँच क्रियाओं (भोजन, चलना, राज्य, शयन, मरण) में से एक करता है। राज्य और भोजन शुभ हैं; शयन तथा मरण से महत्वपूर्ण कार्यों में बचना चाहिए।',
      te: 'పంచ పక్షి ఒక తమిళ పక్షి-ఆధారిత సమయ వ్యవస్థ. ప్రతి వారం ఐదు పక్షులలో — రాబందు, గుడ్లగూబ, కాకి, కోడి, నెమలి — ఒక్కటి పాలిస్తుంది; ప్రతి పక్షి 30:24:18:12:6 నిష్పత్తిలో విభజించిన ఐదు అసమాన యామాలలో ఐదు కార్యాలలో (భోజనం, నడక, రాజ్యం, శయనం, మరణం) ఒక్కటి చేస్తుంది. రాజ్యం, భోజనం శుభం; శయనం, మరణం ముఖ్య పనులకు నివారణీయం.',
      ta: 'பஞ்ச பட்சி ஒரு தமிழ் பாரம்பரிய பறவை சார்ந்த நேர அமைப்பு. ஒவ்வொரு கிழமையும் பருந்து, ஆந்தை, காகம், சேவல், மயில் ஆகிய ஐந்து பறவைகளில் ஒன்று ஆட்சி செய்கிறது; ஒவ்வொரு பறவையும் 30:24:18:12:6 விகிதத்தில் பிரிக்கப்பட்ட ஐந்து சம அளவற்ற யாமங்களில் உண்ணும், நடை, ஆட்சி, உறக்கம், மரணம் ஆகிய ஐந்து செயல்களில் ஒன்றை செய்கிறது. ஆட்சி, உண்ணும் சுபம்; உறக்கம், மரணம் முக்கிய காரியங்களுக்கு தவிர்க்கப்பட வேண்டும்.',
      bn: 'পঞ্চ পক্ষী একটি তামিল পাখি-ভিত্তিক সময় ব্যবস্থা। প্রতিটি বার পাঁচটি পাখির — শকুন, পেঁচা, কাক, মোরগ, ময়ূর — মধ্যে একটি দ্বারা শাসিত হয়, এবং প্রতিটি পাখি 30:24:18:12:6 অনুপাতে বিভক্ত পাঁচটি অসম যামে পাঁচটি কর্মের (ভোজন, হাঁটা, রাজ্য, শয়ন, মরণ) মধ্যে একটি করে। রাজ্য ও ভোজন শুভ; শয়ন ও মরণ গুরুত্বপূর্ণ কাজে এড়ানো উচিত।',
      gu: 'પંચ પક્ષી એ તમિળ પક્ષી-આધારિત સમય પ્રણાલી છે. દરેક વાર પાંચ પક્ષીઓ — ગીધ, ઘુવડ, કાગડો, કૂકડો, મોર — પૈકી એક દ્વારા શાસિત છે; દરેક પક્ષી 30:24:18:12:6 ગુણોત્તરમાં વિભાજિત પાંચ અસમાન યમમાં પાંચ ક્રિયાઓ (ભોજન, ચાલવું, રાજ્ય, શયન, મરણ) પૈકી એક કરે છે. રાજ્ય અને ભોજન શુભ; શયન અને મરણ મહત્વનાં કાર્યોમાં ટાળવાં.',
      mr: 'पंच पक्षी ही तामिळ पक्षी-आधारित वेळ प्रणाली आहे. प्रत्येक वार पाच पक्ष्यांपैकी — गिधाड, घुबड, कावळा, कोंबडा, मोर — एकाच्या अधीन असतो; प्रत्येक पक्षी 30:24:18:12:6 गुणोत्तराने विभागलेल्या पाच असमान यामांत पाच क्रिया (भोजन, चालणे, राज्य, शयन, मरण) पैकी एक करतो. राज्य व भोजन शुभ; शयन व मरण महत्त्वाच्या कामांत टाळावे.',
      kn: 'ಪಂಚ ಪಕ್ಷಿ ಒಂದು ತಮಿಳು ಪಕ್ಷಿ-ಆಧಾರಿತ ಸಮಯ ವ್ಯವಸ್ಥೆ. ಪ್ರತಿ ವಾರವು ಐದು ಪಕ್ಷಿಗಳ — ಹದ್ದು, ಗೂಬೆ, ಕಾಗೆ, ಕೋಳಿ, ನವಿಲು — ಪೈಕಿ ಒಂದರಿಂದ ಆಡಳಿತಗೊಳ್ಳುತ್ತದೆ; ಪ್ರತಿ ಪಕ್ಷಿ 30:24:18:12:6 ಅನುಪಾತದಲ್ಲಿ ವಿಭಜಿತವಾದ ಐದು ಅಸಮಾನ ಯಾಮಗಳಲ್ಲಿ ಐದು ಚಟುವಟಿಕೆಗಳ (ಭೋಜನ, ನಡಿಗೆ, ರಾಜ್ಯ, ಶಯನ, ಮರಣ) ಪೈಕಿ ಒಂದನ್ನು ಮಾಡುತ್ತದೆ. ರಾಜ್ಯ ಮತ್ತು ಭೋಜನ ಶುಭ; ಶಯನ ಮತ್ತು ಮರಣವನ್ನು ಮುಖ್ಯ ಕಾರ್ಯಗಳಲ್ಲಿ ತಪ್ಪಿಸಬೇಕು.',
      ml: 'പഞ്ച പക്ഷി ഒരു തമിഴ് പക്ഷി-അധിഷ്ഠിത സമയ വ്യവസ്ഥയാണ്. ഓരോ ദിവസവും അഞ്ച് പക്ഷികളിൽ — കഴുകൻ, മൂങ്ങ, കാക്ക, കോഴി, മയിൽ — ഒന്നിന്റെ ഭരണത്തിലാണ്; ഓരോ പക്ഷിയും 30:24:18:12:6 അനുപാതത്തിൽ വിഭജിച്ച അഞ്ച് അസമമായ യാമങ്ങളിൽ അഞ്ച് പ്രവൃത്തികളിൽ (ഭോജനം, നടത്തം, രാജ്യം, ശയനം, മരണം) ഒന്ന് ചെയ്യുന്നു. രാജ്യവും ഭോജനവും ശുഭം; ശയനവും മരണവും പ്രധാന കാര്യങ്ങൾക്ക് ഒഴിവാക്കണം.',
      pa: 'ਪੰਚ ਪੰਛੀ ਇੱਕ ਤਾਮਿਲ ਪੰਛੀ-ਆਧਾਰਿਤ ਸਮੇਂ ਦੀ ਪ੍ਰਣਾਲੀ ਹੈ। ਹਰ ਦਿਨ ਪੰਜ ਪੰਛੀਆਂ — ਗਿੱਧ, ਉੱਲੂ, ਕਾਂ, ਮੁਰਗਾ, ਮੋਰ — ਵਿੱਚੋਂ ਇੱਕ ਦੁਆਰਾ ਚਲਾਇਆ ਜਾਂਦਾ ਹੈ; ਹਰ ਪੰਛੀ 30:24:18:12:6 ਅਨੁਪਾਤ ਵਿੱਚ ਵੰਡੇ ਪੰਜ ਅਸਮਾਨ ਯਾਮਾਂ ਵਿੱਚ ਪੰਜ ਕਿਰਿਆਵਾਂ (ਭੋਜਨ, ਚੱਲਣਾ, ਰਾਜ, ਸ਼ਯਨ, ਮਰਨ) ਵਿੱਚੋਂ ਇੱਕ ਕਰਦਾ ਹੈ। ਰਾਜ ਅਤੇ ਭੋਜਨ ਸ਼ੁਭ ਹਨ; ਸ਼ਯਨ ਅਤੇ ਮਰਨ ਮਹੱਤਵਪੂਰਨ ਕੰਮਾਂ ਵਿੱਚ ਟਾਲਣੇ ਚਾਹੀਦੇ ਹਨ।',
      or: 'ପଞ୍ଚ ପକ୍ଷୀ ଏକ ତାମିଲ ପକ୍ଷୀ-ଆଧାରିତ ସମୟ ବ୍ୟବସ୍ଥା। ପ୍ରତ୍ୟେକ ବାର ପାଞ୍ଚ ପକ୍ଷୀ — ଶକୁନ, ପେଚା, କୁଆ, କୁକୁଡ଼ା, ମୟୂର — ମଧ୍ୟରୁ ଗୋଟିଏ ଦ୍ୱାରା ଶାସିତ; ପ୍ରତ୍ୟେକ ପକ୍ଷୀ 30:24:18:12:6 ଅନୁପାତରେ ବିଭକ୍ତ ପାଞ୍ଚ ଅସମ ଯାମରେ ପାଞ୍ଚ କାର୍ଯ୍ୟ (ଭୋଜନ, ଚାଲିବା, ରାଜ୍ୟ, ଶୟନ, ମରଣ) ମଧ୍ୟରୁ ଗୋଟିଏ କରେ। ରାଜ୍ୟ ଓ ଭୋଜନ ଶୁଭ; ଶୟନ ଓ ମରଣ ମୁଖ୍ୟ କାର୍ଯ୍ୟରେ ଏଡ଼ାଯିବା ଉଚିତ୍।',
    }
  },
  'vivah-muhurat': {
    showTimeControls: false,
    type: 'event',
    description: {
      en: 'Vivah Muhurat refers to the auspicious time chosen for Hindu marriage. Selection is based on the bride and groom\'s nakshatra, tithi, weekday, lagna and avoidance of inauspicious periods.',
      hi: 'विवाह मुहूर्त हिंदू विवाह के लिए चुना गया शुभ समय है। इसका चयन वर-वधू के नक्षत्र, तिथि, वार, लग्न और अशुभ कालों के परिहार के आधार पर होता है।',
    },
    months:    ['Magha','Phalguna','Vaishakha','Jyeshtha','Ashadha (early)','Margashirsha'],
    tithis:    ['Dwitiya','Tritiya','Panchami','Saptami','Ekadashi','Trayodashi'],
    nakshatras:['Rohini','Mrigashira','Magha','Uttara Phalguni','Hasta','Swati','Anuradha','Mula','Uttara Ashadha','Uttara Bhadrapada','Revati'],
    days:      [1,3,4,5,6], // Mon, Wed, Thu, Fri (and Sun by some traditions)
    avoid:     ['Chaturthi','Navami','Chaturdashi','Amavasya','Bhadra','Rahu Kalam','Yamaganda']
  },
  'griha-pravesh': {
    showTimeControls: false,
    type: 'event',
    description: {
      en: 'Griha Pravesh is the housewarming ceremony performed when entering a new home. It is performed in auspicious months on shubh tithis under benefic nakshatras to ensure peace and prosperity.',
      hi: 'गृह प्रवेश नये घर में प्रवेश करते समय किया जाने वाला शुभ संस्कार है। शान्ति एवं समृद्धि हेतु इसे शुभ मास, शुभ तिथि एवं शुभ नक्षत्र में सम्पन्न किया जाता है।',
    },
    months:    ['Magha','Phalguna','Vaishakha','Jyeshtha'],
    tithis:    ['Dwitiya','Tritiya','Panchami','Saptami','Dashami','Ekadashi','Trayodashi'],
    nakshatras:['Rohini','Mrigashira','Anuradha','Uttara Phalguni','Uttara Ashadha','Uttara Bhadrapada','Chitra','Revati'],
    days:      [1,3,4,5],
    avoid:     ['Bhadra','Rahu Kalam','Krishna Paksha (waning)','Tuesday & Saturday (in many traditions)']
  },
  'vehicle-purchase': {
    showTimeControls: false,
    type: 'event',
    description: {
      en: 'Vehicle Purchase Muhurat is the auspicious time selected for buying or registering a new vehicle. A favourable nakshatra and tithi help ensure safety and longevity.',
      hi: 'वाहन क्रय मुहूर्त नया वाहन खरीदने अथवा पंजीकरण कराने हेतु चुना गया शुभ समय है। शुभ नक्षत्र और तिथि सुरक्षा एवं दीर्घायु प्रदान करती है।',
    },
    months:    ['Phalguna','Vaishakha','Jyeshtha','Ashadha','Shravana','Margashirsha'],
    tithis:    ['Dwitiya','Tritiya','Panchami','Saptami','Dashami','Ekadashi','Trayodashi'],
    nakshatras:['Ashwini','Rohini','Mrigashira','Punarvasu','Pushya','Hasta','Chitra','Anuradha','Shravana','Dhanishta','Revati'],
    days:      [1,3,4,5,0], // Mon, Wed, Thu, Fri, Sun
    avoid:     ['Saturday (Shani)','Tuesday (Mangal)','Amavasya','Rahu Kalam','Bhadra']
  },
  'property-purchase': {
    showTimeControls: false,
    type: 'event',
    description: {
      en: 'Property Purchase Muhurat is the auspicious time chosen for buying land or immovable property — selecting a stable, fixed nakshatra and a Shukla Paksha tithi is recommended.',
      hi: 'भूमि या स्थावर सम्पत्ति क्रय हेतु शुभ मुहूर्त चुना जाता है। स्थिर एवं ध्रुव नक्षत्र तथा शुक्ल पक्ष की तिथि श्रेष्ठ मानी जाती है।',
    },
    months:    ['Magha','Phalguna','Vaishakha','Jyeshtha','Margashirsha'],
    tithis:    ['Tritiya','Panchami','Saptami','Dashami','Ekadashi','Trayodashi'],
    nakshatras:['Rohini','Uttara Phalguni','Uttara Ashadha','Uttara Bhadrapada','Anuradha','Mrigashira','Chitra','Revati'],
    days:      [1,3,4,5],
    avoid:     ['Krishna Paksha','Tuesday & Saturday','Rahu Kalam','Yamaganda']
  },
};
