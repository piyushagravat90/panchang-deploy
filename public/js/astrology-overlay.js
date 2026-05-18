/**
 * Astrology / Dosha Calculators — Inline Overlay
 * Detects /astrology/* routes and renders the appropriate page inside <main>.
 * Form design modelled after drikpanchang.com style.
 */
(function () {
  'use strict';

  var DOSHA_SLUGS = [
    'kala-sarpa-dosha', 'manglik-dosha', 'pitru-dosha',
    'guru-chandala-dosha', 'kalathra-dosha', 'ganda-moola-dosha',
    'ghata-dosha', 'shrapit-dosha',
  ];
  var CALC_SLUGS = [
    'moon-sign', 'sun-sign', 'janma-nakshatra',
    'rudraksh-calculator', 'gemstone-calculator', 'shani-sade-sati',
  ];
  var LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];

  var DOSHA_META = {
    'kala-sarpa-dosha': {
      name: 'Kala Sarpa Dosha',
      icon: '🐍',
      sub: 'Check if all planets are hemmed between Rahu and Ketu in your birth chart.',
      remedyTitle: 'Kala Sarpa Dosha Remedies',
      remedies: [
        'Worship Lord Shiva with Rudraabhishek on Panchami/Chaturdashi',
        'Chant "Om Namah Shivaya" 108 times daily',
        'Perform Kala Sarpa Dosha Shanti Puja at Trimbakeshwar, Nashik',
        'Donate milk, sesame seeds, and black cloth on Saturdays',
        'Visit Nag Panchami temples and offer milk to snakes',
      ],
      info: 'Kala Sarpa Dosha occurs when all seven planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn) are placed between Rahu and Ketu in the birth chart. It can cause delays, obstacles, and struggles in life but is not always entirely negative — it bestows sharp focus and spiritual growth.',
    },
    'manglik-dosha': {
      name: 'Manglik Dosha',
      icon: '♂',
      sub: 'Determine if Mars is placed in a position causing Manglik (Mangal) Dosha in your horoscope.',
      remedyTitle: 'Manglik Dosha Remedies',
      remedies: [
        'Chant Hanuman Chalisa and visit Hanuman temple on Tuesdays',
        'Perform Mangal Shanti Puja or Kumbh Vivah before marriage',
        'Donate red lentils (masoor dal), red cloth, or blood on Tuesdays',
        'Wear a red coral (Moonga) gemstone set in gold on ring finger',
        'Fast on Tuesdays and recite Mangal Mantra 108 times',
      ],
      info: 'Manglik Dosha (Mangal Dosha) is formed when Mars occupies the 1st, 2nd, 4th, 7th, 8th, or 12th house from the Ascendant, Moon, or Venus in a birth chart. It is believed to cause challenges in marriage. Many exceptions cancel this dosha.',
    },
    'pitru-dosha': {
      name: 'Pitru Dosha',
      icon: '🙏',
      sub: 'Check if your chart shows Pitru Dosha — an ancestral karmic affliction in the birth chart.',
      remedyTitle: 'Pitru Dosha Remedies',
      remedies: [
        'Perform Pitru Tarpan on Mahalaya Amavasya (Pitru Paksha)',
        'Offer water and sesame seeds to ancestors at a sacred river daily',
        'Conduct Narayan Bali or Tripindi Shraddha ritual',
        'Feed Brahmins or poor people on Amavasya',
        'Chant Pitru Gayatri Mantra and visit ancestral graves to offer flowers',
      ],
      info: 'Pitru Dosha arises from karmic debts to ancestors. It is indicated by afflictions to the 9th house (father/ancestors), the Sun or Moon placed with Rahu/Ketu, or Saturn in the 9th house. It can cause obstacles in progeny, career, and health.',
    },
    'guru-chandala-dosha': {
      name: 'Guru Chandala Dosha',
      icon: '♃',
      sub: 'Check if Jupiter (Guru) is conjunct with Rahu or Ketu forming Guru Chandala Yoga.',
      remedyTitle: 'Guru Chandala Dosha Remedies',
      remedies: [
        'Chant Guru Mantra "Om Gram Greem Grom Sah Gurave Namah" 108 times daily',
        'Worship Lord Vishnu and offer yellow flowers on Thursdays',
        'Donate yellow items — turmeric, yellow cloth, gold — on Thursdays',
        'Wear yellow sapphire (Pukhraj) after consulting an astrologer',
        'Perform Guru Chandala Shanti Puja on Thursdays',
      ],
      info: 'Guru Chandala Dosha forms when Jupiter (Guru) conjoins Rahu or Ketu. Rahu is called "Chandala" (outcaste), and its influence on Jupiter (teacher/wisdom) can distort judgment, knowledge, and spiritual wisdom. It may cause issues with mentors, education, and dharma.',
    },
    'kalathra-dosha': {
      name: 'Kalathra Dosha',
      icon: '⚖️',
      sub: 'Assess the presence of Kalathra Dosha — afflictions to the 7th house indicating marital challenges.',
      remedyTitle: 'Kalathra Dosha Remedies',
      remedies: [
        'Worship Goddess Parvati and Lord Shiva on Fridays',
        'Chant "Om Klim Krishnaya Namah" 108 times for marital harmony',
        'Donate white items — white cloth, rice, sugar — on Fridays',
        'Perform Swayamvara Parvathi Homa for clearing marital obstacles',
        'Wear diamond or white sapphire gemstone after consulting astrologer',
      ],
      info: 'Kalathra Dosha refers to afflictions to the 7th house (house of marriage and partnerships). When natural malefics like Mars, Saturn, Rahu, or Ketu occupy or aspect the 7th house, it can cause delays in marriage, marital discord, or separation.',
    },
    'ganda-moola-dosha': {
      name: 'Ganda Moola Dosha',
      icon: '⭐',
      sub: "Check if the Moon at birth is in one of the six 'Ganda Moola' nakshatras.",
      remedyTitle: 'Ganda Moola Dosha Remedies',
      remedies: [
        'Perform Ganda Moola Nakshatra Shanti Puja on the 27th day after birth',
        'Chant the presiding deity mantra of the birth nakshatra',
        'Visit a temple on the same nakshatra day each month and pray',
        'Donate items associated with the nakshatra lord',
        'Bath in sacred rivers on Ganda Moola nakshatra days and perform charity',
      ],
      info: 'Ganda Moola Dosha occurs when the Moon at birth is in one of six specific nakshatras at their junction points: Ashwini, Ashlesha, Magha, Jyeshtha, Moola, or Revati. These are junction nakshatras between the three fire-water groupings and are considered sensitive points.',
    },
    'ghata-dosha': {
      name: 'Ghata Dosha',
      icon: '⚡',
      sub: 'Check if Mars and Saturn are conjunct in the same house forming Ghata (Vighata) Dosha.',
      remedyTitle: 'Ghata Dosha Remedies',
      remedies: [
        'Chant Maha Mrityunjaya Mantra 108 times daily',
        'Perform Ghata Dosha Shanti Puja on Tuesdays or Saturdays',
        'Worship Hanuman and Saturn simultaneously — offer oil and sindoor',
        'Donate iron items and black sesame on Saturdays',
        'Fast on both Tuesdays and Saturdays and visit temples',
      ],
      info: "Ghata Dosha (also called Vighata Dosha) is formed when Mars and Saturn occupy the same house in the birth chart. As two major malefic planets together, they can cause conflicts, accidents, losses, and obstacles. The effects depend on the house they occupy.",
    },
    'shrapit-dosha': {
      name: 'Shrapit Dosha',
      icon: '🪐',
      sub: 'Determine if Saturn and Rahu are conjunct forming Shrapit Dosha — a cursed karmic pattern.',
      remedyTitle: 'Shrapit Dosha Remedies',
      remedies: [
        'Perform Shrapit Dosha Nivaran Puja on Saturdays',
        'Chant Shani Mantra 108 times on Saturdays',
        'Donate black sesame seeds, mustard oil, and black cloth on Saturdays',
        'Light a mustard oil lamp in Shani temple every Saturday',
        'Chant Rahu Beej Mantra "Om Bhram Bhreem Bhraum Sah Rahave Namah" 108 times',
      ],
      info: "Shrapit Dosha is formed when Saturn and Rahu conjoin in the same house. 'Shrapit' means 'cursed,' and this combination is believed to indicate strong past-life karmic debts that manifest as suffering, struggles, setbacks, and chronic problems in this life.",
    },
  };

  // ── Dosha result dynamic message strings (all 11 languages) ─────────────
  var DOSHA_MSG_STRINGS = {
    ksType: {
      en: function(tp,n){ return 'Type: <strong>'+tp+'</strong> | Rahu in House '+n+' from Lagna.'; },
      hi: function(tp,n){ return 'प्रकार: <strong>'+tp+'</strong> | राहु लग्न से '+n+'वें भाव में।'; },
      te: function(tp,n){ return 'రకం: <strong>'+tp+'</strong> | రాహు లగ్నం నుండి '+n+'వ భావంలో.'; },
      ta: function(tp,n){ return 'வகை: <strong>'+tp+'</strong> | ராகு லக்னத்திலிருந்து '+n+'வது இல்லத்தில்.'; },
      bn: function(tp,n){ return 'প্রকার: <strong>'+tp+'</strong> | রাহু লগ্ন থেকে '+n+'তম ভাবে।'; },
      gu: function(tp,n){ return 'પ્રકાર: <strong>'+tp+'</strong> | રાહુ લગ્નથી '+n+'માં ભાવમાં.'; },
      mr: function(tp,n){ return 'प्रकार: <strong>'+tp+'</strong> | राहू लग्नापासून '+n+'व्या भावात.'; },
      kn: function(tp,n){ return 'ಪ್ರಕಾರ: <strong>'+tp+'</strong> | ರಾಹು ಲಗ್ನದಿಂದ '+n+'ನೇ ಭಾವದಲ್ಲಿ.'; },
      ml: function(tp,n){ return 'തരം: <strong>'+tp+'</strong> | രാഹു ലഗ്നത്തിൽ നിന്ന് '+n+'-ആം ഭാവത്തിൽ.'; },
      pa: function(tp,n){ return 'ਕਿਸਮ: <strong>'+tp+'</strong> | ਰਾਹੂ ਲਗਨ ਤੋਂ '+n+'ਵੇਂ ਭਾਵ ਵਿੱਚ।'; },
      or: function(tp,n){ return 'ପ୍ରକାର: <strong>'+tp+'</strong> | ରାହୁ ଲଗ୍ନ ଠାରୁ '+n+'ମ ଭାବରେ।'; },
    },
    manglikExc: {
      en: 'Manglik Dosha is present but exceptions apply — the dosha is cancelled or mitigated.',
      hi: 'मांगलिक दोष उपस्थित है परन्तु अपवाद लागू — दोष निरस्त या शमित है।',
      te: 'మాంగళిక దోషం ఉంది కానీ మినహాయింపులు వర్తిస్తాయి — దోషం రద్దు లేదా తగ్గింపు.',
      ta: 'மாங்கலிக் தோஷம் உள்ளது ஆனால் விலக்குகள் பொருந்துகின்றன — தோஷம் ரத்தாகிறது அல்லது குறைகிறது.',
      bn: 'মাঙ্গলিক দোষ আছে কিন্তু ব্যতিক্রম প্রযোজ্য — দোষ বাতিল বা হ্রাসিত।',
      gu: 'માંગળિક દોષ છે પણ અપવાદ લાગુ — દોષ નિરસ્ત અથવા ઘટે.',
      mr: 'मांगलिक दोष आहे परंतु अपवाद लागू — दोष रद्द किंवा शमित.',
      kn: 'ಮಾಂಗಲಿಕ ದೋಷ ಇದೆ ಆದರೆ ವಿನಾಯಿತಿಗಳು ಅನ್ವಯ — ದೋಷ ರದ್ದು ಅಥವಾ ಶಮನ.',
      ml: 'മാംഗലിക ദോഷം ഉണ്ട് പക്ഷേ ഒഴിവ് ബാധകം — ദോഷം റദ്ദ് അല്ലെങ്കിൽ ലഘൂകൃതം.',
      pa: 'ਮਾਂਗਲਿਕ ਦੋਸ਼ ਮੌਜੂਦ ਪਰ ਅਪਵਾਦ ਲਾਗੂ — ਦੋਸ਼ ਰੱਦ ਜਾਂ ਘੱਟ।',
      or: 'ମାଙ୍ଗଳିକ ଦୋଷ ଉପସ୍ଥିତ ଆଦ ଅପବାଦ ଲାଗୁ — ଦୋଷ ରଦ୍ଦ ବା ଶମିତ।',
    },
    pitruCond: {
      en: function(n){ return n+' affliction condition(s) found in the chart.'; },
      hi: function(n){ return 'कुंडली में '+n+' दोष स्थिति पाई गई।'; },
      te: function(n){ return 'కుండలిలో '+n+' దోష స్థితి(లు) కనుగొనబడ్డాయి.'; },
      ta: function(n){ return 'ஜாதகத்தில் '+n+' தோஷ நிலை(கள்) கண்டறியப்பட்டது.'; },
      bn: function(n){ return 'কুণ্ডলীতে '+n+'টি দোষ অবস্থা পাওয়া গেছে।'; },
      gu: function(n){ return 'કુંડળીમાં '+n+' દોષ સ્થિતિ મળી.'; },
      mr: function(n){ return 'कुंडलीत '+n+' दोष स्थिती आढळली.'; },
      kn: function(n){ return 'ಕುಂಡಲಿಯಲ್ಲಿ '+n+' ದೋಷ ಸ್ಥಿತಿ(ಗಳು) ಕಂಡುಬಂದಿವೆ.'; },
      ml: function(n){ return 'കുണ്ഡലിയിൽ '+n+' ദോഷ അവസ്ഥ(കൾ) കണ്ടെത്തി.'; },
      pa: function(n){ return 'ਕੁੰਡਲੀ ਵਿੱਚ '+n+' ਦੋਸ਼ ਸਥਿਤੀ ਮਿਲੀ।'; },
      or: function(n){ return 'କୁଣ୍ଡଳୀରେ '+n+'ଟି ଦୋଷ ଅବସ୍ଥା ମିଳିଛି।'; },
    },
    jupConj: {
      en: function(p){ return 'Jupiter is conjunct with <strong>'+p+'</strong>.'; },
      hi: function(p){ return 'बृहस्पति <strong>'+p+'</strong> के साथ युत है।'; },
      te: function(p){ return 'గురు <strong>'+p+'</strong>తో యుతి కలిగి ఉన్నాడు.'; },
      ta: function(p){ return 'குரு <strong>'+p+'</strong>உடன் இணைந்துள்ளது.'; },
      bn: function(p){ return 'বৃহস্পতি <strong>'+p+'</strong>-এর সাথে যুক্ত।'; },
      gu: function(p){ return 'ગુરુ <strong>'+p+'</strong> સાથે યુત છે.'; },
      mr: function(p){ return 'गुरू <strong>'+p+'</strong>सोबत युक्त आहे.'; },
      kn: function(p){ return 'ಗುರು <strong>'+p+'</strong>ನೊಂದಿಗೆ ಯುತಿ ಇದ್ದಾರೆ.'; },
      ml: function(p){ return 'വ്യാഴം <strong>'+p+'</strong>-ഉമായി സംയുക്തം.'; },
      pa: function(p){ return 'ਗੁਰੂ <strong>'+p+'</strong> ਨਾਲ ਯੁਤ ਹੈ।'; },
      or: function(p){ return 'ଗୁରୁ <strong>'+p+'</strong>ଙ୍କ ସହ ଯୁକ୍ତ।'; },
    },
    jupStrong: {
      en: 'Jupiter is stronger — effects are mitigated.',
      hi: 'बृहस्पति अधिक बलवान — प्रभाव शमित है।',
      te: 'గురు అధిక బలంగా ఉన్నాడు — ప్రభావాలు తగ్గాయి.',
      ta: 'குரு வலிமையானவர் — விளைவுகள் குறைகின்றன.',
      bn: 'বৃহস্পতি শক্তিশালী — প্রভাব হ্রাসিত।',
      gu: 'ગુરુ વધુ બળવાન — અસર ઘટે છે.',
      mr: 'गुरू अधिक बलवान — प्रभाव शमित.',
      kn: 'ಗುರು ಹೆಚ್ಚು ಬಲಶಾಲಿ — ಪ್ರಭಾವ ಶಮನ.',
      ml: 'വ്യാഴം ശക്തിയേറിയത് — ഫലങ്ങൾ ലഘൂകൃതം.',
      pa: 'ਗੁਰੂ ਵਧੇਰੇ ਬਲਵਾਨ — ਪ੍ਰਭਾਵ ਘੱਟਦਾ ਹੈ।',
      or: 'ଗୁରୁ ଅଧିକ ବଳବାନ — ପ୍ରଭାବ ଶମିତ।',
    },
    moonInNak: {
      en: function(nak){ return 'Moon is in <strong>'+nak+'</strong> nakshatra.'; },
      hi: function(nak){ return 'चंद्र <strong>'+nak+'</strong> नक्षत्र में है।'; },
      te: function(nak){ return 'చంద్రుడు <strong>'+nak+'</strong> నక్షత్రంలో ఉన్నాడు.'; },
      ta: function(nak){ return 'சந்திரன் <strong>'+nak+'</strong> நட்சத்திரத்தில் உள்ளான்.'; },
      bn: function(nak){ return 'চাঁদ <strong>'+nak+'</strong> নক্ষত্রে আছে।'; },
      gu: function(nak){ return 'ચંદ્ર <strong>'+nak+'</strong> નક્ષત્રમાં છે.'; },
      mr: function(nak){ return 'चंद्र <strong>'+nak+'</strong> नक्षत्रात आहे.'; },
      kn: function(nak){ return 'ಚಂದ್ರ <strong>'+nak+'</strong> ನಕ್ಷತ್ರದಲ್ಲಿದ್ದಾರೆ.'; },
      ml: function(nak){ return 'ചന്ദ്രൻ <strong>'+nak+'</strong> നക്ഷത്രത്തിലാണ്.'; },
      pa: function(nak){ return 'ਚੰਦਰਮਾ <strong>'+nak+'</strong> ਨਕਸ਼ਤਰ ਵਿੱਚ ਹੈ।'; },
      or: function(nak){ return 'ଚନ୍ଦ୍ର <strong>'+nak+'</strong> ନକ୍ଷତ୍ରରେ ଅଛନ୍ତି।'; },
    },
    gandaMoola6: {
      en: 'This is one of the six Ganda Moola nakshatras.',
      hi: 'यह छह गंड मूल नक्षत्रों में से एक है।',
      te: 'ఇది ఆరు గండ మూల నక్షత్రాలలో ఒకటి.',
      ta: 'இது ஆறு கண்ட மூல நட்சத்திரங்களில் ஒன்று.',
      bn: 'এটি ছয়টি গণ্ড মূল নক্ষত্রের একটি।',
      gu: 'આ છ ગંડ મૂળ નક્ષત્રોમાંથી એક છે.',
      mr: 'हे सहा गंड मूल नक्षत्रांपैकी एक आहे.',
      kn: 'ಇದು ಆರು ಗಂಡ ಮೂಲ ನಕ್ಷತ್ರಗಳಲ್ಲಿ ಒಂದು.',
      ml: 'ഇത് ആറ് ഗണ്ഡ മൂല നക്ഷത്രങ്ങളിൽ ഒന്നാണ്.',
      pa: 'ਇਹ ਛੇ ਗੰਡ ਮੂਲ ਨਕਸ਼ਤਰਾਂ ਵਿੱਚੋਂ ਇੱਕ ਹੈ।',
      or: "ଏହା ଛ'ଟି ଗଣ୍ଡ ମୂଳ ନକ୍ଷତ୍ର ମଧ୍ୟରୁ ଗୋଟିଏ।",
    },
    excApplies: {
      en: function(i){ return 'Exception #'+i+' applies (dosha mitigated)'; },
      hi: function(i){ return 'अपवाद #'+i+' लागू (दोष शमित)'; },
      te: function(i){ return 'మినహాయింపు #'+i+' వర్తిస్తుంది (దోషం తగ్గింపు)'; },
      ta: function(i){ return 'விலக்கு #'+i+' பொருந்துகிறது (தோஷம் குறைகிறது)'; },
      bn: function(i){ return 'ব্যতিক্রম #'+i+' প্রযোজ্য (দোষ হ্রাস)'; },
      gu: function(i){ return 'અપવાદ #'+i+' લાગુ (દોષ ઘટે)'; },
      mr: function(i){ return 'अपवाद #'+i+' लागू (दोष शमित)'; },
      kn: function(i){ return 'ವಿನಾಯಿತಿ #'+i+' ಅನ್ವಯ (ದೋಷ ಶಮನ)'; },
      ml: function(i){ return 'ഒഴിവ് #'+i+' ബാധകം (ദോഷം ലഘൂകൃതം)'; },
      pa: function(i){ return 'ਅਪਵਾਦ #'+i+' ਲਾਗੂ (ਦੋਸ਼ ਘੱਟ)'; },
      or: function(i){ return 'ଅପବାଦ #'+i+' ଲାଗୁ (ଦୋଷ ଶମିତ)'; },
    },
    planetPosHd: {
      en:'📋 Planet Positions',hi:'📋 ग्रहों की स्थिति',te:'📋 గ్రహ స్థానాలు',ta:'📋 கிரக நிலைகள்',
      bn:'📋 গ্রহের অবস্থান',gu:'📋 ગ્રહ સ્થિતિ',mr:'📋 ग्रहांची स्थिती',kn:'📋 ಗ್ರಹ ಸ್ಥಾನಗಳು',
      ml:'📋 ഗ്രഹ സ്ഥാനങ്ങൾ',pa:'📋 ਗ੍ਰਹਿਆਂ ਦੀ ਸਥਿਤੀ',or:'📋 ଗ୍ରହ ସ୍ଥିତି',
    },
  };

  function dMsg(key, lang) {
    var s = DOSHA_MSG_STRINGS[key];
    if (!s) return null;
    return s[lang] || s['en'] || null;
  }

  // ── Per-dosha translated sub / info / remedyTitle / remedies ─────────────
  var DOSHA_I18N = {
    'kala-sarpa-dosha': {
      sub: {
        en:'Check if all planets are hemmed between Rahu and Ketu in your birth chart.',
        hi:'जाँचें कि क्या आपकी कुंडली में सभी ग्रह राहु और केतु के बीच हैं।',
        te:'మీ జన్మ కుండలిలో అన్ని గ్రహాలు రాహు మరియు కేతు మధ్య ఉన్నాయో తనిఖీ చేయండి.',
        ta:'உங்கள் ஜாதகத்தில் அனைத்து கிரகங்களும் ராகு கேதுவுக்கு இடையில் உள்ளனவா என்று சரிபார்க்கவும்.',
        bn:'আপনার কুণ্ডলীতে রাহু ও কেতুর মধ্যে সব গ্রহ আছে কিনা পরীক্ষা করুন।',
        gu:'તપાસો કે તમારી કુંડળીમાં બધા ગ્રહો રાહુ અને કેતુ વચ્ચે છે કે નહીં.',
        mr:'तुमच्या कुंडलीत सर्व ग्रह राहू आणि केतू दरम्यान आहेत का ते तपासा.',
        kn:'ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಎಲ್ಲಾ ಗ್ರಹಗಳು ರಾಹು ಮತ್ತು ಕೇತುವಿನ ನಡುವೆ ಇದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
        ml:'നിങ്ങളുടെ കുണ്ഡലിയിൽ എല്ലാ ഗ്രഹങ്ങളും രാഹുവിനും കേതുവിനും ഇടയിൽ ഉണ്ടോ എന്ന് പരിശോധിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਤੁਹਾਡੀ ਕੁੰਡਲੀ ਵਿੱਚ ਸਾਰੇ ਗ੍ਰਹਿ ਰਾਹੂ ਅਤੇ ਕੇਤੂ ਵਿਚਕਾਰ ਹਨ।',
        or:'ଆପଣଙ୍କ କୁଣ୍ଡଳୀରେ ସମସ୍ତ ଗ୍ରହ ରାହୁ ଓ କେତୁ ମଧ୍ୟରେ ଅଛନ୍ତି କି ନାହିଁ ଯାଞ୍ଚ କରନ୍ତୁ।',
      },
      info: {
        en:'Kala Sarpa Dosha occurs when all seven planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn) are placed between Rahu and Ketu in the birth chart. It can cause delays, obstacles, and struggles in life but is not always entirely negative — it bestows sharp focus and spiritual growth.',
        hi:'काल सर्प दोष तब होता है जब सभी सात ग्रह (सूर्य, चंद्र, मंगल, बुध, बृहस्पति, शुक्र, शनि) जन्म कुंडली में राहु और केतु के बीच होते हैं। यह जीवन में देरी, बाधाएँ और संघर्ष ला सकता है लेकिन हमेशा पूरी तरह नकारात्मक नहीं — यह तीव्र एकाग्रता और आध्यात्मिक विकास भी देता है।',
        te:'కాల సర్ప దోషం అన్ని ఏడు గ్రహాలు (సూర్యుడు, చంద్రుడు, అంగారకుడు, బుధుడు, గురు, శుక్రుడు, శని) జన్మ కుండలిలో రాహు మరియు కేతు మధ్య ఉన్నప్పుడు ఏర్పడుతుంది. ఇది జీవితంలో ఆలస్యాలు, అడ్డంకులు కలిగిస్తుంది కానీ ఎల్లప్పుడూ పూర్తిగా ప్రతికూలంగా ఉండదు — తీవ్రమైన దృష్టి మరియు ఆధ్యాత్మిక వికాసాన్ని అందిస్తుంది.',
        ta:'கால சர்ப தோஷம் அனைத்து ஏழு கிரகங்களும் ஜாதகத்தில் ராகு மற்றும் கேதுவுக்கு இடையில் அமையும்போது ஏற்படுகிறது. இது வாழ்க்கையில் தாமதங்கள், தடைகளை ஏற்படுத்தலாம், ஆனால் எப்போதும் முழுவதும் எதிர்மறையாக இருக்காது — கூர்மையான கவனம் மற்றும் ஆன்மீக வளர்ச்சியை அளிக்கிறது.',
        bn:'কাল সর্প দোষ তখন হয় যখন সব সাতটি গ্রহ জন্ম কুণ্ডলীতে রাহু ও কেতুর মধ্যে থাকে। এটি জীবনে বিলম্ব ও বাধা আনতে পারে, কিন্তু সবসময় সম্পূর্ণ নেতিবাচক নয় — তীক্ষ্ণ মনোযোগ ও আধ্যাত্মিক বিকাশ দেয়।',
        gu:'કાળ સર્પ દોષ ત્યારે થાય છે જ્યારે તમામ સાત ગ્રહો જન્મ કુંડળીમાં રાહુ અને કેતુ વચ્ચે હોય. આ જીવનમાં અવરોધ અને સંઘર્ષ લઈ શકે, પણ તીક્ષ્ણ ધ્યાન અને આધ્યાત્મિક વિકાસ પણ આપે.',
        mr:'काल सर्प दोष तेव्हा होतो जेव्हा सर्व सात ग्रह जन्म कुंडलीत राहू आणि केतूच्या मध्ये असतात. यामुळे आयुष्यात उशीर, अडथळे होऊ शकतात, परंतु तीव्र एकाग्रता आणि आध्यात्मिक वाढ देते.',
        kn:'ಕಾಲ ಸರ್ಪ ದೋಷ ಎಲ್ಲಾ ಏಳು ಗ್ರಹಗಳು ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ರಾಹು ಮತ್ತು ಕೇತುವಿನ ನಡುವೆ ಇದ್ದಾಗ ಉಂಟಾಗುತ್ತದೆ. ವಿಳಂಬ ಮತ್ತು ಅಡೆತಡೆ ಕಾಣಿಸಬಹುದು, ಆದರೆ ತೀಕ್ಷ್ಣ ಗಮನ ಮತ್ತು ಆಧ್ಯಾತ್ಮಿಕ ಬೆಳವಣಿಗೆ ನೀಡುತ್ತದೆ.',
        ml:'കാല സർപ്പ ദോഷം എല്ലാ ഏഴ് ഗ്രഹങ്ങളും ജനന കുണ്ഡലിയിൽ രാഹുവിനും കേതുവിനും ഇടയിൽ ഇരിക്കുമ്പോൾ ഉണ്ടാകുന്നു. ഇത് ജീവിതത്തിൽ കാലതാമസം, തടസ്സം ഉണ്ടാക്കും, എന്നാൽ ആത്മീയ വളർച്ചയും നൽകുന്നു.',
        pa:'ਕਾਲ ਸਰਪ ਦੋਸ਼ ਉਦੋਂ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਸਾਰੇ ਸੱਤ ਗ੍ਰਹਿ ਜਨਮ ਕੁੰਡਲੀ ਵਿੱਚ ਰਾਹੂ ਅਤੇ ਕੇਤੂ ਵਿਚਕਾਰ ਹੋਣ। ਜੀਵਨ ਵਿੱਚ ਦੇਰੀ ਅਤੇ ਸੰਘਰਸ਼ ਆ ਸਕਦਾ ਹੈ, ਪਰ ਅਧਿਆਤਮਿਕ ਵਿਕਾਸ ਵੀ ਦਿੰਦਾ ਹੈ।',
        or:'କାଳ ସର୍ପ ଦୋଷ ସେତେବେଳେ ହୁଏ ଯେତେବେଳେ ସମସ୍ତ ସାତ ଗ୍ରହ ଜନ୍ମ କୁଣ୍ଡଳୀରେ ରାହୁ ଓ କେତୁ ମଧ୍ୟରେ ଥାନ୍ତି। ଜୀବନରେ ବିଳମ୍ବ ଓ ବାଧା ଆଣିପାରେ, କିନ୍ତୁ ଆଧ୍ୟାତ୍ମିକ ବିକାଶ ଦିଏ।',
      },
      remedyTitle: {
        en:'Kala Sarpa Dosha Remedies',hi:'काल सर्प दोष उपाय',te:'కాల సర్ప దోష పరిహారాలు',
        ta:'கால சர்ப தோஷ பரிகாரங்கள்',bn:'কাল সর্প দোষ প্রতিকার',gu:'કાળ સર્પ દોષ ઉપાય',
        mr:'काल सर्प दोष उपाय',kn:'ಕಾಲ ಸರ್ಪ ದೋಷ ಪರಿಹಾರಗಳು',ml:'കാല സർപ്പ ദോഷ പ്രതിവിധികൾ',
        pa:'ਕਾਲ ਸਰਪ ਦੋਸ਼ ਉਪਾਅ',or:'କାଳ ସର୍ପ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Worship Lord Shiva with Rudraabhishek on Panchami/Chaturdashi','Chant "Om Namah Shivaya" 108 times daily','Perform Kala Sarpa Dosha Shanti Puja at Trimbakeshwar, Nashik','Donate milk, sesame seeds, and black cloth on Saturdays','Visit Nag Panchami temples and offer milk to snakes'],
        hi:['पंचमी/चतुर्दशी को रुद्राभिषेक से भगवान शिव की पूजा करें','"ॐ नमः शिवाय" का प्रतिदिन 108 बार जाप करें','त्र्यंबकेश्वर, नासिक में काल सर्प दोष शांति पूजा कराएँ','शनिवार को दूध, तिल और काला कपड़ा दान करें','नाग पंचमी मंदिर जाएँ और साँपों को दूध चढ़ाएँ'],
        te:['పంచమి/చతుర్దశి రోజున రుద్రాభిషేకంతో శివుని పూజించండి','"ఓం నమః శివాయ" రోజుకు 108 సార్లు జపించండి','త్రింబకేశ్వర్, నాసిక్‌లో కాల సర్ప దోష శాంతి పూజ చేయించండి','శనివారాలలో పాలు, నువ్వులు మరియు నల్ల వస్త్రాలు దానం చేయండి','నాగ పంచమి ఆలయాలను దర్శించి పాముకు పాలు సమర్పించండి'],
        ta:['பஞ்சமி/சதுர்தசி அன்று ருத்ராபிஷேகத்தால் சிவனை வழிபடுங்கள்','"ஓம் நமசிவாய" தினமும் 108 முறை ஜபிக்கவும்','திரிம்பகேஸ்வர், நாசிக்கில் கால சர்ப தோஷ சாந்தி பூஜை செய்யவும்','சனிக்கிழமைகளில் பால், எள், கருப்பு துணி தானம் செய்யுங்கள்','நாக பஞ்சமி கோவில்களுக்குச் சென்று பாம்பிற்கு பால் படைக்கவும்'],
        bn:['পঞ্চমী/চতুর্দশীতে রুদ্রাভিষেকে শিবের পূজা করুন','"ওম নমঃ শিবায়" প্রতিদিন ১০৮ বার জপ করুন','ত্র্যম্বকেশ্বর, নাসিকে কাল সর্প দোষ শান্তি পূজা করান','শনিবারে দুধ, তিল ও কালো কাপড় দান করুন','নাগ পঞ্চমী মন্দিরে যান ও সাপকে দুধ দিন'],
        gu:['પંચમી/ચતુર્દશી પર રુદ્રાભિષેકથી ભગવાન શિવની પૂજા કરો','"ઓм નમ: શિવાય" દરરોજ ૧૦૮ વার જાપ કરો','ત્ર્યયંબકેશ્વર, નાસિક ખાતે કાળ સર્પ દોષ શાંતિ પૂજા કરાવો','શનિવારે દૂધ, તલ ને કાળું કપડું દાન કરો','નાગ પંચમી મંદિર જઈ સાપને દૂધ અર્પણ કરો'],
        mr:['पंचमी/चतुर्दशीला रुद्राभिषेकाने भगवान शिवाची पूजा करा','"ॐ नमः शिवाय" रोज १०८ वेळा जप करा','त्र्यंबकेश्वर, नाशिक येथे काल सर्प दोष शांती पूजा करा','शनिवारी दूध, तीळ आणि काळे कापड दान करा','नाग पंचमी मंदिरांना भेट द्या व सापांना दूध अर्पण करा'],
        kn:['ಪಂಚಮಿ/ಚತುರ್ದಶಿ ದಿನ ರುದ್ರಾಭಿಷೇಕದಿಂದ ಶಿವನ ಪೂಜೆ ಮಾಡಿ','"ಓಂ ನಮಃ ಶಿವಾಯ" ದಿನಕ್ಕೆ 108 ಬಾರಿ ಜಪಿಸಿ','ತ್ರ್ಯಂಬಕೇಶ್ವರ, ನಾಸಿಕ್‌ನಲ್ಲಿ ಕಾಲ ಸರ್ಪ ದೋಷ ಶಾಂತಿ ಪೂಜೆ ಮಾಡಿ','ಶನಿವಾರ ಹಾಲು, ಎಳ್ಳು ಮತ್ತು ಕಪ್ಪು ಬಟ್ಟೆ ದಾನ ಮಾಡಿ','ನಾಗ ಪಂಚಮಿ ದೇವಾಲಯಗಳಿಗೆ ಹೋಗಿ ಹಾವಿಗೆ ಹಾಲು ಅರ್ಪಿಸಿ'],
        ml:['പഞ്ചമി/ചതുർദശി ദിവസം രുദ്രാഭിഷേകത്തോടെ ശിവനെ ആരാധിക്കുക','"ഓം നമഃ ശിവായ" ദിനേന 108 തവണ ജപിക്കുക','ത്ര്യംബകേശ്വർ, നാസിക്കിൽ കാല സർപ്പ ദോഷ ശാന്തി പൂജ ചെയ്യുക','ശനിയാഴ്ചകളിൽ പാൽ, എള്ള്, കറുത്ത തുണി ദാനം ചെയ്യുക','നാഗ പഞ്ചമി ക്ഷേത്രങ്ങൾ സന്ദർശിക്കുക, പാമ്പിന് പാൽ നൽകുക'],
        pa:['ਪੰਚਮੀ/ਚਤੁਰਦਸ਼ੀ ਨੂੰ ਰੁਦਰਾਭਿਸ਼ੇਕ ਨਾਲ ਭਗਵਾਨ ਸ਼ਿਵ ਦੀ ਪੂਜਾ ਕਰੋ','"ਓਮ ਨਮਹ ਸ਼ਿਵਾਏ" ਰੋਜ਼ 108 ਵਾਰ ਜਾਪ ਕਰੋ','ਤ੍ਰਯੰਬਕੇਸ਼ਵਰ, ਨਾਸਿਕ ਵਿੱਚ ਕਾਲ ਸਰਪ ਦੋਸ਼ ਸ਼ਾਂਤੀ ਪੂਜਾ ਕਰਾਓ','ਸ਼ਨੀਵਾਰ ਦੁੱਧ, ਤਿਲ ਤੇ ਕਾਲਾ ਕੱਪੜਾ ਦਾਨ ਕਰੋ','ਨਾਗ ਪੰਚਮੀ ਮੰਦਰਾਂ ਵਿੱਚ ਜਾਓ ਅਤੇ ਸੱਪਾਂ ਨੂੰ ਦੁੱਧ ਚੜ੍ਹਾਓ'],
        or:['ପଞ୍ଚମୀ/ଚତୁର୍ଦଶୀ ଦିନ ରୁଦ୍ରାଭିଷେକ ସହ ଶିବ ପୂଜା କରନ୍ତୁ','"ଓଁ ନମଃ ଶିବାୟ" ପ୍ରତିଦିନ ୧୦୮ ଥର ଜପ କରନ୍ତୁ','ତ୍ର୍ୟଂବକେଶ୍ୱର, ନାଶିକ୍‌ରେ କାଳ ସର୍ପ ଦୋଷ ଶାନ୍ତି ପୂଜା କରନ୍ତୁ','ଶନିବାରରେ ଦୁଧ, ତିଳ ଓ କଳା ବସ୍ତ୍ର ଦାନ କରନ୍ତୁ','ନାଗ ପଞ୍ଚମୀ ମନ୍ଦିର ଯାଆନ୍ତୁ ଓ ସାପକୁ ଦୁଧ ଦିଅନ୍ତୁ'],
      },
    },
    'manglik-dosha': {
      sub: {
        en:'Determine if Mars is placed in a position causing Manglik (Mangal) Dosha in your horoscope.',
        hi:'जाँचें कि आपकी कुंडली में मंगल ऐसी स्थिति में है जिससे मांगलिक (मंगल) दोष बनता है।',
        te:'మీ జాతకంలో అంగారకుడు మాంగళిక (మంగళ) దోషాన్ని కలిగించే స్థానంలో ఉన్నాడో తెలుసుకోండి.',
        ta:'உங்கள் ஜாதகத்தில் செவ்வாய் மாங்கலிக் (மங்கல்) தோஷம் ஏற்படுத்தும் நிலையில் உள்ளதா என்று கண்டறியவும்.',
        bn:'আপনার কুণ্ডলীতে মঙ্গল মাঙ্গলিক (মঙ্গল) দোষ সৃষ্টিকারী অবস্থানে আছে কিনা নির্ধারণ করুন।',
        gu:'તপાસો કે તમારી કુંડળીમાં મંગળ માંગળિક (મંગળ) દોષ ઉત્પન્ન કરનારી સ્થિતિ છે.',
        mr:'तुमच्या कुंडलीत मंगळ मांगलिक (मंगल) दोष निर्माण करणाऱ्या स्थानी आहे का ते तपासा.',
        kn:'ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಮಂಗಳ ಮಾಂಗಲಿಕ (ಮಂಗಳ) ದೋಷ ಉಂಟುಮಾಡುವ ಸ್ಥಾನದಲ್ಲಿ ಇದ್ದಾರೆಯೇ ತಿಳಿಯಿರಿ.',
        ml:'നിങ്ങളുടെ ജാതകത്തിൽ ചൊവ്വ മാംഗലിക (മംഗൽ) ദോഷം ഉണ്ടാക്കുന്ന സ്ഥാനത്ത് ഉണ്ടോ എന്ന് നിർണ്ണയിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਤੁਹਾਡੀ ਕੁੰਡਲੀ ਵਿੱਚ ਮੰਗਲ ਮਾਂਗਲਿਕ (ਮੰਗਲ) ਦੋਸ਼ ਬਣਾਉਣ ਵਾਲੀ ਸਥਿਤੀ ਵਿੱਚ ਹੈ।',
        or:'ଆପଣଙ୍କ ଜନ୍ମ ପତ୍ରରେ ମଙ୍ଗଳ ମାଙ୍ଗଳିକ (ମଙ୍ଗଳ) ଦୋଷ ସୃଷ୍ଟିକାରୀ ସ୍ଥାନରେ ଅଛନ୍ତି କି ନାହିଁ ନିର୍ଣ୍ଣୟ କରନ୍ତୁ।',
      },
      info: {
        en:'Manglik Dosha (Mangal Dosha) is formed when Mars occupies the 1st, 2nd, 4th, 7th, 8th, or 12th house from the Ascendant, Moon, or Venus in a birth chart. It is believed to cause challenges in marriage. Many exceptions cancel this dosha.',
        hi:'मांगलिक दोष (मंगल दोष) तब बनता है जब मंगल जन्म कुंडली में लग्न, चंद्र या शुक्र से 1, 2, 4, 7, 8 या 12वें भाव में हो। यह विवाह में कठिनाइयाँ लाता माना जाता है। अनेक अपवाद इस दोष को निरस्त कर सकते हैं।',
        te:'మాంగళిక దోషం (మంగళ దోషం) అంగారకుడు జన్మ కుండలిలో లగ్నం, చంద్రుడు లేదా శుక్రుడి నుండి 1, 2, 4, 7, 8 లేదా 12వ భావంలో ఉన్నప్పుడు ఏర్పడుతుంది. ఇది వివాహంలో సవాళ్లు తెస్తుందని నమ్ముతారు. అనేక మినహాయింపులు ఈ దోషాన్ని రద్దు చేయవచ్చు.',
        ta:'மாங்கலிக் தோஷம் (மங்கல் தோஷம்) செவ்வாய் ஜாதகத்தில் லக்னம், சந்திரன் அல்லது சுக்கிரனிலிருந்து 1, 2, 4, 7, 8 அல்லது 12வது இல்லத்தில் இருக்கும்போது உருவாகிறது. திருமணத்தில் சவால்களை உண்டாக்கும் என்று நம்பப்படுகிறது.',
        bn:'মাঙ্গলিক দোষ (মঙ্গল দোষ) তখন হয় যখন মঙ্গল জন্ম কুণ্ডলীতে লগ্ন, চন্দ্র বা শুক্র থেকে ১, ২, ৪, ৭, ৮ বা ১২তম ভাবে থাকে। বিবাহে সমস্যা আনতে পারে বলে মনে করা হয়। অনেক ব্যতিক্রম এই দোষ বাতিল করে।',
        gu:'માંગળિક દોષ (મંગળ દોષ) ત્યારે બને છે જ્યારે મંગળ જન્મ કુંડળીમાં લગ્ન, ચંદ્ર અથવા શુક્ર ઉપરથી ૧, ૨, ૪, ૭, ૮ અથવા ૧૨મા ભાવમાં હોય. વિવાહ ઘણો પ્રભાવિત થઈ શકે. ઘણા અપવાદ આ દોષ નષ્ટ કરે.',
        mr:'मांगलिक दोष (मंगल दोष) तेव्हा होतो जेव्हा मंगळ जन्म कुंडलीत लग्न, चंद्र किंवा शुक्रापासून १, २, ४, ७, ८ किंवा १२व्या भावात असतो. विवाहात अडचणी येऊ शकतात. अनेक अपवाद हा दोष रद्द करतात.',
        kn:'ಮಾಂಗಲಿಕ ದೋಷ (ಮಂಗಳ ದೋಷ) ಮಂಗಳ ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಲಗ್ನ, ಚಂದ್ರ ಅಥವಾ ಶುಕ್ರದಿಂದ 1, 2, 4, 7, 8 ಅಥವಾ 12ನೇ ಭಾವದಲ್ಲಿ ಇದ್ದಾಗ ಉಂಟಾಗುತ್ತದೆ. ವಿವಾಹದಲ್ಲಿ ಸಮಸ್ಯೆ ತರಬಹುದು. ಅನೇಕ ವಿನಾಯಿತಿಗಳು ದೋಷ ರದ್ದು ಮಾಡುತ್ತವೆ.',
        ml:'മാംഗലിക ദോഷം (മംഗൽ ദോഷം) ചൊവ്വ ജനന കുണ്ഡലിയിൽ ലഗ്നം, ചന്ദ്രൻ അല്ലെങ്കിൽ ശുക്രനിൽ നിന്ന് 1, 2, 4, 7, 8, 12 ഭാവത്തിൽ ഉള്ളപ്പോൾ ഉണ്ടാകുന്നു. വിവാഹത്തിൽ ബുദ്ധിമുട്ടുകൾ ഉണ്ടാകാം. പല ഒഴിവുകൾ ദോഷം റദ്ദ് ചെയ്യുന്നു.',
        pa:'ਮਾਂਗਲਿਕ ਦੋਸ਼ (ਮੰਗਲ ਦੋਸ਼) ਉਦੋਂ ਬਣਦਾ ਹੈ ਜਦੋਂ ਮੰਗਲ ਜਨਮ ਕੁੰਡਲੀ ਵਿੱਚ ਲਗਨ, ਚੰਦਰਮਾ ਜਾਂ ਸ਼ੁੱਕਰ ਤੋਂ 1, 2, 4, 7, 8 ਜਾਂ 12ਵੇਂ ਭਾਵ ਵਿੱਚ ਹੋਵੇ। ਵਿਆਹ ਵਿੱਚ ਮੁਸ਼ਕਲਾਂ ਆ ਸਕਦੀਆਂ ਹਨ। ਕਈ ਅਪਵਾਦ ਇਸ ਦੋਸ਼ ਨੂੰ ਰੱਦ ਕਰਦੇ ਹਨ।',
        or:'ମାଙ୍ଗଳିକ ଦୋଷ (ମଙ୍ଗଳ ଦୋଷ) ଗଠନ ହୁଏ ଯେତେବେଳେ ମଙ୍ଗଳ ଜନ୍ମ କୁଣ୍ଡଳୀରେ ଲଗ୍ନ, ଚନ୍ଦ୍ର ବା ଶୁକ୍ର ଠାରୁ 1, 2, 4, 7, 8 ବା 12ମ ଭାବରେ ଥାନ୍ତି। ବିବାହରେ ଅସୁବିଧା ହୋଇପାରେ। ଅନେକ ଅପବାଦ ଦୋଷ ରଦ୍ଦ କରନ୍ତି।',
      },
      remedyTitle: {
        en:'Manglik Dosha Remedies',hi:'मांगलिक दोष उपाय',te:'మాంగళిక దోష పరిహారాలు',
        ta:'மாங்கலிக் தோஷ பரிகாரங்கள்',bn:'মাঙ্গলিক দোষ প্রতিকার',gu:'માંગળિક દોષ ઉપાય',
        mr:'मांगलिक दोष उपाय',kn:'ಮಾಂಗಲಿಕ ದೋಷ ಪರಿಹಾರಗಳು',ml:'മാംഗലിക ദോഷ പ്രതിവിധികൾ',
        pa:'ਮਾਂਗਲਿਕ ਦੋਸ਼ ਉਪਾਅ',or:'ମାଙ୍ଗଳିକ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Chant Hanuman Chalisa and visit Hanuman temple on Tuesdays','Perform Mangal Shanti Puja or Kumbh Vivah before marriage','Donate red lentils (masoor dal), red cloth, or blood on Tuesdays','Wear a red coral (Moonga) gemstone set in gold on ring finger','Fast on Tuesdays and recite Mangal Mantra 108 times'],
        hi:['हनुमान चालीसा का पाठ करें और मंगलवार को हनुमान मंदिर जाएँ','विवाह से पहले मंगल शांति पूजा या कुंभ विवाह कराएँ','मंगलवार को लाल मसूर दाल, लाल कपड़ा या रक्तदान करें','अनामिका उँगली में सोने में जड़ा लाल मूंगा (मूँगा) रत्न पहनें','मंगलवार को व्रत रखें और मंगल मंत्र का 108 बार जाप करें'],
        te:['హనుమాన్ చాలీసా జపించి మంగళవారాలలో హనుమాన్ ఆలయాన్ని దర్శించండి','వివాహానికి ముందు మంగళ శాంతి పూజ లేదా కుంభ వివాహ చేయించండి','మంగళవారాలలో ఎర్ర మసూర్ పప్పు, ఎర్ర వస్త్రాలు లేదా రక్తదానం చేయండి','ఉంగరపు వేలిలో బంగారంలో పగడం (మూంగా) రత్నం ధరించండి','మంగళవారాలలో ఉపవాసం ఉండి మంగళ మంత్రాన్ని 108 సార్లు జపించండి'],
        ta:['செவ்வாய்க்கிழமைகளில் ஹனுமான் சாலீசா ஓதி ஹனுமான் கோவிலுக்கு செல்லுங்கள்','திருமணத்திற்கு முன் மங்கல் சாந்தி பூஜை அல்லது கும்ப விவாகம் செய்யவும்','செவ்வாய்க்கிழமைகளில் சிவப்பு பருப்பு, சிவப்பு துணி தானம் செய்யுங்கள்','மோதிர விரலில் தங்கத்தில் பதிக்கப்பட்ட சிவப்பு பவழம் (முங்கா) அணியுங்கள்','செவ்வாய்க்கிழமைகளில் விரதம் இருந்து மங்கல் மந்திரம் 108 முறை ஓதுங்கள்'],
        bn:['মঙ্গলবারে হনুমান চালিশা পাঠ করুন ও হনুমান মন্দিরে যান','বিবাহের আগে মঙ্গল শান্তি পূজা বা কুম্ভ বিবাহ করান','মঙ্গলবারে লাল মসুর ডাল, লাল কাপড় বা রক্ত দান করুন','অনামিকায় সোনায় বাঁধানো লাল প্রবাল (মুংগা) পরুন','মঙ্গলবারে উপবাস রেখে মঙ্গল মন্ত্র ১০৮ বার জপ করুন'],
        gu:['મંગળવારે હનુમાન ચાલીસા ભણો ને હનુમાન મંદિર જાઓ','લગ્ન પહેલા મંગળ શાંતિ પૂજા અથવા કુંભ વિવાહ કરાવો','મંગળવારે લાલ મસૂર, લાલ કપડું અથવા રક્ત દાન કરો','અનામિકામાં સોનામાં જડ્યો લાલ મૂંગો (મૂઁગો) ધારણ કરો','મંગળવારે ઉપવાસ કરો ને મંગળ મંત્ર ૧૦૮ વાર ભણો'],
        mr:['मंगळवारी हनुमान चालिसा वाचा आणि हनुमान मंदिरात जा','लग्नापूर्वी मंगळ शांती पूजा किंवा कुंभ विवाह करा','मंगळवारी लाल मसूर, लाल कापड किंवा रक्तदान करा','अनामिकेत सोन्यात जडवलेला लाल प्रवाळ (मूंगा) धारण करा','मंगळवारी उपवास ठेवा आणि मंगळ मंत्र १०८ वेळा जपा'],
        kn:['ಮಂಗಳವಾರ ಹನುಮಾನ್ ಚಾಲೀಸಾ ಓದಿ ಹನುಮಾನ್ ದೇವಾಲಯಕ್ಕೆ ಹೋಗಿ','ವಿವಾಹದ ಮೊದಲು ಮಂಗಳ ಶಾಂತಿ ಪೂಜೆ ಅಥವಾ ಕುಂಭ ವಿವಾಹ ಮಾಡಿ','ಮಂಗಳವಾರ ಕೆಂಪು ಮಸೂರ ಬೇಳೆ, ಕೆಂಪು ಬಟ್ಟೆ ಅಥವಾ ರಕ್ತ ದಾನ ಮಾಡಿ','ಉಂಗುರದ ಬೆರಳಿಗೆ ಚಿನ್ನದಲ್ಲಿ ಹವಳ (ಮೂಂಗಾ) ಧರಿಸಿ','ಮಂಗಳವಾರ ಉಪವಾಸ ಮಾಡಿ ಮಂಗಳ ಮಂತ್ರ 108 ಬಾರಿ ಜಪಿಸಿ'],
        ml:['ചൊവ്വാഴ്ചകളിൽ ഹനുമാൻ ചാലിസ ചൊല്ലി ഹനുമാൻ ക്ഷേത്രത്തിൽ പോകുക','വിവാഹത്തിന് മുൻപ് മംഗൽ ശാന്തി പൂജ അല്ലെങ്കിൽ കുംഭ വിവാഹ ചെയ്യുക','ചൊവ്വാഴ്ചകളിൽ ചുവന്ന മസൂർ, ചുവന്ന തുണി, രക്തദാനം ചെയ്യുക','മോതിര വിരലിൽ സ്വർണ്ണത്തിൽ ചുവന്ന പവിഴം (മൂംഗ) ധരിക്കുക','ചൊവ്വാഴ്ചകളിൽ ഉപവസിച്ച് മംഗൽ മന്ത്രം 108 തവണ ജപിക്കുക'],
        pa:['ਮੰਗਲਵਾਰ ਨੂੰ ਹਨੂਮਾਨ ਚਾਲੀਸਾ ਪੜ੍ਹੋ ਤੇ ਮੰਦਰ ਜਾਓ','ਵਿਆਹ ਤੋਂ ਪਹਿਲਾਂ ਮੰਗਲ ਸ਼ਾਂਤੀ ਪੂਜਾ ਜਾਂ ਕੁੰਭ ਵਿਆਹ ਕਰਾਓ','ਮੰਗਲਵਾਰ ਲਾਲ ਮਸੂਰ ਦਾਲ, ਲਾਲ ਕੱਪੜਾ ਜਾਂ ਖ਼ੂਨ ਦਾਨ ਕਰੋ','ਅਨਾਮਿਕਾ ਵਿੱਚ ਸੋਨੇ ਵਿੱਚ ਜੜਿਆ ਲਾਲ ਮੂੰਗਾ ਧਾਰਨ ਕਰੋ','ਮੰਗਲਵਾਰ ਵਰਤ ਰੱਖੋ ਤੇ ਮੰਗਲ ਮੰਤਰ 108 ਵਾਰ ਜਾਪ ਕਰੋ'],
        or:['ମଙ୍ଗଳବାର ହନୁମାନ ଚାଲିଶା ପଢ଼ି ଆଲୟ ଯାଆନ୍ତୁ','ବିବାହ ପୂର୍ବରୁ ମଙ୍ଗଳ ଶାନ୍ତି ପୂଜା ବା କୁମ୍ଭ ବିବାହ କରନ୍ତୁ','ମଙ୍ଗଳବାର ଲାଲ ମସୂର, ଲାଲ ବସ୍ତ୍ର ବା ରକ୍ତ ଦାନ କରନ୍ତୁ','ଅନାମିକାରେ ସୁନାରେ ଲାଲ ପ୍ରବାଳ (ମୂଁଗା) ଧାରଣ କରନ୍ତୁ','ମଙ୍ଗଳବାର ଉପବାସ ରଖି ମଙ୍ଗଳ ମନ୍ତ୍ର ୧୦୮ ଥର ଜପ କରନ୍ତୁ'],
      },
    },
    'pitru-dosha': {
      sub: {
        en:'Check if your chart shows Pitru Dosha — an ancestral karmic affliction in the birth chart.',
        hi:'जाँचें कि आपकी कुंडली में पितृ दोष है — जन्म कुंडली में एक पैतृक कार्मिक पीड़ा।',
        te:'మీ కుండలిలో పితృ దోషం ఉందా — జన్మ కుండలిలో పితరుల కార్మిక బాధ — తెలుసుకోండి.',
        ta:'உங்கள் ஜாதகத்தில் பித்ரு தோஷம் உள்ளதா — ஜாதகத்தில் ஒரு முன்னோர் கார்மிக கஷ்டம் — என்று சரிபார்க்கவும்.',
        bn:'আপনার কুণ্ডলীতে পিতৃ দোষ আছে কিনা পরীক্ষা করুন — জন্ম কুণ্ডলীতে একটি পৈতৃক কার্মিক পীড়া।',
        gu:'તપાસો કે તમારી કুંડળીમાં પિતૃ દોષ છે — જન્મ કુંડળીમાં પૈતૃક કર્માત્મક પીડ.',
        mr:'तुमच्या कुंडलीत पितृ दोष आहे का तपासा — जन्म कुंडलीत पितृ कार्मिक पीडा.',
        kn:'ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಪಿತೃ ದೋಷ ಇದೆಯೇ ಪರಿಶೀಲಿಸಿ — ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಪಿತೃ ಕರ್ಮ ಬಾಧೆ.',
        ml:'നിങ്ങളുടെ കുണ്ഡലിയിൽ പിതൃ ദോഷം ഉണ്ടോ — ജനന കുണ്ഡലിയിലെ പൂർവ്വ കർമ്മ ബാധ — പരിശോധിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਤੁਹਾਡੀ ਕੁੰਡਲੀ ਵਿੱਚ ਪਿਤਰੂ ਦੋਸ਼ ਹੈ — ਜਨਮ ਕੁੰਡਲੀ ਵਿੱਚ ਪੈਤ੍ਰਿਕ ਕਰਮਿਕ ਪੀੜਾ।',
        or:'ଆପଣଙ୍କ କୁଣ୍ଡଳୀରେ ପିତୃ ଦୋଷ ଅଛି କି — ଜନ୍ମ କୁଣ୍ଡଳୀରେ ପୂର୍ବ ପୁରୁଷ ଦୋଷ — ଯାଞ୍ଚ କରନ୍ତୁ।',
      },
      info: {
        en:'Pitru Dosha arises from karmic debts to ancestors. It is indicated by afflictions to the 9th house (father/ancestors), the Sun or Moon placed with Rahu/Ketu, or Saturn in the 9th house. It can cause obstacles in progeny, career, and health.',
        hi:'पितृ दोष पूर्वजों के प्रति कर्म ऋण से उत्पन्न होता है। यह 9वें भाव (पिता/पूर्वज) की पीड़ा, सूर्य या चंद्र का राहु/केतु के साथ होना, या शनि का 9वें भाव में होने से प्रकट होता है।',
        te:'పితృ దోషం పితరుల పట్ల కార్మిక ఋణాల నుండి ఉత్పన్నమవుతుంది. ఇది 9వ భావ (తండ్రి/పితరులు) బాధ, సూర్యుడు లేదా చంద్రుడు రాహు/కేతుతో లేదా 9వ భావంలో శని ఉన్నప్పుడు కనిపిస్తుంది.',
        ta:'பித்ரு தோஷம் முன்னோர்களுக்கான கார்மிக கடன்களால் உருவாகிறது. 9வது இல்லம் (தந்தை/முன்னோர்கள்), சூரியன் அல்லது சந்திரன் ராகு/கேதுடன் இருப்பது, அல்லது 9வது இல்லத்தில் சனி இருப்பதால் காணப்படுகிறது.',
        bn:'পিতৃ দোষ পূর্বপুরুষদের প্রতি কর্মিক ঋণ থেকে উৎপন্ন হয়। এটি ৯ম ভাব (পিতা/পূর্বপুরুষ) পীড়া, সূর্য বা চন্দ্র রাহু/কেতুর সাথে, বা ৯ম ভাবে শনির অবস্থানে দেখা যায়।',
        gu:'પિતૃ દોષ પૂર્વજો પ્રત્યે કર્મ ઋણ ઉপરથી ઉઠે છે. ૯મા ભાવ, સૂર્ય/ચંદ્ર રાહુ-કેતુ સાથે, અથવા ૯મા ભાવ ઉપર શની ઉપસ્થિત હોય ત્યારે દર્શાય.',
        mr:'पितृ दोष पूर्वजांच्या प्रती कर्म ऋणातून उद्भवतो. ९वा भाव, सूर्य किंवा चंद्र राहू/केतूसह, किंवा ९व्या भावात शनी असल्यास हे सूचित होते.',
        kn:'ಪಿತೃ ದೋಷ ಪಿತೃಗಳ ಕಡೆಗಿನ ಕರ್ಮ ಋಣದಿಂದ ಉಂಟಾಗುತ್ತದೆ. 9ನೇ ಭಾವ ಬಾಧೆ, ಸೂರ್ಯ/ಚಂದ್ರ ರಾಹು-ಕೇತುವಿನೊಂದಿಗೆ, ಅಥವಾ 9ನೇ ಭಾವದಲ್ಲಿ ಶನಿ ಇದ್ದರೆ ತೋರಿಸುತ್ತದೆ.',
        ml:'പിതൃ ദോഷം പൂർവ്വ പിതൃക്കളോടുള്ള കർമ്മ ഋണത്തിൽ നിന്ന് ഉണ്ടാകുന്നു. 9-ആം ഭാവ ദോഷം, സൂര്യൻ/ചന്ദ്രൻ രാഹു-കേതുവിനൊപ്പം, അല്ലെങ്കിൽ 9-ആം ഭാവത്തിൽ ശനി ഉള്ളത് ഇത് സൂചിപ്പിക്കുന്നു.',
        pa:'ਪਿਤਰੂ ਦੋਸ਼ ਪੂਰਵਜਾਂ ਪ੍ਰਤੀ ਕਰਮਿਕ ਕਰਜ਼ ਤੋਂ ਉਤਪੰਨ ਹੁੰਦਾ ਹੈ। ੯ਵਾਂ ਭਾਵ, ਸੂਰਜ/ਚੰਦਰਮਾ ਰਾਹੂ-ਕੇਤੂ ਨਾਲ, ਜਾਂ ੯ਵੇਂ ਭਾਵ ਵਿੱਚ ਸ਼ਨੀ ਦੀ ਸਥਿਤੀ ਇਸਨੂੰ ਦਰਸਾਉਂਦੀ ਹੈ।',
        or:'ପିତୃ ଦୋଷ ପୂର୍ବ ପୁରୁଷଙ୍କ ପ୍ରତି କର୍ମ ଋଣ ଠାରୁ ଉଦ୍ଭବ ହୁଏ। ୯ମ ଭାବ ଦୋଷ, ସୂର୍ଯ୍ୟ/ଚନ୍ଦ୍ର ରାହୁ-କେତୁ ସହ, ବା ୯ମ ଭାବରେ ଶନି ଉପସ୍ଥିତ ହେଲେ ଦର୍ଶାଏ।',
      },
      remedyTitle: {
        en:'Pitru Dosha Remedies',hi:'पितृ दोष उपाय',te:'పితృ దోష పరిహారాలు',
        ta:'பித்ரு தோஷ பரிகாரங்கள்',bn:'পিতৃ দোষ প্রতিকার',gu:'પિતૃ દોષ ઉપાય',
        mr:'पितृ दोष उपाय',kn:'ಪಿತೃ ದೋಷ ಪರಿಹಾರಗಳು',ml:'പിതൃ ദോഷ പ്രതിവിധികൾ',
        pa:'ਪਿਤਰੂ ਦੋਸ਼ ਉਪਾਅ',or:'ପିତୃ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Perform Pitru Tarpan on Mahalaya Amavasya (Pitru Paksha)','Offer water and sesame seeds to ancestors at a sacred river daily','Conduct Narayan Bali or Tripindi Shraddha ritual','Feed Brahmins or poor people on Amavasya','Chant Pitru Gayatri Mantra and visit ancestral graves to offer flowers'],
        hi:['महालया अमावस्या (पितृ पक्ष) पर पितृ तर्पण करें','प्रतिदिन पवित्र नदी पर पूर्वजों को जल और तिल अर्पण करें','नारायण बलि या त्रिपिंडी श्राद्ध अनुष्ठान करें','अमावस्या पर ब्राह्मणों या गरीबों को भोजन कराएँ','पितृ गायत्री मंत्र का जाप करें और पूर्वजों की कब्रों पर फूल चढ़ाएँ'],
        te:['మహాలయ అమావాస్య (పితృ పక్ష) రోజున పితృ తర్పణ చేయండి','ప్రతిరోజు పవిత్ర నదిలో పితరులకు జలం మరియు నువ్వులు అర్పించండి','నారాయణ బలి లేదా త్రిపిండి శ్రాద్ధ అనుష్ఠానం చేయండి','అమావాస్య రోజున బ్రాహ్మణులకు లేదా పేదలకు భోజనం పెట్టండి','పితృ గాయత్రి మంత్రాన్ని జపించి పితరుల సమాధులపై పుష్పాలు అర్పించండి'],
        ta:['மஹாலய அமாவாஸ்யை (பித்ரு பட்சம்) அன்று பித்ரு தர்பணம் செய்யுங்கள்','தினமும் புனித நதியில் முன்னோர்களுக்கு நீர் மற்றும் எள் படைக்கவும்','நாராயண பலி அல்லது திரிபிண்ட சிரார்த்த சடங்கு செய்யுங்கள்','அமாவாஸ்யை அன்று பிராமணர்களுக்கு அல்லது ஏழைகளுக்கு உணவளியுங்கள்','பித்ரு காயத்ரி மந்திரம் ஜபித்து முன்னோர் கல்லறைகளுக்கு பூ படையுங்கள்'],
        bn:['মহালয়া অমাবস্যা (পিতৃ পক্ষ) তে পিতৃ তর্পণ করুন','প্রতিদিন পবিত্র নদীতে পূর্বপুরুষদের জল ও তিল অর্পণ করুন','নারায়ণ বলি বা ত্রিপিণ্ডী শ্রাদ্ধ আনুষ্ঠান করুন','অমাবস্যায় ব্রাহ্মণ বা দরিদ্রদের খাওয়ান','পিতৃ গায়ত্রী মন্ত্র জপ করুন ও পূর্বপুরুষদের কবরে ফুল দিন'],
        gu:['મહાલય અમાવસ્યા (પિતૃ પક્ષ) ઉપર પિતૃ તર્પણ કરો','રોજ પવિત્ર નદીએ પૂર્વજોને જળ ને તલ ચઢાવો','નારાયણ બલિ અથવા ત્રિપિંડી શ્રાદ્ધ વિધિ કરો','અમાવસ્યા ઉપર બ્રાહ્મણ કે ગરીબ ને ભોજન ખવડાવો','પિતૃ ગાયત્રી મંત્ર ભણો ને પૂર્વજ સ્થળ ઉપર ફૂલ ચઢાવો'],
        mr:['महालया अमावस्येला (पितृ पक्ष) पितृ तर्पण करा','रोज पवित्र नदीवर पूर्वजांना जल आणि तीळ अर्पण करा','नारायण बलि किंवा त्रिपिंडी श्राद्ध विधी करा','अमावस्येला ब्राह्मण किंवा गरिबांना जेवण द्या','पितृ गायत्री मंत्र जपा आणि पूर्वजांच्या कबरीवर फुले वाहा'],
        kn:['ಮಹಾಲಯ ಅಮಾವಾಸ್ಯೆ (ಪಿತೃ ಪಕ್ಷ) ಯಂದು ಪಿತೃ ತರ್ಪಣ ಮಾಡಿ','ಪ್ರತಿದಿನ ಪವಿತ್ರ ನದಿಯಲ್ಲಿ ಪಿತೃಗಳಿಗೆ ನೀರು ಮತ್ತು ಎಳ್ಳು ಅರ್ಪಿಸಿ','ನಾರಾಯಣ ಬಲಿ ಅಥವಾ ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ ವಿಧಿ ಮಾಡಿ','ಅಮಾವಾಸ್ಯೆ ದಿನ ಬ್ರಾಹ್ಮಣ ಅಥವಾ ಬಡವರಿಗೆ ಊಟ ಬಡಿಸಿ','ಪಿತೃ ಗಾಯತ್ರಿ ಮಂತ್ರ ಜಪಿಸಿ ಪಿತೃ ಸ್ಥಳಕ್ಕೆ ಹೂ ಅರ್ಪಿಸಿ'],
        ml:['മഹാലയ അമാവാസ്യ (പിതൃ പക്ഷ) ദിവസം പിതൃ തർപ്പണം ചെയ്യുക','ദിനേന പവിത്ര നദിയിൽ പൂർവ്വ പിതൃക്കൾക്ക് ജലവും എള്ളും അർപ്പിക്കുക','നാരായണ ബലി അല്ലെങ്കിൽ ത്രിപിണ്ടി ശ്രാദ്ധ അനുഷ്ഠാനം ചെയ്യുക','അമാവാസ്യ ദിവസം ബ്രാഹ്മണർക്ക് അല്ലെങ്കിൽ ദരിദ്രർക്ക് ഭക്ഷണം നൽകുക','പിതൃ ഗായത്രി മന്ത്രം ജപിക്കുക, പൂർവ്വ സ്ഥലത്ത് പൂക്കൾ ഇടുക'],
        pa:['ਮਹਾਲਯਾ ਅਮਾਵਸਿਆ (ਪਿਤਰੂ ਪੱਖ) ਉੱਤੇ ਪਿਤਰੂ ਤਰਪਣ ਕਰੋ','ਰੋਜ਼ ਪਵਿੱਤਰ ਨਦੀ ਉੱਤੇ ਪੂਰਵਜਾਂ ਨੂੰ ਜਲ ਤੇ ਤਿਲ ਚੜ੍ਹਾਓ','ਨਾਰਾਇਣ ਬਲੀ ਜਾਂ ਤ੍ਰਿਪਿੰਡੀ ਸ਼੍ਰਾਧ ਅਨੁਸ਼ਠਾਨ ਕਰੋ','ਅਮਾਵਸਿਆ ਨੂੰ ਬ੍ਰਾਹਮਣ ਜਾਂ ਗਰੀਬਾਂ ਨੂੰ ਭੋਜਨ ਕਰਾਓ','ਪਿਤਰੂ ਗਾਇਤਰੀ ਮੰਤਰ ਜਾਪੋ ਤੇ ਕਬਰਾਂ ਉੱਤੇ ਫੁੱਲ ਚੜ੍ਹਾਓ'],
        or:['ମହାଲୟ ଅମାବସ୍ୟା (ପିତୃ ପକ୍ଷ) ରେ ପିତୃ ତର୍ପଣ କରନ୍ତୁ','ପ୍ରତିଦିନ ପବିତ୍ର ନଦୀରେ ପୂର୍ବ ପୁରୁଷଙ୍କୁ ଜଳ ଓ ତିଳ ଅର୍ପଣ କରନ୍ତୁ','ନାରାୟଣ ବଳି ବା ତ୍ରିପିଣ୍ଡ ଶ୍ରାଦ୍ଧ ଅନୁଷ୍ଠାନ କରନ୍ତୁ','ଅମାବସ୍ୟାରେ ବ୍ରାହ୍ମଣ ବା ଗରିବଙ୍କୁ ଭୋଜନ ଦିଅନ୍ତୁ','ପିତୃ ଗାୟତ୍ରୀ ମନ୍ତ୍ର ଜପ କରି ପୂର୍ବ ପୁରୁଷ ସ୍ଥଳକୁ ଫୁଲ ଦିଅନ୍ତୁ'],
      },
    },
    'guru-chandala-dosha': {
      sub: {
        en:'Check if Jupiter (Guru) is conjunct with Rahu or Ketu forming Guru Chandala Yoga.',
        hi:'जाँचें कि क्या बृहस्पति (गुरु) राहु या केतु के साथ युत होकर गुरु चांडाल योग बना रहा है।',
        te:'గురువు రాహు లేదా కేతుతో యుతి కలిగి గురు చాండాల యోగం ఏర్పడిందా తనిఖీ చేయండి.',
        ta:'குரு (கురு) ராகு அல்லது கேதுவுடன் இணைந்து குரு சாண்டால யோகம் உருவாகிறதா என்று சரிபார்க்கவும்.',
        bn:'জুপিটার (গুরু) রাহু বা কেতুর সাথে যুক্ত হয়ে গুরু চণ্ডাল যোগ তৈরি করছে কিনা পরীক্ষা করুন।',
        gu:'ગુરુ (Jupiter) રાહુ કે કેતુ સાથે યુત થઈ ગુરુ ચાંડાળ યોગ બનાવ્યો છે કે નહીં તપાસો.',
        mr:'गुरू (Jupiter) राहू किंवा केतूसोबत युक्त होऊन गुरु चांडाळ योग बनत आहे का ते तपासा.',
        kn:'ಗುರು (Jupiter) ರಾಹು ಅಥವಾ ಕೇತುವಿನೊಂದಿಗೆ ಯುತಿ ಹೊಂದಿ ಗುರು ಚಾಂಡಾಲ ಯೋಗ ಉಂಟಾಗಿದೆಯೇ ಪರಿಶೀಲಿಸಿ.',
        ml:'ഗുരു (Jupiter) രാഹുവുമായോ കേതുവുമായോ ചേർന്ന് ഗുരു ചാണ്ഡാല യോഗം രൂപപ്പെടുന്നുണ്ടോ എന്ന് പരിശോധിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਗੁਰੂ (Jupiter) ਰਾਹੂ ਜਾਂ ਕੇਤੂ ਨਾਲ ਯੁਤ ਹੋ ਕੇ ਗੁਰੂ ਚਾਂਡਾਲ ਯੋਗ ਬਣਾ ਰਿਹਾ ਹੈ।',
        or:'ଗୁରୁ (Jupiter) ରାହୁ ବା କେତୁ ସହ ଯୁକ୍ତ ହୋଇ ଗୁରୁ ଚଣ୍ଡାଳ ଯୋଗ ଗଠନ ହୋଇଛି କି ଯାଞ୍ଚ କରନ୍ତୁ।',
      },
      info: {
        en:'Guru Chandala Dosha forms when Jupiter (Guru) conjoins Rahu or Ketu. Rahu is called "Chandala" (outcaste), and its influence on Jupiter (teacher/wisdom) can distort judgment, knowledge, and spiritual wisdom. It may cause issues with mentors, education, and dharma.',
        hi:'गुरु चांडाल दोष तब बनता है जब बृहस्पति (गुरु) राहु या केतु के साथ युत हो। राहु को "चांडाल" (निम्न जाति) कहते हैं और बृहस्पति (ज्ञान/शिक्षक) पर इसका प्रभाव निर्णय, ज्ञान और आध्यात्मिक विवेक को विकृत कर सकता है।',
        te:'గురు చాండాల దోషం గురువు రాహు లేదా కేతుతో యుతి అవుతున్నప్పుడు ఏర్పడుతుంది. రాహుని "చాండాల" అంటారు మరియు గురువుపై దాని ప్రభావం నిర్ణయం, జ్ఞానం, ఆధ్యాత్మిక వివేకాన్ని వక్రీకరించవచ్చు.',
        ta:'குரு சாண்டால தோஷம் குரு ராகு அல்லது கேதுவுடன் இணைந்திருக்கும் போது உருவாகிறது. ராகுவை "சாண்டால்" (புறக்கணிக்கப்பட்டவர்) என்று அழைக்கிறார்கள், அதன் குருவின் மீதான தாக்கம் தீர்ப்பு, அறிவை வளைக்கலாம்.',
        bn:'গুরু চণ্ডাল দোষ তখন হয় যখন বৃহস্পতি রাহু বা কেতুর সাথে যুক্ত থাকে। রাহুকে "চণ্ডাল" বলা হয় এবং বৃহস্পতির (জ্ঞান/শিক্ষক) উপর এর প্রভাব বিচার, জ্ঞান ও আধ্যাত্মিক বিবেককে বিকৃত করতে পারে।',
        gu:'ગુરુ ચાંડાળ દોષ ત્યારે બને છે જ્યારે ગુરુ રાહુ અથવા કેતુ સાથે યુત હોય. રાહુ "ચાંડાળ" ગણાય, ગુરુ (ગ્રહ) ઉપર એની અસર નિર્ણય, જ્ઞાન ને ધર્મ ઉપર પ્રભાવ ઉપાડે.',
        mr:'गुरु चांडाळ दोष तेव्हा होतो जेव्हा गुरू राहू किंवा केतूसोबत युक्त असतो. राहू ला "चांडाळ" म्हणतात, गुरूवर त्याचा प्रभाव निर्णय, ज्ञान आणि धर्म यावर परिणाम करतो.',
        kn:'ಗುರು ಚಾಂಡಾಲ ದೋಷ ಗುರು ರಾಹು ಅಥವಾ ಕೇತುವಿನೊಂದಿಗೆ ಯುತಿ ಹೊಂದಿದಾಗ ಉಂಟಾಗುತ್ತದೆ. ರಾಹು "ಚಾಂಡಾಲ" ಎನಿಸಿಕೊಳ್ಳುತ್ತಾನೆ, ಗುರುವಿನ ಮೇಲೆ ಅವನ ಪ್ರಭಾವ ತೀರ್ಪು, ಜ್ಞಾನ ಮತ್ತು ಧರ್ಮದ ಮೇಲೆ ಪ್ರಭಾವ ಬೀರುತ್ತದೆ.',
        ml:'ഗുരു ചാണ്ഡാല ദോഷം ഗുരു രാഹുവുമോ കേതുവുമോ ചേർന്ന് ഉണ്ടാകുന്നു. രാഹുവിനെ "ചാണ്ഡാൽ" (ഒറ്റൽ) എന്ന് വിളിക്കുന്നു, ഗുരുവിന്മേൽ ഇതിന്റെ ഇടപെടൽ വിധി, ജ്ഞാനം, ധർമ്മം എന്നിവ ദോഷകരമാക്കാം.',
        pa:'ਗੁਰੂ ਚਾਂਡਾਲ ਦੋਸ਼ ਉਦੋਂ ਬਣਦਾ ਹੈ ਜਦੋਂ ਗੁਰੂ ਰਾਹੂ ਜਾਂ ਕੇਤੂ ਨਾਲ ਯੁਤ ਹੋਵੇ। ਰਾਹੂ ਨੂੰ "ਚਾਂਡਾਲ" ਕਿਹਾ ਜਾਂਦਾ ਹੈ, ਗੁਰੂ ਉੱਤੇ ਇਸ ਦਾ ਪ੍ਰਭਾਵ ਵਿਦਿਆ, ਗਿਆਨ ਤੇ ਧਰਮ ਉੱਤੇ ਪੈਂਦਾ ਹੈ।',
        or:'ଗୁରୁ ଚଣ୍ଡାଳ ଦୋଷ ଗୁରୁ ରାହୁ ବା କେତୁ ସହ ଯୁକ୍ତ ହେଲେ ଗଠିତ ହୁଏ। ରାହୁଙ୍କୁ "ଚଣ୍ଡାଳ" କୁହାଯାଏ, ଗୁରୁ ଉପରେ ଏହାର ପ୍ରଭାବ ଜ୍ଞାନ, ଧର୍ମ ଉପରେ ପଡ଼େ।',
      },
      remedyTitle: {
        en:'Guru Chandala Dosha Remedies',hi:'गुरु चांडाल दोष उपाय',te:'గురు చాండాల దోష పరిహారాలు',
        ta:'குரு சாண்டால தோஷ பரிகாரங்கள்',bn:'গুরু চণ্ডাল দোষ প্রতিকার',gu:'ગુરુ ચાંડાળ દોષ ઉપાય',
        mr:'गुरु चांडाळ दोष उपाय',kn:'ಗುರು ಚಾಂಡಾಲ ದೋಷ ಪರಿಹಾರಗಳು',ml:'ഗുരു ചാണ്ഡാല ദോഷ പ്രതിവിധികൾ',
        pa:'ਗੁਰੂ ਚਾਂਡਾਲ ਦੋਸ਼ ਉਪਾਅ',or:'ଗୁରୁ ଚଣ୍ଡାଳ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Chant Guru Mantra "Om Gram Greem Grom Sah Gurave Namah" 108 times daily','Worship Lord Vishnu and offer yellow flowers on Thursdays','Donate yellow items — turmeric, yellow cloth, gold — on Thursdays','Wear yellow sapphire (Pukhraj) after consulting an astrologer','Perform Guru Chandala Shanti Puja on Thursdays'],
        hi:['प्रतिदिन 108 बार "ॐ ग्राँ ग्रीं ग्रौं सः गुरवे नमः" गुरु मंत्र का जाप करें','गुरुवार को भगवान विष्णु की पूजा करें और पीले फूल अर्पित करें','गुरुवार को पीली वस्तुएँ — हल्दी, पीला कपड़ा, सोना — दान करें','ज्योतिषी से परामर्श के बाद पुखराज (पीला नीलम) पहनें','गुरुवार को गुरु चांडाल शांति पूजा कराएँ'],
        te:['ప్రతిరోజు "ఓం గ్రాం గ్రీం గ్రౌం సః గురవే నమః" గురు మంత్రాన్ని 108 సార్లు జపించండి','గురువారాలలో శ్రీ విష్ణువును పూజించి పసుపు పూలు అర్పించండి','గురువారాలలో పసుపు వస్తువులు — పసుపు, పసుపు వస్త్రం, బంగారం — దానం చేయండి','జ్యోతిష్కుడిని సంప్రదించిన తర్వాత పుష్యరాగం (పసుపు నీలం) ధరించండి','గురువారం గురు చాండాల శాంతి పూజ చేయించండి'],
        ta:['தினமும் 108 முறை "ஓம் க்ராம் க்ரீம் க்ரௌம் ஸஹ குரவே நமஹ" மந்திரம் ஜபிக்கவும்','வியாழக்கிழமைகளில் விஷ்ணுவை வழிபட்டு மஞ்சள் பூக்கள் படையுங்கள்','வியாழக்கிழமைகளில் மஞ்சள் பொருட்கள் — மஞ்சள் தூள், மஞ்சள் துணி, தங்கம் — தானம் செய்யுங்கள்','ஜோதிடரை கலந்தாலோசித்து மஞ்சள் நீலக்கல் (புஷ்ராஜ்) அணியுங்கள்','வியாழக்கிழமைகளில் குரு சாண்டால் சாந்தி பூஜை செய்யுங்கள்'],
        bn:['প্রতিদিন 108 বার "ওম গ্রাং গ্রীং গ্রৌং সঃ গুরবে নমঃ" গুরু মন্ত্র জপ করুন','বৃহস্পতিবারে বিষ্ণু পূজা করুন ও হলুদ ফুল অর্পণ করুন','বৃহস্পতিবারে হলুদ বস্তু — হলুদ, হলুদ কাপড়, সোনা — দান করুন','জ্যোতিষীর পরামর্শে হলুদ পোখরাজ (পুখরাজ) পরুন','বৃহস্পতিবারে গুরু চণ্ডাল শান্তি পূজা করান'],
        gu:['રોজ ૧૦૮ વાર "ઓं ગ્રાం ગ્રીં ગ્રૌં સઃ ગુરવે નમઃ" ગુરુ મંત્ર ભણો','ગુરુવારે ભગવાન વિષ્ણુ ની પૂજા કરો ને પીળા ફૂલ ચઢાવો','ગુરુવારે પીળી ચીજો — હળદર, પીળું કપડું, સોનું — દાન કરો','ઝ્યોતિષ પ્રમાણ પ્રમાણ પ્રમાણ ઉપર પુષ્ઠ (પુખરાજ) ધારણ કરો','ગુરુવારે ગુરુ ચાંડાળ શાંતિ પૂજા કરો'],
        mr:['रोज १०८ वेळा "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः" गुरु मंत्र जपा','गुरुवारी भगवान विष्णूची पूजा करा आणि पिवळी फुले अर्पण करा','गुरुवारी पिवळ्या वस्तू — हळद, पिवळे कापड, सोने — दान करा','ज्योतिषाच्या सल्ल्याने पुष्कराज (पिवळा नीलम) धारण करा','गुरुवारी गुरु चांडाळ शांती पूजा करा'],
        kn:['ಪ್ರತಿದಿನ 108 ಬಾರಿ "ಓಂ ಗ್ರಾಂ ಗ್ರೀಂ ಗ್ರೌಂ ಸಃ ಗುರವೇ ನಮಃ" ಗುರು ಮಂತ್ರ ಜಪಿಸಿ','ಗುರುವಾರ ಶ್ರೀ ವಿಷ್ಣುವಿಗೆ ಪೂಜೆ ಮಾಡಿ ಹಳದಿ ಹೂ ಅರ್ಪಿಸಿ','ಗುರುವಾರ ಹಳದಿ ವಸ್ತು — ಅರಿಶಿನ, ಹಳದಿ ಬಟ್ಟೆ, ಚಿನ್ನ — ದಾನ ಮಾಡಿ','ಜ್ಯೋತಿಷಿ ಸಲಹೆ ಮೇಲೆ ಪುಷ್ಯರಾಗ (ಹಳದಿ ನೀಲಮ) ಧರಿಸಿ','ಗುರುವಾರ ಗುರು ಚಾಂಡಾಲ ಶಾಂತಿ ಪೂಜೆ ಮಾಡಿ'],
        ml:['ദിനേന 108 തവണ "ഓം ഗ്രാം ഗ്രീം ഗ്രൗം സഃ ഗുരവേ നമഃ" ഗുരു മന്ത്രം ജപിക്കുക','വ്യാഴാഴ്ചകളിൽ ശ്രീ വിഷ്ണുവിനെ ആരാധിക്കുക, മഞ്ഞ പൂക്കൾ അർപ്പിക്കുക','വ്യാഴാഴ്ചകളിൽ മഞ്ഞ വസ്തുക്കൾ — മഞ്ഞൾ, മഞ്ഞ തുണി, സ്വർണ്ണം — ദാനം ചെയ്യുക','ജ്യോതിഷ്യന്റെ ഉപദേശ പ്രകാരം പുഷ്പരാഗം (മഞ്ഞ നീലക്കല്ല്) ധരിക്കുക','വ്യാഴാഴ്ചകളിൽ ഗുരു ചാണ്ഡാല ശാന്തി പൂജ ചെയ്യുക'],
        pa:['ਰੋਜ਼ 108 ਵਾਰ "ਓਮ ਗ੍ਰਾਮ ਗ੍ਰੀਮ ਗ੍ਰੌਮ ਸਹ ਗੁਰਵੇ ਨਮਹ" ਜਾਪ ਕਰੋ','ਵੀਰਵਾਰ ਭਗਵਾਨ ਵਿਸ਼ਨੂੰ ਦੀ ਪੂਜਾ ਕਰੋ ਤੇ ਪੀਲੇ ਫੁੱਲ ਚੜ੍ਹਾਓ','ਵੀਰਵਾਰ ਪੀਲੀਆਂ ਚੀਜ਼ਾਂ — ਹਲਦੀ, ਪੀਲਾ ਕੱਪੜਾ, ਸੋਨਾ — ਦਾਨ ਕਰੋ','ਜੋਤਿਸ਼ੀ ਦੀ ਸਲਾਹ ਅਨੁਸਾਰ ਪੁਖਰਾਜ (ਪੀਲੀ ਨੀਲਮ) ਪਹਿਨੋ','ਵੀਰਵਾਰ ਗੁਰੂ ਚਾਂਡਾਲ ਸ਼ਾਂਤੀ ਪੂਜਾ ਕਰਾਓ'],
        or:['ପ୍ରତିଦିନ 108 ଥର "ଓଁ ଗ୍ରାଂ ଗ୍ରୀଂ ଗ୍ରୌଂ ସଃ ଗୁରବେ ନମଃ" ଜପ କରନ୍ତୁ','ବୃହସ୍ପତିବାର ଭଗବାନ ବିଷ୍ଣୁ ପୂଜା କରି ହଳଦିଆ ଫୁଲ ଦିଅନ୍ତୁ','ବୃହସ୍ପତିବାର ହଳଦ, ହଳଦିଆ କଡ଼ ଓ ସୋନା ଦାନ କରନ୍ତୁ','ଜ୍ୟୋତିଷ ପରାମର୍ଶ ଅନୁଯାୟୀ ପୁଷ୍ପ ରାଗ (ହଳଦିଆ ନୀଳ ପଥର) ଧାରଣ କରନ୍ତୁ','ବୃହସ୍ପତିବାର ଗୁରୁ ଚଣ୍ଡାଳ ଶାନ୍ତି ପୂଜା କରନ୍ତୁ'],
      },
    },
    'kalathra-dosha': {
      sub: {
        en:'Assess the presence of Kalathra Dosha — afflictions to the 7th house indicating marital challenges.',
        hi:'कलत्र दोष की उपस्थिति जाँचें — 7वें भाव की पीड़ा जो वैवाहिक चुनौतियाँ दर्शाती है।',
        te:'కళత్ర దోషం ఉందా తనిఖీ చేయండి — 7వ భావంపై బాధ వివాహ సవాళ్లను సూచిస్తుంది.',
        ta:'களத்திர தோஷத்தின் இருப்பை மதிப்பிடுங்கள் — 7வது இல்லத்தில் பாதிப்பு திருமண சவால்களை குறிக்கிறது.',
        bn:'কলত্র দোষের উপস্থিতি মূল্যায়ন করুন — ৭ম ভাবের পীড়া বৈবাহিক চ্যালেঞ্জ নির্দেশ করে।',
        gu:'કળત્ર દોષ ઉপસ્થિત છે કે નહીં તપાસો — ૭મા ભાવ ઉપર પીડ લગ્ન સ્થિતિ ઉપર પ્રભાવ દર્શાવે.',
        mr:'कलत्र दोष आहे का तपासा — ७व्या भावावर पीडा वैवाहिक आव्हाने सूचित करते.',
        kn:'ಕಲತ್ರ ದೋಷ ಇದೆಯೇ ಪರಿಶೀಲಿಸಿ — 7ನೇ ಭಾವ ಬಾಧೆ ವಿವಾಹ ಸವಾಲುಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.',
        ml:'കലത്ര ദോഷം ഉണ്ടോ പരിശോധിക്കുക — 7-ആം ഭാവ ദോഷം വൈവാഹിക വെല്ലുവിളി സൂചിപ്പിക്കുന്നു.',
        pa:'ਕਲਤਰ ਦੋਸ਼ ਮੌਜੂਦ ਹੈ ਕਿ ਨਹੀਂ ਜਾਂਚ ਕਰੋ — ੭ਵੇਂ ਭਾਵ ਉੱਤੇ ਪੀੜਾ ਵਿਆਹ ਮੁਸ਼ਕਲਾਂ ਦਰਸਾਉਂਦੀ ਹੈ।',
        or:'କଳତ୍ର ଦୋଷ ଉପସ୍ଥିତ ଅଛି କି ଯାଞ୍ଚ କରନ୍ତୁ — ୭ମ ଭାବ ଦୋଷ ବୈବାହିକ ଅସୁବିଧା ସୂଚିତ କରେ।',
      },
      info: {
        en:'Kalathra Dosha refers to afflictions to the 7th house (house of marriage and partnerships). When natural malefics like Mars, Saturn, Rahu, or Ketu occupy or aspect the 7th house, it can cause delays in marriage, marital discord, or separation.',
        hi:'कलत्र दोष 7वें भाव (विवाह और साझेदारी का भाव) की पीड़ा को दर्शाता है। जब मंगल, शनि, राहु या केतु जैसे नैसर्गिक पापी 7वें भाव में हों या उसे देखें, तो विवाह में देरी, वैवाहिक कलह या अलगाव हो सकता है।',
        te:'కళత్ర దోషం 7వ భావ (వివాహ మరియు భాగస్వామ్యాల భావం) పై బాధలను సూచిస్తుంది. అంగారకుడు, శని, రాహు, కేతు వంటి సహజ పాపులు 7వ భావంలో ఉన్నప్పుడు వివాహంలో ఆలస్యాలు లేదా విచ్ఛేదం సంభవించవచ్చు.',
        ta:'களத்திர தோஷம் 7வது இல்லத்தில் (திருமண மற்றும் கூட்டாளி இல்லம்) பாதிப்பை குறிக்கிறது. செவ்வாய், சனி, ராகு, கேது போன்ற இயல்பான பாவகிரகங்கள் 7வது இல்லத்தில் இருந்தால் திருமணத்தில் தாமதம் அல்லது பிரிவு ஏற்படலாம்.',
        bn:'কলত্র দোষ ৭ম ভাব (বিবাহ ও অংশীদারিত্বের ভাব) এর পীড়া নির্দেশ করে। মঙ্গল, শনি, রাহু বা কেতু ৭ম ভাবে থাকলে বিবাহে দেরি, বৈবাহিক কলহ বা বিচ্ছেদ হতে পারে।',
        gu:'કળત્ર દોષ ૭મા ભાવ (વિવાહ ને ભાગીદારી ભાવ) ઉપર પીડ સૂચવે. મંગળ, શની, રાહુ કે કેતુ ૭મા ભાવ ઉપર ઉણ ઉભા ઉભા ઉભા ઉભા, ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભા ઉભ.',
        mr:'कलत्र दोष ७व्या भावावर (विवाह व भागीदारी भाव) पीडा दर्शवतो. मंगळ, शनी, राहू किंवा केतू ७व्या भावात असल्यास विवाहात उशीर, कलह किंवा विभाजन होऊ शकते.',
        kn:'ಕಲತ್ರ ದೋಷ 7ನೇ ಭಾವ (ವಿವಾಹ ಮತ್ತು ಪಾಲುದಾರಿಕೆ ಭಾವ) ಬಾಧೆ ಸೂಚಿಸುತ್ತದೆ. ಮಂಗಳ, ಶನಿ, ರಾಹು, ಕೇತು 7ನೇ ಭಾವದಲ್ಲಿ ಇದ್ದರೆ ವಿವಾಹ ವಿಳಂಬ ಅಥವಾ ಬೇರ್ಪಡಿಕೆ ಆಗಬಹುದು.',
        ml:'കലത്ര ദോഷം 7-ആം ഭാവ (വിവാഹ, പങ്കാളിത്ത ഭാവം) ദോഷം സൂചിപ്പിക്കുന്നു. ചൊവ്വ, ശനി, രാഹു, കേതു 7-ആം ഭാവത്തിൽ ഉള്ളപ്പോൾ വിവാഹ കാലതാമസം, കലഹം, വിവാഹ മോചനം ഉണ്ടാകാം.',
        pa:'ਕਲਤਰ ਦੋਸ਼ ੭ਵੇਂ ਭਾਵ (ਵਿਆਹ ਤੇ ਭਾਈਵਾਲੀ ਭਾਵ) ਉੱਤੇ ਪੀੜਾ ਦਰਸਾਉਂਦਾ ਹੈ। ਮੰਗਲ, ਸ਼ਨੀ, ਰਾਹੂ ਜਾਂ ਕੇਤੂ ੭ਵੇਂ ਭਾਵ ਵਿੱਚ ਹੋਣ ਤੇ ਵਿਆਹ ਵਿੱਚ ਦੇਰੀ, ਕਲਹ ਜਾਂ ਵਿਛੋੜਾ ਹੋ ਸਕਦਾ ਹੈ।',
        or:'କଳତ୍ର ଦୋଷ ୭ମ ଭାବ (ବିବାହ ଓ ଅଂଶୀଦାରୀ ଭାବ) ଦୋଷ ସୂଚିତ କରେ। ମଙ୍ଗଳ, ଶନି, ରାହୁ ବା କେତୁ ୭ମ ଭାବରେ ଥଲେ ବିବାହ ଆଗ ଆସେ, ଝଗଡ଼ା ବା ଅଲଗା ହୋଇ ଯାଇ ପାରେ।',
      },
      remedyTitle: {
        en:'Kalathra Dosha Remedies',hi:'कलत्र दोष उपाय',te:'కళత్ర దోష పరిహారాలు',
        ta:'களத்திர தோஷ பரிகாரங்கள்',bn:'কলত্র দোষ প্রতিকার',gu:'કળત્ર દોષ ઉપાય',
        mr:'कलत्र दोष उपाय',kn:'ಕಲತ್ರ ದೋಷ ಪರಿಹಾರಗಳು',ml:'കലത്ര ദോഷ പ്രതിവിധികൾ',
        pa:'ਕਲਤਰ ਦੋਸ਼ ਉਪਾਅ',or:'କଳତ୍ର ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Worship Goddess Parvati and Lord Shiva on Fridays','Chant "Om Klim Krishnaya Namah" 108 times for marital harmony','Donate white items — white cloth, rice, sugar — on Fridays','Perform Swayamvara Parvathi Homa for clearing marital obstacles','Wear diamond or white sapphire gemstone after consulting astrologer'],
        hi:['शुक्रवार को माँ पार्वती और भगवान शिव की पूजा करें','"ॐ क्लीं कृष्णाय नमः" का 108 बार जाप कर वैवाहिक सौहार्द बनाएँ','शुक्रवार को सफेद वस्तुएँ — सफेद कपड़ा, चावल, चीनी — दान करें','वैवाहिक बाधाओं के निवारण के लिए स्वयंवर पार्वती होम कराएँ','ज्योतिषी से परामर्श के बाद हीरा या सफेद नीलम पहनें'],
        te:['శుక్రవారాలలో తల్లి పార్వతి మరియు భగవంతుడు శివుని పూజించండి','వైవాహిక సామరస్యం కోసం "ఓం క్లీం కృష్ణాయ నమః" ని 108 సార్లు జపించండి','శుక్రవారాలలో తెల్లని వస్తువులు — తెల్లని వస్త్రాలు, బియ్యం, చక్కెర — దానం చేయండి','వివాహ అడ్డంకులు తొలగించడానికి స్వయంవర పార్వతీ హోమ చేయించండి','జ్యోతిష్కుడిని సంప్రదించిన తర్వాత వజ్రం లేదా తెల్లని నీలం ధరించండి'],
        ta:['வெள்ளிக்கிழமைகளில் பார்வதி தேவியையும் சிவ பெருமானையும் வழிபடுங்கள்','திருமண நல்லிணக்கத்திற்கு "ஓம் க்லீம் க்ருஷ்ணாய நமஹ" 108 முறை ஜபிக்கவும்','வெள்ளிக்கிழமைகளில் வெள்ளை பொருட்கள் — வெள்ளை துணி, அரிசி, சர்க்கரை — தானம் செய்யுங்கள்','திருமண தடைகளை நீக்க ஸ்வயம்வர பார்வதி ஹோமம் செய்யுங்கள்','ஜோதிடரை கலந்தாலோசித்து வைரம் அல்லது வெள்ளை நீலக்கல் அணியுங்கள்'],
        bn:['শুক্রবারে মা পার্বতী ও শিবের পূজা করুন','বৈবাহিক সৌহার্দের জন্য "ওম ক্লিং কৃষ্ণায় নমঃ" ১০৮ বার জপ করুন','শুক্রবারে সাদা বস্তু — সাদা কাপড়, চাল, চিনি — দান করুন','বিবাহের বাধা দূর করতে স্বয়ম্বর পার্বতী হোম করান','জ্যোতিষীর পরামর্শে হীরা বা সাদা নীলকান্তমণি পরুন'],
        gu:['શુક્રવારે માં પાર્વતી ને ભગવાન શિવ ની પૂજા કરો','વૈવાહિક સૌહાર્દ માટે "ઓм ક્લીં કૃષ્ણાય નમઃ" ૧૦૮ વાર જાપ કરો','શુક્રવારે સફેદ ચીજો — સફેદ કપડું, ચોખા, ખાંડ — દાન કરો','લગ્ન બાધા દૂર કરવા સ્વયંવર પાર્વતી હોમ કરો','ઝ્યોતિષ સલાહ અનુસાર હીરો અથવા સફેદ નીલમ ધારણ કરો'],
        mr:['शुक्रवारी माँ पार्वती आणि भगवान शिवाची पूजा करा','वैवाहिक सौहार्दासाठी "ॐ क्लीं कृष्णाय नमः" १०८ वेळा जपा','शुक्रवारी पांढऱ्या वस्तू — पांढरे कापड, तांदूळ, साखर — दान करा','विवाह बाधा निवारण करण्यासाठी स्वयंवर पार्वती होम करा','ज्योतिषाच्या सल्ल्याने हिरा किंवा पांढरा नीलम धारण करा'],
        kn:['ಶುಕ್ರವಾರ ತಾಯಿ ಪಾರ್ವತಿ ಮತ್ತು ಶಿವನ ಪೂಜೆ ಮಾಡಿ','ವೈವಾಹಿಕ ಸಾಮರಸ್ಯಕ್ಕೆ "ಓಂ ಕ್ಲೀಂ ಕೃಷ್ಣಾಯ ನಮಃ" 108 ಬಾರಿ ಜಪಿಸಿ','ಶುಕ್ರವಾರ ಬಿಳಿ ವಸ್ತು — ಬಿಳಿ ಬಟ್ಟೆ, ಅಕ್ಕಿ, ಸಕ್ಕರೆ — ದಾನ ಮಾಡಿ','ವಿವಾಹ ತಡೆ ನಿವಾರಣೆಗೆ ಸ್ವಯಂವರ ಪಾರ್ವತಿ ಹೋಮ ಮಾಡಿ','ಜ್ಯೋತಿಷಿ ಸಲಹೆ ಮೇಲೆ ಡೈಮಂಡ್ ಅಥವಾ ಬಿಳಿ ನೀಲಮ ಧರಿಸಿ'],
        ml:['വെള്ളിയാഴ്ചകളിൽ ദേവി പാർവ്വതിയേയും ശിവനേയും ആരാധിക്കുക','വൈവാഹിക ഐക്യത്തിന് "ഓം ക്ലീം കൃഷ്ണായ നമഃ" 108 തവണ ജപിക്കുക','വെള്ളിയാഴ്ചകളിൽ വെളുത്ത വസ്തുക്കൾ — തുണി, അരി, പഞ്ചസാര — ദാനം ചെയ്യുക','വൈവാഹിക തടസ്സം നീക്കാൻ സ്വയംവര പാർവ്വതി ഹോമ ചെയ്യുക','ജ്യോതിഷ്യന്റെ ഉപദേശ പ്രകാരം ഡയമണ്ട് അല്ലെങ്കിൽ വെളുത്ത നീലക്കല്ല് ധരിക്കുക'],
        pa:['ਸ਼ੁੱਕਰਵਾਰ ਮਾਂ ਪਾਰਵਤੀ ਅਤੇ ਭਗਵਾਨ ਸ਼ਿਵ ਦੀ ਪੂਜਾ ਕਰੋ','ਵਿਆਹ ਸੌਹਾਰਦ ਲਈ "ਓਮ ਕਲੀਮ ਕ੍ਰਿਸ਼ਨਾਏ ਨਮਹ" 108 ਵਾਰ ਜਾਪੋ','ਸ਼ੁੱਕਰਵਾਰ ਚਿੱਟੀਆਂ ਚੀਜ਼ਾਂ — ਚਿੱਟਾ ਕੱਪੜਾ, ਚਾਵਲ, ਚੀਨੀ — ਦਾਨ ਕਰੋ','ਵਿਆਹ ਰੁਕਾਵਟ ਲਈ ਸਵੈਂਬਰ ਪਾਰਵਤੀ ਹੋਮ ਕਰਾਓ','ਜੋਤਿਸ਼ੀ ਦੀ ਸਲਾਹ ਅਨੁਸਾਰ ਹੀਰਾ ਜਾਂ ਚਿੱਟੀ ਨੀਲਮ ਪਹਿਨੋ'],
        or:['ଶୁକ୍ରବାର ଦେବୀ ପାର୍ବତୀ ଓ ଶିବ ପୂଜା କରନ୍ତୁ','ବୈବାହିକ ଐକ୍ୟ ଲାଗି "ଓଁ କ୍ଲୀଂ କ୍ୟଷ୍ଣାୟ ନମଃ" ୧୦୮ ଥର ଜପ କରନ୍ତୁ','ଶୁକ୍ରବାର ଧଳା ଜିନିଷ — ଧଳା ବସ୍ତ୍ର, ଚାଉଳ, ଚିନି — ଦାନ କରନ୍ତୁ','ବୈବାହିକ ବାଧା ଦୂର ଲାଗି ସ୍ୱୟଂବର ପାର୍ବତୀ ହୋମ କରନ୍ତୁ','ଜ୍ୟୋତିଷ ପରାମର୍ଶ ଅନୁଯାୟୀ ହୀରା ବା ଧଳା ନୀଳ ପଥର ଧାରଣ କରନ୍ତୁ'],
      },
    },
    'ganda-moola-dosha': {
      sub: {
        en:"Check if the Moon at birth is in one of the six 'Ganda Moola' nakshatras.",
        hi:"जाँचें कि क्या जन्म के समय चंद्र छह 'गंड मूल' नक्षत्रों में से किसी एक में है।",
        te:"జన్మ సమయంలో చంద్రుడు ఆరు 'గండ మూల' నక్షత్రాలలో ఒకదానిలో ఉన్నాడా తనిఖీ చేయండి.",
        ta:"பிறக்கும்போது சந்திரன் ஆறு 'கண்ட மூல' நட்சத்திரங்களில் ஒன்றில் உள்ளதா என்று சரிபார்க்கவும்.",
        bn:"জন্মের সময় চাঁদ ছয়টি 'গণ্ড মূল' নক্ষত্রের মধ্যে একটিতে আছে কিনা পরীক্ষা করুন।",
        gu:"જન্મ સময়ે ચંદ્ર છ 'ગંડ મૂળ' નક્ષત્રોમાંથી કોઈ એકમાં છે કે નહીં તપાસો.",
        mr:"जन्माच्या वेळी चंद्र सहा 'गंड मूल' नक्षत्रांपैकी एकात आहे का ते तपासा.",
        kn:"ಜನ್ಮ ಸಮಯದಲ್ಲಿ ಚಂದ್ರ ಆರು 'ಗಂಡ ಮೂಲ' ನಕ್ಷತ್ರಗಳಲ್ಲಿ ಒಂದರಲ್ಲಿ ಇದ್ದಾರೆಯೇ ಪರಿಶೀಲಿಸಿ.",
        ml:"ജനന സമയത്ത് ചന്ദ്രൻ ആറ് 'ഗണ്ഡ മൂല' നക്ഷത്രങ്ങളിൽ ഒന്നിൽ ഉണ്ടോ എന്ന് പരിശോധിക്കുക.",
        pa:"ਜਨਮ ਸਮੇਂ ਚੰਦਰਮਾ ਛੇ 'ਗੰਡ ਮੂਲ' ਨਕਸ਼ਤਰਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਇੱਕ ਵਿੱਚ ਹੈ ਕਿ ਨਹੀਂ ਜਾਂਚ ਕਰੋ।",
        or:"ଜନ୍ମ ସମୟରେ ଚନ୍ଦ୍ର ଛ'ଟି 'ଗଣ୍ଡ ମୂଳ' ନକ୍ଷତ୍ର ମଧ୍ୟରୁ ଗୋଟିଏରେ ଅଛନ୍ତି କି ଯାଞ୍ଚ କରନ୍ତୁ।",
      },
      info: {
        en:'Ganda Moola Dosha occurs when the Moon at birth is in one of six specific nakshatras at their junction points: Ashwini, Ashlesha, Magha, Jyeshtha, Moola, or Revati. These are junction nakshatras between the three fire-water groupings and are considered sensitive points.',
        hi:'गंड मूल दोष तब होता है जब जन्म के समय चंद्र छह विशेष नक्षत्रों — अश्विनी, आश्लेषा, मघा, ज्येष्ठा, मूला या रेवती — में होता है। ये तीन अग्नि-जल समूहों के संधि स्थान के नक्षत्र हैं और संवेदनशील बिंदु माने जाते हैं।',
        te:'గండ మూల దోషం జన్మ సమయంలో చంద్రుడు ఆరు నక్షత్రాలలో — అశ్విని, ఆశ్లేష, మఘ, జ్యేష్ఠ, మూల లేదా రేవతి — ఉన్నప్పుడు ఉంటుంది. ఇవి మూడు అగ్ని-జల సమూహాల సంధి స్థానాలు.',
        ta:'கண்ட மூல தோஷம் ஜன்ம சமயத்தில் சந்திரன் ஆறு நட்சத்திரங்களில் — அஸ்வினி, ஆஷ்லேஷா, மகம், ஜ்யேஷ்டா, மூலம் அல்லது ரேவதி — இருக்கும்போது ஏற்படுகிறது.',
        bn:'গণ্ড মূল দোষ তখন হয় যখন জন্মের সময় চাঁদ ছয়টি বিশেষ নক্ষত্র — অশ্বিনী, আশ্লেষা, মঘা, জ্যেষ্ঠা, মূলা বা রেবতী — এর মধ্যে থাকে।',
        gu:'ગંડ મૂળ દોષ ત્યારે ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ ઉઠ.',
        mr:'गंड मूल दोष तेव्हा होतो जेव्हा जन्माच्या वेळी चंद्र सहा विशेष नक्षत्रांत — अश्विनी, आश्लेषा, मघा, ज्येष्ठा, मूल किंवा रेवती — असतो.',
        kn:'ಗಂಡ ಮೂಲ ದೋಷ ಜನ್ಮ ಸಮಯದಲ್ಲಿ ಚಂದ್ರ ಆರು ನಕ್ಷತ್ರ — ಅಶ್ವಿನಿ, ಆಶ್ಲೇಷ, ಮಘ, ಜ್ಯೇಷ್ಠ, ಮೂಲ, ರೇವತಿ — ದಲ್ಲಿ ಇದ್ದಾಗ ಉಂಟಾಗುತ್ತದೆ.',
        ml:'ഗണ്ഡ മൂല ദോഷം ജനന സമയത്ത് ചന്ദ്രൻ ആറ് നക്ഷത്രങ്ങളിൽ — അശ്വതി, ആയില്യം, മകം, തൃക്കേട്ട, മൂലം, രേവതി — ഉള്ളപ്പോൾ ഉണ്ടാകുന്നു.',
        pa:'ਗੰਡ ਮੂਲ ਦੋਸ਼ ਉਦੋਂ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਜਨਮ ਸਮੇਂ ਚੰਦਰਮਾ ਛੇ ਨਕਸ਼ਤਰਾਂ — ਅਸ਼ਵਿਨੀ, ਆਸ਼ਲੇਸ਼ਾ, ਮਘਾ, ਜ੍ਯੇਸ਼ਠਾ, ਮੂਲਾ ਜਾਂ ਰੇਵਤੀ — ਵਿੱਚੋਂ ਕਿਸੇ ਇੱਕ ਵਿੱਚ ਹੋਵੇ।',
        or:'ଗଣ୍ଡ ମୂଳ ଦୋଷ ଜନ୍ମ ସମୟରେ ଚନ୍ଦ୍ର ଛ\'ଟି ନକ୍ଷତ୍ର — ଅଶ୍ୱିନୀ, ଆଶ୍ଲେଷ, ମଘା, ଜ୍ୟେଷ୍ଠ, ମୂଳ ବା ରେବତୀ — ରେ ଥଲେ ଉଁ।',
      },
      remedyTitle: {
        en:'Ganda Moola Dosha Remedies',hi:'गंड मूल दोष उपाय',te:'గండ మూల దోష పరిహారాలు',
        ta:'கண்ட மூல தோஷ பரிகாரங்கள்',bn:'গণ্ড মূল দোষ প্রতিকার',gu:'ગંડ મૂળ દોષ ઉપાય',
        mr:'गंड मूल दोष उपाय',kn:'ಗಂಡ ಮೂಲ ದೋಷ ಪರಿಹಾರಗಳು',ml:'ഗണ്ഡ മൂല ദോഷ പ്രതിവിധികൾ',
        pa:'ਗੰਡ ਮੂਲ ਦੋਸ਼ ਉਪਾਅ',or:'ଗଣ୍ଡ ମୂଳ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Perform Ganda Moola Nakshatra Shanti Puja on the 27th day after birth','Chant the presiding deity mantra of the birth nakshatra','Visit a temple on the same nakshatra day each month and pray','Donate items associated with the nakshatra lord','Bath in sacred rivers on Ganda Moola nakshatra days and perform charity'],
        hi:['जन्म के 27वें दिन गंड मूल नक्षत्र शांति पूजा कराएँ','जन्म नक्षत्र के अधिपति देवता का मंत्र जाप करें','प्रतिमाह उसी नक्षत्र के दिन मंदिर जाएँ और प्रार्थना करें','नक्षत्र स्वामी से संबंधित वस्तुएँ दान करें','गंड मूल नक्षत्र के दिन पवित्र नदी में स्नान करें और दान-पुण्य करें'],
        te:['జన్మ తర్వాత 27వ రోజున గండ మూల నక్షత్ర శాంతి పూజ చేయించండి','జన్మ నక్షత్ర అధిపతి దేవత మంత్రాన్ని జపించండి','ప్రతి నెలా అదే నక్షత్రం రోజున ఆలయం దర్శించి ప్రార్థించండి','నక్షత్ర ప్రభువుకు సంబంధించిన వస్తువులు దానం చేయండి','గండ మూల నక్షత్రం రోజున పవిత్ర నదులలో స్నానం చేసి దానం చేయండి'],
        ta:['பிறந்த 27வது நாளில் கண்ட மூல நட்சத்திர சாந்தி பூஜை செய்யுங்கள்','ஜன்ம நட்சத்திரத்தின் அதிதேவதை மந்திரம் ஜபிக்கவும்','ஒவ்வொரு மாதமும் அதே நட்சத்திர நாளில் கோவிலுக்குச் சென்று வழிபடுங்கள்','நட்சத்திர அதிபதியுடன் தொடர்புடைய பொருட்களை தானம் செய்யுங்கள்','கண்ட மூல நட்சத்திர நாட்களில் புனித நதிகளில் நீராடி தர்மம் செய்யுங்கள்'],
        bn:['জন্মের ২৭তম দিনে গণ্ড মূল নক্ষত্র শান্তি পূজা করান','জন্ম নক্ষত্রের অধিপতি দেবতার মন্ত্র জপ করুন','প্রতি মাসে একই নক্ষত্রের দিনে মন্দিরে যান ও প্রার্থনা করুন','নক্ষত্র স্বামীর সাথে সংশ্লিষ্ট বস্তু দান করুন','গণ্ড মূল নক্ষত্রের দিনে পবিত্র নদীতে স্নান করুন ও দান করুন'],
        gu:['જન્મ પછી ૨૭મા દિવસે ગંડ મૂળ નક્ષત્ર શાંતિ પૂજા કરો','જન્મ નક્ષત્રના અધિપતિ દેવતાનો મંત્ર ભણો','દર મહિને ત્યારે જ નક્ષત્ર દિવસે મંદિર જઈ પ્રાર્થના કરો','નક્ષત્ર સ્વામી સાથે સંકળાયેલ ચીજો દાન કરો','ગંડ મૂળ નક્ષત્ર દિવસે પવિત્ર નદીઓમાં સ્નાન કરી દાન-પુણ્ય કરો'],
        mr:['जन্म त्यानंतर 27व्या दिवशी गंड मूल नक्षत्र शांती पूजा करा','जन्म नक्षत्राच्या अधिपती देवतेचा मंत्र जपा','दर महिन्याला त्याच नक्षत्र दिवशी मंदिरात जाऊन प्रार्थना करा','नक्षत्र स्वामीशी संबंधित वस्तू दान करा','गंड मूल नक्षत्राच्या दिवशी पवित्र नदीत स्नान करून दान करा'],
        kn:['ಜನ್ಮದ 27ನೇ ದಿನ ಗಂಡ ಮೂಲ ನಕ್ಷತ್ರ ಶಾಂತಿ ಪೂಜೆ ಮಾಡಿ','ಜನ್ಮ ನಕ್ಷತ್ರ ಅಧಿಪತಿ ದೇವತೆ ಮಂತ್ರ ಜಪಿಸಿ','ಪ್ರತಿ ತಿಂಗಳು ಅದೇ ನಕ್ಷತ್ರ ದಿನ ದೇವಾಲಯಕ್ಕೆ ಹೋಗಿ ಪ್ರಾರ್ಥಿಸಿ','ನಕ್ಷತ್ರ ಅಧಿಪತಿಗೆ ಸಂಬಂಧಿಸಿದ ವಸ್ತು ದಾನ ಮಾಡಿ','ಗಂಡ ಮೂಲ ನಕ್ಷತ್ರ ದಿನ ಪವಿತ್ರ ನದಿಯಲ್ಲಿ ಸ್ನಾನ ಮಾಡಿ ದಾನ ಮಾಡಿ'],
        ml:['ജനനത്തിന്റെ 27-ആം ദിവസം ഗണ്ഡ മൂല നക്ഷത്ര ശാന്തി പൂജ ചെയ്യുക','ജന്മ നക്ഷത്ര ദേവതയുടെ മന്ത്രം ജപിക്കുക','ഓരോ മാസവും ആ നക്ഷത്ര ദിവസം ക്ഷേത്രത്തിൽ പ്രാർഥിക്കുക','നക്ഷത്ര അധിപനുമായി ബന്ധപ്പെട്ട വസ്തുക്കൾ ദാനം ചെയ്യുക','ഗണ്ഡ മൂല നക്ഷത്ര ദിനത്തിൽ പവിത്ര നദിയിൽ കുളിച്ച് ദാനം ചെയ്യുക'],
        pa:['ਜਨਮ ਤੋਂ 27ਵੇਂ ਦਿਨ ਗੰਡ ਮੂਲ ਨਕਸ਼ਤਰ ਸ਼ਾਂਤੀ ਪੂਜਾ ਕਰਾਓ','ਜਨਮ ਨਕਸ਼ਤਰ ਦੇ ਅਧਿਪਤੀ ਦੇਵਤੇ ਦਾ ਮੰਤਰ ਜਾਪੋ','ਹਰ ਮਹੀਨੇ ਉਸੇ ਨਕਸ਼ਤਰ ਦਿਨ ਮੰਦਰ ਜਾਓ ਤੇ ਪ੍ਰਾਰਥਨਾ ਕਰੋ','ਨਕਸ਼ਤਰ ਸੁਆਮੀ ਨਾਲ ਸੰਬੰਧਿਤ ਵਸਤੂਆਂ ਦਾਨ ਕਰੋ','ਗੰਡ ਮੂਲ ਨਕਸ਼ਤਰ ਦਿਨ ਪਵਿੱਤਰ ਨਦੀ ਵਿੱਚ ਇਸ਼ਨਾਨ ਕਰੋ ਤੇ ਦਾਨ ਕਰੋ'],
        or:['ଜନ୍ମ ପରର ୨୭ "|" ']  ,
      },
    },
    'ghata-dosha': {
      sub: {
        en:'Check if Mars and Saturn are conjunct in the same house forming Ghata (Vighata) Dosha.',
        hi:'जाँचें कि क्या मंगल और शनि एक ही भाव में युत होकर घात (विघात) दोष बना रहे हैं।',
        te:'అంగారకుడు మరియు శని ఒకే భావంలో యుతి కలిగి ఘాత (విఘాత) దోషం ఏర్పడిందా తనిఖీ చేయండి.',
        ta:'செவ்வாய் மற்றும் சனி ஒரே இல்லத்தில் சேர்ந்து காத (விகாத) தோஷம் உருவாகிறதா என்று சரிபார்க்கவும்.',
        bn:'মঙ্গল এবং শনি একই ভাবে যুক্ত হয়ে ঘাত (বিঘাত) দোষ তৈরি করছে কিনা পরীক্ষা করুন।',
        gu:'जन्म कुंडलीमां मंगळ अने शनि एक ज भावमां होय त्यारे घात दोष रचाय छे.',
        mr:'मंगळ आणि शनी एकाच भावात युक्त होऊन घात (विघात) दोष बनत आहे का ते तपासा.',
        kn:'ಮಂಗಳ ಮತ್ತು ಶನಿ ಒಂದೇ ಭಾವದಲ್ಲಿ ಯುತಿ ಹೊಂದಿ ಘಾತ (ವಿಘಾತ) ದೋಷ ಉಂಟಾಗಿದೆಯೇ ಪರಿಶೀಲಿಸಿ.',
        ml:'ചൊവ്വ, ശനി ഒരേ ഭാവത്തിൽ ചേർന്ന് ഘാത (വിഘാത) ദോഷം ഉണ്ടാകുന്നുണ്ടോ പരിശോധിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਮੰਗਲ ਤੇ ਸ਼ਨੀ ਇੱਕੋ ਭਾਵ ਵਿੱਚ ਯੁਤ ਹੋ ਕੇ ਘਾਤ (ਵਿਘਾਤ) ਦੋਸ਼ ਬਣਾ ਰਹੇ ਹਨ।',
        or:'ଯାଞ୍ଚ କରନ୍ତୁ ମଙ୍ଗଳ ଓ ଶନି ଏକ ଭାବରେ ଯୁକ୍ତ ହୋଇ ଘାତ (ବିଘାତ) ଦୋଷ ଗଠନ ହୋଇଛି।',
      },
      info: {
        en:"Ghata Dosha (also called Vighata Dosha) is formed when Mars and Saturn occupy the same house in the birth chart. As two major malefic planets together, they can cause conflicts, accidents, losses, and obstacles. The effects depend on the house they occupy.",
        hi:'घात दोष (जिसे विघात दोष भी कहते हैं) तब बनता है जब मंगल और शनि जन्म कुंडली में एक ही भाव में हों। दो प्रमुख पाप ग्रहों के एक साथ होने से संघर्ष, दुर्घटना, हानि और बाधाएँ हो सकती हैं।',
        te:'ఘాత దోషం (విఘాత దోషం అని కూడా అంటారు) అంగారకుడు మరియు శని జన్మ కుండలిలో ఒకే భావంలో ఉన్నప్పుడు ఏర్పడుతుంది. రెండు ప్రధాన పాప గ్రహాలు కలిసి ఉండటం వల్ల సంఘర్షణలు, ప్రమాదాలు, నష్టాలు సంభవించవచ్చు.',
        ta:'காத தோஷம் (விகாத தோஷம் என்றும் அழைக்கப்படுகிறது) செவ்வாய் மற்றும் சனி ஜாதகத்தில் ஒரே இல்லத்தில் இருக்கும்போது உருவாகிறது. இரண்டு பாவகிரகங்கள் சேர்ந்தால் முரண்பாடு, விபத்து, இழப்புகள் ஏற்படலாம்.',
        bn:'ঘাত দোষ (বিঘাত দোষও বলে) তখন হয় যখন মঙ্গল ও শনি জন্ম কুণ্ডলীতে একই ভাবে থাকে। দুই বড় পাপ গ্রহ একসাথে দ্বন্দ্ব, দুর্ঘটনা, ক্ষতি এবং বাধা আনতে পারে।',
        gu:'घात दोष (विघात दोष) त्यारे बने छे ज्यारे मंगळ अने शनि जन्म कुंडलीमां एक ज भावमां होय. देवीय ज्योतिष मुजब बे मुख्य पापी ग्रहो साथे होवाथी संघर्ष, अकस्मात, नुकसान अने विघ्नो उद्भवी शके छे.',
        mr:'घात दोष (विघात दोष) तेव्हा होतो जेव्हा मंगळ आणि शनी जन्म कुंडलीत एकाच भावात असतात. दोन मोठ्या पापी ग्रहांमुळे संघर्ष, अपघात, हानी होऊ शकते.',
        kn:'ಘಾತ ದೋಷ (ವಿಘಾತ ದೋಷ) ಮಂಗಳ ಮತ್ತು ಶನಿ ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಒಂದೇ ಭಾವದಲ್ಲಿ ಇದ್ದಾಗ ಉಂಟಾಗುತ್ತದೆ. ಎರಡು ಪ್ರಮುಖ ಪಾಪ ಗ್ರಹಗಳು ಜೊತೆಗಿದ್ದರೆ ಘರ್ಷಣೆ, ಅಪಘಾತ, ನಷ್ಟ ಆಗಬಹುದು.',
        ml:'ഘാത ദോഷം (വിഘാത ദോഷം) ചൊവ്വ, ശനി ജനന കുണ്ഡലിയിൽ ഒരേ ഭാവത്തിൽ ഇരിക്കുമ്പോൾ ഉണ്ടാകുന്നു. രണ്ട് പ്രധാന ക്രൂര ഗ്രഹങ്ങൾ ഒന്നിച്ചിരുന്നാൽ കലഹം, അപകടം, നഷ്ടം ഉണ്ടാകാം.',
        pa:'ਘਾਤ ਦੋਸ਼ (ਵਿਘਾਤ ਦੋਸ਼) ਉਦੋਂ ਬਣਦਾ ਹੈ ਜਦੋਂ ਮੰਗਲ ਤੇ ਸ਼ਨੀ ਜਨਮ ਕੁੰਡਲੀ ਵਿੱਚ ਇੱਕੋ ਭਾਵ ਵਿੱਚ ਹੋਣ। ਦੋ ਮੁੱਖ ਪਾਪ ਗ੍ਰਹਿਆਂ ਦੇ ਮਿਲਣ ਨਾਲ ਟਕਰਾਅ, ਹਾਦਸੇ ਤੇ ਨੁਕਸਾਨ ਹੋ ਸਕਦਾ ਹੈ।',
        or:'ଘାତ ଦୋଷ (ବିଘାତ ଦୋଷ) ମଙ୍ଗଳ ଓ ଶନି ଜନ୍ମ କୁଣ୍ଡଳୀରେ ଏକ ଭାବରେ ଥଲେ ଗଠନ ହୁଏ। ଦୁଇ ବଡ଼ ପାପ ଗ୍ରହ ଏକ ସ୍ଥାନରେ ଥଲେ ଝଗଡ଼ା, ଦୁର୍ଘଟଣା ଓ କ୍ଷତି ଆସେ।',
      },
      remedyTitle: {
        en:'Ghata Dosha Remedies',hi:'घात दोष उपाय',te:'ఘాత దోష పరిహారాలు',
        ta:'காத தோஷ பரிகாரங்கள்',bn:'ঘাত দোষ প্রতিকার',gu:'ઘાત દોષ ઉपाय',
        mr:'घात दोष उपाय',kn:'ಘಾತ ದೋಷ ಪರಿಹಾರಗಳು',ml:'ഘാത ദോഷ പ്രതിവിധികൾ',
        pa:'ਘਾਤ ਦੋਸ਼ ਉਪਾਅ',or:'ଘାତ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Chant Maha Mrityunjaya Mantra 108 times daily','Perform Ghata Dosha Shanti Puja on Tuesdays or Saturdays','Worship Hanuman and Saturn simultaneously — offer oil and sindoor','Donate iron items and black sesame on Saturdays','Fast on both Tuesdays and Saturdays and visit temples'],
        hi:['प्रतिदिन 108 बार महामृत्युंजय मंत्र का जाप करें','मंगलवार या शनिवार को घात दोष शांति पूजा कराएँ','हनुमान और शनि की एक साथ पूजा करें — तेल और सिंदूर अर्पित करें','शनिवार को लोहे की वस्तुएँ और काले तिल दान करें','मंगलवार और शनिवार दोनों को व्रत रखें और मंदिर जाएँ'],
        te:['ప్రతిరోజు మహా మృత్యుంజయ మంత్రాన్ని 108 సార్లు జపించండి','మంగళవారం లేదా శనివారం ఘాత దోష శాంతి పూజ చేయించండి','హనుమంతుడు మరియు శనిని ఒకే సమయంలో పూజించండి — నూనె మరియు సిందూరం అర్పించండి','శనివారాలలో ఇనుప వస్తువులు మరియు నల్ల నువ్వులు దానం చేయండి','మంగళవారం మరియు శనివారం రెండూ ఉపవాసం ఉండి ఆలయాలు దర్శించండి'],
        ta:['தினமும் 108 முறை மஹா மிருத்யுஞ்சய மந்திரம் ஜபிக்கவும்','செவ்வாய் அல்லது சனிக்கிழமைகளில் காத தோஷ சாந்தி பூஜை செய்யுங்கள்','ஹனுமான் மற்றும் சனிசுவரனை ஒரே நேரத்தில் வழிபட்டு எண்ணெய் மற்றும் சிந்தூரம் படையுங்கள்','சனிக்கிழமைகளில் இரும்பு பொருட்கள் மற்றும் கருப்பு எள் தானம் செய்யுங்கள்','செவ்வாய் மற்றும் சனிக்கிழமைகளில் விரதம் இருந்து கோவில்களுக்கு செல்லுங்கள்'],
        bn:['প্রতিদিন ১০৮ বার মহামৃত্যুঞ্জয় মন্ত্র জপ করুন','মঙ্গলবার বা শনিবারে ঘাত দোষ শান্তি পূজা করান','হনুমান ও শনিকে একসাথে পূজা করুন — তেল ও সিঁদুর অর্পণ করুন','শনিবারে লোহার জিনিস ও কালো তিল দান করুন','মঙ্গলবার ও শনিবার উভয়ই উপবাস রেখে মন্দিরে যান'],
        gu:['रोज १०२ वार महामृत्युंजय मंत्र जाप करो','मंगळ अथवा शनिवारे घात दोष शांति पूजा करावो','हनुमान अने शनिनी एकसाथे पूजा — तेल अने सिंदूर चड़ावो','शनिवारे लोखंडी चीजो अने काळा तिल दान करो','मंगळ अने शनिवार उपवास राखी मंदिर जाव'],
        mr:['रोज १०८ वेळा महामृत्युंजय मंत्र जपा','मंगळवार किंवा शनिवारी घात दोष शांती पूजा करा','हनुमान आणि शनी यांची एकत्र पूजा करा — तेल आणि सिंदूर अर्पण करा','शनिवारी लोखंडी वस्तू आणि काळे तीळ दान करा','मंगळवार आणि शनिवार दोन्ही उपवास ठेवून मंदिरात जा'],
        kn:['ಪ್ರತಿದಿನ 108 ಬಾರಿ ಮಹಾ ಮೃತ್ಯುಂಜಯ ಮಂತ್ರ ಜಪಿಸಿ','ಮಂಗಳ ಅಥವಾ ಶನಿವಾರ ಘಾತ ದೋಷ ಶಾಂತಿ ಪೂಜೆ ಮಾಡಿ','ಹನುಮಾನ್ ಮತ್ತು ಶನಿ ಒಟ್ಟಿಗೆ ಪೂಜೆ — ಎಣ್ಣೆ ಮತ್ತು ಸಿಂಧೂರ ಅರ್ಪಿಸಿ','ಶನಿವಾರ ಕಬ್ಬಿಣ ವಸ್ತು ಮತ್ತು ಕಪ್ಪು ಎಳ್ಳು ದಾನ ಮಾಡಿ','ಮಂಗಳ ಮತ್ತು ಶನಿ ಎರಡೂ ಉಪವಾಸ ಮಾಡಿ ದೇವಾಲಯ ಭೇಟಿ ಮಾಡಿ'],
        ml:['ദിനേന 108 തവണ മഹാ മൃത്യുഞ്ജയ മന്ത്രം ജപിക്കുക','ചൊവ്വ അല്ലെങ്കിൽ ശനിയാഴ്ചകളിൽ ഘാത ദോഷ ശാന്തി പൂജ ചെയ്യുക','ഹനുമാൻ, ശനി ഒന്നിച്ച് ആരാധന — എണ്ണ, സിന്ദൂരം അർപ്പിക്കുക','ശനിയാഴ്ചകളിൽ ഇരുമ്പ് വസ്തുക്കളും കറുത്ത എള്ളും ദാനം ചെയ്യുക','ചൊവ്വ, ശനി ഇരു ദിവസവും ഉപവസിച്ച് ക്ഷേത്രം സന്ദർശിക്കുക'],
        pa:['ਰੋਜ਼ 108 ਵਾਰ ਮਹਾ ਮ੍ਰਿਤਯੁੰਜਯ ਮੰਤਰ ਜਾਪੋ','ਮੰਗਲਵਾਰ ਜਾਂ ਸ਼ਨੀਵਾਰ ਘਾਤ ਦੋਸ਼ ਸ਼ਾਂਤੀ ਪੂਜਾ ਕਰਾਓ','ਹਨੂਮਾਨ ਤੇ ਸ਼ਨੀ ਦੀ ਇਕੱਠੇ ਪੂਜਾ ਕਰੋ — ਤੇਲ ਤੇ ਸਿੰਦੂਰ ਚੜ੍ਹਾਓ','ਸ਼ਨੀਵਾਰ ਲੋਹੇ ਦੀਆਂ ਚੀਜ਼ਾਂ ਤੇ ਕਾਲੀ ਤਿਲ ਦਾਨ ਕਰੋ','ਮੰਗਲਵਾਰ ਤੇ ਸ਼ਨੀਵਾਰ ਦੋਵੇਂ ਵਰਤ ਰੱਖ ਮੰਦਰ ਜਾਓ'],
        or:['ପ୍ରତିଦିନ ୧୦୮ ଥର ମହା ମୃତ୍ୟୁଂଜୟ ମନ୍ତ୍ର ଜପ କରନ୍ତୁ','ମଙ୍ଗଳ ବା ଶନିବାର ଘାତ ଦୋଷ ଶାନ୍ତି ପୂଜା କରନ୍ତୁ','ହନୁମାନ ଓ ଶନିଙ୍କ ଏକ ସଙ୍ଗେ ପୂଜା — ତେଲ ଓ ସିନ୍ଦୂର ଅର୍ପଣ','ଶନିବାର ଲୁହା ଜିନିଷ ଓ କଳା ତିଳ ଦାନ କରନ୍ତୁ','ମଙ୍ଗଳ ଓ ଶନିବାର ଦୁଇ ଦିନ ଉପବାସ ରଖି ଆଲୟ ଯାଆନ୍ତୁ'],
      },
    },
    'shrapit-dosha': {
      sub: {
        en:'Determine if Saturn and Rahu are conjunct forming Shrapit Dosha — a cursed karmic pattern.',
        hi:'जाँचें कि शनि और राहु युत होकर श्रापित दोष बना रहे हैं — एक शापित कर्म पैटर्न।',
        te:'శని మరియు రాహు యుతి కలిగి శ్రాపిత దోషం ఏర్పడిందా — ఒక శాపిత కార్మిక నమూనా — నిర్ణయించండి.',
        ta:'சனி மற்றும் ராகு சேர்ந்து ஷ்ராபித தோஷம் உருவாகிறதா — ஒரு சபிக்கப்பட்ட கார்மிக் முறை — என்று கண்டறியவும்.',
        bn:'শনি এবং রাহু যুক্ত হয়ে শ্রাপিত দোষ তৈরি করছে কিনা — একটি অভিশপ্ত কার্মিক ধরন — নির্ধারণ করুন।',
        gu:'शनि अने राहु युत थई श्रापित दोष रचे छे के नहीं — एक शापित कर्म आकृति — ते तपासो.',
        mr:'शनी आणि राहू युक्त होऊन श्रापित दोष बनत आहे का — एक शापित कर्म आकृती — तपासा.',
        kn:'ಶನಿ ಮತ್ತು ರಾಹು ಯುತಿ ಹೊಂದಿ ಶ್ರಾಪಿತ ದೋಷ ಉಂಟಾಗಿದೆಯೇ — ಒಂದು ಶಾಪಿತ ಕರ್ಮ ಮಾದರಿ — ಪರಿಶೀಲಿಸಿ.',
        ml:'ശനി, രാഹു ചേർന്ന് ശ്രാപിത ദോഷം ഉണ്ടാകുന്നുണ്ടോ — ഒരു ശപിക്കപ്പെട്ട കർമ്മ ഘടന — നിർണ്ണയിക്കുക.',
        pa:'ਜਾਂਚ ਕਰੋ ਕਿ ਸ਼ਨੀ ਤੇ ਰਾਹੂ ਯੁਤ ਹੋ ਕੇ ਸ਼੍ਰਾਪਿਤ ਦੋਸ਼ ਬਣਾ ਰਹੇ ਹਨ — ਇੱਕ ਸ਼ਾਪਿਤ ਕਰਮ ਪੈਟਰਨ।',
        or:'ଯାଞ୍ଚ କରନ୍ତୁ ଶନି ଓ ରାହୁ ଯୁକ୍ତ ହୋଇ ଶ୍ରାପିତ ଦୋଷ ଗଠନ ହୋଇଛି — ଏକ ଶାପିତ କର୍ମ ଆକୃତି।',
      },
      info: {
        en:"Shrapit Dosha is formed when Saturn and Rahu conjoin in the same house. 'Shrapit' means 'cursed,' and this combination is believed to indicate strong past-life karmic debts that manifest as suffering, struggles, setbacks, and chronic problems in this life.",
        hi:"श्रापित दोष तब बनता है जब शनि और राहु एक ही भाव में युत हों। 'श्रापित' का अर्थ है 'शापित,' और यह संयोग पिछले जन्म के प्रबल कर्म ऋण का संकेत देता है जो इस जीवन में दुख, संघर्ष और पुराने समस्याओं के रूप में प्रकट होता है।",
        te:"శ్రాపిత దోషం శని మరియు రాహు ఒకే భావంలో యుతి అవుతున్నప్పుడు ఏర్పడుతుంది. 'శ్రాపిత' అంటే 'శాపగ్రస్తం,' మరియు ఈ కలయిక పూర్వ జన్మ కార్మిక ఋణాలను సూచిస్తుంది.",
        ta:"ஷ்ராபித தோஷம் சனி மற்றும் ராகு ஒரே இல்லத்தில் இணைக்கும்போது உருவாகிறது. 'ஷ்ராபித்' என்றால் 'சபிக்கப்பட்டவர்', இந்த சேர்க்கை முந்தைய பிறவி கார்மிக் கடன்களை குறிக்கிறது.",
        bn:"শ্রাপিত দোষ তখন হয় যখন শনি ও রাহু একই ভাবে যুক্ত থাকে। 'শ্রাপিত' মানে 'অভিশপ্ত,' এবং এই সংমিশ্রণ পূর্বজন্মের কার্মিক ঋণ সূচিত করে।",
        gu:'श्रापित दोष त्यारे ठाय छे ज्यारे शनि अने राहु एक ज भावमां युत होय. ‘श्रापित’ नो अर्थ ‘शापित,’ अने आ संयोग पूर्व जन्मनां कर्म घण सूचवे छे.',
        mr:"श्रापित दोष तेव्हा होतो जेव्हा शनी आणि राहू एकाच भावात युक्त असतात. 'श्रापित' म्हणजे 'शापित,' हे पूर्वजन्माचे कर्म ऋण दर्शवते.",
        kn:"ಶ್ರಾಪಿತ ದೋಷ ಶನಿ ಮತ್ತು ರಾಹು ಒಂದೇ ಭಾವದಲ್ಲಿ ಇದ್ದಾಗ ಉಂಟಾಗುತ್ತದೆ. 'ಶ್ರಾಪಿತ' ಎಂದರೆ 'ಶಾಪಿತ,' ಈ ಸಂಯೋಗ ಪೂರ್ವ ಜನ್ಮ ಕರ್ಮ ಋಣ ಸೂಚಿಸುತ್ತದೆ.",
        ml:"ശ്രാപിത ദോഷം ശനി, രാഹു ഒരേ ഭാവത്തിൽ ചേർന്നപ്പോൾ ഉണ്ടാകുന്നു. 'ശ്രാപിത' എന്നാൽ 'ശപിക്കപ്പെട്ടവൻ,' ഈ സംയോഗം പൂർവ്വ ജന്മ കർമ്മ ഋണം സൂചിപ്പിക്കുന്നു.",
        pa:"ਸ਼੍ਰਾਪਿਤ ਦੋਸ਼ ਉਦੋਂ ਬਣਦਾ ਹੈ ਜਦੋਂ ਸ਼ਨੀ ਤੇ ਰਾਹੂ ਇੱਕੋ ਭਾਵ ਵਿੱਚ ਯੁਤ ਹੋਣ। 'ਸ਼੍ਰਾਪਿਤ' ਦਾ ਮਤਲਬ 'ਸ਼ਾਪਿਤ', ਇਹ ਸੰਯੋਗ ਪਿਛਲੇ ਜਨਮ ਦੇ ਕਰਮ ਕਰਜ਼ ਦਰਸਾਉਂਦਾ ਹੈ।",
        or:"ଶ୍ରାପିତ ଦୋଷ ଶନି ଓ ରାହୁ ଏକ ଭାବରେ ଥଲେ ଗଠନ ହୁଏ। 'ଶ୍ରାପିତ' ଅର୍ଥ 'ଶାପିତ', ଏହି ଯୋଗ ପୂର୍ବ ଜନ୍ମ ଦୋଷ ସୂଚିତ କରେ।",
      },
      remedyTitle: {
        en:'Shrapit Dosha Remedies',hi:'श्रापित दोष उपाय',te:'శ్రాపిత దోష పరిహారాలు',
        ta:'ஷ்ராபித தோஷ பரிகாரங்கள்',bn:'শ্রাপিত দোষ প্রতিকার',gu:'શ્રાપિત દોษ ઉपाय',
        mr:'श्रापित दोष उपाय',kn:'ಶ್ರಾಪಿತ ದೋಷ ಪರಿಹಾರಗಳು',ml:'ശ്രാപിത ദോഷ പ്രതിവിധികൾ',
        pa:'ਸ਼੍ਰਾਪਿਤ ਦੋਸ਼ ਉਪਾਅ',or:'ଶ୍ରାପିତ ଦୋଷ ଉପଚାର',
      },
      remedies: {
        en:['Perform Shrapit Dosha Nivaran Puja on Saturdays','Chant Shani Mantra 108 times on Saturdays','Donate black sesame seeds, mustard oil, and black cloth on Saturdays','Light a mustard oil lamp in Shani temple every Saturday','Chant Rahu Beej Mantra "Om Bhram Bhreem Bhraum Sah Rahave Namah" 108 times'],
        hi:['शनिवार को श्रापित दोष निवारण पूजा कराएँ','शनिवार को 108 बार शनि मंत्र का जाप करें','शनिवार को काले तिल, सरसों का तेल और काला कपड़ा दान करें','प्रत्येक शनिवार शनि मंदिर में सरसों के तेल का दीपक जलाएँ','राहु बीज मंत्र "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः" का 108 बार जाप करें'],
        te:['శనివారం శ్రాపిత దోష నివారణ పూజ చేయించండి','శనివారాలలో 108 సార్లు శని మంత్రాన్ని జపించండి','శనివారాలలో నల్ల నువ్వులు, ఆవనూనె మరియు నల్ల వస్త్రాలు దానం చేయండి','ప్రతి శనివారం శని ఆలయంలో ఆవనూనె దీపం వెలిగించండి','రాహు బీజ మంత్రం "ఓం భ్రాం భ్రీం భ్రౌం సః రాహవే నమః" ని 108 సార్లు జపించండి'],
        ta:['சனிக்கிழமைகளில் ஷ்ராபித தோஷ நிவாரண பூஜை செய்யுங்கள்','சனிக்கிழமைகளில் 108 முறை சனி மந்திரம் ஜபிக்கவும்','சனிக்கிழமைகளில் கருப்பு எள், கடுகு எண்ணெய் மற்றும் கருப்பு துணி தானம் செய்யுங்கள்','ஒவ்வொரு சனிக்கிழமையும் சனீஸ்வரன் கோவிலில் கடுகு எண்ணெய் விளக்கு ஏற்றுங்கள்','ராகு பீஜ மந்திரம் "ஓம் பிராம் பிரீம் பிரௌம் சஹ ராஹவே நமஹ" 108 முறை ஜபிக்கவும்'],
        bn:['শনিবারে শ্রাপিত দোষ নিবারণ পূজা করান','শনিবারে ১০৮ বার শনি মন্ত্র জপ করুন','শনিবারে কালো তিল, সর্ষের তেল ও কালো কাপড় দান করুন','প্রতি শনিবার শনি মন্দিরে সর্ষের তেলের প্রদীপ জ্বালান','রাহু বীজ মন্ত্র "ওম ভ্রাম ভ্রীম ভ্রৌম সঃ রাহবে নমঃ" ১০৮ বার জপ করুন'],
        gu:['शनिवारे श्रापित दोष निवारण पूजा करावो','शनिवारे शनि मंत्र १०२ वार जाप करो','शनिवारे काळा तिल, सरसवनुं तेल अने काळुं कपड़ुं दान करो','दर शनिवारे शनि मंदिरमां सरसवनुं तेलनो दीवो प्रगटावो','राहु बीज मंत्र “ओम भ्रां भ्रीं भ्रौं सः राहवे नमः” १०२ वार जाप करो'],
        mr:['शनिवारी श्रापित दोष निवारण पूजा करा','शनिवारी शनि मंत्र १०८ वेळा जपा','शनिवारी काळे तीळ, मोहरी तेल आणि काळे कापड दान करा','दर शनिवारी शनी मंदिरात मोहरी तेलाचा दिवा लावा','राहू बीज मंत्र "ओम भ्रां भ्रीं भ्रौं सः राहवे नमः" १०८ वेळा जपा'],
        kn:['ಶನಿವಾರ ಶ್ರಾಪಿತ ದೋಷ ನಿವಾರಣ ಪೂಜೆ ಮಾಡಿ','ಶನಿವಾರ 108 ಬಾರಿ ಶನಿ ಮಂತ್ರ ಜಪಿಸಿ','ಶನಿವಾರ ಕಪ್ಪು ಎಳ್ಳು, ಸಾಸಿವೆ ಎಣ್ಣೆ ಮತ್ತು ಕಪ್ಪು ಬಟ್ಟೆ ದಾನ ಮಾಡಿ','ಪ್ರತಿ ಶನಿವಾರ ಶನಿ ದೇವಾಲಯದಲ್ಲಿ ಸಾಸಿವೆ ಎಣ್ಣೆ ದೀಪ ಹಚ್ಚಿ','ರಾಹು ಬೀಜ ಮಂತ್ರ "ಓಂ ಭ್ರಾಂ ಭ್ರೀಂ ಭ್ರೌಂ ಸಃ ರಾಹವೇ ನಮಃ" 108 ಬಾರಿ ಜಪಿಸಿ'],
        ml:['ശനിയാഴ്ചകളിൽ ശ്രാപിത ദോഷ നിവാരണ പൂജ ചെയ്യുക','ശനിയാഴ്ചകളിൽ 108 തവണ ശനി മന്ത്രം ജപിക്കുക','ശനിയാഴ്ചകളിൽ കറുത്ത എള്ള്, കടുക് എണ്ണ, കറുത്ത തുണി ദാനം ചെയ്യുക','ഓരോ ശനിയാഴ്ചയും ശനി ക്ഷേത്രത്തിൽ കടുക് എണ്ണ വിളക്ക് കത്തിക്കുക','രാഹു ബീജ മന്ത്രം "ഓം ഭ്രാം ഭ്രീം ഭ്രൗം സഃ രാഹവേ നമഃ" 108 തവണ ജപിക്കുക'],
        pa:['ਸ਼ਨੀਵਾਰ ਸ਼੍ਰਾਪਿਤ ਦੋਸ਼ ਨਿਵਾਰਣ ਪੂਜਾ ਕਰਾਓ','ਸ਼ਨੀਵਾਰ 108 ਵਾਰ ਸ਼ਨੀ ਮੰਤਰ ਜਾਪੋ','ਸ਼ਨੀਵਾਰ ਕਾਲੀ ਤਿਲ, ਸਰੋਂ ਦਾ ਤੇਲ ਤੇ ਕਾਲਾ ਕੱਪੜਾ ਦਾਨ ਕਰੋ','ਹਰ ਸ਼ਨੀਵਾਰ ਸ਼ਨੀ ਮੰਦਰ ਵਿੱਚ ਸਰੋਂ ਦੇ ਤੇਲ ਦੀ ਦੀਵਾ ਜਗਾਓ','ਰਾਹੂ ਬੀਜ ਮੰਤਰ "ਓਮ ਭ੍ਰਾਮ ਭ੍ਰੀਮ ਭ੍ਰੌਮ ਸਹ ਰਾਹਵੇ ਨਮਹ" 108 ਵਾਰ ਜਾਪੋ'],
        or:['ଶନିବାର ଶ୍ରାପିତ ଦୋଷ ନିବାରଣ ପୂଜା କରନ୍ତୁ','ଶନିବାର ୧୦୮ ଥର ଶନି ମନ୍ତ୍ର ଜପ କରନ୍ତୁ','ଶନିବାର କଳା ତିଳ, ସୋରିଷ ତେଲ ଓ କଳା ବସ୍ତ୍ର ଦାନ କରନ୍ତୁ','ପ୍ରତି ଶନିବାର ଶନି ଆଲୟରେ ସୋରିଷ ତେଲ ଦୀପ ଜ୍ୱାଳନ୍ତୁ','ରାହୁ ବୀଜ ମନ୍ତ୍ର "ଓଁ ଭ୍ରାଂ ଭ୍ରୀଂ ଭ୍ରୌଂ ସଃ ରାହବେ ନମଃ" ୧୦୮ ଥର ଜପ କରନ୍ତୁ'],
      },
    },
  };

  function dMetaStr(slug, field, lang) {
    var d = DOSHA_I18N[slug];
    if (!d) return null;
    var f = d[field];
    if (!f) return null;
    if (Array.isArray(f)) return f;
    return f[lang] || f['en'] || null;
  }

  // ── i18n translations ─────────────────────────────────────────────────────
  var STRINGS = {
    en:{home:'Home',astrology:'Astrology',utilities:'Astrology Utilities',calcSuffix:' Calculator',backBtn:'← Back to Utilities',pageDesc:'Comprehensive dosha analysis based on your birth chart, using the Lahiri ayanamsha (Indian standard sidereal zodiac).',utilSub:'Choose a Vedic dosha calculator below to analyse your birth chart.',birthDetailsFor:'Birth Details for ',fieldName:'Name',fieldGender:'Gender',fieldDate:'Birth Date',fieldTime:'Birth Time',fieldCity:'Birth City',fieldLat:'Latitude',fieldLng:'Longitude',fieldTz:'Timezone',optional:'optional',genderMale:'♂ Male',genderFemale:'♀ Female',phName:'Enter Name',phCity:'e.g. Mumbai, New Delhi, Chennai…',phLatLng:'Auto-filled by city search',btnDetect:'📍 Detect',btnSearch:'🔍 Search',btnGet:'Get ',btnClear:'Clear',btnCalc:'Calculating…',loading:'Computing birth chart…',errCoords:'Search for a Birth City or enter Latitude & Longitude manually.',citySearching:'Searching…',cityNone:'No results. Try a different city name.',cityFail:'Search failed. Enter coordinates manually.',citySuccess:'Location set from city!',detectStatus:'Detecting location…',detectSuccess:'Location detected!',detectDenied:'Location access denied.',present:'Present',absent:'Absent',cancelled:'Cancelled',resultSuffix:' Result',chartHeading:'🪐 Birth Chart (D1)',nakshatraHeading:'⭐ Moon Nakshatra',aboutPrefix:'ℹ️ About ',remedyPrefix:'🙏 ',ayanamsha:'Ayanamsha (Lahiri): ',pada:'Pada: ',pCol:'Planet',sCol:'Sign (Rashi)',dCol:'Degree',gandaBadge:'Ganda Moola Nakshatra',gandaNote:'This is a junction nakshatra requiring special remedies.',notGanda:'Not a Ganda Moola nakshatra.',notGandaDesc:"No Ganda Moola Dosha from Moon's nakshatra position."},
    hi:{home:'होम',astrology:'ज्योतिष',utilities:'ज्योतिष उपकरण',calcSuffix:' कैलकुलेटर',backBtn:'← उपकरणों पर वापस',pageDesc:'लाहिरी अयनांश का उपयोग करके आपकी जन्म कुंडली के आधार पर व्यापक दोष विश्लेषण।',utilSub:'अपनी जन्म कुंडली का विश्लेषण करने के लिए नीचे कोई वैदिक दोष कैलकुलेटर चुनें।',birthDetailsFor:'जन्म विवरण — ',fieldName:'नाम',fieldGender:'लिंग',fieldDate:'जन्म तिथि',fieldTime:'जन्म समय',fieldCity:'जन्म शहर',fieldLat:'अक्षांश',fieldLng:'देशांतर',fieldTz:'समय क्षेत्र',optional:'वैकल्पिक',genderMale:'♂ पुरुष',genderFemale:'♀ महिला',phName:'नाम दर्ज करें',phCity:'जैसे मुंबई, नई दिल्ली, चेन्नई…',phLatLng:'शहर खोजने पर स्वतः भरेगा',btnDetect:'📍 पता लगाएं',btnSearch:'🔍 खोजें',btnGet:'जांचें — ',btnClear:'साफ़ करें',btnCalc:'गणना हो रही है…',loading:'जन्म कुंडली की गणना हो रही है…',errCoords:'जन्म शहर खोजें या अक्षांश और देशांतर दर्ज करें।',citySearching:'खोज हो रही है…',cityNone:'कोई परिणाम नहीं। दूसरा शहर आज़माएं।',cityFail:'खोज विफल। निर्देशांक स्वयं दर्ज करें।',citySuccess:'शहर से स्थान सेट हो गया!',detectStatus:'स्थान का पता लगाया जा रहा है…',detectSuccess:'स्थान मिल गया!',detectDenied:'स्थान की अनुमति अस्वीकृत।',present:'उपस्थित',absent:'अनुपस्थित',cancelled:'निरस्त',resultSuffix:' परिणाम',chartHeading:'🪐 जन्म कुंडली (D1)',nakshatraHeading:'⭐ चंद्र नक्षत्र',aboutPrefix:'ℹ️ के बारे में: ',remedyPrefix:'🙏 ',ayanamsha:'अयनांश (लाहिरी): ',pada:'पद: ',pCol:'ग्रह',sCol:'राशि',dCol:'अंश',gandaBadge:'गंड मूल नक्षत्र',gandaNote:'यह एक संधि नक्षत्र है जिसके लिए विशेष उपाय आवश्यक हैं।',notGanda:'गंड मूल नक्षत्र नहीं।',notGandaDesc:'चंद्रमा की नक्षत्र स्थिति से कोई गंड मूल दोष नहीं।'},
    te:{home:'హోమ్',astrology:'జ్యోతిష్యం',utilities:'జ్యోతిష్య సాధనాలు',calcSuffix:' కాలిక్యులేటర్',backBtn:'← సాధనాలకు తిరిగి',pageDesc:'లాహిరి అయనాంశం ఉపయోగించి మీ జన్మ కుండలి ఆధారంగా సమగ్ర దోష విశ్లేషణ.',utilSub:'మీ జన్మ కుండలి విశ్లేషించడానికి క్రింద వేదిక దోష కాలిక్యులేటర్ ఎంచుకోండి.',birthDetailsFor:'జన్మ వివరాలు — ',fieldName:'పేరు',fieldGender:'లింగం',fieldDate:'జన్మ తేదీ',fieldTime:'జన్మ సమయం',fieldCity:'జన్మ నగరం',fieldLat:'అక్షాంశం',fieldLng:'రేఖాంశం',fieldTz:'సమయ మండలం',optional:'ఐచ్ఛికం',genderMale:'♂ పురుషుడు',genderFemale:'♀ స్త్రీ',phName:'పేరు నమోదు చేయండి',phCity:'ఉదా. హైదరాబాద్, విజయవాడ, చెన్నై…',phLatLng:'నగరం వెతికితే స్వయంచాలకంగా నిండుతుంది',btnDetect:'📍 గుర్తించు',btnSearch:'🔍 వెతుకు',btnGet:'తనిఖీ — ',btnClear:'క్లియర్',btnCalc:'లెక్కిస్తోంది…',loading:'జన్మ కుండలి లెక్కిస్తోంది…',errCoords:'జన్మ నగరం వెతకండి లేదా అక్షాంశం & రేఖాంశం నమోదు చేయండి.',citySearching:'వెతుకుతోంది…',cityNone:'ఫలితాలు లేవు. వేరే నగరం ప్రయత్నించండి.',cityFail:'వెతుకు విఫలమైంది. నిర్దేశాంకాలు స్వయంగా నమోదు చేయండి.',citySuccess:'నగరం నుండి స్థానం సెట్ అయింది!',detectStatus:'స్థానాన్ని గుర్తిస్తోంది…',detectSuccess:'స్థానం గుర్తించబడింది!',detectDenied:'స్థాన అనుమతి నిరాకరించబడింది.',present:'ఉంది',absent:'లేదు',cancelled:'రద్దయింది',resultSuffix:' ఫలితం',chartHeading:'🪐 జన్మ కుండలి (D1)',nakshatraHeading:'⭐ చంద్ర నక్షత్రం',aboutPrefix:'ℹ️ గురించి: ',remedyPrefix:'🙏 ',ayanamsha:'అయనాంశం (లాహిరి): ',pada:'పాదం: ',pCol:'గ్రహం',sCol:'రాశి',dCol:'అంశం',gandaBadge:'గండ మూల నక్షత్రం',gandaNote:'ఇది ప్రత్యేక పరిహారాలు అవసరమయ్యే సంధి నక్షత్రం.',notGanda:'గండ మూల నక్షత్రం కాదు.',notGandaDesc:'చంద్రుడి నక్షత్ర స్థానం నుండి గండ మూల దోషం లేదు.'},
    ta:{home:'முகப்பு',astrology:'ஜோதிடம்',utilities:'ஜோதிட கருவிகள்',calcSuffix:' கால்குலேட்டர்',backBtn:'← கருவிகளுக்கு திரும்பு',pageDesc:'லாஹிரி அயனாம்சம் பயன்படுத்தி உங்கள் ஜாதகத்தின் அடிப்படையில் விரிவான தோஷ பகுப்பாய்வு.',utilSub:'உங்கள் ஜாதகத்தை பகுப்பாய்வு செய்ய கீழே ஒரு வேத தோஷ கால்குலேட்டரை தேர்ந்தெடுக்கவும்.',birthDetailsFor:'பிறப்பு விவரங்கள் — ',fieldName:'பெயர்',fieldGender:'பாலினம்',fieldDate:'பிறந்த தேதி',fieldTime:'பிறந்த நேரம்',fieldCity:'பிறந்த நகரம்',fieldLat:'அட்சரேகை',fieldLng:'தீர்க்கரேகை',fieldTz:'நேர மண்டலம்',optional:'விருப்பத்தேர்வு',genderMale:'♂ ஆண்',genderFemale:'♀ பெண்',phName:'பெயர் உள்ளிடவும்',phCity:'எ.கா. சென்னை, கோயம்புத்தூர், மதுரை…',phLatLng:'நகர தேடலில் தானாக நிரப்பப்படும்',btnDetect:'📍 கண்டறி',btnSearch:'🔍 தேடு',btnGet:'சரிபார் — ',btnClear:'அழி',btnCalc:'கணக்கிடுகிறது…',loading:'ஜாதகம் கணக்கிடுகிறது…',errCoords:'பிறந்த நகரத்தை தேடவும் அல்லது அட்சரேகை & தீர்க்கரேகை உள்ளிடவும்.',citySearching:'தேடுகிறது…',cityNone:'முடிவுகள் இல்லை. வேறு நகரம் முயற்சிக்கவும்.',cityFail:'தேடல் தோல்வி. ஆயங்களை கைமுறையாக உள்ளிடவும்.',citySuccess:'நகரத்திலிருந்து இடம் அமைக்கப்பட்டது!',detectStatus:'இடத்தை கண்டறிகிறது…',detectSuccess:'இடம் கண்டறியப்பட்டது!',detectDenied:'இட அனுமதி மறுக்கப்பட்டது.',present:'உள்ளது',absent:'இல்லை',cancelled:'ரத்தாகியது',resultSuffix:' முடிவு',chartHeading:'🪐 ஜாதகம் (D1)',nakshatraHeading:'⭐ சந்திர நட்சத்திரம்',aboutPrefix:'ℹ️ பற்றி: ',remedyPrefix:'🙏 ',ayanamsha:'அயனாம்சம் (லாஹிரி): ',pada:'பாதம்: ',pCol:'கிரகம்',sCol:'ராசி',dCol:'பாகை',gandaBadge:'கண்ட மூல நட்சத்திரம்',gandaNote:'இது சிறப்பு பரிகாரங்கள் தேவைப்படும் சந்தி நட்சத்திரம்.',notGanda:'கண்ட மூல நட்சத்திரம் அல்ல.',notGandaDesc:'சந்திரனின் நட்சத்திர நிலையிலிருந்து கண்ட மூல தோஷம் இல்லை.'},
    bn:{home:'হোম',astrology:'জ্যোতিষ',utilities:'জ্যোতিষ সরঞ্জাম',calcSuffix:' ক্যালকুলেটর',backBtn:'← সরঞ্জামে ফিরে যান',pageDesc:'লাহিরি অয়নাংশ ব্যবহার করে আপনার জন্ম কুণ্ডলীর ভিত্তিতে ব্যাপক দোষ বিশ্লেষণ।',utilSub:'আপনার জন্ম কুণ্ডলী বিশ্লেষণ করতে নিচে একটি বৈদিক দোষ ক্যালকুলেটর বেছে নিন।',birthDetailsFor:'জন্ম বিবরণ — ',fieldName:'নাম',fieldGender:'লিঙ্গ',fieldDate:'জন্ম তারিখ',fieldTime:'জন্ম সময়',fieldCity:'জন্ম শহর',fieldLat:'অক্ষাংশ',fieldLng:'দ্রাঘিমাংশ',fieldTz:'সময় অঞ্চল',optional:'ঐচ্ছিক',genderMale:'♂ পুরুষ',genderFemale:'♀ মহিলা',phName:'নাম লিখুন',phCity:'যেমন কলকাতা, ঢাকা, চট্টগ্রাম…',phLatLng:'শহর অনুসন্ধানে স্বয়ংক্রিয়ভাবে পূরণ হবে',btnDetect:'📍 সনাক্ত করুন',btnSearch:'🔍 খুঁজুন',btnGet:'পরীক্ষা — ',btnClear:'মুছুন',btnCalc:'গণনা হচ্ছে…',loading:'জন্ম কুণ্ডলী গণনা হচ্ছে…',errCoords:'জন্ম শহর খুঁজুন বা অক্ষাংশ ও দ্রাঘিমাংশ লিখুন।',citySearching:'খোঁজা হচ্ছে…',cityNone:'কোনো ফলাফল নেই। অন্য শহর চেষ্টা করুন।',cityFail:'অনুসন্ধান ব্যর্থ। স্থানাঙ্ক নিজে লিখুন।',citySuccess:'শহর থেকে অবস্থান সেট হয়েছে!',detectStatus:'অবস্থান সনাক্ত করা হচ্ছে…',detectSuccess:'অবস্থান সনাক্ত হয়েছে!',detectDenied:'অবস্থান অনুমতি প্রত্যাখ্যাত।',present:'বিদ্যমান',absent:'অনুপস্থিত',cancelled:'বাতিল',resultSuffix:' ফলাফল',chartHeading:'🪐 জন্ম কুণ্ডলী (D1)',nakshatraHeading:'⭐ চন্দ্র নক্ষত্র',aboutPrefix:'ℹ️ সম্পর্কে: ',remedyPrefix:'🙏 ',ayanamsha:'অয়নাংশ (লাহিরি): ',pada:'পদ: ',pCol:'গ্রহ',sCol:'রাশি',dCol:'অংশ',gandaBadge:'গণ্ড মূল নক্ষত্র',gandaNote:'এটি একটি সংযোগ নক্ষত্র যার জন্য বিশেষ প্রতিকার প্রয়োজন।',notGanda:'গণ্ড মূল নক্ষত্র নয়।',notGandaDesc:'চাঁদের নক্ষত্র অবস্থান থেকে কোনো গণ্ড মূল দোষ নেই।'},
    gu:{home:'હોમ',astrology:'જ્યોતિષ',utilities:'જ્યોતિષ સાધનો',calcSuffix:' કૅલ્ક્યૂલેટર',backBtn:'← સાધનો પર પાછા',pageDesc:'લાહિરી અયનાંશ વાપરીને તમારી જન્મ કુંડળીના આધારે વ્યાપક દોષ વિશ્લેષણ.',utilSub:'તમારી જન્મ કુંડળીનું વિશ્લેષણ કરવા માટે નીચે વૈદિક દોષ કૅલ્ક્યૂલેટર પસંદ કરો.',birthDetailsFor:'જન્મ વિગત — ',fieldName:'નામ',fieldGender:'જાતિ',fieldDate:'જન્મ તારીખ',fieldTime:'જન્મ સમય',fieldCity:'જન્મ શહેર',fieldLat:'અક્ષાંશ',fieldLng:'રેખાંશ',fieldTz:'સમય ઝોન',optional:'વૈકલ્પિક',genderMale:'♂ પુરુષ',genderFemale:'♀ સ્ત્રી',phName:'નામ દાખલ કરો',phCity:'દા.ત. અમદાવાદ, સુરત, વડોદરા…',phLatLng:'શહેર શોધ પર આપોઆપ ભરાશે',btnDetect:'📍 શોધો',btnSearch:'🔍 ખોજ',btnGet:'તપાસ — ',btnClear:'સાફ',btnCalc:'ગણતરી…',loading:'જન્મ કુંડળી ગણતરી…',errCoords:'જન્મ શહેર શોધો અથવા અક્ષાંશ અને રેખાંશ દાખલ કરો.',citySearching:'શોધ ચાલુ…',cityNone:'કોઈ પરિણામ નથી. બીજું શહેર અજમાવો.',cityFail:'શોધ નિષ્ફળ. નિર્દેશાંક જાતે દાખલ કરો.',citySuccess:'શહેરથી સ્થાન સેટ!',detectStatus:'સ્થાન શોધી રહ્યા છીએ…',detectSuccess:'સ્થાન મળ્યું!',detectDenied:'સ્થાન પ્રવેશ નકારાઈ.',present:'હાજર',absent:'ગેરહાજર',cancelled:'રદ',resultSuffix:' પરિણામ',chartHeading:'🪐 જન્મ કુંડળી (D1)',nakshatraHeading:'⭐ ચંદ્ર નક્ષત્ર',aboutPrefix:'ℹ️ વિશે: ',remedyPrefix:'🙏 ',ayanamsha:'અયનાંશ (લાહિરી): ',pada:'પદ: ',pCol:'ગ્રહ',sCol:'રાશિ',dCol:'અંશ',gandaBadge:'ગંડ મૂળ નક્ષત્ર',gandaNote:'આ એક સ્નેહ નક્ષત્ર છે જેને ખાસ ઉપાયની જરૂર છે.',notGanda:'ગંડ મૂળ નક્ષત્ર નથી.',notGandaDesc:'ચંદ્રની નક્ષત્ર સ્થિતિ પ્રમાણે ગંડ મૂળ દોષ નથી.'},
    mr:{home:'होम',astrology:'ज्योतिष',utilities:'ज्योतिष साधने',calcSuffix:' कॅल्क्युलेटर',backBtn:'← साधनांवर परत',pageDesc:'लाहिरी अयनांश वापरून तुमच्या जन्म कुंडलीच्या आधारे सखोल दोष विश्लेषण.',utilSub:'तुमच्या जन्म कुंडलीचे विश्लेषण करण्यासाठी खाली वैदिक दोष कॅल्क्युलेटर निवडा.',birthDetailsFor:'जन्म तपशील — ',fieldName:'नाव',fieldGender:'लिंग',fieldDate:'जन्म तारीख',fieldTime:'जन्म वेळ',fieldCity:'जन्म शहर',fieldLat:'अक्षांश',fieldLng:'रेखांश',fieldTz:'वेळ क्षेत्र',optional:'पर्यायी',genderMale:'♂ पुरुष',genderFemale:'♀ स्त्री',phName:'नाव प्रविष्ट करा',phCity:'उदा. पुणे, मुंबई, नागपूर…',phLatLng:'शहर शोधल्यावर आपोआप भरेल',btnDetect:'📍 शोधा',btnSearch:'🔍 शोध',btnGet:'तपासा — ',btnClear:'साफ करा',btnCalc:'गणना होत आहे…',loading:'जन्म कुंडली गणना होत आहे…',errCoords:'जन्म शहर शोधा किंवा अक्षांश आणि रेखांश प्रविष्ट करा.',citySearching:'शोधत आहे…',cityNone:'कोणते परिणाम नाहीत. वेगळे शहर प्रयत्न करा.',cityFail:'शोध अयशस्वी. निर्देशांक स्वतः प्रविष्ट करा.',citySuccess:'शहरातून स्थान सेट!',detectStatus:'स्थान शोधत आहे…',detectSuccess:'स्थान आढळले!',detectDenied:'स्थान परवानगी नाकारली.',present:'उपस्थित',absent:'अनुपस्थित',cancelled:'रद्द',resultSuffix:' निकाल',chartHeading:'🪐 जन्म कुंडली (D1)',nakshatraHeading:'⭐ चंद्र नक्षत्र',aboutPrefix:'ℹ️ बद्दल: ',remedyPrefix:'🙏 ',ayanamsha:'अयनांश (लाहिरी): ',pada:'पद: ',pCol:'ग्रह',sCol:'रास',dCol:'अंश',gandaBadge:'गंड मूल नक्षत्र',gandaNote:'हे एक संधी नक्षत्र आहे ज्यासाठी विशेष उपाय आवश्यक आहेत.',notGanda:'गंड मूल नक्षत्र नाही.',notGandaDesc:'चंद्राच्या नक्षत्र स्थितीनुसार गंड मूल दोष नाही.'},
    kn:{home:'ಮುಖಪುಟ',astrology:'ಜ್ಯೋತಿಷ',utilities:'ಜ್ಯೋತಿಷ ಸಾಧನಗಳು',calcSuffix:' ಕ್ಯಾಲ್ಕುಲೇಟರ್',backBtn:'← ಸಾಧನಗಳಿಗೆ ಹಿಂತಿರುಗಿ',pageDesc:'ಲಾಹಿರಿ ಅಯನಾಂಶ ಬಳಸಿ ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ ಆಧಾರದಲ್ಲಿ ಸಮಗ್ರ ದೋಷ ವಿಶ್ಲೇಷಣೆ.',utilSub:'ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ ವಿಶ್ಲೇಷಿಸಲು ಕೆಳಗೆ ವೈದಿಕ ದೋಷ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಆಯ್ಕೆ ಮಾಡಿ.',birthDetailsFor:'ಜನ್ಮ ವಿವರ — ',fieldName:'ಹೆಸರು',fieldGender:'ಲಿಂಗ',fieldDate:'ಜನ್ಮ ದಿನಾಂಕ',fieldTime:'ಜನ್ಮ ಸಮಯ',fieldCity:'ಜನ್ಮ ನಗರ',fieldLat:'ಅಕ್ಷಾಂಶ',fieldLng:'ರೇಖಾಂಶ',fieldTz:'ಸಮಯ ವಲಯ',optional:'ಐಚ್ಛಿಕ',genderMale:'♂ ಪುರುಷ',genderFemale:'♀ ಸ್ತ್ರೀ',phName:'ಹೆಸರು ನಮೂದಿಸಿ',phCity:'ಉದಾ. ಬೆಂಗಳೂರು, ಮೈಸೂರು, ಮಂಗಳೂರು…',phLatLng:'ನಗರ ಹುಡುಕಾಟದಲ್ಲಿ ಸ್ವಯಂ ತುಂಬುತ್ತದೆ',btnDetect:'📍 ಪತ್ತೆ ಮಾಡಿ',btnSearch:'🔍 ಹುಡುಕಿ',btnGet:'ಪರಿಶೀಲಿಸಿ — ',btnClear:'ಅಳಿಸಿ',btnCalc:'ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ…',loading:'ಜನ್ಮ ಕುಂಡಲಿ ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ…',errCoords:'ಜನ್ಮ ನಗರ ಹುಡುಕಿ ಅಥವಾ ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ನಮೂದಿಸಿ.',citySearching:'ಹುಡುಕಲಾಗುತ್ತಿದೆ…',cityNone:'ಫಲಿತಾಂಶಗಳಿಲ್ಲ. ಬೇರೆ ನಗರ ಪ್ರಯತ್ನಿಸಿ.',cityFail:'ಹುಡುಕಾಟ ವಿಫಲ. ನಿರ್ದೇಶಾಂಕ ನೀವೇ ನಮೂದಿಸಿ.',citySuccess:'ನಗರದಿಂದ ಸ್ಥಳ ಸೆಟ್!',detectStatus:'ಸ್ಥಳ ಪತ್ತೆ ಮಾಡಲಾಗುತ್ತಿದೆ…',detectSuccess:'ಸ್ಥಳ ಪತ್ತೆಯಾಯಿತು!',detectDenied:'ಸ್ಥಳ ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ.',present:'ಇದೆ',absent:'ಇಲ್ಲ',cancelled:'ರದ್ದು',resultSuffix:' ಫಲಿತಾಂಶ',chartHeading:'🪐 ಜನ್ಮ ಕುಂಡಲಿ (D1)',nakshatraHeading:'⭐ ಚಂದ್ರ ನಕ್ಷತ್ರ',aboutPrefix:'ℹ️ ಬಗ್ಗೆ: ',remedyPrefix:'🙏 ',ayanamsha:'ಅಯನಾಂಶ (ಲಾಹಿರಿ): ',pada:'ಪಾದ: ',pCol:'ಗ್ರಹ',sCol:'ರಾಶಿ',dCol:'ಅಂಶ',gandaBadge:'ಗಂಡ ಮೂಲ ನಕ್ಷತ್ರ',gandaNote:'ಇದು ವಿಶೇಷ ಪರಿಹಾರ ಅಗತ್ಯವಿರುವ ಸಂಧಿ ನಕ್ಷತ್ರ.',notGanda:'ಗಂಡ ಮೂಲ ನಕ್ಷತ್ರವಲ್ಲ.',notGandaDesc:'ಚಂದ್ರನ ನಕ್ಷತ್ರ ಸ್ಥಾನದಿಂದ ಗಂಡ ಮೂಲ ದೋಷವಿಲ್ಲ.'},
    ml:{home:'ഹോം',astrology:'ജ്യോതിഷം',utilities:'ജ്യോതിഷ ഉപകരണങ്ങൾ',calcSuffix:' കാൽക്കുലേറ്റർ',backBtn:'← ഉപകരണങ്ങളിലേക്ക് മടങ്ങുക',pageDesc:'ലാഹിരി അയനാംശം ഉപയോഗിച്ച് നിങ്ങളുടെ ജനന കുണ്ഡലിയുടെ അടിസ്ഥാനത്തിൽ സമഗ്ര ദോഷ വിശകലനം.',utilSub:'നിങ്ങളുടെ ജനന കുണ്ഡലി വിശകലനം ചെയ്യാൻ ചുവടെ ഒരു വൈദിക ദോഷ കാൽക്കുലേറ്റർ തിരഞ്ഞെടുക്കുക.',birthDetailsFor:'ജനന വിവരങ്ങൾ — ',fieldName:'പേര്',fieldGender:'ലിംഗം',fieldDate:'ജനനത്തീയതി',fieldTime:'ജനന സമയം',fieldCity:'ജനന നഗരം',fieldLat:'അക്ഷാംശം',fieldLng:'രേഖാംശം',fieldTz:'സമയ മേഖല',optional:'ഐഛ്ഛിക',genderMale:'♂ പുരുഷൻ',genderFemale:'♀ സ്ത്രീ',phName:'പേര് നൽകുക',phCity:'ഉദാ. തിരുവനന്തപുരം, കൊച്ചി, കോഴിക്കോട്…',phLatLng:'നഗര തിരയലിൽ സ്വയം നിറയും',btnDetect:'📍 കണ്ടെത്തുക',btnSearch:'🔍 തിരയുക',btnGet:'പരിശോധിക്കുക — ',btnClear:'മായ്ക്കുക',btnCalc:'കണക്കാക്കുന്നു…',loading:'ജനന കുണ്ഡലി കണക്കാക്കുന്നു…',errCoords:'ഒരു ജനന നഗരം തിരയുക അല്ലെങ്കിൽ അക്ഷാംശവും രേഖാംശവും നൽകുക.',citySearching:'തിരയുന്നു…',cityNone:'ഫലങ്ങളൊന്നുമില്ല. മറ്റൊരു നഗരം ശ്രമിക്കൂ.',cityFail:'തിരയൽ പരാജയപ്പെട്ടു. നിർദ്ദേശാംകങ്ങൾ സ്വയം നൽകുക.',citySuccess:'നഗരത്തിൽ നിന്ന് സ്ഥലം സജ്ജമാക്കി!',detectStatus:'സ്ഥലം കണ്ടെത്തുന്നു…',detectSuccess:'സ്ഥലം കണ്ടെത്തി!',detectDenied:'സ്ഥലം ആക്സസ് നിഷേധിക്കപ്പെട്ടു.',present:'ഉണ്ട്',absent:'ഇല്ല',cancelled:'റദ്ദ്',resultSuffix:' ഫലം',chartHeading:'🪐 ജനന കുണ്ഡലി (D1)',nakshatraHeading:'⭐ ചന്ദ്ര നക്ഷത്രം',aboutPrefix:'ℹ️ കുറിച്ച്: ',remedyPrefix:'🙏 ',ayanamsha:'അയനാംശം (ലാഹിരി): ',pada:'പാദം: ',pCol:'ഗ്രഹം',sCol:'രാശി',dCol:'അംശം',gandaBadge:'ഗണ്ഡ മൂല നക്ഷത്രം',gandaNote:'ഇത് പ്രത്യേക പ്രതിവിധികൾ ആവശ്യമുള്ള ഒരു സന്ധി നക്ഷത്രമാണ്.',notGanda:'ഗണ്ഡ മൂല നക്ഷത്രമല്ല.',notGandaDesc:'ചന്ദ്രന്റെ നക്ഷത്ര സ്ഥാനത്തിൽ നിന്ന് ഗണ്ഡ മൂല ദോഷമില്ല.'},
    pa:{home:'ਹੋਮ',astrology:'ਜੋਤਿਸ਼',utilities:'ਜੋਤਿਸ਼ ਸੰਦ',calcSuffix:' ਕੈਲਕੁਲੇਟਰ',backBtn:'← ਸੰਦਾਂ ਤੇ ਵਾਪਸ',pageDesc:'ਲਾਹਿਰੀ ਅਯਨਾਂਸ਼ ਵਰਤ ਕੇ ਤੁਹਾਡੀ ਜਨਮ ਕੁੰਡਲੀ ਦੇ ਆਧਾਰ ਤੇ ਵਿਆਪਕ ਦੋਸ਼ ਵਿਸ਼ਲੇਸ਼ਣ।',utilSub:'ਆਪਣੀ ਜਨਮ ਕੁੰਡਲੀ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰਨ ਲਈ ਹੇਠਾਂ ਵੈਦਿਕ ਦੋਸ਼ ਕੈਲਕੁਲੇਟਰ ਚੁਣੋ।',birthDetailsFor:'ਜਨਮ ਵੇਰਵੇ — ',fieldName:'ਨਾਮ',fieldGender:'ਲਿੰਗ',fieldDate:'ਜਨਮ ਮਿਤੀ',fieldTime:'ਜਨਮ ਸਮਾਂ',fieldCity:'ਜਨਮ ਸ਼ਹਿਰ',fieldLat:'ਅਕਸ਼ਾਂਸ਼',fieldLng:'ਦੇਸ਼ਾਂਤਰ',fieldTz:'ਸਮਾਂ ਜ਼ੋਨ',optional:'ਵਿਕਲਪਿਕ',genderMale:'♂ ਪੁਰਸ਼',genderFemale:'♀ ਇਸਤਰੀ',phName:'ਨਾਮ ਦਰਜ਼ ਕਰੋ',phCity:'ਜਿਵੇਂ ਅੰਮ੍ਰਿਤਸਰ, ਲੁਧਿਆਣਾ, ਚੰਡੀਗੜ੍ਹ…',phLatLng:'ਸ਼ਹਿਰ ਖੋਜ ਨਾਲ ਆਪਣੇ ਆਪ ਭਰੇਗਾ',btnDetect:'📍 ਪਤਾ ਲਗਾਓ',btnSearch:'🔍 ਖੋਜੋ',btnGet:'ਜਾਂਚ — ',btnClear:'ਸਾਫ਼ ਕਰੋ',btnCalc:'ਗਣਨਾ ਹੋ ਰਹੀ ਹੈ…',loading:'ਜਨਮ ਕੁੰਡਲੀ ਗਣਨਾ…',errCoords:'ਜਨਮ ਸ਼ਹਿਰ ਖੋਜੋ ਜਾਂ ਅਕਸ਼ਾਂਸ਼ ਅਤੇ ਦੇਸ਼ਾਂਤਰ ਦਰਜ਼ ਕਰੋ।',citySearching:'ਖੋਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…',cityNone:'ਕੋਈ ਨਤੀਜਾ ਨਹੀਂ। ਹੋਰ ਸ਼ਹਿਰ ਅਜ਼ਮਾਓ।',cityFail:'ਖੋਜ ਅਸਫਲ। ਨਿਰਦੇਸ਼ਾਂਕ ਖੁਦ ਦਰਜ਼ ਕਰੋ.',citySuccess:'ਸ਼ਹਿਰ ਤੋਂ ਸਥਾਨ ਸੈੱਟ!',detectStatus:'ਸਥਾਨ ਪਤਾ ਲਗਾਇਆ ਜਾ ਰਿਹਾ ਹੈ…',detectSuccess:'ਸਥਾਨ ਮਿਲਿਆ!',detectDenied:'ਸਥਾਨ ਪਹੁੰਚ ਅਸਵੀਕਾਰ।',present:'ਮੌਜੂਦ',absent:'ਗੈਰਹਾਜ਼ਰ',cancelled:'ਰੱਦ',resultSuffix:' ਨਤੀਜਾ',chartHeading:'🪐 ਜਨਮ ਕੁੰਡਲੀ (D1)',nakshatraHeading:'⭐ ਚੰਦਰ ਨਕਸ਼ਤਰ',aboutPrefix:'ℹ️ ਬਾਰੇ: ',remedyPrefix:'🙏 ',ayanamsha:'ਅਯਨਾਂਸ਼ (ਲਾਹਿਰੀ): ',pada:'ਪਦ: ',pCol:'ਗ੍ਰਹਿ',sCol:'ਰਾਸ਼ੀ',dCol:'ਅੰਸ਼',gandaBadge:'ਗੰਡ ਮੂਲ ਨਕਸ਼ਤਰ',gandaNote:'ਇਹ ਇੱਕ ਸੰਧੀ ਨਕਸ਼ਤਰ ਹੈ ਜਿਸ ਲਈ ਵਿਸ਼ੇਸ਼ ਉਪਾਅ ਦੀ ਲੋੜ ਹੈ।',notGanda:'ਗੰਡ ਮੂਲ ਨਕਸ਼ਤਰ ਨਹੀਂ।',notGandaDesc:'ਚੰਦਰਮੇ ਦੀ ਨਕਸ਼ਤਰ ਸਥਿਤੀ ਤੋਂ ਕੋਈ ਗੰਡ ਮੂਲ ਦੋਸ਼ ਨਹੀਂ।'},
    or:{home:'ହୋମ',astrology:'ଜ୍ୟୋତିଷ',utilities:'ଜ୍ୟୋତିଷ ଉପକରଣ',calcSuffix:' କ୍ୟାଲ୍‌କ୍ୟୁଲେଟର',backBtn:'← ଉପକରଣଗୁଡ଼ିକକୁ ଫେରନ୍ତୁ',pageDesc:'ଲାହିରୀ ଅୟନାଂଶ ବ୍ୟବହାର କରି ଆପଣଙ୍କ ଜନ୍ମ କୁଣ୍ଡଳୀ ଆଧାରରେ ବ୍ୟାପକ ଦୋଷ ବିଶ୍ଲେଷଣ।',utilSub:'ଆପଣଙ୍କ ଜନ୍ମ କୁଣ୍ଡଳୀ ବିଶ୍ଲେଷଣ କରିବାକୁ ନୀଚେ ବୈଦିକ ଦୋଷ କ୍ୟାଲ୍‌କ୍ୟୁଲେଟର ବାଛନ୍ତୁ।',birthDetailsFor:'ଜନ୍ମ ବିବରଣ — ',fieldName:'ନାମ',fieldGender:'ଲିଙ୍ଗ',fieldDate:'ଜନ୍ମ ତାରିଖ',fieldTime:'ଜନ୍ମ ସମୟ',fieldCity:'ଜନ୍ମ ସ୍ଥାନ',fieldLat:'ଅକ୍ଷାଂଶ',fieldLng:'ଦ୍ରାଘିମାଂଶ',fieldTz:'ସମୟ ଜୋନ',optional:'ଐଚ୍ଛିକ',genderMale:'♂ ପୁରୁଷ',genderFemale:'♀ ମହିଳା',phName:'ନାମ ଲେଖନ୍ତୁ',phCity:'ଯଥା ଭୁବନେଶ୍ୱର, କଟକ, ପୁରୀ…',phLatLng:'ସ୍ଥାନ ଖୋଜଲେ ସ୍ୱୟଂ ଭରିଯିବ',btnDetect:'📍 ଚିହ୍ନଟ',btnSearch:'🔍 ଖୋଜ',btnGet:'ଯାଞ୍ଚ — ',btnClear:'ଖାଲି କରନ୍ତୁ',btnCalc:'ଗଣନା ହେଉଛି…',loading:'ଜନ୍ମ କୁଣ୍ଡଳୀ ଗଣନା ହେଉଛି…',errCoords:'ଜନ୍ମ ସ୍ଥାନ ଖୋଜନ୍ତୁ ବା ଅକ୍ଷାଂଶ ଏବଂ ଦ୍ରାଘିମାଂଶ ଲେଖନ୍ତୁ।',citySearching:'ଖୋଜୁଛି…',cityNone:'କୌଣସି ଫଳ ନାହିଁ। ଅନ୍ୟ ସ୍ଥାନ ଚେଷ୍ଟା କରନ୍ତୁ।',cityFail:'ଖୋଜ ବିଫଳ। ନିର୍ଦ୍ଦେଶାଂଶ ନିଜେ ଲେଖନ୍ତୁ।',citySuccess:'ସ୍ଥାନ ସ୍ଥିର ହୋଇଛି!',detectStatus:'ସ୍ଥାନ ଚିହ୍ନଟ ହେଉଛି…',detectSuccess:'ସ୍ଥାନ ଚିହ୍ନଟ ହୋଇଛି!',detectDenied:'ସ୍ଥାନ ଅନୁମତି ଅସ୍ୱୀକୃତ।',present:'ଉପସ୍ଥିତ',absent:'ଅନୁପସ୍ଥିତ',cancelled:'ବାତିଲ',resultSuffix:' ଫଳ',chartHeading:'🪐 ଜନ୍ମ କୁଣ୍ଡଳୀ (D1)',nakshatraHeading:'⭐ ଚନ୍ଦ୍ର ନକ୍ଷତ୍ର',aboutPrefix:'ℹ️ ବିଷୟରେ: ',remedyPrefix:'🙏 ',ayanamsha:'ଅୟନାଂଶ (ଲାହିରୀ): ',pada:'ପଦ: ',pCol:'ଗ୍ରହ',sCol:'ରାଶି',dCol:'ଅଂଶ',gandaBadge:'ଗଣ୍ଡ ମୂଳ ନକ୍ଷତ୍ର',gandaNote:'ଏହା ଏକ ସଂଧି ନକ୍ଷତ୍ର ଯାହା ବିଶେଷ ଉପଚାର ଆବଶ୍ୟକ କରେ।',notGanda:'ଗଣ୍ଡ ମୂଳ ନକ୍ଷତ୍ର ନୁହଁ।',notGandaDesc:'ଚନ୍ଦ୍ରର ନକ୍ଷତ୍ର ସ୍ଥିତିରୁ ଗଣ୍ଡ ମୂଳ ଦୋଷ ନାହିଁ।'},
  };
  function t(lang, key) {
    var s = STRINGS[lang] || STRINGS['en'];
    var v = s && s[key] !== undefined ? s[key] : undefined;
    if (v === undefined) v = (STRINGS['en'] || {})[key];
    return v !== undefined ? v : key;
  }

  // ── Calc-result i18n (gemstone & rudraksha labels) ────────────────────────
  var CALC_STRINGS = {
    gemResult:      {en:'Gemstone Result',hi:'रत्न परिणाम',te:'రత్న ఫలితం',ta:'இரத்தினக் கல் முடிவு',bn:'রত্নপাথর ফলাফল',gu:'રત્ન પરિણામ',mr:'रत्न निकाल',kn:'ರತ್ನ ಫಲಿತಾಂಶ',ml:'രത്നക്കല്ല് ഫലം',pa:'ਰਤਨ ਨਤੀਜਾ',or:'ରତ୍ନ ଫଳ'},
    gemLifeStone:   {en:'Life Stone',hi:'आयु रत्न',te:'జీవన రత్నం',ta:'ஆயுள் கல்',bn:'জীবন পাথর',gu:'જીવન રત્ન',mr:'आयुष्य रत्न',kn:'ಜೀವನ ರತ್ನ',ml:'ജീവൻ കല്ല്',pa:'ਜੀਵਨ ਰਤਨ',or:'ଜୀବନ ରତ୍ନ'},
    gemBeneficStone:{en:'Benefic Stone',hi:'शुभ रत्न',te:'శుభ రత్నం',ta:'நன்மை கல்',bn:'শুভ পাথর',gu:'શુભ રત્ન',mr:'शुभ रत्न',kn:'ಶುಭ ರತ್ನ',ml:'ശുഭ കല്ല്',pa:'ਸ਼ੁਭ ਰਤਨ',or:'ଶୁଭ ରତ୍ନ'},
    gemLuckyStone:  {en:'Lucky Stone',hi:'भाग्य रत्न',te:'అదృష్ట రత్నం',ta:'அதிர்ஷ்ட கல்',bn:'ভাগ্য পাথর',gu:'ભાગ્ય રત્ન',mr:'भाग्य रत्न',kn:'ಭಾಗ್ಯ ರತ್ನ',ml:'ഭാഗ്യ കല്ല്',pa:'ਕਿਸਮਤ ਰਤਨ',or:'ଭାଗ୍ୟ ରତ୍ନ'},
    gemBirthdate:   {en:'Birthdate',hi:'जन्म तिथि',te:'జన్మ తేదీ',ta:'பிறந்த தேதி',bn:'জন্ম তারিখ',gu:'જન્મ તારીખ',mr:'जन्म तारीख',kn:'ಜನ್ಮ ದಿನಾಂಕ',ml:'ജനനത്തീയതി',pa:'ਜਨਮ ਤਾਰੀਖ',or:'ଜନ୍ମ ତାରିଖ'},
    gemTime:        {en:'Time',hi:'समय',te:'సమయం',ta:'நேரம்',bn:'সময়',gu:'સમય',mr:'वेळ',kn:'ಸಮಯ',ml:'സമയം',pa:'ਸਮਾਂ',or:'ସମୟ'},
    gemTableName:   {en:'Name',hi:'नाम',te:'పేరు',ta:'பெயர்',bn:'নাম',gu:'નામ',mr:'नाव',kn:'ಹೆಸರು',ml:'പേര്',pa:'ਨਾਮ',or:'ନାମ'},
    gemTableSub:    {en:'Substitute Gem',hi:'वैकल्पिक रत्न',te:'ప్రత్యామ్నాయ రత్నం',ta:'மாற்று கல்',bn:'বিকল্প পাথর',gu:'વૈકલ્પિક રત્ન',mr:'पर्यायी रत्न',kn:'ಪರ್ಯಾಯ ರತ್ನ',ml:'ബദൽ കല്ല്',pa:'ਬਦਲਵੀਂ ਰਤਨ',or:'ବିକଳ୍ପ ରତ୍ନ'},
    gemTableWear:   {en:'Wear',hi:'पहनें',te:'ధరించండి',ta:'அணிவிடம்',bn:'পরুন',gu:'પહેરો',mr:'घाला',kn:'ಧರಿಸಿ',ml:'ധരിക്കുക',pa:'ਪਹਿਨੋ',or:'ପିନ୍ଧ'},
    gemTableWeight: {en:'Weight',hi:'वजन',te:'బరువు',ta:'எடை',bn:'ওজন',gu:'વજન',mr:'वजन',kn:'ತೂಕ',ml:'ഭാരം',pa:'ਵਜ਼ਨ',or:'ଓଜନ'},
    gemTableMetal:  {en:'Wear Metal',hi:'धातु',te:'లోహం',ta:'உலோகம்',bn:'ধাতু',gu:'ધાતુ',mr:'धातू',kn:'ಲೋಹ',ml:'ലോഹം',pa:'ਧਾਤੂ',or:'ଧାତୁ'},
    gemTableDay:    {en:'Wear Day',hi:'पहनने का दिन',te:'ధరించే రోజు',ta:'அணியும் நாள்',bn:'পরার দিন',gu:'પહેરવાનો દિવસ',mr:'घालण्याचा दिवस',kn:'ಧರಿಸುವ ದಿನ',ml:'ധരിക്കുന്ന ദിവസം',pa:'ਪਹਿਨਣ ਦਾ ਦਿਨ',or:'ପିନ୍ଧିବା ଦିନ'},
    gemTableDeity:  {en:'Deity',hi:'देवता',te:'దేవత',ta:'தெய்வம்',bn:'দেবতা',gu:'દેવ',mr:'देवता',kn:'ದೇವತೆ',ml:'ദേവൻ',pa:'ਦੇਵਤਾ',or:'ଦେବତା'},
    gemTableMantra: {en:'Mantra',hi:'मंत्र',te:'మంత్రం',ta:'மந்திரம்',bn:'মন্ত্র',gu:'મંત્ર',mr:'मंत्र',kn:'ಮಂತ್ರ',ml:'മന്ത്രം',pa:'ਮੰਤਰ',or:'ମନ୍ତ୍ର'},
    gemTableProcess:{en:'Wear Process',hi:'धारण विधि',te:'ధరించే విధానం',ta:'அணியும் முறை',bn:'পরার প্রক্রিয়া',gu:'ધારણ પ્રક્રિયા',mr:'धारण प्रक्रिया',kn:'ಧರಿಸುವ ವಿಧಾನ',ml:'ധരിക്കൽ പ്രക്രിയ',pa:'ਪਹਿਨਣ ਦੀ ਪ੍ਰਕਿਰਿਆ',or:'ଧାରଣ ପ୍ରକ୍ରିୟା'},
    gemNote:        {en:'Always energize your gemstone with proper mantras before wearing. Consult a Vedic astrologer for personalized guidance.',hi:'रत्न धारण करने से पहले उचित मंत्रों से सक्रिय करें। व्यक्तिगत मार्गदर्शन के लिए वैदिक ज्योतिषी से परामर्श लें।',te:'ధరించే ముందు తగిన మంత్రాలతో రత్నాన్ని శక్తివంతం చేయండి. వ్యక్తిగత మార్గదర్శకత్వానికి వైదిక జ్యోతిష్కుడిని సంప్రదించండి.',ta:'அணிவதற்கு முன் தகுந்த மந்திரங்களால் ரத்தினத்தை சக்திப்படுத்துங்கள். தனிப்பட்ட வழிகாட்டலுக்கு வேத ஜோதிடரை அணுகவும்.',bn:'পরার আগে সঠিক মন্ত্র দিয়ে রত্নপাথর সক্রিয় করুন। ব্যক্তিগত নির্দেশনার জন্য বৈদিক জ্যোতিষীর পরামর্শ নিন।',gu:'ધારણ કરતા પહેલા યોগ્ય મંત્રો વડે રત્ન સક્રિય કરો. વ્યક્તિગત માર્ગદર્શન માટે વૈદિક જ્યોતિષી સાથે પરામર્શ કરો.',mr:'घालण्यापूर्वी योग्य मंत्रांनी रत्न सक्रिय करा. वैयक्तिक मार्गदर्शनासाठी वैदिक ज्योतिषाचा सल्ला घ्या.',kn:'ಧರಿಸುವ ಮೊದಲು ಸೂಕ್ತ ಮಂತ್ರಗಳಿಂದ ರತ್ನವನ್ನು ಶಕ್ತಿಗೊಳಿಸಿ. ವೈಯಕ್ತಿಕ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ವೈದಿಕ ಜ್ಯೋತಿಷಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',ml:'ധരിക്കുന്നതിന് മുമ്പ് ശരിയായ മന്ത്രങ്ങൾ ഉപയോഗിച്ച് രത്നം ഊർജ്ജം നൽകുക. വ്യക്തിഗത മാർഗ്ഗനിർദ്ദേശത്തിനായി ഒരു വൈദിക ജ്യോതിഷ്യനെ സമീപിക്കുക.',pa:'ਧਾਰਨ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਉਚਿਤ ਮੰਤਰਾਂ ਨਾਲ ਰਤਨ ਸਰਗਰਮ ਕਰੋ। ਵਿਅਕਤੀਗਤ ਮਾਰਗਦਰਸ਼ਨ ਲਈ ਵੈਦਿਕ ਜੋਤਸ਼ੀ ਨਾਲ ਸਲਾਹ ਕਰੋ।',or:'ଧାରଣ କରିବା ପୂର୍ବରୁ ଉଚିତ ମନ୍ତ୍ର ଦ୍ୱାରା ରତ୍ନ ସକ୍ରିୟ କରନ୍ତୁ। ବ୍ୟକ୍ତିଗତ ମାର୍ଗଦର୍ଶନ ପାଇଁ ଜ୍ଞାନୀ ବୈଦିକ ଜ୍ୟୋତିଷୀଙ୍କ ସହ ପରାମର୍ଶ କରନ୍ତୁ।'},
    rudraResult:    {en:'Rudraksha Result',hi:'रुद्राक्ष परिणाम',te:'రుద్రాక్ష ఫలితం',ta:'ருத்திராட்சம் முடிவு',bn:'রুদ্রাক্ষ ফলাফল',gu:'રુદ્રાક્ષ પરિણામ',mr:'रुद्राक्ष निकाल',kn:'ರುದ್ರಾಕ್ಷ ಫಲಿತಾಂಶ',ml:'രുദ്രാക്ഷ ഫലം',pa:'ਰੁਦਰਾਕਸ਼ ਨਤੀਜਾ',or:'ରୁଦ୍ରାକ୍ଷ ଫଳ'},
    rudraPrimary:   {en:'Primary (Lagna)',hi:'प्राथमिक (लग्न)',te:'ప్రాథమిక (లగ్న)',ta:'முதன்மை (லக்னம்)',bn:'প্রাথমিক (লগ্ন)',gu:'પ્રાથમિક (લગ્ન)',mr:'प्राथमिक (लग्न)',kn:'ಪ್ರಾಥಮಿಕ (ಲಗ್ನ)',ml:'പ്രാഥമിക (ലഗ്നം)',pa:'ਪ੍ਰਾਥਮਿਕ (ਲਗਨ)',or:'ପ୍ରାଥମିକ (ଲଗ୍ନ)'},
    rudraMoon:      {en:'Moon Sign',hi:'चंद्र राशि',te:'చంద్ర రాశి',ta:'சந்திர ராசி',bn:'চন্দ্র রাশি',gu:'ચંદ્ર રાશિ',mr:'चंद्र राशी',kn:'ಚಂದ್ರ ರಾಶಿ',ml:'ചന്ദ്ര രാശി',pa:'ਚੰਦਰਮਾ ਰਾਸ਼ੀ',or:'ଚନ୍ଦ୍ର ରାଶି'},
    rudraSun:       {en:'Sun Sign',hi:'सूर्य राशि',te:'సూర్య రాశి',ta:'சூரிய ராசி',bn:'সূর্য রাশি',gu:'સૂર્ય રાશિ',mr:'सूर्य राशी',kn:'ಸೂರ್ಯ ರಾಶಿ',ml:'സൂര്യ രാശി',pa:'ਸੂਰਜ ਰਾਸ਼ੀ',or:'ସୂର୍ଯ୍ୟ ରାଶି'},
    rudraTableMukhi:{en:'Mukhi',hi:'मुखी',te:'ముఖి',ta:'முகி',bn:'মুখী',gu:'મુખી',mr:'मुखी',kn:'ಮುಖಿ',ml:'മുഖി',pa:'ਮੁਖੀ',or:'ମୁଖୀ'},
    rudraTableDeity:{en:'Ruling Deity',hi:'अधिष्ठात्री देवता',te:'అధిష్ఠాన దేవత',ta:'ஆளும் தெய்வம்',bn:'অধিষ্ঠাত্রী দেবতা',gu:'અધ્યક્ષ દેવ',mr:'अधिष्ठात्री देवता',kn:'ಅಧಿಷ್ಠಾನ ದೇವತೆ',ml:'ഭരണ ദേവൻ',pa:'ਅਧਿਸ਼ਠਾਤਰੀ ਦੇਵਤਾ',or:'ଅଧ୍ୟକ୍ଷ ଦେବତା'},
    rudraTableBenefit:{en:'Benefits',hi:'लाभ',te:'లాభాలు',ta:'நன்மைகள்',bn:'উপকার',gu:'ફાયદા',mr:'फायदे',kn:'ಲಾಭಗಳು',ml:'ഗുണങ്ങൾ',pa:'ਫਾਇਦੇ',or:'ଲାଭ'},
    rudraNote:      {en:'Always energize Rudraksha beads with proper mantras before wearing. Consult a Vedic astrologer for personalized guidance.',hi:'रुद्राक्ष धारण करने से पहले उचित मंत्रों से सक्रिय करें। व्यक्तिगत मार्गदर्शन के लिए वैदिक ज्योतिषी से परामर्श लें।',te:'రుద్రాక్ష ధరించే ముందు తగిన మంత్రాలతో శక్తివంతం చేయండి. వ్యక్తిగత మార్గదర్శకత్వానికి వైదిక జ్యోతిష్కుడిని సంప్రదించండి.',ta:'அணிவதற்கு முன் தகுந்த மந்திரங்களால் ருத்திராட்சத்தை சக்திப்படுத்துங்கள். தனிப்பட்ட வழிகாட்டலுக்கு வேத ஜோதிடரை அணுகவும்.',bn:'পরার আগে সঠিক মন্ত্র দিয়ে রুদ্রাক্ষ সক্রিয় করুন। ব্যক্তিগত নির্দেশনার জন্য বৈদিক জ্যোতিষীর পরামর্শ নিন।',gu:'ધારણ કરતા પહેલા યોગ્ય મંત્રો વડે રુદ્રાક્ષ સક્રિય કરો. વ્યક્તિગત માર્ગદર્શન માટે વૈદિક જ્યોતિષી સાથે પરામર્શ કરો.',mr:'घालण्यापूर्वी योग्य मंत्रांनी रुद्राक्ष सक्रिय करा. वैयक्तिक मार्गदर्शनासाठी वैदिक ज्योतिषाचा सल्ला घ्या.',kn:'ಧರಿಸುವ ಮೊದಲು ಸೂಕ್ತ ಮಂತ್ರಗಳಿಂದ ರುದ್ರಾಕ್ಷ ಶಕ್ತಿಗೊಳಿಸಿ. ವೈಯಕ್ತಿಕ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ವೈದಿಕ ಜ್ಯೋತಿಷಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',ml:'ധരിക്കുന്നതിന് മുമ്പ് ശരിയായ മന്ത്രങ്ങൾ ഉപയോഗിച്ച് രുദ്രാക്ഷം ഊർജ്ജം നൽകുക. വ്യക്തിഗത മാർഗ്ഗനിർദ്ദേശത്തിനായി ഒരു വൈദിക ജ്യോതിഷ്യനെ സമീപിക്കുക.',pa:'ਧਾਰਨ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਉਚਿਤ ਮੰਤਰਾਂ ਨਾਲ ਰੁਦਰਾਕਸ਼ ਸਰਗਰਮ ਕਰੋ। ਵਿਅਕਤੀਗਤ ਮਾਰਗਦਰਸ਼ਨ ਲਈ ਵੈਦਿਕ ਜੋਤਸ਼ੀ ਨਾਲ ਸਲਾਹ ਕਰੋ।',or:'ଧାରଣ କରିବା ପୂର୍ବରୁ ଉଚିତ ମନ୍ତ୍ର ଦ୍ୱାରା ରୁଦ୍ରାକ୍ଷ ସକ୍ରିୟ କରନ୍ତୁ। ବ୍ୟକ୍ତିଗତ ମାର୍ଗଦର୍ଶନ ପାଇଁ ଜ୍ଞାନୀ ବୈଦିକ ଜ୍ୟୋତିଷୀଙ୍କ ସହ ପରାମର୍ଶ କରନ୍ତୁ।'},
    // ── rashiCard / nakshatraCard / sadeSatiCard labels ──────────────────────
    signLord:       {en:'Sign Lord',hi:'राशि स्वामी',te:'రాశి అధిపతి',ta:'ராசி அதிபதி',bn:'রাশি স্বামী',gu:'રાશિ સ્વામી',mr:'रास स्वामी',kn:'ರಾಶಿ ಅಧಿಪತಿ',ml:'രാശി അധിപൻ',pa:'ਰਾਸ਼ੀ ਸੁਆਮੀ',or:'ରାଶି ସ୍ୱାମୀ'},
    positionLabel:  {en:'Position',hi:'स्थिति',te:'స్థానం',ta:'நிலை',bn:'অবস্থান',gu:'સ્થિતિ',mr:'स्थिती',kn:'ಸ್ಥಾನ',ml:'സ്ഥാനം',pa:'ਸਥਿਤੀ',or:'ସ୍ଥିତି'},
    lordLabel:      {en:'Lord',hi:'स्वामी',te:'అధిపతి',ta:'அதிபதி',bn:'অধিপতি',gu:'સ્વામી',mr:'स्वामी',kn:'ಅಧಿಪತಿ',ml:'അധിപൻ',pa:'ਸੁਆਮੀ',or:'ସ୍ୱାମୀ'},
    deityLabel:     {en:'Deity',hi:'देवता',te:'దేవత',ta:'தெய்வம்',bn:'দেবতা',gu:'દેવ',mr:'देवता',kn:'ದೇವತೆ',ml:'ദേവൻ',pa:'ਦੇਵਤਾ',or:'ଦେବତା'},
    symbolLabel:    {en:'Symbol',hi:'प्रतीक',te:'చిహ్నం',ta:'சின்னம்',bn:'প্রতীক',gu:'પ્રતીક',mr:'प्रतीक',kn:'ಸಂಕೇತ',ml:'ചിഹ്നം',pa:'ਚਿੰਨ੍ਹ',or:'ଚିହ୍ନ'},
    allPlanetPos:   {en:'All Planet Positions',hi:'सभी ग्रहों की स्थिति',te:'అన్ని గ్రహాల స్థానాలు',ta:'அனைத்து கிரக நிலைகள்',bn:'সব গ্রহের অবস্থান',gu:'બધા ગ્રહોની સ્થિતિ',mr:'सर्व ग्रहांची स्थिती',kn:'ಎಲ್ಲಾ ಗ್ರಹ ಸ್ಥಾನಗಳು',ml:'എല്ലാ ഗ്രഹ സ്ഥാനങ്ങളും',pa:'ਸਾਰੇ ਗ੍ਰਹਿਆਂ ਦੀ ਸਥਿਤੀ',or:'ସମସ୍ତ ଗ୍ରହ ସ୍ଥିତି'},
    planetPos:      {en:'Planet Positions',hi:'ग्रहों की स्थिति',te:'గ్రహ స్థానాలు',ta:'கிரக நிலைகள்',bn:'গ্রহের অবস্থান',gu:'ગ્રહ સ્થિતિ',mr:'ग्रहांची स्थिती',kn:'ಗ್ರಹ ಸ್ಥಾನಗಳು',ml:'ഗ്രഹ സ്ഥാനങ്ങൾ',pa:'ਗ੍ਰਹਿਆਂ ਦੀ ਸਥਿਤੀ',or:'ଗ୍ରହ ସ୍ଥିତି'},
    moonNakLabel:   {en:'Moon Nakshatra (Janma Nakshatra)',hi:'चंद्र नक्षत्र (जन्म नक्षत्र)',te:'చంద్ర నక్షత్రం (జన్మ నక్షత్రం)',ta:'சந்திர நட்சத்திரம் (ஜன்ம நட்சத்திரம்)',bn:'চন্দ্র নক্ষত্র (জন্ম নক্ষত্র)',gu:'ચંદ્ર નક્ષત્ર (જન્મ નક્ષત્ર)',mr:'चंद्र नक्षत्र (जन्म नक्षत्र)',kn:'ಚಂದ್ರ ನಕ್ಷತ್ರ (ಜನ್ಮ ನಕ್ಷತ್ರ)',ml:'ചന്ദ്ര നക്ഷത്രം (ജന്മ നക്ഷത്രം)',pa:'ਚੰਦਰਮਾ ਨਕਸ਼ਤਰ (ਜਨਮ ਨਕਸ਼ਤਰ)',or:'ଚନ୍ଦ୍ର ନକ୍ଷତ୍ର (ଜନ୍ମ ନକ୍ଷତ୍ର)'},
    janmaNakTitle:  {en:'Janma Nakshatra (Birth Star)',hi:'जन्म नक्षत्र (जन्म तारा)',te:'జన్మ నక్షత్రం (జన్మ తార)',ta:'ஜன்ம நட்சத்திரம் (பிறந்த நட்சத்திரம்)',bn:'জন্ম নক্ষত্র (জন্ম তারা)',gu:'જન્મ નક્ષત્ર (જન્મ તારો)',mr:'जन्म नक्षत्र (जन्म तारा)',kn:'ಜನ್ಮ ನಕ್ಷತ್ರ (ಜನ್ಮ ತಾರೆ)',ml:'ജന്മ നക്ഷത്രം (ജന്മ നക്ഷത്രം)',pa:'ਜਨਮ ਨਕਸ਼ਤਰ (ਜਨਮ ਤਾਰਾ)',or:'ଜନ୍ମ ନକ୍ଷତ୍ର (ଜନ୍ମ ତାରା)'},
    moonPosition:   {en:'Moon Position',hi:'चंद्र स्थिति',te:'చంద్రుని స్థానం',ta:'சந்திர நிலை',bn:'চন্দ্র অবস্থান',gu:'ચંદ્ર સ્થિતિ',mr:'चंद्र स्थिती',kn:'ಚಂದ್ರ ಸ್ಥಾನ',ml:'ചന്ദ്ര സ്ഥാനം',pa:'ਚੰਦਰਮਾ ਸਥਿਤੀ',or:'ଚନ୍ଦ୍ର ସ୍ଥିତି'},
    birthChartPos:  {en:'Birth Chart Positions',hi:'जन्म कुंडली स्थितियाँ',te:'జన్మ కుండలీ స్థానాలు',ta:'ஜாதக நிலைகள்',bn:'জন্ম কুণ্ডলী অবস্থান',gu:'જન્મ કુંડળી સ્થિતિ',mr:'जन्म कुंडली स्थिती',kn:'ಜನ್ಮ ಕುಂಡಲಿ ಸ್ಥಾನಗಳು',ml:'ജന്മ കുണ്ഡലി സ്ഥാനങ്ങൾ',pa:'ਜਨਮ ਕੁੰਡਲੀ ਸਥਿਤੀਆਂ',or:'ଜନ୍ମ କୁଣ୍ଡଳୀ ସ୍ଥିତି'},
    nakshatra:      {en:'Nakshatra',hi:'नक्षत्र',te:'నక్షత్రం',ta:'நட்சத்திரம்',bn:'নক্ষত্র',gu:'નક્ષત્ર',mr:'नक्षत्र',kn:'ನಕ್ಷತ್ರ',ml:'നക്ഷത്രം',pa:'ਨਕਸ਼ਤਰ',or:'ନକ୍ଷତ୍ର'},
    sadeSatiStatus: {en:'Shani Sade Sati Status',hi:'शनि साढ़े साती स्थिति',te:'శని సాడే సాతి స్థితి',ta:'சனி சாடே சாதி நிலை',bn:'শনি সাড়ে সাতি অবস্থা',gu:'શનિ સાડેસાતી સ્થિતિ',mr:'शनि साडेसाती स्थिती',kn:'ಶನಿ ಸಾಡೆ ಸಾತಿ ಸ್ಥಿತಿ',ml:'ശനി സാഡേ സാതി നില',pa:'ਸ਼ਨੀ ਸਾਢੇ ਸਾਤੀ ਸਥਿਤੀ',or:'ଶନି ସାଢ଼େ ସାତି ଅବସ୍ଥା'},
    phaseRising:    {en:'1st Phase (Rising) — Sade Sati Active',hi:'प्रथम चरण (उदय) — साढ़े साती सक्रिय',te:'1వ దశ (ఉదయం) — సాడే సాతి క్రియాశీలం',ta:'1வது கட்டம் (உதயம்) — சாடே சாதி செயல்பாட்டில்',bn:'১ম পর্যায় (উদয়) — সাড়ে সাতি সক্রিয়',gu:'1લો તબક્કો (ઉદય) — સાડેસાતી સક્રિય',mr:'1ला टप्पा (उदय) — साडेसाती सक्रिय',kn:'1ನೇ ಹಂತ (ಉದಯ) — ಸಾಡೆ ಸಾತಿ ಸಕ್ರಿಯ',ml:'1-ആം ഘട്ടം (ഉദയം) — സാഡേ സാതി സക്രിയം',pa:'1ਲਾ ਪੜਾਅ (ਉਦੈ) — ਸਾਢੇ ਸਾਤੀ ਸਰਗਰਮ',or:'1ମ ଦଶା (ଉଦୟ) — ସାଢ଼େ ସାତି ସକ୍ରିୟ'},
    phasePeak:      {en:'2nd Phase (Peak) — Sade Sati Active',hi:'द्वितीय चरण (मध्य) — साढ़े साती सक्रिय',te:'2వ దశ (శిఖరం) — సాడే సాతి క్రియాశీలం',ta:'2வது கட்டம் (உச்சம்) — சாடே சாதி செயல்பாட்டில்',bn:'২য় পর্যায় (শীর্ষ) — সাড়ে সাতি সক্রিয়',gu:'2જો તબક્કો (ઉચ્ચ) — સાડેસાતી સક્રિય',mr:'2रा टप्पा (शिखर) — साडेसाती सक्रिय',kn:'2ನೇ ಹಂತ (ಉತ್ತುಂಗ) — ಸಾಡೆ ಸಾತಿ ಸಕ್ರಿಯ',ml:'2-ആം ഘട്ടം (ഉച്ചം) — സാഡേ സാതി സക്രിയം',pa:'2ਰਾ ਪੜਾਅ (ਸਿਖਰ) — ਸਾਢੇ ਸਾਤੀ ਸਰਗਰਮ',or:'2ୟ ଦଶା (ଶୀର୍ଷ) — ସାଢ଼େ ସାତି ସକ୍ରିୟ'},
    phaseSetting:   {en:'3rd Phase (Setting) — Sade Sati Active',hi:'तृतीय चरण (अस्त) — साढ़े साती सक्रिय',te:'3వ దశ (అస్తమయం) — సాడే సాతి క్రియాశీలం',ta:'3வது கட்டம் (அஸ்தமனம்) — சாடே சாதி செயல்பாட்டில்',bn:'৩য় পর্যায় (অস্ত) — সাড়ে সাতি সক্রিয়',gu:'3જો તબક્કો (અસ્ત) — સાડેસાતી સક્રિય',mr:'3रा टप्पा (अस्त) — साडेसाती सक्रिय',kn:'3ನೇ ಹಂತ (ಅಸ್ತ) — ಸಾಡೆ ಸಾತಿ ಸಕ್ರಿಯ',ml:'3-ആം ഘട്ടം (അസ്തമനം) — സാഡേ സാതി സക്രിയം',pa:'3ਰਾ ਪੜਾਅ (ਅਸਤ) — ਸਾਢੇ ਸਾਤੀ ਸਰਗਰਮ',or:'3ୟ ଦଶା (ଅସ୍ତ) — ସାଢ଼େ ସାତି ସକ୍ରିୟ'},
    phaseKantaka:   {en:'Kantaka Shani (4th from Moon) — Shani Dhaiya',hi:'कंटक शनि (चंद्र से 4था) — शनि ढैया',te:'కంటక శని (చంద్రుడి నుండి 4వ) — శని ఢైయా',ta:'கண்டக சனி (சந்திரனிலிருந்து 4வது) — சனி தையா',bn:'কণ্টক শনি (চন্দ্র থেকে ৪র্থ) — শনি ঢাইয়া',gu:'કંટક શની (ચંદ્રથી 4થું) — શની ઢૈयા',mr:'कंटक शनि (चंद्रापासून 4थे) — शनि ढैया',kn:'ಕಂಟಕ ಶನಿ (ಚಂದ್ರನಿಂದ 4ನೇ) — ಶನಿ ಧೈಯಾ',ml:'കണ്ടക ശനി (ചന്ദ്രനിൽ നിന്ന് 4-ആം) — ശനി ദൈയ്യ',pa:'ਕੰਟਕ ਸ਼ਨੀ (ਚੰਦਰਮਾ ਤੋਂ 4ਵਾਂ) — ਸ਼ਨੀ ਢੱਈਆ',or:'କଣ୍ଟକ ଶନି (ଚନ୍ଦ୍ରରୁ 4ର୍ଥ) — ଶନି ଢ଼ୈୟା'},
    phaseAshtama:   {en:'Ashtama Shani (8th from Moon) — Shani Dhaiya',hi:'अष्टम शनि (चंद्र से 8वां) — शनि ढैया',te:'అష్టమ శని (చంద్రుడి నుండి 8వ) — శని ఢైయా',ta:'அஷ்டம சனி (சந்திரனிலிருந்து 8வது) — சனி தையா',bn:'অষ্টম শনি (চন্দ্র থেকে ৮ম) — শনি ঢাইয়া',gu:'અષ્ટમ શની (ચંદ્રથી 8મું) — શની ઢૈयા',mr:'अष्टम शनि (चंद्रापासून 8वे) — शनि ढैया',kn:'ಅಷ್ಟಮ ಶನಿ (ಚಂದ್ರನಿಂದ 8ನೇ) — ಶನಿ ಧೈಯಾ',ml:'അഷ്ടമ ശനി (ചന്ദ്രനിൽ നിന്ന് 8-ആം) — ശനി ദൈയ്യ',pa:'ਅਸ਼ਟਮ ਸ਼ਨੀ (ਚੰਦਰਮਾ ਤੋਂ 8ਵਾਂ) — ਸ਼ਨੀ ਢੱਈਆ',or:'ଅଷ୍ଟମ ଶନି (ଚନ୍ଦ୍ରରୁ 8ମ) — ଶନି ଢ଼ୈୟା'},
    sadeSatiInactive:{en:'Not Active — No Sade Sati or Dhaiya currently',hi:'सक्रिय नहीं — अभी कोई साढ़े साती या ढैया नहीं',te:'క్రియాశీలం కాదు — ప్రస్తుతం సాడే సాతి లేదా ఢైయా లేదు',ta:'செயல்படவில்லை — தற்போது சாடே சாதி அல்லது தையா இல்லை',bn:'সক্রিয় নয় — বর্তমানে কোনো সাড়ে সাতি বা ঢাইয়া নেই',gu:'સક્રિય નથી — હાલ સાડેસાતી કે ઢૈयા નથી',mr:'सक्रिय नाही — सध्या साडेसाती किंवा ढैया नाही',kn:'ಸಕ್ರಿಯವಲ್ಲ — ಪ್ರಸ್ತುತ ಸಾಡೆ ಸಾತಿ ಅಥವಾ ಧೈಯಾ ಇಲ್ಲ',ml:'സക്രിയമല്ല — ഇപ്പോൾ സാഡേ സാതി അല്ലെങ്കിൽ ദൈയ്യ ഇല്ല',pa:'ਸਰਗਰਮ ਨਹੀਂ — ਹੁਣ ਕੋਈ ਸਾਢੇ ਸਾਤੀ ਜਾਂ ਢੱਈਆ ਨਹੀਂ',or:'ସକ୍ରିୟ ନୁହଁ — ବର୍ତ୍ତମାନ ସାଢ଼େ ସାତି ବା ଢ଼ୈୟା ନାହିଁ'},
    sadeSatiActive: {en:'Active',hi:'सक्रिय',te:'క్రియాశీలం',ta:'செயல்பாட்டில்',bn:'সক্রিয়',gu:'સક્રિય',mr:'सक्रिय',kn:'ಸಕ್ರಿಯ',ml:'സക്രിയം',pa:'ਸਰਗਰਮ',or:'ସକ୍ରିୟ'},
    sadeSatiDhaiya: {en:'Dhaiya',hi:'ढैया',te:'ఢైయా',ta:'தையா',bn:'ঢাইয়া',gu:'ઢૈयા',mr:'ढैया',kn:'ಧೈಯಾ',ml:'ദൈയ്യ',pa:'ਢੱਈਆ',or:'ଢ଼ୈୟା'},
    sadeSatiNone:   {en:'Not Active',hi:'सक्रिय नहीं',te:'క్రియాశీలం కాదు',ta:'செயல்படவில்லை',bn:'সক্রিয় নয়',gu:'સક્રિય નથી',mr:'सक्रिय नाही',kn:'ಸಕ್ರಿಯವಲ್ಲ',ml:'സക്രിയമല്ല',pa:'ਸਰਗਰਮ ਨਹੀਂ',or:'ସକ୍ରିୟ ନୁହଁ'},
    natalMoon:      {en:'Natal Moon',hi:'जन्म चंद्र',te:'జన్మ చంద్రుడు',ta:'ஜன்ம சந்திரன்',bn:'জন্ম চন্দ্র',gu:'જન્મ ચંદ્ર',mr:'जन्म चंद्र',kn:'ಜನ್ಮ ಚಂದ್ರ',ml:'ജന്മ ചന്ദ്രൻ',pa:'ਜਨਮ ਚੰਦਰਮਾ',or:'ଜନ୍ମ ଚନ୍ଦ୍ର'},
    currentSaturn:  {en:'Current Saturn',hi:'वर्तमान शनि',te:'ప్రస్తుత శని',ta:'தற்போதைய சனி',bn:'বর্তমান শনি',gu:'વર્તમાન શની',mr:'सध्याचा शनि',kn:'ಪ್ರಸ್ತುತ ಶನಿ',ml:'നിലവിലെ ശനി',pa:'ਮੌਜੂਦਾ ਸ਼ਨੀ',or:'ବର୍ତ୍ତମାନ ଶନି'},
    phaseRefTable:  {en:'Phase Reference Table',hi:'चरण संदर्भ तालिका',te:'దశ సూచన పట్టిక',ta:'கட்ட குறிப்பு அட்டவணை',bn:'পর্যায় রেফারেন্স টেবিল',gu:'તબક્કા સંદર્ભ કોષ્ટક',mr:'टप्पा संदर्भ तक्ता',kn:'ಹಂತ ಉಲ್ಲೇಖ ಕೋಷ್ಟಕ',ml:'ഘട്ടം റഫറൻസ് ടേബിൾ',pa:'ਪੜਾਅ ਸੰਦਰਭ ਸਾਰਣੀ',or:'ଦଶା ସନ୍ଦର୍ଭ ସାରଣୀ'},
    sadeSatiRemedies:{en:'Shani Sade Sati / Dhaiya Remedies',hi:'शनि साढ़े साती / ढैया उपाय',te:'శని సాడే సాతి / ఢైయా పరిహారాలు',ta:'சனி சாடே சாதி / தையா பரிகாரங்கள்',bn:'শনি সাড়ে সাতি / ঢাইয়া প্রতিকার',gu:'શની સાડેसाती / ઢૈयા ઉپায',mr:'शनि साडेसाती / ढैया उपाय',kn:'ಶನಿ ಸಾಡೆ ಸಾತಿ / ಧೈಯಾ ಪರಿಹಾರಗಳು',ml:'ശനി സാഡേ സാതി / ദൈയ്യ പരിഹാരങ്ങൾ',pa:'ਸ਼ਨੀ ਸਾਢੇ ਸਾਤੀ / ਢੱਈਆ ਉਪਾਅ',or:'ଶନି ସାଢ଼େ ସାତି / ଢ଼ୈୟା ଉପାୟ'},
    phaseCol:       {en:'Phase',hi:'चरण',te:'దశ',ta:'கட்டம்',bn:'পর্যায়',gu:'તબક્કો',mr:'टप्पा',kn:'ಹಂತ',ml:'ഘട്ടം',pa:'ਪੜਾਅ',or:'ଦଶା'},
    saturnPosCol:   {en:'Saturn Position',hi:'शनि की स्थिति',te:'శని స్థానం',ta:'சனி நிலை',bn:'শনির অবস্থান',gu:'શનિ સ્થિતિ',mr:'शनि स्थिती',kn:'ಶನಿ ಸ್ಥಾನ',ml:'ശനി സ്ഥാനം',pa:'ਸ਼ਨੀ ਦੀ ਸਥਿਤੀ',or:'ଶନି ସ୍ଥିତି'},
    durationCol:    {en:'Duration',hi:'अवधि',te:'వ్యవధి',ta:'காலம்',bn:'সময়কাল',gu:'સમયગાળો',mr:'कालावधी',kn:'ಅವಧಿ',ml:'ദൈർഘ്യം',pa:'ਮਿਆਦ',or:'ଅବଧି'},

    phaseTimeline:  {en:'Saturn Phase Timeline',hi:'शनि चरण समयरेखा',te:'శని దశ కాలరేఖ',ta:'சனி கட்ட காலக்கோடு',bn:'শনি পর্যায় সময়রেখা',gu:'શની તબક્કો ટાઇمলاइन',mr:'शनि टप्पा कालरेखा',kn:'ಶನಿ ಹಂತ ಸಮಯರೇಖೆ',ml:'ശനി ഘട്ടം ടൈംലൈൻ',pa:'ਸ਼ਨੀ ਪੜਾਅ ਸਮਾਂਰੇਖਾ',or:'ଶନି ଦଶା ସମୟରେଖା'},
    phaseStart:     {en:'Start',hi:'आरंभ',te:'ప్రారంభం',ta:'தொடக்கம்',bn:'শুরু',gu:'શરૂ',mr:'सुरुवात',kn:'ಪ್ರಾರಂಭ',ml:'ആരംഭം',pa:'ਸ਼ੁਰੂ',or:'ଆରମ୍ଭ'},
    phaseEnd:       {en:'End',hi:'समाप्ति',te:'ముగింపు',ta:'முடிவு',bn:'শেষ',gu:'સমাপ્تি',mr:'समाप्ती',kn:'ಮುಕ್ತಾಯ',ml:'അവസാനം',pa:'ਸਮਾਪਤੀ',or:'ସମାପ୍ତି'},
    phaseCurrent:   {en:'Current',hi:'वर्तमान',te:'ప్రస్తుత',ta:'தற்போதைய',bn:'বর্তমান',gu:'વર્तमान',mr:'सध्याचा',kn:'ಪ್ರಸ್ತುತ',ml:'നിലവിലെ',pa:'ਮੌਜੂਦਾ',or:'ବର୍ତ୍ତମାନ'},
    phasePastLbl:   {en:'Past',hi:'भूतकाल',te:'గతం',ta:'கடந்த',bn:'অতীত',gu:'ભૂতकाळ',mr:'भूतकाळ',kn:'ಭೂತ',ml:'കഴിഞ്ഞ',pa:'ਬੀਤਿਆ',or:'ଅତୀତ'},
    phaseFuture:    {en:'Upcoming',hi:'आगामी',te:'రాబోయే',ta:'வரவிருக்கும்',bn:'আসন্ন',gu:'આगামी',mr:'आगामी',kn:'ಮುಂಬರುವ',ml:'വരാനിരിക്കുന്ന',pa:'ਆਉਣ ਵਾਲਾ',or:'ଆସନ୍ତା'},
  };
  function tc(lang, key) {
    var obj = CALC_STRINGS[key];
    if (!obj) return key;
    return obj[lang] || obj['en'] || key;
  }
  var DOSHA_NAMES = {
    'kala-sarpa-dosha':{en:'Kala Sarpa Dosha',hi:'काल सर्प दोष',te:'కాల సర్ప దోషం',ta:'கால சர்ப தோஷம்',bn:'কাল সর্প দোষ',gu:'કાળ સર્પ દોષ',mr:'काल सर्प दोष',kn:'ಕಾಲ ಸರ್ಪ ದೋಷ',ml:'കാല സർപ്പ ദോഷം',pa:'ਕਾਲ ਸਰਪ ਦੋਸ਼',or:'କାଳ ସର୍ପ ଦୋଷ'},
    'manglik-dosha':{en:'Manglik Dosha',hi:'मांगलिक दोष',te:'మాంగళిక దోషం',ta:'மாங்கலிக் தோஷம்',bn:'মাঙ্গলিক দোষ',gu:'માંગળિક દોષ',mr:'मांगलिक दोष',kn:'ಮಾಂಗಲಿಕ ದೋಷ',ml:'മാംഗലിക ദോഷം',pa:'ਮਾਂਗਲਿਕ ਦੋਸ਼',or:'ମାଙ୍ଗଳିକ ଦୋଷ'},
    'pitru-dosha':{en:'Pitru Dosha',hi:'पितृ दोष',te:'పితృ దోషం',ta:'பித்ரு தோஷம்',bn:'পিতৃ দোষ',gu:'પિતૃ દોષ',mr:'पितृ दोष',kn:'ಪಿತೃ ದೋಷ',ml:'പിതൃ ദോഷം',pa:'ਪਿਤਰੂ ਦੋਸ਼',or:'ପିତୃ ଦୋଷ'},
    'guru-chandala-dosha':{en:'Guru Chandala Dosha',hi:'गुरु चांडाल दोष',te:'గురు చాండాల దోషం',ta:'குரு சாண்டால தோஷம்',bn:'গুরু চণ্ডাল দোষ',gu:'ગુરુ ચાંડાળ દોષ',mr:'गुरु चांडाळ दोष',kn:'ಗುರು ಚಾಂಡಾಲ ದೋಷ',ml:'ഗുരു ചാണ്ഡാല ദോഷം',pa:'ਗੁਰੂ ਚਾਂਡਾਲ ਦੋਸ਼',or:'ଗୁରୁ ଚଣ୍ଡାଳ ଦୋଷ'},
    'kalathra-dosha':{en:'Kalathra Dosha',hi:'कलत्र दोष',te:'కళత్ర దోషం',ta:'களத்திர தோஷம்',bn:'কলত্র দোষ',gu:'કળત્ર દોષ',mr:'कलत्र दोष',kn:'ಕಲತ್ರ ದೋಷ',ml:'കലത്ര ദോഷം',pa:'ਕਲਤਰ ਦੋਸ਼',or:'କଳତ୍ର ଦୋଷ'},
    'ganda-moola-dosha':{en:'Ganda Moola Dosha',hi:'गंड मूल दोष',te:'గండ మూల దోషం',ta:'கண்ட மூல தோஷம்',bn:'গণ্ড মূল দোষ',gu:'ગંડ મૂળ દોષ',mr:'गंड मूल दोष',kn:'ಗಂಡ ಮೂಲ ದೋಷ',ml:'ഗണ്ഡ മൂല ദോഷം',pa:'ਗੰਡ ਮੂਲ ਦੋਸ਼',or:'ଗଣ୍ଡ ମୂଳ ଦୋଷ'},
    'ghata-dosha':{en:'Ghata Dosha',hi:'घात दोष',te:'ఘాత దోషం',ta:'காத தோஷம்',bn:'ঘাত দোষ',gu:'ઘાત દોષ',mr:'घात दोष',kn:'ಘಾತ ದೋಷ',ml:'ഘാത ദോഷം',pa:'ਘਾਤ ਦੋਸ਼',or:'ଘାତ ଦୋଷ'},
    'shrapit-dosha':{en:'Shrapit Dosha',hi:'श्रापित दोष',te:'శ్రాపిత దోషం',ta:'ஷ்ராபித தோஷம்',bn:'শ্রাপিত দোষ',gu:'શ્રાપિત દોષ',mr:'श्रापित दोष',kn:'ಶ್ರಾಪಿತ ದೋಷ',ml:'ശ്രാപിത ദോഷം',pa:'ਸ਼੍ਰਾਪਿਤ ਦੋਸ਼',or:'ଶ୍ରାପିତ ଦୋଷ'},
  };
  function dName(slug, lang) {
    var d = DOSHA_NAMES[slug];
    if (d) return d[lang] || d['en'] || (DOSHA_META[slug]||{}).name||slug;
    var c = CALC_NAMES[slug];
    if (c) return c[lang] || c['en'] || (CALC_META[slug]||{}).name||slug;
    return slug;
  }

  function calcMeta(slug) {
    return CALC_META[slug] || {};
  }

  var PLANET_DISPLAY = {
    sun:     { name: 'Sun',     symbol: '☉' },
    moon:    { name: 'Moon',    symbol: '☽' },
    mars:    { name: 'Mars',    symbol: '♂' },
    mercury: { name: 'Mercury', symbol: '☿' },
    jupiter: { name: 'Jupiter', symbol: '♃' },
    venus:   { name: 'Venus',   symbol: '♀' },
    saturn:  { name: 'Saturn',  symbol: '♄' },
    rahu:    { name: 'Rahu',    symbol: '☊' },
    ketu:    { name: 'Ketu',    symbol: '☋' },
    lagna:   { name: 'Lagna',  symbol: '↑' },
  };

  var GANDA_MOOLA_NAKS = ['Ashwini','Ashlesha','Magha','Jyeshtha','Moola','Revati'];

  // ── Calc calculator meta & data ────────────────────────────────────────────

  var CALC_META = {
    'moon-sign': {
      name: 'Moon Sign Calculator', icon: '🌙',
      sub: 'Find your Chandra Rashi (Moon Sign) based on your birth date, time and place.',
      info: 'The Moon Sign (Chandra Rashi) in Vedic astrology represents your mind, emotions, and subconscious nature. The Moon changes signs every 2.5 days, making birth time essential for accurate calculation.',
    },
    'sun-sign': {
      name: 'Sun Sign Calculator', icon: '☀️',
      sub: 'Determine your Surya Rashi (Sun Sign) in the Vedic sidereal zodiac.',
      info: 'The Sun Sign (Surya Rashi) represents soul, vitality, and ego. Vedic astrology uses the sidereal zodiac (Lahiri ayanamsha), placing the Sun roughly 23° behind the Western tropical signs.',
    },
    'janma-nakshatra': {
      name: 'Janma Nakshatra Calculator', icon: '⭐',
      sub: 'Discover your Janma Nakshatra (Birth Star) — the lunar mansion occupied by the Moon at birth.',
      info: 'The Janma Nakshatra is the nakshatra occupied by the Moon at birth. There are 27 nakshatras, each spanning 13°20\'. It determines your Dasha starting point, personality, and life path in Vedic astrology.',
    },
    'rudraksh-calculator': {
      name: 'Rudraksh Suggestion Calculator', icon: '📿',
      sub: 'Get personalized Rudraksha bead recommendations based on your birth chart lagna lord.',
      info: 'Rudraksha beads are sacred seeds from the Elaeocarpus ganitrus tree. Each face (Mukhi) is governed by a planet. Wearing the right Rudraksha is believed to harness planetary energies and bring spiritual and material benefits.',
    },
    'gemstone-calculator': {
      name: 'Gemstone Suggestion Calculator', icon: '💎',
      sub: 'Discover your lucky gemstone based on your Lagna lord and planetary positions.',
      info: 'In Vedic astrology, gemstones transmit planetary energies through light and contact. Each planet has a primary gemstone. Wearing the correct gemstone strengthens benefic planets and enhances their positive effects.',
    },
    'shani-sade-sati': {
      name: 'Shani Sade Sati Calculator', icon: '🪐',
      sub: "Check if you are currently under Shani Sade Sati — Saturn's 7.5-year transit over your Moon sign.",
      info: "Shani Sade Sati is a 7.5-year period when Saturn transits the 12th, 1st, and 2nd signs from your natal Moon. It is a time of challenges, introspection, and transformation. Shani Dhaiya (2.5 years) occurs when Saturn transits the 4th or 8th from the natal Moon.",
    },
  };

  var CALC_NAMES = {
    'moon-sign':           {en:'Moon Sign Calculator',hi:'चंद्र राशि कैलकुलेटर',te:'చంద్ర రాశి కాలిక్యులేటర్',ta:'சந்திர ராசி கால்குலேட்டர்',bn:'চন্দ্র রাশি ক্যালকুলেটর',gu:'ચંદ્ર રાશિ કૅલ્ક્યૂલેટર',mr:'चंद्र राशी कॅल्क्युलेटर',kn:'ಚಂದ್ರ ರಾಶಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'ചന്ദ്ര രാശി കാൽക്കുലേറ്റർ',pa:'ਚੰਦਰਮਾ ਰਾਸ਼ੀ ਕੈਲਕੁਲੇਟਰ',or:'ଚନ୍ଦ୍ର ରାଶି କ୍ୟାଲ୍କୁଲେଟର'},
    'sun-sign':            {en:'Sun Sign Calculator',hi:'सूर्य राशि कैलकुलेटर',te:'సూర్య రాశి కాలిక్యులేటర్',ta:'சூரிய ராசி கால்குலேட்டர்',bn:'সূর্য রাশি ক্যালকুলেটর',gu:'સૂર્ય રાશિ કૅલ્ક્યૂલેટર',mr:'सूर्य राशी कॅल्क्युलेटर',kn:'ಸೂರ್ಯ ರಾಶಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'സൂര്യ രാശി കാൽക്കുലേറ്റർ',pa:'ਸੂਰਜ ਰਾਸ਼ੀ ਕੈਲਕੁਲੇਟਰ',or:'ସୂର୍ଯ୍ୟ ରାଶି କ୍ୟାଲ୍କୁଲେଟର'},
    'janma-nakshatra':     {en:'Janma Nakshatra Calculator',hi:'जन्म नक्षत्र कैलकुलेटर',te:'జన్మ నక్షత్ర కాలిక్యులేటర్',ta:'ஜன்ம நட்சத்திர கால்குலேட்டர்',bn:'জন্ম নক্ষত্র ক্যালকুলেটর',gu:'જન્મ નક્ષત્ર કૅલ્ક્યૂલેટર',mr:'जन्म नक्षत्र कॅल्क्युलेटर',kn:'ಜನ್ಮ ನಕ್ಷತ್ರ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'ജന്മ നക്ഷത്ര കാൽക്കുലേറ്റർ',pa:'ਜਨਮ ਨਕਸ਼ਤਰ ਕੈਲਕੁਲੇਟਰ',or:'ଜନ୍ମ ନକ୍ଷତ୍ର କ୍ୟାଲ୍କୁଲେଟର'},
    'rudraksh-calculator': {en:'Rudraksh Suggestion Calculator',hi:'रुद्राक्ष सुझाव कैलकुलेटर',te:'రుద్రాక్ష సూచన కాలిక్యులేటర్',ta:'ருத்திராட்சம் பரிந்துரை கால்குலேட்டர்',bn:'রুদ্রাক্ষ পরামর্শ ক্যালকুলেটর',gu:'રુદ્રાક્ષ સૂચન કૅલ્ક્યૂલેટર',mr:'रुद्राक्ष सुचना कॅल्क्युलेटर',kn:'ರುದ್ರಾಕ್ಷ ಸೂಚನೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'രുദ്രാക്ഷ നിർദ്ദേശ കാൽക്കുലേറ്റർ',pa:'ਰੁਦਰਾਕਸ਼ ਸੁਝਾਅ ਕੈਲਕੁਲੇਟਰ',or:'ରୁଦ୍ରାକ୍ଷ ପରାମର୍ଶ କ୍ୟାଲ୍କୁଲେଟର'},
    'gemstone-calculator': {en:'Gemstone Suggestion Calculator',hi:'रत्न सुझाव कैलकुलेटर',te:'రత్న సూచన కాలిక్యులేటర్',ta:'இரத்தினக் கல் பரிந்துரை கால்குலேட்டர்',bn:'রত্নপাথর পরামর্শ ক্যালকুলেটর',gu:'રત્ન સૂચન કૅલ્ક્યૂલેટર',mr:'रत्न सुचना कॅल्क्युलेटर',kn:'ರತ್ನ ಸೂಚನೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'രത്നക്കല്ല് നിർദ്ദേശ കാൽക്കുലേറ്റർ',pa:'ਰਤਨ ਸੁਝਾਅ ਕੈਲਕੁਲੇਟਰ',or:'ରତ୍ନ ପରାମର୍ଶ କ୍ୟାଲ୍କୁଲେଟର'},
    'shani-sade-sati':     {en:'Shani Sade Sati Calculator',hi:'शनि साढ़े साती कैलकुलेटर',te:'శని సాడే సాటి కాలిక్యులేటర్',ta:'சனி சாடேசாட்டி கால்குலேட்டர்',bn:'শনি সাড়ে সাতি ক্যালকুলেটর',gu:'શની સાડેસાતી કૅલ્ક્યૂલેટર',mr:'शनी साडेसाती कॅल्क्युलेटर',kn:'ಶನಿ ಸಾಡೆಸಾತಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್',ml:'ശനി സാഡേ സാതി കാൽക്കുലേറ്റർ',pa:'ਸ਼ਨੀ ਸਾਢੇ ਸਾਤੀ ਕੈਲਕੁਲੇਟਰ',or:'ଶନି ସାଡ଼େ ସାତି କ୍ୟାଲ୍କୁଲେଟର'},
  };

  var RASHI_NAMES   = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  var RASHI_SYMBOLS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
  var RASHI_LORDS_KEY = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];

  var RASHI_NAMES_I18N = {
    en: ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
    hi: ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'],
    te: ['మేషం','వృషభం','మిధునం','కర్కాటకం','సింహం','కన్య','తుల','వృశ్చికం','ధనుస్సు','మకరం','కుంభం','మీనం'],
    ta: ['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'],
    bn: ['মেষ','বৃষ','মিথুন','কর্কট','সিংহ','কন্যা','তুলা','বৃশ্চিক','ধনু','মকর','কুম্ভ','মীন'],
    gu: ['મેષ','વૃષભ','મિથુન','કર્ક','સિંહ','કન્યા','તુલા','વૃશ્ચિક','ધનુ','મકર','કુંભ','મીન'],
    mr: ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तूळ','वृश्चिक','धनु','मकर','कुंभ','मीन'],
    kn: ['ಮೇಷ','ವೃಷಭ','ಮಿಥುನ','ಕರ್ಕಾಟಕ','ಸಿಂಹ','ಕನ್ಯಾ','ತುಲಾ','ವೃಶ್ಚಿಕ','ಧನು','ಮಕರ','ಕುಂಭ','ಮೀನ'],
    ml: ['മേടം','ഇടവം','മിഥുനം','കർക്കടകം','ചിങ്ങം','കന്നി','തുലാം','വൃശ്ചികം','ധനു','മകരം','കുംഭം','മീനം'],
    pa: ['ਮੇਸ਼','ਵ੍ਰਿਸ਼ਭ','ਮਿਥੁਨ','ਕਰਕ','ਸਿੰਘ','ਕੰਨਿਆ','ਤੁਲਾ','ਵ੍ਰਿਸ਼ਚਿਕ','ਧਨੁ','ਮਕਰ','ਕੁੰਭ','ਮੀਨ'],
    or: ['ମେଷ','ବୃଷ','ମିଥୁନ','କର୍କଟ','ସିଂହ','କନ୍ୟା','ତୁଳା','ବୃଶ୍ଚିକ','ଧନୁ','ମକର','କୁମ୍ଭ','ମୀନ'],
  };

  var PLANET_NAMES_I18N = {
    en: {sun:'Sun',moon:'Moon',mars:'Mars',mercury:'Mercury',jupiter:'Jupiter',venus:'Venus',saturn:'Saturn',rahu:'Rahu',ketu:'Ketu',lagna:'Lagna'},
    hi: {sun:'सूर्य',moon:'चंद्र',mars:'मंगल',mercury:'बुध',jupiter:'गुरु',venus:'शुक्र',saturn:'शनि',rahu:'राहु',ketu:'केतु',lagna:'लग्न'},
    te: {sun:'సూర్యుడు',moon:'చంద్రుడు',mars:'మంగళ',mercury:'బుధుడు',jupiter:'గురుడు',venus:'శుక్రుడు',saturn:'శని',rahu:'రాహువు',ketu:'కేతువు',lagna:'లగ్నం'},
    ta: {sun:'சூரியன்',moon:'சந்திரன்',mars:'செவ்வாய்',mercury:'புதன்',jupiter:'குரு',venus:'சுக்கிரன்',saturn:'சனி',rahu:'ராகு',ketu:'கேது',lagna:'லக்னம்'},
    bn: {sun:'সূর্য',moon:'চন্দ্র',mars:'মঙ্গল',mercury:'বুধ',jupiter:'গুরু',venus:'শুক্র',saturn:'শনি',rahu:'রাহু',ketu:'কেতু',lagna:'লগ্ন'},
    gu: {sun:'સૂર્ય',moon:'ચંદ્ર',mars:'મંગળ',mercury:'બુધ',jupiter:'ગુરુ',venus:'શુક્ર',saturn:'શની',rahu:'રાહુ',ketu:'કેતુ',lagna:'લગ્ન'},
    mr: {sun:'सूर्य',moon:'चंद्र',mars:'मंगळ',mercury:'बुध',jupiter:'गुरू',venus:'शुक्र',saturn:'शनी',rahu:'राहू',ketu:'केतू',lagna:'लग्न'},
    kn: {sun:'ಸೂರ್ಯ',moon:'ಚಂದ್ರ',mars:'ಮಂಗಳ',mercury:'ಬುಧ',jupiter:'ಗುರು',venus:'ಶುಕ್ರ',saturn:'ಶನಿ',rahu:'ರಾಹು',ketu:'ಕೇತು',lagna:'ಲಗ್ನ'},
    ml: {sun:'സൂര്യൻ',moon:'ചന്ദ്രൻ',mars:'ചൊവ്വ',mercury:'ബുധൻ',jupiter:'ഗുരു',venus:'ശുക്രൻ',saturn:'ശനി',rahu:'രാഹു',ketu:'കേതു',lagna:'ലഗ്നം'},
    pa: {sun:'ਸੂਰਜ',moon:'ਚੰਦਰਮਾ',mars:'ਮੰਗਲ',mercury:'ਬੁਧ',jupiter:'ਗੁਰੂ',venus:'ਸ਼ੁੱਕਰ',saturn:'ਸ਼ਨੀ',rahu:'ਰਾਹੂ',ketu:'ਕੇਤੂ',lagna:'ਲਗਨ'},
    or: {sun:'ସୂର୍ଯ୍ୟ',moon:'ଚନ୍ଦ୍ର',mars:'ମଙ୍ଗଳ',mercury:'ବୁଧ',jupiter:'ଗୁରୁ',venus:'ଶୁକ୍ର',saturn:'ଶନି',rahu:'ରାହୁ',ketu:'କେତୁ',lagna:'ଲଗ୍ନ'},
  };

  function getRashiName(lang, signIdx) {
    var tbl = RASHI_NAMES_I18N[lang] || RASHI_NAMES_I18N['en'];
    return tbl[signIdx] || RASHI_NAMES[signIdx] || '';
  }

  function getPlanetName(lang, key) {
    var tbl = PLANET_NAMES_I18N[lang] || PLANET_NAMES_I18N['en'];
    return tbl[key] || (PLANET_NAMES_I18N['en'][key] || key);
  }

  var NAK_NAMES = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  var NAK_LORDS  = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury','Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury','Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  var NAK_DEITY  = ['Ashwini Kumaras','Yama','Agni','Brahma','Soma','Rudra','Aditi','Brihaspati','Sarpa','Pitris','Bhaga','Aryaman','Savitar','Vishwakarma','Vayu','Indra & Agni','Mitra','Indra','Niriti','Apas','Vishvadevas','Vishnu','Eight Vasus','Varuna','Aja Ekapada','Ahir Budhyana','Pushan'];
  var NAK_SYMBOL = ['Horse Head','Yoni','Razor/Flame','Cart','Deer Head','Teardrop','Quiver of Arrows','Flower','Coiled Serpent','Throne Room','Hammock','Cot','Open Hand','Bright Jewel','Sword','Triumphal Arch','Lotus','Circular Amulet','Bunch of Roots','Elephant Tusk','Elephant Tusk','Three Footprints','Drum','Empty Circle','Sword','Funeral Cot Legs','Fish/Drum'];

  var PLANET_GEMS = {
    sun:     {
      primary:'Ruby (Manikya)',        shortName:'Manikya',     fullName:'Ruby (Manikya)',
      secondary:'Red Spinel, Red Garnet (Tamra Mani)',
      wearing:'Ring finger, gold setting, on Sunday morning',  color:'#e53935',
      substitute:'Red Spinel, Red Garnet',   wear:'Ring Finger',
      weight:'3, 5, 7 Ratti',               metal:'Gold, Panchadhatu',
      day:'Sunday',  deity:'Surya',
      mantra:'Om Hrim Suryaya Namah!',
      wearProcess:'Chant the Mantra of Surya 108 times and wear the gem on the ring finger.',
    },
    moon:    {
      primary:'Pearl (Moti)',          shortName:'Moti',        fullName:'Pearl (Moti)',
      secondary:'Moonstone, White Coral',
      wearing:'Little finger or ring finger, silver setting, on Monday', color:'#90a4ae',
      substitute:'Moonstone (Chandrakanta), Sipa',  wear:'Little Finger',
      weight:'2, 4, 6, 11 Ratti',             metal:'Silver',
      day:'Monday',  deity:'Chandra',
      mantra:'Om Som Somaya Namah!',
      wearProcess:'Chant the Mantra of Chandra 108 times and wear the gem on the little finger.',
    },
    mars:    {
      primary:'Red Coral (Munga)',     shortName:'Munga',       fullName:'Red Coral (Munga)',
      secondary:'Carnelian, Red Jasper',
      wearing:'Ring finger, copper/gold setting, on Tuesday morning',    color:'#d84315',
      substitute:'Red Agate (Hakik)',           wear:'Ring Finger',
      weight:'9, 11, 12 Ratti',               metal:'Gold, Copper, Panchadhatu',
      day:'Tuesday',  deity:'Mangal',
      mantra:'Om Angarakaya Namah!',
      wearProcess:'Chant the Mantra of Mangal 108 times and wear the gem on the ring finger.',
    },
    mercury: {
      primary:'Emerald (Panna)',       shortName:'Panna',       fullName:'Emerald (Panna)',
      secondary:'Peridot, Green Tourmaline',
      wearing:'Little finger, gold/silver setting, on Wednesday morning', color:'#2e7d32',
      substitute:'Peridot, Green Tourmaline',   wear:'Little Finger',
      weight:'3, 5, 7 Ratti',                 metal:'Gold, Silver',
      day:'Wednesday',  deity:'Budh',
      mantra:'Om Bum Budhaya Namah!',
      wearProcess:'Chant the Mantra of Budh 108 times and wear the gem on the little finger.',
    },
    jupiter: {
      primary:'Yellow Sapphire (Pukhraj)', shortName:'Pukhraj', fullName:'Yellow Sapphire (Pukhraj)',
      secondary:'Citrine, Yellow Topaz',
      wearing:'Index finger, gold setting, on Thursday morning',          color:'#f9a825',
      substitute:'Golden Yellow Beryl (Beruj), Yellow Topaz, Citrine',  wear:'Index, Ring Finger',
      weight:'5 to 6.25 Ratti',               metal:'Gold, Panchadhatu',
      day:'Thursday',  deity:'Brihaspati',
      mantra:'Om Brim Brihaspataye Namah!',
      wearProcess:'Chant the Mantra of Brihaspati 108 times and wear the gem on the index or ring finger.',
    },
    venus:   {
      primary:'Diamond (Heera)',       shortName:'Heera',       fullName:'Diamond (Heera)',
      secondary:'White Sapphire, Zircon',
      wearing:'Middle or ring finger, platinum/silver, on Friday',       color:'#78909c',
      substitute:'White Sapphire, Zircon, White Topaz',  wear:'Middle or Ring Finger',
      weight:'0.5 to 1 Ratti',                metal:'Platinum, Silver',
      day:'Friday',  deity:'Shukra',
      mantra:'Om Shum Shukraya Namah!',
      wearProcess:'Chant the Mantra of Shukra 108 times and wear the gem on the middle or ring finger.',
    },
    saturn:  {
      primary:'Blue Sapphire (Neelam)', shortName:'Neelam',    fullName:'Blue Sapphire (Neelam)',
      secondary:'Amethyst, Blue Spinel',
      wearing:'Middle finger, silver/panchdhatu, on Saturday morning',   color:'#1565c0',
      substitute:'Amethyst, Blue Spinel, Blue Zircon',  wear:'Middle Finger',
      weight:'5 to 7 Ratti',                  metal:'Silver, Panchdhatu',
      day:'Saturday',  deity:'Shani',
      mantra:'Om Sham Shanaischaraya Namah!',
      wearProcess:'Chant the Mantra of Shani 108 times and wear the gem on the middle finger.',
    },
    rahu:    {
      primary:'Hessonite (Gomed)',      shortName:'Gomed',      fullName:'Hessonite (Gomed)',
      secondary:'Brown Tourmaline, Zircon',
      wearing:'Middle finger, silver/panchdhatu, on Saturday',           color:'#4e342e',
      substitute:'Zircon, Brown Tourmaline',    wear:'Middle Finger',
      weight:'6 to 12 Ratti',                 metal:'Silver, Panchdhatu',
      day:'Saturday',  deity:'Rahu',
      mantra:'Om Rahuve Namah!',
      wearProcess:'Chant the Mantra of Rahu 108 times and wear the gem on the middle finger.',
    },
    ketu:    {
      primary:"Cat's Eye (Lehsunia)",   shortName:'Lehsunia',   fullName:"Cat's Eye (Lehsunia)",
      secondary:'Tiger Eye, Chrysoberyl',
      wearing:'Middle finger, silver/panchdhatu, on Saturday',           color:'#5d4037',
      substitute:"Tiger Eye, Chrysoberyl",      wear:'Middle Finger',
      weight:'3 to 5 Ratti',                  metal:'Silver, Panchdhatu',
      day:'Saturday',  deity:'Ketu',
      mantra:'Om Ketuve Namah!',
      wearProcess:'Chant the Mantra of Ketu 108 times and wear the gem on the middle finger.',
    },
  };

  var PLANET_RUDRAKSH = {
    sun:     {mukhi:'1 Mukhi', deity:'Lord Shiva',          benefit:'Clarity of mind, leadership, self-confidence, spiritual enlightenment, relief from Sun-related afflictions.', mantra:'Om Hreem Namah!',                wearDay:'Monday',    metal:'Gold or Copper',      howToWear:'Wear on Monday morning, chanting the mantra 108 times. String in red or gold thread.'},
    moon:    {mukhi:'2 Mukhi', deity:'Ardhanarishvara',     benefit:'Emotional balance, harmonious relationships, peace of mind, mental stability, relief from Moon afflictions.',  mantra:'Om Namah!',                      wearDay:'Monday',    metal:'Silver',              howToWear:'Wear on Monday morning, chanting the mantra 108 times. String in white or silver thread.'},
    mars:    {mukhi:'3 Mukhi', deity:'Lord Agni',           benefit:'Energy, courage, freedom from past karma, self-confidence, relief from delays and debts.',                     mantra:'Om Kleem Namah!',                wearDay:'Tuesday',   metal:'Gold or Copper',      howToWear:'Wear on Tuesday morning, chanting the mantra 108 times. String in red thread.'},
    mercury: {mukhi:'4 Mukhi', deity:'Lord Brahma',         benefit:'Intelligence, enhanced communication, knowledge, creativity, relief from Mercury-related issues.',             mantra:'Om Hreem Namah!',                wearDay:'Wednesday', metal:'Gold',                howToWear:'Wear on Wednesday morning, chanting the mantra 108 times. String in green thread.'},
    jupiter: {mukhi:'5 Mukhi', deity:'Kalagni Rudra',       benefit:'Wisdom, prosperity, good health, spiritual growth, and relief from Jupiter-related doshas.',                   mantra:'Om Hreem Namah!',                wearDay:'Thursday',  metal:'Gold',                howToWear:'Wear on Thursday morning, chanting the mantra 108 times. String in yellow thread.'},
    venus:   {mukhi:'6 Mukhi', deity:'Lord Kartikeya',      benefit:'Love, beauty, material comforts, artistic abilities, and strong relationships.',                               mantra:'Om Hreem Hoom Namah!',           wearDay:'Friday',    metal:'Gold or Silver',      howToWear:'Wear on Friday morning, chanting the mantra 108 times. String in white or pink thread.'},
    saturn:  {mukhi:'7 Mukhi', deity:'Goddess Mahalakshmi', benefit:'Financial prosperity, relief from misfortune and chronic illness, and Saturn-related affliction relief.',      mantra:'Om Hoom Namah!',                 wearDay:'Saturday',  metal:'Silver',              howToWear:'Wear on Saturday morning, chanting the mantra 108 times. String in black or blue thread.'},
    rahu:    {mukhi:'8 Mukhi', deity:'Lord Ganesha',        benefit:'Obstacle removal, protection from malefic Rahu effects, success in endeavors.',                               mantra:'Om Ganeshaya Namah!',            wearDay:'Saturday',  metal:'Silver or Ashtadhatu',howToWear:'Wear on Saturday morning, chanting the mantra 108 times. String in dark blue thread.'},
    ketu:    {mukhi:'9 Mukhi', deity:'Goddess Durga',       benefit:'Spiritual power, protection, relief from Ketu afflictions, inner strength and courage.',                      mantra:'Om Hreem Hoom Namah Namah!',     wearDay:'Sunday',    metal:'Gold or Silver',      howToWear:'Wear on Sunday morning, chanting the mantra 108 times. String in grey thread.'},
  };

  var MONTHS = ['January (1)','February (2)','March (3)','April (4)','May (5)','June (6)',
                'July (7)','August (8)','September (9)','October (10)','November (11)','December (12)'];

  // ── URL detection ──────────────────────────────────────────────────────────

  function pathInfo() {
    var testPath = location.pathname;
    var rx = /^(?:\/[a-z]{2})?\/astrology(?:\/|$)/i;
    if (!rx.test(testPath) && window.__ppAstroInitialPath && rx.test(window.__ppAstroInitialPath)) {
      testPath = window.__ppAstroInitialPath;
    }
    var m = testPath.match(/^(?:\/([a-z]{2}))?\/astrology(?:\/(utilities|dosha\/([a-z0-9-]+)|calc\/([a-z0-9-]+)))?(?:\/)?$/i);
    if (!m) return null;
    var lang     = m[1] && LANGS.includes(m[1].toLowerCase()) ? m[1].toLowerCase() : null;
    var sub      = m[2] ? m[2].toLowerCase() : '__index__';
    var slug     = m[3] ? m[3].toLowerCase() : null;
    var calcSlug = m[4] ? m[4].toLowerCase() : null;
    if (sub.startsWith('dosha/')) {
      if (slug && !DOSHA_SLUGS.includes(slug)) return null;
    }
    if (sub.startsWith('calc/')) {
      if (calcSlug && !CALC_SLUGS.includes(calcSlug)) return null;
    }
    return { lang: lang, sub: sub, slug: slug, calcSlug: calcSlug, resolvedPath: testPath };
  }

  function releaseGuard(resolvedPath) {
    if (window.__ppAstroInitialPath) {
      delete window.__ppAstroInitialPath;
      if (resolvedPath && resolvedPath !== location.pathname) {
        try { history.replaceState(null, '', resolvedPath); } catch(e){}
      }
    }
  }

  // ── DOM helpers ─────────────────────────────────────────────────────────────

  function findMain() {
    return document.querySelector('main')
      || document.querySelector('[role="main"]')
      || document.querySelector('#root > div > div')
      || document.querySelector('#root > div')
      || document.getElementById('root');
  }

  function ensureContainer() {
    var host = findMain();
    if (!host) return null;
    var el = host.querySelector(':scope > .pp-dosha-inline');
    if (!el) {
      el = document.createElement('div');
      el.className = 'pp-dosha-inline';
      host.appendChild(el);
    }
    host.classList.add('pp-dosha-active');
    return el;
  }

  function deactivate() {
    document.querySelectorAll('main.pp-dosha-active,[role="main"].pp-dosha-active')
      .forEach(function (m) { m.classList.remove('pp-dosha-active'); });
    document.querySelectorAll('.pp-dosha-inline').forEach(function (el) { el.remove(); });
  }

  function loadCss(href) {
    if (document.querySelector('link[data-pp-ds-css="' + href + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href; link.dataset.ppDsCss = href;
    document.head.appendChild(link);
  }

  // ── Breadcrumb ──────────────────────────────────────────────────────────────

  function crumb(info) {
    var lang = (info && info.lang) || 'en';
    var lp = langPrefix(info);
    var links = '<a href="/">' + t(lang,'home') + '</a> <span class="dp-crumb-sep">»</span> <a href="' + lp + '/astrology" data-pp-ds-link="1">' + t(lang,'astrology') + '</a>';
    if (info.sub === '__index__') return links;
    links += ' <span class="dp-crumb-sep">»</span> <a href="' + lp + '/astrology/utilities" data-pp-ds-link="1">' + t(lang,'utilities') + '</a>';
    if (info.slug)     links += ' <span class="dp-crumb-sep">»</span> <span>' + dName(info.slug, lang) + t(lang,'calcSuffix') + '</span>';
    if (info.calcSlug) links += ' <span class="dp-crumb-sep">»</span> <span>' + dName(info.calcSlug, lang) + '</span>';
    return links;
  }

  // ── Form HTML (drikpanchang style) ──────────────────────────────────────────

  function selOpts(arr, sel) {
    return arr.map(function(v, i) {
      var label = typeof v === 'object' ? v.label : v;
      var val   = typeof v === 'object' ? v.val   : i;
      return '<option value="' + val + '"' + (String(val) === String(sel) ? ' selected' : '') + '>' + label + '</option>';
    }).join('');
  }

  function formHtml(slug, prefill, lang, isCalc) {
    prefill = prefill || {};
    lang = lang || 'en';
    var meta = isCalc ? (CALC_META[slug] || {}) : (DOSHA_META[slug] || {});
    var now  = new Date();
    var cy   = now.getFullYear();

    var pYear   = prefill.year   || cy;
    var pMonth  = prefill.month  || (now.getMonth() + 1);
    var pDay    = prefill.day    || now.getDate();
    var pH12    = prefill.hour12 || (now.getHours() % 12 || 12);
    var pMin    = prefill.min    !== undefined ? prefill.min : now.getMinutes();
    var pAmpm   = prefill.ampm   || (now.getHours() >= 12 ? 'PM' : 'AM');
    var pLat    = prefill.lat    || '';
    var pLng    = prefill.lng    || '';
    var pTz     = prefill.tz     !== undefined ? prefill.tz : 5.5;
    var pName   = prefill.name   || '';
    var pGender = prefill.gender || 'male';
    var pCity   = prefill.city   || '';

    var monthOpts = MONTHS.map(function(label, i) { return { val: i + 1, label: label }; });
    var dayArr = []; for (var d = 1; d <= 31; d++) dayArr.push({ val: d, label: d });
    var yrArr  = []; for (var y = cy; y >= 1920; y--) yrArr.push({ val: y, label: y });
    var hrArr  = []; for (var h = 1; h <= 12; h++) hrArr.push({ val: h, label: String(h).padStart(2,'0') });
    var mnArr  = []; for (var mn = 0; mn <= 59; mn++) mnArr.push({ val: mn, label: String(mn).padStart(2,'0') });

    var tzList = [
      {val:'-12',label:'UTC-12'},{val:'-11',label:'UTC-11'},{val:'-10',label:'UTC-10'},
      {val:'-9.5',label:'UTC-9:30'},{val:'-9',label:'UTC-9'},{val:'-8',label:'UTC-8 (PST)'},
      {val:'-7',label:'UTC-7 (MST)'},{val:'-6',label:'UTC-6 (CST)'},{val:'-5',label:'UTC-5 (EST)'},
      {val:'-4.5',label:'UTC-4:30'},{val:'-4',label:'UTC-4 (AST)'},{val:'-3.5',label:'UTC-3:30'},
      {val:'-3',label:'UTC-3'},{val:'-2',label:'UTC-2'},{val:'-1',label:'UTC-1'},
      {val:'0',label:'UTC±0 (GMT/WET)'},{val:'1',label:'UTC+1 (CET)'},{val:'2',label:'UTC+2 (EET)'},
      {val:'3',label:'UTC+3 (MSK)'},{val:'3.5',label:'UTC+3:30 (Iran)'},
      {val:'4',label:'UTC+4 (Gulf)'},{val:'4.5',label:'UTC+4:30 (AFT)'},
      {val:'5',label:'UTC+5 (PKT)'},{val:'5.5',label:'UTC+5:30 (IST)'},
      {val:'5.75',label:'UTC+5:45 (NPT)'},{val:'6',label:'UTC+6 (BST)'},
      {val:'6.5',label:'UTC+6:30 (MMT)'},{val:'7',label:'UTC+7 (ICT)'},
      {val:'8',label:'UTC+8 (CST/SGT)'},{val:'8.75',label:'UTC+8:45'},
      {val:'9',label:'UTC+9 (JST/KST)'},{val:'9.5',label:'UTC+9:30 (ACST)'},
      {val:'10',label:'UTC+10 (AEST)'},{val:'10.5',label:'UTC+10:30'},
      {val:'11',label:'UTC+11'},{val:'12',label:'UTC+12'},
      {val:'12.75',label:'UTC+12:45'},{val:'13',label:'UTC+13'},{val:'14',label:'UTC+14'},
    ];

    return [
      '<div class="dp-info-media">',
        '<div class="dp-info-icon">' + meta.icon + '</div>',
        '<div class="dp-info-body">',
          isCalc
            ? '<p><strong>' + meta.name + '</strong> — ' + meta.info + '</p>'
            : '<p>As per Vedic astrology <strong>' + meta.name + '</strong> is an auspicious/inauspicious Yoga in the birth horoscope of a person. ' + meta.info + '</p>',
        '</div>',
      '</div>',

      '<div class="dp-form-card">',
        '<div class="dp-form-bar">' + t(lang,'birthDetailsFor') + dName(slug,lang) + '</div>',
        '<table class="dp-form-table">',
          '<tr>',
            '<th><span class="dp-fi">👤</span>' + t(lang,'fieldName') + ' <span class="dp-optional">' + t(lang,'optional') + '</span></th>',
            '<td><input type="text" id="dp-name" class="dp-text-in" placeholder="' + t(lang,'phName') + '" value="' + pName + '"></td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">⚧</span>' + t(lang,'fieldGender') + '</th>',
            '<td>',
              '<div class="dp-gender-group">',
                '<button type="button" class="dp-gender-btn' + (pGender === 'male' ? ' dp-gender-active' : '') + '" data-gender="male">' + t(lang,'genderMale') + '</button>',
                '<button type="button" class="dp-gender-btn' + (pGender === 'female' ? ' dp-gender-active' : '') + '" data-gender="female">' + t(lang,'genderFemale') + '</button>',
              '</div>',
              '<input type="hidden" id="dp-gender" value="' + pGender + '">',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">📅</span>' + t(lang,'fieldDate') + '</th>',
            '<td class="dp-inline-group">',
              '<select id="dp-month" class="dp-sel dp-sel-lg">' + selOpts(monthOpts, pMonth) + '</select>',
              '<select id="dp-day"   class="dp-sel dp-sel-sm">' + selOpts(dayArr,    pDay)   + '</select>',
              '<select id="dp-year"  class="dp-sel dp-sel-md">' + selOpts(yrArr,     pYear)  + '</select>',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">🕐</span>' + t(lang,'fieldTime') + '</th>',
            '<td class="dp-inline-group">',
              '<select id="dp-hour" class="dp-sel dp-sel-sm">' + selOpts(hrArr, pH12) + '</select>',
              '<select id="dp-min"  class="dp-sel dp-sel-sm">' + selOpts(mnArr, pMin) + '</select>',
              '<select id="dp-ampm" class="dp-sel dp-sel-sm">',
                '<option value="AM"' + (pAmpm === 'AM' ? ' selected' : '') + '>AM</option>',
                '<option value="PM"' + (pAmpm === 'PM' ? ' selected' : '') + '>PM</option>',
              '</select>',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">🏙️</span>' + t(lang,'fieldCity') + '</th>',
            '<td class="dp-city-cell">',
              '<div class="dp-city-wrap">',
                '<input type="text" id="dp-city" class="dp-text-in dp-city-in" placeholder="' + t(lang,'phCity') + '" value="' + pCity + '" autocomplete="off">',
                '<button type="button" class="dp-locate-btn dp-city-search-btn" id="dp-city-search">' + t(lang,'btnSearch') + '</button>',
              '</div>',
              '<div class="dp-city-results" id="dp-city-results"></div>',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">🌐</span>' + t(lang,'fieldLat') + ' <span class="dp-optional">' + t(lang,'optional') + '</span></th>',
            '<td class="dp-inline-group">',
              '<input type="number" id="dp-lat" class="dp-num-in" placeholder="' + t(lang,'phLatLng') + '" step="0.0001" value="' + pLat + '">',
              '<button type="button" class="dp-locate-btn" id="dp-locate" title="Auto-detect location">' + t(lang,'btnDetect') + '</button>',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">🌐</span>' + t(lang,'fieldLng') + ' <span class="dp-optional">' + t(lang,'optional') + '</span></th>',
            '<td>',
              '<input type="number" id="dp-lng" class="dp-num-in" placeholder="' + t(lang,'phLatLng') + '" step="0.0001" value="' + pLng + '">',
            '</td>',
          '</tr>',
          '<tr>',
            '<th><span class="dp-fi">🕰️</span>' + t(lang,'fieldTz') + '</th>',
            '<td>',
              '<select id="dp-tz" class="dp-sel dp-sel-xl">' + selOpts(tzList, String(pTz)) + '</select>',
            '</td>',
          '</tr>',
        '</table>',
        '<div class="dp-form-footer">',
          '<button class="dp-calc-btn" id="dp-submit">' + t(lang,'btnGet') + dName(slug,lang) + '</button>',
          '<button class="dp-clear-btn" id="dp-clear" type="button">' + t(lang,'btnClear') + '</button>',
          '<span class="dp-form-status" id="dp-status"></span>',
        '</div>',
      '</div>',
    ].join('');
  }

  // ── Planet table ────────────────────────────────────────────────────────────

  function planetTableHtml(chart, lang) {
    lang = lang || 'en';
    var order = ['lagna','sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'];
    var rows = order.map(function (key) {
      var p = chart[key]; if (!p) return '';
      var d = PLANET_DISPLAY[key] || {};
      var displayName = getPlanetName(lang, key);
      var displaySign = getRashiName(lang, p.sign !== undefined ? p.sign : 0);
      return '<tr>'
        + '<td class="dp-planet-name">' + (d.symbol || '') + ' ' + displayName + '</td>'
        + '<td class="dp-planet-sign">' + displaySign + '</td>'
        + '<td class="dp-planet-deg">' + p.degree.toFixed(2) + '°</td>'
        + '</tr>';
    }).join('');
    return '<table class="dp-planet-table">'
      + '<thead><tr><th>' + t(lang,'pCol') + '</th><th>' + t(lang,'sCol') + '</th><th>' + t(lang,'dCol') + '</th></tr></thead>'
      + '<tbody>' + rows + '</tbody>'
      + '</table>';
  }

  // ── Verdict badge ───────────────────────────────────────────────────────────

  function verdictHtml(state, label) {
    var cls  = state === 'partial' ? 'partial' : state ? 'present' : 'absent';
    var icon = state ? (state === 'partial' ? '⚠️' : '⚠️') : '✓';
    return '<div class="dp-verdict ' + cls + '">'
      + '<div class="dp-verdict-icon">' + icon + '</div>'
      + '<div class="dp-verdict-text">' + label + '</div>'
      + '</div>';
  }

  // ── Kundali Chart ────────────────────────────────────────────────────────────

  // Toolbar / display settings (module-level, persists across renders)
  var kcOpts = { ayanamsa: 'lahiri', meanRahu: true, modernPlanets: false, englishNames: false };
  var kcRefetch = null;  // Function set by form submit handlers; called on ayanamsa change

  var KC_RASHI_SHORT    = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
  var KC_RASHI_SHORT_SA = ['Mes','Vri','Mit','Kar','Sin','Kan','Tul','Vrc','Dha','Mak','Kum','Min'];
  var KC_RASHI_NUM      = ['1','2','3','4','5','6','7','8','9','10','11','12'];

  var KC_PL_ABBR = {
    sun:'Su', moon:'Mo', mars:'Ma', mercury:'Me',
    jupiter:'Ju', venus:'Ve', saturn:'Sa', rahu:'Ra', ketu:'Ke'
  };
  var KC_PL_ABBR_SA = {
    sun:'Su', moon:'Ch', mars:'Ma', mercury:'Bu',
    jupiter:'Gu', venus:'Sk', saturn:'Sa', rahu:'Ra', ketu:'Ke'
  };
  var KC_PL_COLOR = {
    sun:'#e53935', moon:'#1565c0', mars:'#b71c1c', mercury:'#2e7d32',
    jupiter:'#e65100', venus:'#6a1b9a', saturn:'#37474f', rahu:'#263238', ketu:'#4e342e'
  };
  var KC_OUTER_ABBR  = { uranus:'Ur', neptune:'Ne', pluto:'Pl' };
  var KC_OUTER_COLOR = { uranus:'#1a237e', neptune:'#006064', pluto:'#4a148c' };
  var KC_LAGNA_COLOR = '#c8590a';

  function kcRashiShort(idx) {
    return kcOpts.englishNames ? KC_RASHI_SHORT[idx] : KC_RASHI_SHORT_SA[idx];
  }
  function kcPlAbbr(key) {
    return kcOpts.englishNames ? KC_PL_ABBR[key] : KC_PL_ABBR_SA[key];
  }

  // Build planet list keyed by house (1–12); lagna marker always in H1
  function kcByHouse(chart) {
    var lag = chart.lagna.sign;
    var res = { 1: [{ abbr: kcOpts.englishNames ? 'As' : 'La', color: KC_LAGNA_COLOR }] };
    ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'].forEach(function(k) {
      var p = chart[k]; if (!p) return;
      var h = ((p.sign - lag + 12) % 12) + 1;
      (res[h] = res[h] || []).push({ abbr: kcPlAbbr(k), color: KC_PL_COLOR[k] });
    });
    if (kcOpts.modernPlanets) {
      ['uranus','neptune','pluto'].forEach(function(k) {
        var p = chart[k]; if (!p) return;
        var h = ((p.sign - lag + 12) % 12) + 1;
        (res[h] = res[h] || []).push({ abbr: KC_OUTER_ABBR[k], color: KC_OUTER_COLOR[k] });
      });
    }
    return res;
  }

  // Build planet list keyed by rashi (0–11); lagna marker in lagna sign
  function kcByRashi(chart) {
    var lag = chart.lagna.sign;
    var res = {};
    res[lag] = [{ abbr: kcOpts.englishNames ? 'As' : 'La', color: KC_LAGNA_COLOR }];
    ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'].forEach(function(k) {
      var p = chart[k]; if (!p) return;
      (res[p.sign] = res[p.sign] || []).push({ abbr: kcPlAbbr(k), color: KC_PL_COLOR[k] });
    });
    if (kcOpts.modernPlanets) {
      ['uranus','neptune','pluto'].forEach(function(k) {
        var p = chart[k]; if (!p) return;
        (res[p.sign] = res[p.sign] || []).push({ abbr: KC_OUTER_ABBR[k], color: KC_OUTER_COLOR[k] });
      });
    }
    return res;
  }

  // Render stacked planet abbreviations centered at (cx, cy0)
  function kcPlText(list, cx, cy0, fs, dy, max) {
    var out = '', n = max ? Math.min(list.length, max) : list.length;
    for (var i = 0; i < n; i++) {
      out += '<text x="' + cx.toFixed(1) + '" y="' + (cy0 + i * dy).toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-size="' + fs + '" font-weight="700" fill="' + list[i].color + '">' + list[i].abbr + '</text>';
    }
    return out;
  }

  // ── South Indian (4×4 fixed-rashi grid, 300×300) ──────────────────────────
  function kcSouthSvg(chart, hl) {
    var C = 75;                          // cell size
    var S = 4 * C;                       // 300
    var GRID = [[11,0,1,2],[10,-1,-1,3],[9,-1,-1,4],[8,7,6,5]];
    var lag  = chart.lagna.sign;
    var byR  = kcByRashi(chart);

    // Theme colours (warm saffron-brown)
    var LN  = '#7c4215';   // grid lines
    var TC  = '#3d1f06';   // rashi name text
    var HN  = '#c8590a';   // house numbers (saffron)
    var BG  = '#fffef8';   // overall background
    var CB  = '#fef2da';   // center cell
    var DL  = '#c4956a';   // D1 label
    var SW  = 1.5;

    var bg = '', lines = '', content = '';

    // Outer border + background
    bg += '<rect x="0" y="0" width="' + S + '" height="' + S + '" fill="' + BG + '" stroke="' + LN + '" stroke-width="2.8" rx="2"/>';

    // Inner grid lines (full width/height)
    [1,2,3].forEach(function(i) {
      lines += '<line x1="' + (i*C) + '" y1="0" x2="' + (i*C) + '" y2="' + S + '" stroke="' + LN + '" stroke-width="' + SW + '"/>';
      lines += '<line x1="0" y1="' + (i*C) + '" x2="' + S + '" y2="' + (i*C) + '" stroke="' + LN + '" stroke-width="' + SW + '"/>';
    });

    // Center merged box (2×2 cells: x=75..225, y=75..225) — cover the inner grid lines
    bg += '<rect x="' + C + '" y="' + C + '" width="' + (2*C) + '" height="' + (2*C) + '" fill="' + CB + '" stroke="' + LN + '" stroke-width="' + SW + '"/>';
    // Swastika symbol in centre
    content += '<text x="150" y="143" text-anchor="middle" dominant-baseline="central"' +
               ' font-size="36" fill="#c8200a" font-family="serif" opacity="0.90">卐</text>';
    content += '<text x="150" y="168" text-anchor="middle" dominant-baseline="central"' +
               ' font-size="9" fill="' + DL + '">D1</text>';

    GRID.forEach(function(row, ri) {
      row.forEach(function(rashi, ci) {
        if (rashi < 0) return;
        var x = ci * C, y = ri * C;
        var cx = x + C / 2, cy = y + C / 2;
        var h   = ((rashi - lag + 12) % 12) + 1;
        var isLag = (rashi === lag);
        var isHl  = hl && hl.indexOf(h) >= 0;

        // Cell highlight fill
        if (isHl) bg += '<rect x="' + (x+1) + '" y="' + (y+1) + '" width="' + (C-2) + '" height="' + (C-2) + '" fill="rgba(200,89,10,0.13)"/>';

        // Lagna diagonal X
        if (isLag) {
          content += '<line x1="' + (x+5) + '" y1="' + (y+5) + '" x2="' + (x+C-5) + '" y2="' + (y+C-5) + '" stroke="' + KC_LAGNA_COLOR + '" stroke-width="1.4" opacity="0.70"/>';
          content += '<line x1="' + (x+C-5) + '" y1="' + (y+5) + '" x2="' + (x+5) + '" y2="' + (y+C-5) + '" stroke="' + KC_LAGNA_COLOR + '" stroke-width="1.4" opacity="0.70"/>';
        }

        // House number (top-left, small) — saffron
        content += '<text x="' + (x+4) + '" y="' + (y+12) + '" font-size="8" fill="' + HN + '" dominant-baseline="hanging">' + h + '</text>';
        // Rashi abbreviation (top-center, bold)
        content += '<text x="' + cx + '" y="' + (y+13) + '" text-anchor="middle" dominant-baseline="hanging" font-size="9.5" font-weight="700" fill="' + TC + '">' + kcRashiShort(rashi) + '</text>';
        // Planets (centered below rashi name)
        content += kcPlText(byR[rashi] || [], cx, y + 30, 9, 11, 4);
      });
    });

    return '<svg viewBox="0 0 ' + S + ' ' + S + '" xmlns="http://www.w3.org/2000/svg" class="kc-svg">' + bg + lines + content + '</svg>';
  }

  // ── North Indian (rich square chart, 420×420, matching traditional style) ──
  function kcNorthSvg(chart, hl) {
    var S = 420;

    // ── Grid key-points ──────────────────────────────────────────────────────
    var TL=[30,30],  N=[210,30],  TR=[390,30];
    var W=[30,210],  C=[210,210], E=[390,210];
    var BL=[30,390], SB=[210,390],BR=[390,390];
    var M1=[120,120],M2=[300,120],M3=[300,300],M4=[120,300];

    // House → polygon vertices, centroid, is-diamond flag
    var HS = [
      null,
      { pts:[N,M2,C,M1],  cx:210,cy:108, d:true  },   // H1  top diamond
      { pts:[TL,N,M1],    cx:112,cy:63           },   // H2  top-LEFT  (counter-clockwise)
      { pts:[TL,M1,W],    cx:62, cy:118          },   // H3  left-top
      { pts:[M4,W,M1,C],  cx:102,cy:210, d:true  },   // H4  LEFT diamond
      { pts:[BL,W,M4],    cx:62, cy:303          },   // H5  left-bottom
      { pts:[SB,BL,M4],   cx:112,cy:358          },   // H6  bottom-left
      { pts:[M3,SB,M4,C], cx:210,cy:312, d:true  },   // H7  bottom diamond
      { pts:[BR,SB,M3],   cx:308,cy:358          },   // H8  bottom-right
      { pts:[E,BR,M3],    cx:358,cy:303          },   // H9  right-bottom
      { pts:[M2,E,M3,C],  cx:318,cy:210, d:true  },   // H10 RIGHT diamond
      { pts:[TR,E,M2],    cx:358,cy:118          },   // H11 right-top
      { pts:[N,TR,M2],    cx:308,cy:63           }    // H12 top-RIGHT
    ];

    var MEANING = [
      '','Body · Physique','Wealth · Family','Brother · Courage',
      'Mother · Home','Children · Study','Enemies · Health',
      'Spouse · Partner','Longevity · Debts','Fortune · Dharma',
      'Career · Status','Gains · Profits','Expenses · Foreign'
    ];

    var lag = chart.lagna ? (chart.lagna.sign || 0) : 0;
    var byH = kcByHouse(chart);

    function pts(arr) {
      return arr.map(function(p){ return p[0]+','+p[1]; }).join(' ');
    }

    var out = '';

    // ── Defs ─────────────────────────────────────────────────────────────────
    out += '<defs>';
    out += '<radialGradient id="nbg" cx="50%" cy="50%" r="70%">' +
           '<stop offset="0%" stop-color="#f8e8c0"/>' +
           '<stop offset="100%" stop-color="#e8ce96"/></radialGradient>';
    out += '<linearGradient id="nfr" x1="0" y1="0" x2="1" y2="1">' +
           '<stop offset="0%" stop-color="#d4822e"/>' +
           '<stop offset="100%" stop-color="#a85420"/></linearGradient>';
    // Drop shadow filter for hover
    out += '<filter id="ngl" x="-30%" y="-30%" width="160%" height="160%">' +
           '<feGaussianBlur stdDeviation="4" result="b"/>' +
           '<feFlood flood-color="#c87532" flood-opacity="0.55" result="c"/>' +
           '<feComposite in="c" in2="b" operator="in" result="s"/>' +
           '<feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    out += '</defs>';

    // ── Frame ─────────────────────────────────────────────────────────────────
    // Outer orange rounded frame
    out += '<rect x="1" y="1" width="418" height="418" rx="22" fill="url(#nfr)"/>';
    // Inner warm beige chart background
    out += '<rect x="16" y="16" width="388" height="388" rx="12" fill="url(#nbg)"/>';
    // Double inner border line
    out += '<rect x="24" y="24" width="372" height="372" rx="8" fill="none" stroke="#c87532" stroke-width="1.8"/>';
    out += '<rect x="27" y="27" width="366" height="366" rx="6" fill="none" stroke="#d49a5a" stroke-width="0.7"/>';

    // Decorative petal / lozenge at each midpoint (N, E, S, W)
    // N – top center
    out += '<path d="M210,6 Q222,16 210,26 Q198,16 210,6Z" fill="#8B3A12" opacity="0.9"/>';
    out += '<path d="M210,10 Q219,18 210,22 Q201,18 210,10Z" fill="#e8a050" opacity="0.7"/>';
    // E – right center
    out += '<path d="M414,210 Q404,222 394,210 Q404,198 414,210Z" fill="#8B3A12" opacity="0.9"/>';
    out += '<path d="M410,210 Q402,219 398,210 Q402,201 410,210Z" fill="#e8a050" opacity="0.7"/>';
    // S – bottom center
    out += '<path d="M210,414 Q198,404 210,394 Q222,404 210,414Z" fill="#8B3A12" opacity="0.9"/>';
    out += '<path d="M210,410 Q201,402 210,398 Q219,402 210,410Z" fill="#e8a050" opacity="0.7"/>';
    // W – left center
    out += '<path d="M6,210 Q16,198 26,210 Q16,222 6,210Z" fill="#8B3A12" opacity="0.9"/>';
    out += '<path d="M10,210 Q18,201 22,210 Q18,219 10,210Z" fill="#e8a050" opacity="0.7"/>';

    // ── House cells ───────────────────────────────────────────────────────────
    for (var h = 1; h <= 12; h++) {
      var sl  = HS[h];
      var ri  = (lag + h - 1) % 12;
      var isH1= (h === 1);
      var isHl= hl && hl.indexOf(h) >= 0;
      var cx  = sl.cx, cy = sl.cy;
      var big = sl.d;                   // diamond cell = more space

      var cellFill = isHl ? 'rgba(200,89,10,0.2)'
                   : isH1 ? 'rgba(200,89,10,0.07)'
                   : 'rgba(255,255,255,0.12)';

      // Polygon
      out += '<polygon class="kc-north-house" data-kc-north-house="'+h+'"'+
             ' points="'+pts(sl.pts)+'"'+
             ' fill="'+cellFill+'" stroke="#c87532"'+
             ' stroke-width="'+(big?'2':'1.6')+'" stroke-linejoin="round"/>';

      // Large watermark house number
      out += '<text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" dominant-baseline="central"'+
             ' font-size="'+(big?'52':'38')+'" font-weight="900"'+
             ' fill="rgba(160,75,15,0.14)">'+h+'</text>';

      // Lagna / ascendant marker in H1
      if (isH1) {
        out += '<text x="'+cx+'" y="'+(cy-36)+'" text-anchor="middle" dominant-baseline="central"'+
               ' font-size="17" fill="#c87532" font-weight="700">ↇ</text>';
      }

      // Rashi abbreviation (header)
      var rashiY = cy - (big ? 22 : 16);
      out += '<text x="'+cx+'" y="'+rashiY+'"'+
             ' text-anchor="middle" dominant-baseline="central"'+
             ' font-size="'+(big?'10':'9')+'" font-weight="700" fill="#3d1f06">'+
             kcRashiShort(ri)+'</text>';

      // Planets (stacked above center)
      var hPlanets = byH[h] || [];
      var plY0 = cy - (big ? 8 : 5);
      hPlanets.forEach(function(pl, pi) {
        out += '<text x="'+cx+'" y="'+(plY0 + pi*11)+'"'+
               ' text-anchor="middle" dominant-baseline="central"'+
               ' font-size="'+(big?'9.5':'8.5')+'" font-weight="700" fill="'+pl.color+'">'+
               pl.abbr+'</text>';
      });

      // House meaning (italic, small, below center)
      var mn = MEANING[h] || '';
      if (mn) {
        var parts = mn.split(' · ');
        var mY = cy + (big ? 24 : 17);
        if (big && parts.length === 2) {
          out += '<text x="'+cx+'" y="'+mY+'" text-anchor="middle" dominant-baseline="central"'+
                 ' font-size="8" fill="#7c4215" font-style="italic">'+parts[0]+'</text>';
          out += '<text x="'+cx+'" y="'+(mY+11)+'" text-anchor="middle" dominant-baseline="central"'+
                 ' font-size="8" fill="#7c4215" font-style="italic">'+parts[1]+'</text>';
        } else {
          var short = big ? mn : parts[0];
          out += '<text x="'+cx+'" y="'+mY+'" text-anchor="middle" dominant-baseline="central"'+
                 ' font-size="7.5" fill="#7c4215" font-style="italic">'+short+'</text>';
        }
      }
    }

    return '<svg viewBox="0 0 420 420" xmlns="http://www.w3.org/2000/svg" class="kc-svg">'+out+'</svg>';
  }

  // ── East Indian (Oriya/Bengali) 3×3 rectangular grid ─────────────────────
  // House layout: [H3+H4][H2][H1+H12] / [H5][center][H11] / [H6+H7][H8][H9+H10]
  // Corner diagonals from reference image:
  //   TL "/": H3 upper-left  (label TL),  H4 lower-right (label BL)
  //   TR "/": H1 upper-left  (label TL),  H12 lower-right (label BR)
  //   BL "/": H6 upper-left  (label TL),  H7 lower-right (label BL)
  //   BR "\": H10 upper-right (label TR), H9 lower-left  (label BL)
  function kcEastSvg(chart, hl) {
    var CW = 146, CH = 97;
    var PAD = 2;
    var X = [PAD, PAD+CW, PAD+2*CW, PAD+3*CW];
    var Y = [PAD, PAD+CH, PAD+2*CH, PAD+3*CH];
    var VW = PAD*2 + 3*CW;
    var VH = PAD*2 + 3*CH;
    var lag = chart.lagna ? (chart.lagna.sign || 0) : 0;
    var byH = kcByHouse(chart);
    var LN = '#7c4215';   // warm saffron-brown for grid lines
    var TC = '#3d1f06';   // dark warm brown for rashi text
    var HN = '#c8590a';   // saffron for house numbers
    var BG = '#fffef8';   // warm white background
    var CB = '#fef2da';   // warm amber for center cell
    var DL = '#c4956a';   // warm tan for D1 label
    var SW = 1.5;

    function rn(h)  { return kcRashiShort((lag + h - 1) % 12); }
    function hhl(h) { return hl && hl.indexOf(h) >= 0; }
    function pl(h, px, py) { return kcPlText(byH[h]||[], px, py, 9, 11); }

    var out = '';

    // Background + outer border
    out += '<rect x="0" y="0" width="'+VW+'" height="'+VH+'" fill="'+BG+'"/>';
    out += '<rect x="'+X[0]+'" y="'+Y[0]+'" width="'+(3*CW)+'" height="'+(3*CH)+
           '" fill="none" stroke="'+LN+'" stroke-width="2.8" rx="1"/>';

    // Inner grid lines
    [1,2].forEach(function(i) {
      out += '<line x1="'+X[i]+'" y1="'+Y[0]+'" x2="'+X[i]+'" y2="'+Y[3]+
             '" stroke="'+LN+'" stroke-width="'+SW+'"/>';
      out += '<line x1="'+X[0]+'" y1="'+Y[i]+'" x2="'+X[3]+'" y2="'+Y[i]+
             '" stroke="'+LN+'" stroke-width="'+SW+'"/>';
    });

    // ── Helper: "/" corner cell, lower-house label on LEFT (TL and BL cells) ──
    // Diagonal from TR(x1,y0) → BL(x0,y1)
    //   upper-left  (TL,TR,BL): hA — rashi at TL corner  (top-left)
    //   lower-right (TR,BR,BL): hB — rashi at BL endpoint (bottom-left)
    // "/" diagonal — hA upper-left triangle (label TL), hB lower-right triangle (label BL)
    function fsCellLeft(x0,y0,x1,y1, hA,hB) {
      var cAx=x0+Math.round((x1-x0)*0.33), cAy=y0+Math.round((y1-y0)*0.33);
      var cBx=x0+Math.round((x1-x0)*0.67), cBy=y0+Math.round((y1-y0)*0.67);
      if (hhl(hA)) out += '<polygon points="'+x0+','+y0+' '+x1+','+y0+' '+x0+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      if (hhl(hB)) out += '<polygon points="'+x1+','+y0+' '+x1+','+y1+' '+x0+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      out += '<line x1="'+x1+'" y1="'+y0+'" x2="'+x0+'" y2="'+y1+
             '" stroke="'+LN+'" stroke-width="'+SW+'"/>';
      out += '<text x="'+(x0+4)+'" y="'+(y0+13)+'"'+
             ' dominant-baseline="hanging" font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hA)+'</text>';
      out += '<text x="'+(x1-4)+'" y="'+(y0+13)+'" text-anchor="end"'+
             ' dominant-baseline="hanging" font-size="8" fill="'+HN+'">'+hA+'</text>';
      out += pl(hA, cAx, cAy);
      out += '<text x="'+(x0+4)+'" y="'+(y1-14)+'"'+
             ' font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hB)+'</text>';
      out += '<text x="'+(x1-4)+'" y="'+(y0+26)+'" text-anchor="end"'+
             ' font-size="8" fill="'+HN+'">'+hB+'</text>';
      out += pl(hB, cBx, cBy-6);
    }

    // "/" diagonal — hA upper-left (label TL), hB lower-right (label BR) — used for TR
    function fsCellRight(x0,y0,x1,y1, hA,hB) {
      var cAx=x0+Math.round((x1-x0)*0.33), cAy=y0+Math.round((y1-y0)*0.33);
      var cBx=x0+Math.round((x1-x0)*0.67), cBy=y0+Math.round((y1-y0)*0.67);
      if (hhl(hA)) out += '<polygon points="'+x0+','+y0+' '+x1+','+y0+' '+x0+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      if (hhl(hB)) out += '<polygon points="'+x1+','+y0+' '+x1+','+y1+' '+x0+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      out += '<line x1="'+x1+'" y1="'+y0+'" x2="'+x0+'" y2="'+y1+
             '" stroke="'+LN+'" stroke-width="'+SW+'"/>';
      out += '<text x="'+(x0+4)+'" y="'+(y0+13)+'"'+
             ' dominant-baseline="hanging" font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hA)+'</text>';
      out += '<text x="'+(x0+4)+'" y="'+(y1-14)+'"'+
             ' font-size="8" fill="'+HN+'">'+hA+'</text>';
      out += pl(hA, cAx, cAy);
      out += '<text x="'+(x1-4)+'" y="'+(y1-14)+'" text-anchor="end"'+
             ' font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hB)+'</text>';
      out += '<text x="'+(x1-4)+'" y="'+(y1-26)+'" text-anchor="end"'+
             ' font-size="8" fill="'+HN+'">'+hB+'</text>';
      out += pl(hB, cBx, cBy-6);
    }

    // "\" diagonal — hA upper-right (label TR), hB lower-left (label BL)
    function bsCell(x0,y0,x1,y1, hA,hB) {
      var cAx=x0+Math.round((x1-x0)*0.67), cAy=y0+Math.round((y1-y0)*0.33);
      var cBx=x0+Math.round((x1-x0)*0.33), cBy=y0+Math.round((y1-y0)*0.67);
      if (hhl(hA)) out += '<polygon points="'+x0+','+y0+' '+x1+','+y0+' '+x1+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      if (hhl(hB)) out += '<polygon points="'+x0+','+y0+' '+x0+','+y1+' '+x1+','+y1+
                           '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      out += '<line x1="'+x0+'" y1="'+y0+'" x2="'+x1+'" y2="'+y1+
             '" stroke="'+LN+'" stroke-width="'+SW+'"/>';
      out += '<text x="'+(x1-4)+'" y="'+(y0+13)+'" text-anchor="end"'+
             ' dominant-baseline="hanging" font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hA)+'</text>';
      out += '<text x="'+(x0+4)+'" y="'+(y0+13)+'"'+
             ' dominant-baseline="hanging" font-size="8" fill="'+HN+'">'+hA+'</text>';
      out += pl(hA, cAx, cAy);
      out += '<text x="'+(x0+4)+'" y="'+(y1-14)+'"'+
             ' font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(hB)+'</text>';
      out += '<text x="'+(x0+4)+'" y="'+(y0+26)+'"'+
             ' font-size="8" fill="'+HN+'">'+hB+'</text>';
      out += pl(hB, cBx, cBy-6);
    }

    // ── Corner cells ───────────────────────────────────────────────────────
    bsCell(     X[0],Y[0],X[1],Y[1], 3, 4);   // TL "\"  H3 top-right, H4 bottom-left
    fsCellRight(X[2],Y[0],X[3],Y[1], 1, 12);  // TR "/"  H1 top-left,  H12 bottom-right
    fsCellLeft( X[0],Y[2],X[1],Y[3], 6, 7);   // BL "/"  H6 top-left,  H7 bottom-right
    bsCell(     X[2],Y[2],X[3],Y[3], 10, 9);  // BR "\"  H10 top-right, H9 bottom-left

    // ── Edge cells (single house each) ────────────────────────────────────
    function edgeCell(h, ex, ey) {
      var cx = ex+CW/2;
      if (hhl(h)) out += '<rect x="'+ex+'" y="'+ey+'" width="'+CW+'" height="'+CH+
                          '" fill="rgba(200,89,10,0.13)" stroke="none"/>';
      out += '<text x="'+cx+'" y="'+(ey+14)+'" text-anchor="middle"'+
             ' dominant-baseline="hanging" font-size="9.5" font-weight="700" fill="'+TC+'">'+rn(h)+'</text>';
      out += '<text x="'+(ex+5)+'" y="'+(ey+14)+'"'+
             ' dominant-baseline="hanging" font-size="8" fill="'+HN+'">'+h+'</text>';
      out += pl(h, cx, ey+29);
    }
    edgeCell(2,  X[1], Y[0]);
    edgeCell(5,  X[0], Y[1]);
    edgeCell(11, X[2], Y[1]);
    edgeCell(8,  X[1], Y[2]);

    // ── Centre cell: Swastika decoration ───────────────────────────────────
    (function() {
      var cx = X[1]+CW/2, cy = Y[1]+CH/2;
      out += '<rect x="'+X[1]+'" y="'+Y[1]+'" width="'+CW+'" height="'+CH+'" fill="'+CB+'" stroke="none"/>';
      out += '<text x="'+cx+'" y="'+cy+'" text-anchor="middle"'+
             ' dominant-baseline="central" font-size="30" fill="#c8200a"'+
             ' font-family="serif" opacity="0.90">卐</text>';
      out += '<text x="'+cx+'" y="'+(cy+22)+'" text-anchor="middle"'+
             ' font-size="8" fill="'+DL+'">D1</text>';
    })();

    return '<svg viewBox="0 0 '+VW+' '+VH+'" xmlns="http://www.w3.org/2000/svg" class="kc-svg">'+out+'</svg>';
  }

  // Shared diamond renderer (offset shifts which physical slot holds H1)
  function kcDiamondSvg(chart, hl, offset) {
    var P = {
      TL:[0,0],   N:[150,0],  TR:[300,0],
      W:[0,150],  C:[150,150], E:[300,150],
      BL:[0,300], S:[150,300], BR:[300,300],
      M1:[75,75], M2:[225,75], M3:[225,225], M4:[75,225]
    };
    // 12 physical slots in clockwise order, starting from top diamond
    var SLOTS = [
      { pts:[P.N,P.M2,P.C,P.M1],     cx:150, cy:75  },  // slot 0
      { pts:[P.N,P.TR,P.M2],          cx:225, cy:25  },  // slot 1
      { pts:[P.TR,P.E,P.M2],          cx:272, cy:75  },  // slot 2
      { pts:[P.M2,P.E,P.M3,P.C],      cx:225, cy:150 },  // slot 3
      { pts:[P.E,P.BR,P.M3],          cx:272, cy:225 },  // slot 4
      { pts:[P.BR,P.S,P.M3],          cx:225, cy:272 },  // slot 5
      { pts:[P.M3,P.S,P.M4,P.C],      cx:150, cy:225 },  // slot 6
      { pts:[P.S,P.BL,P.M4],          cx:75,  cy:272 },  // slot 7
      { pts:[P.BL,P.W,P.M4],          cx:25,  cy:225 },  // slot 8
      { pts:[P.M4,P.W,P.M1,P.C],      cx:75,  cy:150 },  // slot 9
      { pts:[P.TL,P.M1,P.W],          cx:25,  cy:75  },  // slot 10
      { pts:[P.TL,P.N,P.M1],          cx:75,  cy:25  }   // slot 11
    ];
    var lag = chart.lagna.sign;
    var byH = kcByHouse(chart);
    var polys = '', texts = '';

    for (var s = 0; s < 12; s++) {
      var h  = ((s - offset + 12) % 12) + 1;
      var sl = SLOTS[s];
      var isHl = hl && hl.indexOf(h) >= 0;
      var isH1 = (h === 1);
      var fill = isHl ? 'rgba(200,89,10,0.14)' : (isH1 ? 'rgba(200,89,10,0.05)' : '#fff');
      var stroke = '#2c3e50';
      polys += '<polygon points="' + sl.pts.map(function(p){return p[0]+','+p[1];}).join(' ') + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>';

      var rashiIdx = (lag + h - 1) % 12;
      var cx = sl.cx, cy = sl.cy;
      var planets = byH[h] || [];

      // Sign num (very small, top of centroid)
      texts += '<text x="' + cx + '" y="' + (cy - 15) + '" text-anchor="middle" dominant-baseline="central" font-size="7.5" fill="#bdbdbd">' + KC_RASHI_NUM[rashiIdx] + '</text>';
      // Rashi abbr
      texts += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="#37474f">' + kcRashiShort(rashiIdx) + '</text>';
      // Planets
      texts += kcPlText(planets, cx, cy + 10, 9, 11, 4);
    }

    return '<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" class="kc-svg">' + polys + texts + '</svg>';
  }

  // ── West / Circular (rich donut chart, 420×420) ──────────────────────────
  function kcWestSvg(chart, hl) {
    var CX = 210, CY = 210;
    var R1  = 198;  // outer ring outer edge
    var R2  = 162;  // outer ring inner edge (sign band inner)
    var R3  = 155;  // degree-tick band outer
    var R4  = 143;  // degree-tick band inner / spoke extent
    var RC  = 46;   // inner center circle radius

    var RASHI_FULL = [
      'Mesha','Vrishabha','Mithuna','Karka',
      'Simha','Kanya','Tula','Vrishchika',
      'Dhanu','Makara','Kumbha','Meena'
    ];
    var RASHI_COLORS = [
      '#e8734a','#5cb870','#c8d450','#7bb8d4',
      '#f0a500','#c4a265','#5ab0e0','#b0303a',
      '#8855cc','#4a7fb5','#50b4c8','#4db896'
    ];
    var PLANET_KEYS = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'];
    var PLANET_NAMES_HI = {
      sun:'Surya', moon:'Chandra', mars:'Mangal', mercury:'Budha',
      jupiter:'Guru', venus:'Shukra', saturn:'Shani', rahu:'Rahu', ketu:'Ketu'
    };
    var PL_CLR = {
      sun:'#e53935', moon:'#1565c0', mars:'#b71c1c', mercury:'#2e7d32',
      jupiter:'#e65100', venus:'#6a1b9a', saturn:'#37474f', rahu:'#263238', ketu:'#4e342e'
    };

    var lagSign = chart.lagna ? (chart.lagna.sign || 0) : 0;
    var lagDeg  = chart.lagna ? (chart.lagna.degree || 0) : 0;
    var lagAbs  = lagSign * 30 + lagDeg;

    // SVG angle: lagna at top (270°), zodiac clockwise
    function toA(eclDeg) {
      var diff = ((eclDeg - lagAbs) % 360 + 360) % 360;
      return 270 + diff;
    }

    function polar(aDeg, r) {
      var rad = aDeg * Math.PI / 180;
      return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
    }

    var defs = '', bg = '', rings = '', ticks = '', spokes = '', texts = '', planetsLayer = '', center = '';

    bg += '<circle cx="'+CX+'" cy="'+CY+'" r="'+(R1+2)+'" fill="#fef2da" stroke="#7c4215" stroke-width="1.5"/>';

    // 12 rashi sectors
    for (var i = 0; i < 12; i++) {
      var rashiIdx = (lagSign + i) % 12;
      // Use linear angles (no mod) so arc wrapping is handled by trig
      var LA1 = 270 + i * 30;
      var LA2 = LA1 + 30;
      var midA = LA1 + 15;
      var normMid = ((midA % 360) + 360) % 360;
      var isLower = (normMid > 0 && normMid < 180);
      var isHl = hl && hl.indexOf(i + 1) >= 0;

      var fill = RASHI_COLORS[rashiIdx];
      var p1 = polar(LA1, R1), p2 = polar(LA2, R1), p3 = polar(LA2, R2), p4 = polar(LA1, R2);

      // Outer rashi sector
      rings += '<path class="kc-west-sector" data-kc-sector="'+i+'" d="M'+p1[0].toFixed(2)+','+p1[1].toFixed(2)+
               ' A'+R1+','+R1+' 0 0,1 '+p2[0].toFixed(2)+','+p2[1].toFixed(2)+
               ' L'+p3[0].toFixed(2)+','+p3[1].toFixed(2)+
               ' A'+R2+','+R2+' 0 0,0 '+p4[0].toFixed(2)+','+p4[1].toFixed(2)+'Z"'+
               ' fill="'+fill+'" stroke="white" stroke-width="1.5" opacity="'+(isHl?'1':'0.87')+'"/>';

      // Highlight overlay in inner area
      if (isHl) {
        var hp1 = polar(LA1, R4), hp2 = polar(LA2, R4), hp3 = polar(LA2, RC+2), hp4 = polar(LA1, RC+2);
        rings += '<path d="M'+hp1[0].toFixed(2)+','+hp1[1].toFixed(2)+
                 ' A'+R4+','+R4+' 0 0,1 '+hp2[0].toFixed(2)+','+hp2[1].toFixed(2)+
                 ' L'+hp3[0].toFixed(2)+','+hp3[1].toFixed(2)+
                 ' A'+(RC+2)+','+(RC+2)+' 0 0,0 '+hp4[0].toFixed(2)+','+hp4[1].toFixed(2)+'Z"'+
                 ' fill="rgba(200,89,10,0.18)" stroke="none"/>';
      }

      // TextPath arc for rashi name (curved text along the sign band)
      var arcR = (R1 + R2) / 2;
      var arcId = 'rwa' + i;
      var pA1 = polar(LA1 + 2.5, arcR), pA2 = polar(LA2 - 2.5, arcR);
      if (!isLower) {
        // Upper half: clockwise arc — text sits on top (outside) of path → readable
        defs += '<path id="'+arcId+'" d="M'+pA1[0].toFixed(2)+','+pA1[1].toFixed(2)+
                ' A'+arcR+','+arcR+' 0 0,1 '+pA2[0].toFixed(2)+','+pA2[1].toFixed(2)+'" fill="none"/>';
      } else {
        // Lower half: reversed (counterclockwise) arc — text sits below path → readable
        defs += '<path id="'+arcId+'" d="M'+pA2[0].toFixed(2)+','+pA2[1].toFixed(2)+
                ' A'+arcR+','+arcR+' 0 0,0 '+pA1[0].toFixed(2)+','+pA1[1].toFixed(2)+'" fill="none"/>';
      }
      texts += '<text font-size="9.5" font-weight="700" fill="white" text-anchor="middle" dominant-baseline="auto">'+
               '<textPath href="#'+arcId+'" startOffset="50%">'+RASHI_FULL[rashiIdx]+'</textPath></text>';

      // House number in inner disc area
      var hnPt = polar(midA, (R4 + RC) / 2 + 10);
      texts += '<text x="'+hnPt[0].toFixed(1)+'" y="'+hnPt[1].toFixed(1)+'"'+
               ' text-anchor="middle" dominant-baseline="central" font-size="7.5" fill="#c8590a" font-weight="700">'+(i+1)+'</text>';

      // Spoke at house cusp (inner disc edge to tick ring)
      var sp1 = polar(LA1, RC+2), sp2 = polar(LA1, R4);
      spokes += '<line x1="'+sp1[0].toFixed(2)+'" y1="'+sp1[1].toFixed(2)+
                '" x2="'+sp2[0].toFixed(2)+'" y2="'+sp2[1].toFixed(2)+
                '" stroke="rgba(124,66,21,0.45)" stroke-width="0.9"/>';

      // Degree tick marks within each sector (every 1°, labelled every 5°)
      for (var d = 1; d <= 29; d++) {
        var tA = LA1 + d;
        var maj = (d % 5 === 0);
        var tp1 = polar(tA, R3), tp2 = polar(tA, maj ? R4 : R3 - 4);
        ticks += '<line x1="'+tp1[0].toFixed(2)+'" y1="'+tp1[1].toFixed(2)+
                 '" x2="'+tp2[0].toFixed(2)+'" y2="'+tp2[1].toFixed(2)+
                 '" stroke="rgba(124,66,21,0.25)" stroke-width="'+(maj?'0.9':'0.45')+'"/>';
        if (maj) {
          var lp = polar(tA, R4 - 8);
          var normTA = ((tA % 360) + 360) % 360;
          var lrot = (normTA >= 180) ? (tA + 90) : (tA - 90);
          ticks += '<text x="'+lp[0].toFixed(2)+'" y="'+lp[1].toFixed(2)+'"'+
                   ' text-anchor="middle" dominant-baseline="central" font-size="6" fill="#a07040"'+
                   ' transform="rotate('+lrot.toFixed(0)+','+lp[0].toFixed(2)+','+lp[1].toFixed(2)+')">' + d + '</text>';
        }
      }
    }

    // Degree-band ring border
    rings += '<circle cx="'+CX+'" cy="'+CY+'" r="'+R2+'" fill="none" stroke="rgba(124,66,21,0.20)" stroke-width="0.8"/>';
    rings += '<circle cx="'+CX+'" cy="'+CY+'" r="'+R3+'" fill="none" stroke="rgba(124,66,21,0.15)" stroke-width="0.6"/>';
    rings += '<circle cx="'+CX+'" cy="'+CY+'" r="'+R4+'" fill="none" stroke="rgba(124,66,21,0.35)" stroke-width="0.9"/>';

    // Inner disc
    center += '<circle cx="'+CX+'" cy="'+CY+'" r="'+R4+'" fill="#fffef8" stroke="none"/>';
    center += '<circle cx="'+CX+'" cy="'+CY+'" r="'+RC+'" fill="#fef2da" stroke="#7c4215" stroke-width="1.2"/>';
    // Swastika + D1 in centre
    center += '<text x="'+CX+'" y="'+(CY-4)+'" text-anchor="middle" dominant-baseline="central"'+
              ' font-size="26" fill="#c8200a" font-family="serif" opacity="0.90">卐</text>';
    center += '<text x="'+CX+'" y="'+(CY+20)+'" text-anchor="middle" dominant-baseline="central"'+
              ' font-size="7.5" fill="#c4956a">D1</text>';

    // Lagna marker triangle at top (pointing outward)
    var lt = polar(270, R1 + 11), ll = polar(265, R1 + 2), lr2 = polar(275, R1 + 2);
    center += '<polygon points="'+lt[0].toFixed(1)+','+lt[1].toFixed(1)+' '+
              ll[0].toFixed(1)+','+ll[1].toFixed(1)+' '+lr2[0].toFixed(1)+','+lr2[1].toFixed(1)+
              '" fill="#c8590a"/>';
    // "I" label inside near top
    var iLbl = polar(270, R4 - 16);
    texts += '<text x="'+iLbl[0].toFixed(1)+'" y="'+iLbl[1].toFixed(1)+
             '" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="700" fill="#c8590a">I</text>';

    // Planet placement — place at exact ecliptic degree angle, vary radius for clusters
    var planetList = [];
    planetList.push({ angle: 270, name: 'As', color: '#c8590a', key: 'lagna' });
    PLANET_KEYS.forEach(function(k) {
      var p = chart[k]; if (!p) return;
      var absEcl = p.sign * 30 + (p.degree || 0);
      planetList.push({ angle: toA(absEcl), name: PLANET_NAMES_HI[k], color: PL_CLR[k], key: k });
    });

    // Sort by angle and assign radii to clustered planets
    planetList.sort(function(a, b) { return a.angle - b.angle; });
    var R_BASE = 116, R_STEP = 16, R_MIN = RC + 14, THRESH = 11;
    var inGroup = false, groupStart = 0, groupCount = 0;
    planetList.forEach(function(pl, idx) {
      if (idx === 0) { pl.r = R_BASE; groupStart = pl.angle; groupCount = 0; return; }
      if (Math.abs(pl.angle - groupStart) < THRESH) {
        groupCount++;
        pl.r = Math.max(R_BASE - groupCount * R_STEP, R_MIN);
      } else {
        groupStart = pl.angle; groupCount = 0; pl.r = R_BASE;
      }
    });

    // Draw planet lines and labels
    planetList.forEach(function(pl) {
      var pp = polar(pl.angle, pl.r);
      var cp = polar(pl.angle, RC + 3);
      // Line from center to planet dot
      planetsLayer += '<line x1="'+cp[0].toFixed(2)+'" y1="'+cp[1].toFixed(2)+
                      '" x2="'+pp[0].toFixed(2)+'" y2="'+pp[1].toFixed(2)+
                      '" stroke="'+pl.color+'" stroke-width="0.75" opacity="0.5"/>';
      // Planet dot
      planetsLayer += '<circle class="kc-west-planet-dot" data-kc-planet="'+pl.key+'" cx="'+pp[0].toFixed(2)+'" cy="'+pp[1].toFixed(2)+
                      '" r="3" fill="'+pl.color+'" stroke="white" stroke-width="0.8"/>';
      // Planet name — rotated tangentially, readable in both halves
      var normA = ((pl.angle % 360) + 360) % 360;
      var rot = (normA >= 180) ? (pl.angle + 90) : (pl.angle - 90);
      var np = polar(pl.angle, pl.r);
      planetsLayer += '<text x="'+np[0].toFixed(2)+'" y="'+(np[1] - 5).toFixed(2)+'"'+
                      ' text-anchor="middle" dominant-baseline="auto"'+
                      ' font-size="7.5" font-weight="700" fill="'+pl.color+'"'+
                      ' transform="rotate('+rot.toFixed(0)+','+np[0].toFixed(2)+','+np[1].toFixed(2)+')">' +
                      pl.name + '</text>';
    });

    return '<svg viewBox="0 0 420 420" xmlns="http://www.w3.org/2000/svg" class="kc-svg">' +
      '<defs>' + defs + '</defs>' +
      bg + rings + ticks + spokes + center + planetsLayer + texts +
      '</svg>';
  }

  function kcRenderSvg(style, chart, hl) {
    if (style === 'south') return kcSouthSvg(chart, hl);
    if (style === 'east')  return kcEastSvg(chart, hl);
    if (style === 'west')  return kcWestSvg(chart, hl);
    return kcNorthSvg(chart, hl);
  }

  // ── West chart interactive hover effects ────────────────────────────────────
  function kcWestBindHover(wrap, chart) {
    var svg = wrap.querySelector('svg.kc-svg');
    if (!svg) return;
    var sectors = svg.querySelectorAll('[data-kc-sector]');
    if (!sectors.length) return;

    var RASHI_FULL   = ['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrishchika','Dhanu','Makara','Kumbha','Meena'];
    var RASHI_EN     = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
    var RASHI_ELEM   = ['Fire','Earth','Air','Water','Fire','Earth','Air','Water','Fire','Earth','Air','Water'];
    var RASHI_RULER  = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
    var ELEM_CLR     = { Fire:'#e8734a', Earth:'#5cb870', Air:'#7bb8d4', Water:'#4db896' };
    var PL_NAMES_HI  = { sun:'Surya', moon:'Chandra', mars:'Mangal', mercury:'Budha', jupiter:'Guru', venus:'Shukra', saturn:'Shani', rahu:'Rahu', ketu:'Ketu' };
    var PL_NATURE    = { sun:'Malefic', moon:'Benefic', mars:'Malefic', mercury:'Neutral', jupiter:'Benefic', venus:'Benefic', saturn:'Malefic', rahu:'Malefic', ketu:'Malefic' };
    var NAT_CLR      = { Benefic:'#4db896', Malefic:'#e8734a', Neutral:'#7bb8d4' };
    var PL_RULES     = { sun:'Leo', moon:'Cancer', mars:'Aries & Scorpio', mercury:'Gemini & Virgo', jupiter:'Sagittarius & Pisces', venus:'Taurus & Libra', saturn:'Capricorn & Aquarius' };
    var PLANET_KEYS  = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'];

    var lagSign = chart.lagna ? (chart.lagna.sign || 0) : 0;

    // Ensure tooltip element exists globally
    var tip = document.getElementById('kc-west-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'kc-west-tip';
      document.body.appendChild(tip);
    }
    tip.className = 'kc-west-tooltip';

    function showTip(html, x, y) {
      tip.innerHTML = html;
      tip.classList.add('kc-west-tooltip--visible');
      placeTip(x, y);
    }
    function hideTip() { tip.classList.remove('kc-west-tooltip--visible'); }
    function placeTip(x, y) {
      var tw = tip.offsetWidth || 200, th = tip.offsetHeight || 100;
      var vw = window.innerWidth, vh = window.innerHeight;
      var left = x + 18, top = y - 12;
      if (left + tw > vw - 8) left = x - tw - 18;
      if (top + th > vh - 8) top = vh - th - 8;
      if (top < 8) top = 8;
      tip.style.left = left + 'px';
      tip.style.top  = top  + 'px';
    }

    // Sector hover
    sectors.forEach(function(path) {
      var idx      = parseInt(path.dataset.kcSector, 10);
      var rashiIdx = (lagSign + idx) % 12;
      var houseNum = idx + 1;
      var elem     = RASHI_ELEM[rashiIdx];
      var ec       = ELEM_CLR[elem] || '#ccc';

      // Planets in this house
      var pls = [];
      PLANET_KEYS.forEach(function(k) {
        var p = chart[k]; if (!p) return;
        if (((p.sign - lagSign + 12) % 12) + 1 === houseNum) pls.push(PL_NAMES_HI[k]);
      });
      if (houseNum === 1) pls.unshift('Lagna');

      path.addEventListener('mouseenter', function(e) {
        path.style.filter  = 'brightness(1.22) drop-shadow(0 0 10px rgba(255,255,255,0.55))';
        path.style.opacity = '1';
        var html =
          '<div style="font-size:14px;font-weight:700;color:'+ec+';margin-bottom:5px">'+
            RASHI_FULL[rashiIdx]+
            ' <span style="font-weight:400;font-size:11px;color:#bbb">('+RASHI_EN[rashiIdx]+')</span>'+
          '</div>'+
          '<div style="font-size:11px;line-height:1.85;color:#ccc">'+
            '<span style="color:'+ec+'">●</span> <b style="color:#fff">'+elem+'</b> · Ruler: <b style="color:#fff">'+RASHI_RULER[rashiIdx]+'</b><br>'+
            'House: <b style="color:#fff">'+houseNum+'</b>'+
            (pls.length ? '<br>Planets: <b style="color:#fff">'+pls.join(', ')+'</b>' : '')+
          '</div>';
        showTip(html, e.clientX, e.clientY);
      });
      path.addEventListener('mousemove',  function(e) { placeTip(e.clientX, e.clientY); });
      path.addEventListener('mouseleave', function()  {
        path.style.filter  = '';
        path.style.opacity = '';
        hideTip();
      });
    });

    // Planet dot hover
    svg.querySelectorAll('[data-kc-planet]').forEach(function(dot) {
      var pKey = dot.dataset.kcPlanet;
      var isLagna = (pKey === 'lagna');
      var pData   = isLagna ? chart.lagna : chart[pKey];
      if (!pData) return;

      var rashiIdx = pData.sign || 0;
      var houseNum = isLagna ? 1 : (((pData.sign - lagSign + 12) % 12) + 1);
      var pName    = isLagna ? 'Lagna (Ascendant)' : (PL_NAMES_HI[pKey] || pKey);
      var nature   = PL_NATURE[pKey] || '';
      var nc       = NAT_CLR[nature] || '#ccc';
      var dotFill  = dot.getAttribute('fill') || '#888';
      var baseR    = 3;

      dot.style.cursor = 'pointer';

      dot.addEventListener('mouseenter', function(e) {
        dot.setAttribute('r', baseR + 2.5);
        dot.style.filter = 'brightness(1.5) drop-shadow(0 0 6px '+dotFill+')';
        var html =
          '<div style="font-size:14px;font-weight:700;color:'+dotFill+';margin-bottom:5px">'+pName+'</div>'+
          '<div style="font-size:11px;line-height:1.85;color:#ccc">'+
            'Sign: <b style="color:#fff">'+RASHI_FULL[rashiIdx]+' ('+RASHI_EN[rashiIdx]+')</b><br>'+
            'Degree: <b style="color:#fff">'+(pData.degree||0).toFixed(2)+'°</b><br>'+
            'House: <b style="color:#fff">'+houseNum+'</b>'+
            (nature ? '<br>Nature: <b style="color:'+nc+'">'+nature+'</b>' : '')+
            (PL_RULES[pKey] ? '<br>Rules: <b style="color:#fff">'+PL_RULES[pKey]+'</b>' : '')+
          '</div>';
        showTip(html, e.clientX, e.clientY);
      });
      dot.addEventListener('mousemove',  function(e) { placeTip(e.clientX, e.clientY); });
      dot.addEventListener('mouseleave', function()  {
        dot.setAttribute('r', baseR);
        dot.style.filter = '';
        hideTip();
      });
    });

    svg.addEventListener('mouseleave', hideTip);
  }

  // ── North Indian chart hover system ────────────────────────────────────────
  function kcNorthBindHover(wrap, chart) {
    var svg = wrap.querySelector('svg.kc-svg');
    if (!svg) return;
    var houses = svg.querySelectorAll('[data-kc-north-house]');
    if (!houses.length) return;

    var RASHI_FULL  = ['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrishchika','Dhanu','Makara','Kumbha','Meena'];
    var RASHI_EN    = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
    var RASHI_ELEM  = ['Fire','Earth','Air','Water','Fire','Earth','Air','Water','Fire','Earth','Air','Water'];
    var RASHI_LORD  = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
    var ELEM_CLR    = { Fire:'#e8734a', Earth:'#5cb870', Air:'#7bb8d4', Water:'#4db896' };
    var PL_NAMES_HI = { sun:'Surya', moon:'Chandra', mars:'Mangal', mercury:'Budha', jupiter:'Guru', venus:'Shukra', saturn:'Shani', rahu:'Rahu', ketu:'Ketu' };
    var PL_NATURE   = { sun:'Malefic', moon:'Benefic', mars:'Malefic', mercury:'Neutral', jupiter:'Benefic', venus:'Benefic', saturn:'Malefic', rahu:'Malefic', ketu:'Malefic' };
    var NAT_CLR     = { Benefic:'#4db896', Malefic:'#e8734a', Neutral:'#7bb8d4' };
    var PLANET_KEYS = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'];
    var H_MEANING   = [
      '','Body & Physique · Self','Wealth & Family · Speech',
      'Siblings & Courage · Travel','Mother & Home · Happiness',
      'Children & Intelligence · Study','Enemies & Health · Debt',
      'Spouse & Partnership · Business','Longevity & Transformation · Debts',
      'Fortune & Dharma · Higher Learning','Career & Authority · Father',
      'Gains & Income · Elder Siblings','Expenses & Liberation · Foreign'
    ];

    var lagSign = chart.lagna ? (chart.lagna.sign || 0) : 0;

    // Reuse global tooltip
    var tip = document.getElementById('kc-west-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'kc-west-tip';
      document.body.appendChild(tip);
    }
    tip.className = 'kc-west-tooltip';

    function showTip(html, x, y) {
      tip.innerHTML = html;
      tip.classList.add('kc-west-tooltip--visible');
      placeTip(x, y);
    }
    function hideTip() { tip.classList.remove('kc-west-tooltip--visible'); }
    function placeTip(x, y) {
      var tw = tip.offsetWidth || 210, th = tip.offsetHeight || 120;
      var vw = window.innerWidth, vh = window.innerHeight;
      var left = x + 18, top = y - 12;
      if (left + tw > vw - 8) left = x - tw - 18;
      if (top + th > vh - 8) top = vh - th - 8;
      if (top < 8) top = 8;
      tip.style.left = left + 'px';
      tip.style.top  = top  + 'px';
    }

    houses.forEach(function(poly) {
      var h       = parseInt(poly.dataset.kcNorthHouse, 10);
      var ri      = (lagSign + h - 1) % 12;
      var elem    = RASHI_ELEM[ri];
      var ec      = ELEM_CLR[elem] || '#ccc';
      var meaning = H_MEANING[h] || '';

      // Collect planets in this house
      var pls = [];
      PLANET_KEYS.forEach(function(k) {
        var p = chart[k]; if (!p) return;
        if (((p.sign - lagSign + 12) % 12) + 1 === h) pls.push(PL_NAMES_HI[k]);
      });
      if (h === 1) pls.unshift('Lagna');

      poly.style.cursor = 'pointer';

      poly.addEventListener('mouseenter', function(e) {
        poly.style.filter = 'brightness(1.18) drop-shadow(0 0 8px rgba(200,117,50,0.7))';
        var html =
          '<div style="font-size:13px;font-weight:700;color:#f0c060;margin-bottom:4px">House '+h+'</div>'+
          '<div style="font-size:11.5px;font-weight:700;color:'+ec+';margin-bottom:4px">'+
            RASHI_FULL[ri]+' <span style="font-weight:400;font-size:10px;color:#bbb">('+RASHI_EN[ri]+')</span>'+
          '</div>'+
          '<div style="font-size:10.5px;line-height:1.8;color:#ccc">'+
            '<span style="color:'+ec+'">●</span> <b style="color:#fff">'+elem+'</b> · Lord: <b style="color:#fff">'+RASHI_LORD[ri]+'</b><br>'+
            (meaning ? '<span style="color:#d4a050;font-style:italic">'+meaning+'</span><br>' : '')+
            (pls.length ? 'Planets: <b style="color:#fff">'+pls.join(', ')+'</b>' : '<span style="color:#888">No planets</span>')+
          '</div>';
        showTip(html, e.clientX, e.clientY);
      });
      poly.addEventListener('mousemove',  function(e) { placeTip(e.clientX, e.clientY); });
      poly.addEventListener('mouseleave', function() {
        poly.style.filter = '';
        hideTip();
      });
    });

    svg.addEventListener('mouseleave', hideTip);
  }

  function kcGetHighlight(slug, doshaData) {
    var hl = [];
    if (slug === 'kala-sarpa-dosha') {
      var ks = ((doshaData || {}).doshas || {}).kalaSarpa;
      if (ks && ks.rahuHouse) {
        var rh = ks.rahuHouse;
        var kh = ((rh - 1 + 6) % 12) + 1;
        hl.push(rh, kh);
      }
    }
    return hl;
  }

  // ── Ayanamsa toolbar ─────────────────────────────────────────────────────────

  var KC_AYAN_LABELS = {
    lahiri:  'Lahiri / Chitra Paksha',
    raman:   'B.V. Raman',
    kp:      'Krishnamurti (KP)',
    tropical:'Tropical (Western)'
  };

  function kcToolbarHtml(ayanamsha) {
    var ak  = kcOpts.ayanamsa;
    var lbl = KC_AYAN_LABELS[ak] || 'Lahiri / Chitra Paksha';
    var ayV = ayanamsha !== undefined ? (parseFloat(ayanamsha) || 0).toFixed(4) + '°' : '';
    function item(id, icon, label, active) {
      return '<div class="kc-tbar-item' + (active ? ' kct-on' : '') + '" id="' + id + '">'
           + '<span class="kc-tbar-icon">' + icon + '</span>'
           + '<span class="kc-tbar-label">' + label + '</span>'
           + '</div>';
    }
    return '<div class="kc-toolbar" id="kc-toolbar">'
      + '<div class="kc-tbar-group">'
        // Ayanamsa selector — dropdown trigger
        + '<div class="kc-tbar-item kc-tbar-ayan" id="kct-ayan-btn" title="Select Ayanamsa">'
          + '<span class="kc-tbar-icon">⊕</span>'
          + '<span class="kc-tbar-label">' + lbl + '</span>'
          + '<span class="kc-tbar-caret">▾</span>'
          + '<div class="kc-tbar-drop" id="kct-ayan-drop">'
            + '<div class="kc-tbar-dd' + (ak==='lahiri'  ?' kct-active':'') + '" data-ayan="lahiri">Lahiri / Chitra Paksha</div>'
            + '<div class="kc-tbar-dd' + (ak==='raman'   ?' kct-active':'') + '" data-ayan="raman">B.V. Raman</div>'
            + '<div class="kc-tbar-dd' + (ak==='kp'      ?' kct-active':'') + '" data-ayan="kp">Krishnamurti (KP)</div>'
            + '<div class="kc-tbar-dd' + (ak==='tropical'?' kct-active':'') + '" data-ayan="tropical">Tropical (Western)</div>'
          + '</div>'
        + '</div>'
        + item('kct-rahu',   '☊ ☋',    'Mean Rahu/Ketu',   kcOpts.meanRahu)
        + item('kct-modern', 'Ur Ne Pl','Modern Planets',   kcOpts.modernPlanets)
        + item('kct-lang',   'Aa',      'English Names',    kcOpts.englishNames)
        + item('kct-popup',  '⛶',       'Popup Chart',      false)
      + '</div>'
      + (ayV ? '<span class="kc-tbar-ayan-val">' + ayV + '</span>' : '')
    + '</div>';
  }

  function kcCardHtml(chart, slug, doshaData, lang) {
    lang = lang || 'en';
    var hl = kcGetHighlight(slug, doshaData);
    var hlNote = '';
    if (hl.length) {
      hlNote = '<p class="kc-hl-note">Houses <strong>' + hl.join(' &amp; ') + '</strong> highlighted (Rahu–Ketu axis).</p>';
    }
    return [
      '<div class="dp-card dp-full">',
        '<h2>🪐 Rashi Chart – D1</h2>',
        kcToolbarHtml(doshaData.ayanamsha),
        '<div class="kc-tab-bar">',
          '<button class="kc-tab kc-active" data-kc="south">South Indian</button>',
          '<button class="kc-tab" data-kc="north">North Indian</button>',
          '<button class="kc-tab" data-kc="east">East Indian</button>',
          '<button class="kc-tab" data-kc="west">Circular</button>',
        '</div>',
        '<div class="kc-wrap" id="kc-wrap">',
          kcSouthSvg(chart, hl),
        '</div>',
        hlNote,
      '</div>',
    ].join('');
  }

  // ── Full result HTML ────────────────────────────────────────────────────────

  function doshaResultHtml(slug, doshaData, chart, nakshatra, lang) {
    lang = lang || 'en';
    var meta = DOSHA_META[slug] || {};
    var allDoshas = doshaData.doshas || {};
    var mainKey = {
      'kala-sarpa-dosha':    'kalaSarpa',
      'manglik-dosha':       'manglik',
      'pitru-dosha':         'pitru',
      'guru-chandala-dosha': 'guruChandala',
      'kalathra-dosha':      'kalathra',
      'ganda-moola-dosha':   'gandaMoola',
      'ghata-dosha':         'ghata',
      'shrapit-dosha':       'shrapit',
    }[slug];
    var result   = allDoshas[mainKey] || {};
    var hasDosha = result.hasDosha;
    var exCancel = result.hasExceptions;
    var state    = hasDosha ? (exCancel ? 'partial' : true) : false;
    var verdLabel= hasDosha ? (exCancel ? t(lang,'cancelled') : t(lang,'present')) : t(lang,'absent');

    var msgLines = [];
    if (slug === 'kala-sarpa-dosha' && hasDosha)
      msgLines.push((dMsg('ksType',lang))(result.type || 'Ananta', result.rahuHouse));
    if (slug === 'manglik-dosha' && hasDosha && exCancel)
      msgLines.push(dMsg('manglikExc',lang));
    if (slug === 'pitru-dosha' && hasDosha)
      msgLines.push((dMsg('pitruCond',lang))((result.conditionIndices || []).length));
    if (slug === 'guru-chandala-dosha' && hasDosha) {
      msgLines.push((dMsg('jupConj',lang))(result.conjunctWith || 'Rahu'));
      if (result.jupiterIsStronger) msgLines.push(dMsg('jupStrong',lang));
    }
    if (slug === 'ganda-moola-dosha') {
      msgLines.push((dMsg('moonInNak',lang))(nakshatra));
      if (hasDosha) msgLines.push(dMsg('gandaMoola6',lang));
    }

    var cards = [
      '<div class="dp-card dp-full">',
        '<h2>' + meta.icon + ' ' + dName(slug,lang) + t(lang,'resultSuffix') + '</h2>',
        '<div class="dp-result">',
          verdictHtml(state, verdLabel),
          '<div class="dp-result-body">',
            '<div class="dp-result-title">' + dName(slug,lang) + ' — ' + verdLabel + '</div>',
            '<div class="dp-result-msg">' + (result.message || '') + '</div>',
            msgLines.length ? '<p class="dp-result-extra">' + msgLines.join('<br>') + '</p>' : '',
            exCancel && (result.exceptionIndices || []).length
              ? '<ul class="dp-exception-list">' +
                  result.exceptionIndices.map(function(i){ return '<li>' + (dMsg('excApplies',lang))(i) + '</li>'; }).join('') +
                '</ul>' : '',
          '</div>',
        '</div>',
      '</div>',

      kcCardHtml(chart, slug, doshaData, lang),

      '<div class="dp-card">',
        '<h2>' + dMsg('planetPosHd',lang) + '</h2>',
        planetTableHtml(chart, lang),
      '</div>',

      '<div class="dp-card">',
        '<h2>' + t(lang,'nakshatraHeading') + '</h2>',
        '<div class="dp-nakshatra-name">' + nakshatra + '</div>',
        '<p class="dp-nakshatra-pada">' + t(lang,'pada') + doshaData.nakshatraPada + '</p>',
        GANDA_MOOLA_NAKS.includes(nakshatra)
          ? '<div class="dp-info-box dp-bad-box"><strong>' + t(lang,'gandaBadge') + '</strong><br>' + t(lang,'gandaNote') + '</div>'
          : '<div class="dp-info-box"><strong>' + t(lang,'notGanda') + '</strong><br>' + t(lang,'notGandaDesc') + '</div>',
      '</div>',

      '<div class="dp-card dp-full">',
        '<h2>' + t(lang,'aboutPrefix') + dName(slug,lang) + '</h2>',
        '<div class="dp-info-box">' + (dMetaStr(slug,'info',lang) || meta.info) + '</div>',
      '</div>',

      hasDosha && !exCancel ? [
        '<div class="dp-card dp-full">',
          '<h2>' + t(lang,'remedyPrefix') + (dMetaStr(slug,'remedyTitle',lang) || meta.remedyTitle) + '</h2>',
          '<ul class="dp-remedy-list">',
            (dMetaStr(slug,'remedies',lang) || meta.remedies || []).map(function(r){ return '<li>' + r + '</li>'; }).join(''),
          '</ul>',
        '</div>',
      ].join('') : '',
    ];

    return '<div class="dp-grid">' + cards.join('') + '</div>';
  }

  // ── Utilities index ─────────────────────────────────────────────────────────

  function langPrefix(info) {
    return info && info.lang ? '/' + info.lang : '/en';
  }

  function utilitiesIndexHtml(lp, lang) {
    lang = lang || 'en';
    var prefix = lp || '/en';

    var doshaCards = DOSHA_SLUGS.map(function(slug) {
      var m = DOSHA_META[slug] || {};
      return '<a class="dp-util-card" href="' + prefix + '/astrology/dosha/' + slug + '" data-pp-ds-link="1">'
        + '<div class="dp-util-icon">' + m.icon + '</div>'
        + '<div class="dp-util-name">' + dName(slug, lang) + '</div>'
        + '<div class="dp-util-desc">' + (m.sub || '') + '</div>'
        + '</a>';
    }).join('');

    var calcCards = CALC_SLUGS.map(function(slug) {
      var m = CALC_META[slug] || {};
      return '<a class="dp-util-card" href="' + prefix + '/astrology/calc/' + slug + '" data-pp-ds-link="1">'
        + '<div class="dp-util-icon">' + m.icon + '</div>'
        + '<div class="dp-util-name">' + dName(slug, lang) + '</div>'
        + '<div class="dp-util-desc">' + (m.sub || '') + '</div>'
        + '</a>';
    }).join('');

    return '<p class="dp-util-section-label">✨ Birth Chart Calculators</p>'
      + '<div class="dp-util-grid">' + calcCards + '</div>'
      + '<p class="dp-util-section-label" style="margin-top:24px;">🔴 Dosha Analysis</p>'
      + '<div class="dp-util-grid">' + doshaCards + '</div>';
  }

  // ── Renderers ───────────────────────────────────────────────────────────────

  function renderLanding(container, info) {
    var lang = (info && info.lang) || 'en';
    var lp = langPrefix(info);
    container.innerHTML = [
      '<div class="dp-crumb">' + crumb(info) + '</div>',
      '<div class="dp-section-tab">' + t(lang,'astrology') + '</div>',
      '<div class="dp-info-box" style="margin-bottom:22px;">',
        '<strong>' + t(lang,'utilities') + '</strong> — ' + t(lang,'pageDesc'),
      '</div>',
      '<h3 class="dp-util-heading">' + t(lang,'utilities') + '</h3>',
      utilitiesIndexHtml(lp, lang),
    ].join('');
    bindLinks(container);
  }

  function renderUtilities(container, info) {
    var lang = (info && info.lang) || 'en';
    var lp = langPrefix(info);
    container.innerHTML = [
      '<div class="dp-crumb">' + crumb(info) + '</div>',
      '<div class="dp-section-tab">' + t(lang,'utilities') + '</div>',
      '<p class="dp-sub">' + t(lang,'utilSub') + '</p>',
      utilitiesIndexHtml(lp, lang),
    ].join('');
    bindLinks(container);
  }

  function renderDosha(container, info) {
    var lang = (info && info.lang) || 'en';
    var slug = info.slug;
    var meta = DOSHA_META[slug] || {};
    var saved = getSaved(slug);

    var backHref = langPrefix(info) + '/astrology/utilities';
    container.innerHTML = [
      '<div class="dp-crumb">' + crumb(info) + '</div>',
      '<div class="dp-dosha-topbar">',
        '<div class="dp-section-tab">' + dName(slug,lang) + t(lang,'calcSuffix') + '</div>',
        '<a class="dp-back-btn" href="' + backHref + '" data-pp-ds-link="1">' + t(lang,'backBtn') + '</a>',
      '</div>',
      formHtml(slug, saved, lang),
      '<div id="dp-results"></div>',
    ].join('');

    // Gender toggle
    container.querySelectorAll('.dp-gender-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        container.querySelectorAll('.dp-gender-btn').forEach(function(b){ b.classList.remove('dp-gender-active'); });
        btn.classList.add('dp-gender-active');
        container.querySelector('#dp-gender').value = btn.dataset.gender;
      });
    });

    // Clear button
    var clearBtn = container.querySelector('#dp-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        var now = new Date();
        var cy  = now.getFullYear();
        container.querySelector('#dp-name').value  = '';
        container.querySelector('#dp-city').value  = '';
        container.querySelector('#dp-lat').value   = '';
        container.querySelector('#dp-lng').value   = '';
        container.querySelector('#dp-gender').value = 'male';
        container.querySelectorAll('.dp-gender-btn').forEach(function(b){
          b.classList.toggle('dp-gender-active', b.dataset.gender === 'male');
        });
        var monthSel = container.querySelector('#dp-month');
        var daySel   = container.querySelector('#dp-day');
        var yearSel  = container.querySelector('#dp-year');
        var hourSel  = container.querySelector('#dp-hour');
        var minSel   = container.querySelector('#dp-min');
        var ampmSel  = container.querySelector('#dp-ampm');
        var tzSel    = container.querySelector('#dp-tz');
        if (monthSel) monthSel.value = now.getMonth() + 1;
        if (daySel)   daySel.value   = now.getDate();
        if (yearSel)  yearSel.value  = cy;
        if (hourSel)  hourSel.value  = now.getHours() % 12 || 12;
        if (minSel)   minSel.value   = now.getMinutes();
        if (ampmSel)  ampmSel.value  = now.getHours() >= 12 ? 'PM' : 'AM';
        for (var i = 0; tzSel && i < tzSel.options.length; i++) {
          if (parseFloat(tzSel.options[i].value) === 5.5) { tzSel.selectedIndex = i; break; }
        }
        var cityResults = container.querySelector('#dp-city-results');
        if (cityResults) cityResults.innerHTML = '';
        var statusEl = container.querySelector('#dp-status');
        if (statusEl) statusEl.textContent = '';
        container.querySelector('#dp-results').innerHTML = '';
        clearSaved(slug);
      });
    }

    // ── Timezone guesser from country code ──────────────────────────────────
    function guessTz(cc, lng) {
      var TZ = {
        'in':5.5,'pk':5,'bd':6,'lk':5.5,'np':5.75,'af':4.5,'mv':5,
        'mm':6.5,'th':7,'vn':7,'kh':7,'la':7,'cn':8,'hk':8,'tw':8,
        'jp':9,'kr':9,'sg':8,'my':8,'bn':8,'ph':8,'id':7,'tl':9,
        'au':10,'nz':12,'pg':10,'fj':12,
        'gb':0,'ie':0,'pt':0,'is':0,
        'fr':1,'de':1,'it':1,'es':1,'nl':1,'be':1,'ch':1,'at':1,
        'se':1,'no':1,'dk':1,'fi':2,'pl':1,'cz':1,'sk':1,'hu':1,
        'ro':2,'bg':2,'gr':2,'ua':2,'md':2,'by':3,'ru':3,
        'tr':3,'il':2,'lb':2,'jo':3,'sy':3,'iq':3,
        'sa':3,'ae':4,'om':4,'ye':3,'kw':3,'qa':3,'bh':3,'ir':3.5,
        'eg':2,'ly':2,'tn':1,'dz':1,'ma':1,'sd':3,'et':3,'ke':3,
        'ug':3,'tz':3,'za':2,'ng':1,'gh':0,'ci':0,'sn':0,
        'br':-3,'ar':-3,'cl':-4,'co':-5,'pe':-5,'ve':-4,'bo':-4,
        'py':-4,'uy':-3,'ec':-5,'gy':-4,'sr':-3,
        'mx':-6,'ca':null,'us':null,
      };
      if (cc && TZ.hasOwnProperty(cc)) {
        var v = TZ[cc]; if (v !== null) return v;
      }
      return Math.round(lng / 15 * 2) / 2;
    }

    function applyTz(tz) {
      var tzSel = container.querySelector('#dp-tz');
      for (var i = 0; i < tzSel.options.length; i++) {
        if (parseFloat(tzSel.options[i].value) === tz) { tzSel.selectedIndex = i; break; }
      }
    }

    // ── City search ─────────────────────────────────────────────────────────
    var cityInput   = container.querySelector('#dp-city');
    var citySearchBtn = container.querySelector('#dp-city-search');
    var cityResults = container.querySelector('#dp-city-results');
    var status = container.querySelector('#dp-status');

    function doSearchCity() {
      var q = (cityInput.value || '').trim();
      if (!q) { cityResults.innerHTML = ''; return; }
      citySearchBtn.disabled = true;
      citySearchBtn.textContent = '⏳';
      cityResults.innerHTML = '<div class="dp-city-searching">' + t(lang,'citySearching') + '</div>';

      fetch('https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(q) + '&format=json&limit=6&addressdetails=1', {
        headers: { 'Accept-Language': 'en-US,en' }
      })
      .then(function(r) { return r.json(); })
      .then(function(places) {
        citySearchBtn.disabled = false;
        citySearchBtn.textContent = t(lang,'btnSearch');
        if (!places || !places.length) {
          cityResults.innerHTML = '<div class="dp-city-none">' + t(lang,'cityNone') + '</div>';
          return;
        }
        var items = places.map(function(p) {
          var cc = (p.address && p.address.country_code) ? p.address.country_code : '';
          return '<button type="button" class="dp-city-item"'
            + ' data-lat="' + p.lat + '" data-lng="' + p.lon + '" data-cc="' + cc + '"'
            + ' data-display="' + p.display_name.replace(/"/g,'&quot;') + '">'
            + '<span class="dp-city-icon">📍</span>'
            + '<span class="dp-city-label">' + p.display_name + '</span>'
            + '</button>';
        }).join('');
        cityResults.innerHTML = '<div class="dp-city-list">' + items + '</div>';

        cityResults.querySelectorAll('.dp-city-item').forEach(function(item) {
          item.addEventListener('click', function() {
            var lat = parseFloat(item.dataset.lat);
            var lng = parseFloat(item.dataset.lng);
            container.querySelector('#dp-lat').value = lat.toFixed(4);
            container.querySelector('#dp-lng').value = lng.toFixed(4);
            cityInput.value = item.dataset.display;
            cityResults.innerHTML = '';
            applyTz(guessTz(item.dataset.cc, lng));
            status.textContent = t(lang,'citySuccess');
          });
        });
      })
      .catch(function() {
        citySearchBtn.disabled = false;
        citySearchBtn.textContent = t(lang,'btnSearch');
        cityResults.innerHTML = '<div class="dp-city-none">' + t(lang,'cityFail') + '</div>';
      });
    }

    citySearchBtn.addEventListener('click', doSearchCity);
    cityInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doSearchCity(); }
    });
    cityInput.addEventListener('keyup', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); doSearchCity(); }
    });

    // Close results when tapping/clicking outside (desktop + mobile)
    function closeCityResultsHandler(e) {
      var t = e.target;
      if (!cityResults.contains(t) && t !== cityInput && t !== citySearchBtn && !citySearchBtn.contains(t)) {
        cityResults.innerHTML = '';
        document.removeEventListener('touchstart', closeCityResultsHandler);
        document.removeEventListener('click', closeCityResultsHandler);
      }
    }
    document.addEventListener('touchstart', closeCityResultsHandler, { passive: true });
    document.addEventListener('click', closeCityResultsHandler);

    // ── Auto-locate ─────────────────────────────────────────────────────────
    var locate = container.querySelector('#dp-locate');
    locate.addEventListener('click', function() {
      if (!navigator.geolocation) { status.textContent = t(lang,'detectDenied'); return; }
      status.textContent = t(lang,'detectStatus');
      locate.disabled = true;
      navigator.geolocation.getCurrentPosition(function(pos) {
        container.querySelector('#dp-lat').value = pos.coords.latitude.toFixed(4);
        container.querySelector('#dp-lng').value = pos.coords.longitude.toFixed(4);
        applyTz(-(new Date().getTimezoneOffset()) / 60);
        status.textContent = t(lang,'detectSuccess');
        locate.disabled = false;
      }, function() {
        status.textContent = t(lang,'detectDenied');
        locate.disabled = false;
      });
    });

    // Calculate
    var btn = container.querySelector('#dp-submit');
    btn.addEventListener('click', function() {
      var lat = container.querySelector('#dp-lat').value;
      var lng = container.querySelector('#dp-lng').value;
      if (!lat || !lng) {
        status.textContent = t(lang,'errCoords');
        container.querySelector('#dp-city').focus();
        return;
      }

      var hour12 = parseInt(container.querySelector('#dp-hour').value);
      var ampm   = container.querySelector('#dp-ampm').value;
      var hour24 = ampm === 'PM' ? (hour12 === 12 ? 12 : hour12 + 12) : (hour12 === 12 ? 0 : hour12);

      var baseBody = {
        year:  parseInt(container.querySelector('#dp-year').value),
        month: parseInt(container.querySelector('#dp-month').value),
        day:   parseInt(container.querySelector('#dp-day').value),
        hour:  hour24,
        min:   parseInt(container.querySelector('#dp-min').value),
        lat:   parseFloat(lat),
        lng:   parseFloat(lng),
        tz:    parseFloat(container.querySelector('#dp-tz').value) || 5.5,
      };

      setSaved(slug, {
        name:   container.querySelector('#dp-name').value,
        gender: container.querySelector('#dp-gender').value,
        city:   container.querySelector('#dp-city').value,
        year:   baseBody.year, month: baseBody.month, day: baseBody.day,
        hour12: hour12, min: baseBody.min, ampm: ampm,
        lat: lat, lng: lng, tz: baseBody.tz,
      });

      status.textContent = '';
      var resultsEl = container.querySelector('#dp-results');

      function doDoshaFetch() {
        var body = Object.assign({}, baseBody, { ayanamsa: kcOpts.ayanamsa });
        btn.disabled = true; btn.textContent = t(lang,'btnCalc');
        resultsEl.innerHTML = '<div class="dp-loading">' + t(lang,'loading') + '</div>';
        fetch('/api/dosha/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        .then(function(r){ return r.json(); })
        .then(function(data) {
          btn.disabled = false; btn.textContent = t(lang,'btnGet') + dName(slug,lang);
          if (data.error) {
            resultsEl.innerHTML = '<div class="dp-info-box dp-bad-box">Error: ' + data.error + '</div>';
            return;
          }
          resultsEl.innerHTML = doshaResultHtml(slug, data, data.chart, data.nakshatra, lang);
          bindLinks(container);
          bindKcTabs(resultsEl, data.chart, slug, data);
          setTimeout(function(){ resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
        })
        .catch(function(err) {
          btn.disabled = false; btn.textContent = t(lang,'btnGet') + dName(slug,lang);
          resultsEl.innerHTML = '<div class="dp-info-box dp-bad-box">Network error: ' + err.message + '</div>';
        });
      }

      kcRefetch = doDoshaFetch;
      doDoshaFetch();
    });
  }

  // ── Persistence ──────────────────────────────────────────────────────────────

  function getSaved(slug) {
    var key = slug ? 'pp-dosha-form-' + slug : 'pp-dosha-form';
    try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch(e){ return {}; }
  }
  function setSaved(slug, data) {
    var key = slug ? 'pp-dosha-form-' + slug : 'pp-dosha-form';
    try { localStorage.setItem(key, JSON.stringify(data)); } catch(e){}
  }
  function clearSaved(slug) {
    var key = slug ? 'pp-dosha-form-' + slug : 'pp-dosha-form';
    try { localStorage.removeItem(key); } catch(e){}
  }

  // ── Link interception ────────────────────────────────────────────────────────
  // Use pushState (SPA navigation) so React Router never gets a chance to
  // redirect the new URL back to '/' via a full page reload.

  function navigate(href) {
    if (!href) return;
    lastPath = null;
    try { history.pushState(null, '', href); } catch(e){}
    update();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch(e){}
  }

  function bindLinks(container) {
    container.querySelectorAll('[data-pp-ds-link="1"]').forEach(function(el) {
      el.addEventListener('click', function(e) {
        e.preventDefault(); e.stopPropagation();
        navigate(el.getAttribute('href'));
      });
    });
  }

  function bindKcTabs(el, chart, slug, doshaData) {
    var wrap = el.querySelector('#kc-wrap');
    if (!wrap) return;
    var hl = kcGetHighlight(slug, doshaData);
    el.querySelectorAll('.kc-tab').forEach(function(btn) {
      btn.addEventListener('click', function() {
        el.querySelectorAll('.kc-tab').forEach(function(b) { b.classList.remove('kc-active'); });
        btn.classList.add('kc-active');
        wrap.innerHTML = kcRenderSvg(btn.dataset.kc, chart, hl);
        if (btn.dataset.kc === 'west')  kcWestBindHover(wrap, chart);
        if (btn.dataset.kc === 'north') kcNorthBindHover(wrap, chart);
      });
    });
    kcBindToolbar(el, chart, hl, wrap);
  }

  // ── Toolbar event binding ────────────────────────────────────────────────────

  function kcBindToolbar(el, chart, hl, wrap) {
    var toolbar = el.querySelector('#kc-toolbar');
    if (!toolbar) return;

    var activeTab = 'south';

    function reRender() {
      if (!wrap) return;
      wrap.innerHTML = kcRenderSvg(activeTab, chart, hl);
      if (activeTab === 'west')  kcWestBindHover(wrap, chart);
      if (activeTab === 'north') kcNorthBindHover(wrap, chart);
    }

    // Track which tab is currently active
    el.querySelectorAll('.kc-tab').forEach(function(btn) {
      btn.addEventListener('click', function() { activeTab = btn.dataset.kc || 'south'; });
    });

    // Ayanamsa dropdown
    var ayanBtn  = toolbar.querySelector('#kct-ayan-btn');
    var ayanDrop = toolbar.querySelector('#kct-ayan-drop');
    if (ayanBtn && ayanDrop) {
      ayanBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        ayanDrop.classList.toggle('kct-open');
      });
      ayanDrop.querySelectorAll('[data-ayan]').forEach(function(item) {
        item.addEventListener('click', function(e) {
          e.stopPropagation();
          var key = item.getAttribute('data-ayan');
          ayanDrop.classList.remove('kct-open');
          if (key === kcOpts.ayanamsa) return;
          kcOpts.ayanamsa = key;
          // Update label in button
          var lbl = toolbar.querySelector('#kct-ayan-btn .kc-tbar-label');
          if (lbl) lbl.textContent = KC_AYAN_LABELS[key] || key;
          // Update active state
          ayanDrop.querySelectorAll('[data-ayan]').forEach(function(d) {
            d.classList.toggle('kct-active', d.getAttribute('data-ayan') === key);
          });
          // Re-fetch chart with new ayanamsa (requires server recalc)
          if (kcRefetch) kcRefetch();
        });
      });
      document.addEventListener('click', function(e) {
        if (!toolbar.contains(e.target)) ayanDrop.classList.remove('kct-open');
      });
    }

    // Mean Rahu/Ketu toggle (display label only — server always uses mean nodes)
    var rahuBtn = toolbar.querySelector('#kct-rahu');
    if (rahuBtn) {
      rahuBtn.addEventListener('click', function() {
        kcOpts.meanRahu = !kcOpts.meanRahu;
        rahuBtn.classList.toggle('kct-on', kcOpts.meanRahu);
      });
    }

    // Modern planets toggle (Uranus, Neptune, Pluto)
    var modernBtn = toolbar.querySelector('#kct-modern');
    if (modernBtn) {
      modernBtn.addEventListener('click', function() {
        kcOpts.modernPlanets = !kcOpts.modernPlanets;
        modernBtn.classList.toggle('kct-on', kcOpts.modernPlanets);
        reRender();
      });
    }

    // English / Sanskrit names toggle
    var langBtn = toolbar.querySelector('#kct-lang');
    if (langBtn) {
      langBtn.addEventListener('click', function() {
        kcOpts.englishNames = !kcOpts.englishNames;
        langBtn.classList.toggle('kct-on', kcOpts.englishNames);
        reRender();
      });
    }

    // Popup chart
    var popupBtn = toolbar.querySelector('#kct-popup');
    if (popupBtn) {
      popupBtn.addEventListener('click', function() {
        var svgHtml = wrap ? wrap.innerHTML : '';
        var modal = document.createElement('div');
        modal.className = 'kc-popup-modal';
        modal.innerHTML = '<div class="kc-popup-inner"><button class="kc-popup-close" aria-label="Close">&#x2715;</button>' + svgHtml + '</div>';
        document.body.appendChild(modal);
        modal.querySelector('.kc-popup-close').addEventListener('click', function() {
          if (modal.parentNode) modal.parentNode.removeChild(modal);
        });
        modal.addEventListener('click', function(e) {
          if (e.target === modal && modal.parentNode) modal.parentNode.removeChild(modal);
        });
      });
    }
  }

  // ── Calc result HTML ─────────────────────────────────────────────────────────

  function calcResultHtml(calcSlug, data, lang, pInfo) {
    lang = lang || 'en';
    pInfo = pInfo || {};
    var chart   = data.chart || {};
    var nakIdx  = data.nakshatraIdx || 0;
    var nakPada = data.nakshatraPada || 1;

    function rashiCard(planetKey, headingIcon, headingText) {
      var p    = chart[planetKey] || {};
      var sign = p.sign !== undefined ? p.sign : 0;
      var deg  = p.degree !== undefined ? p.degree.toFixed(2) : '0.00';
      var lon  = p.longitude !== undefined ? p.longitude : (sign * 30 + parseFloat(deg));
      var rSignName = getRashiName(lang, sign) || p.signName || '';
      var rSym  = RASHI_SYMBOLS[sign] || '';
      var lord  = RASHI_LORDS_KEY[sign] || 'sun';
      var lordName = getPlanetName(lang, lord);

      // Compute this planet's own nakshatra from its longitude
      var pNakIdx  = Math.floor(lon / (360 / 27));
      var pNakPada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
      var isMoon   = planetKey === 'moon';
      var nakLabel = isMoon
        ? '🌙 ' + tc(lang,'moonNakLabel')
        : '⭐ ' + (p.name || (planetKey.charAt(0).toUpperCase() + planetKey.slice(1))) + ' ' + tc(lang,'nakshatra');

      return [
        '<div class="dp-card dp-full">',
          '<h2>' + headingIcon + ' ' + headingText + '</h2>',
          '<div class="dp-calc-result-hero">',
            '<div class="dp-calc-rashi-sym">' + rSym + '</div>',
            '<div class="dp-calc-rashi-body">',
              '<div class="dp-calc-rashi-name">' + rSignName + '</div>',
              '<div class="dp-calc-rashi-deg">' + tc(lang,'signLord') + ': ' + lordName + ' &nbsp;|&nbsp; ' + tc(lang,'positionLabel') + ': ' + deg + '° in ' + rSignName + '</div>',
            '</div>',
          '</div>',
        '</div>',
        '<div class="dp-card">',
          '<h2>' + nakLabel + '</h2>',
          '<div class="dp-nakshatra-name">' + (NAK_NAMES[pNakIdx] || '') + '</div>',
          '<p class="dp-nakshatra-pada">' + t(lang,'pada') + ' ' + pNakPada + ' &nbsp;|&nbsp; ' + tc(lang,'lordLabel') + ': ' + (NAK_LORDS[pNakIdx]||'') + ' &nbsp;|&nbsp; ' + tc(lang,'deityLabel') + ': ' + (NAK_DEITY[pNakIdx]||'') + '</p>',
        '</div>',
        '<div class="dp-card">',
          '<h2>📋 ' + tc(lang,'allPlanetPos') + '</h2>',
          planetTableHtml(chart, lang),
        '</div>',
        kcCardHtml(chart, '', data, lang),
        '<div class="dp-card dp-full">',
          '<h2>' + t(lang,'aboutPrefix') + headingText + '</h2>',
          '<div class="dp-info-box">' + (calcMeta(calcSlug).info || '') + '</div>',
        '</div>',
      ].join('');
    }

    function nakshatraCard() {
      var nak   = NAK_NAMES[nakIdx]  || '';
      var lord  = NAK_LORDS[nakIdx]  || '';
      var deity = NAK_DEITY[nakIdx]  || '';
      var sym   = NAK_SYMBOL[nakIdx] || '';
      var isGanda = GANDA_MOOLA_NAKS.indexOf(nak) >= 0;
      return [
        '<div class="dp-card dp-full">',
          '<h2>⭐ ' + tc(lang,'janmaNakTitle') + '</h2>',
          '<div class="dp-calc-result-hero">',
            '<div class="dp-calc-rashi-sym" style="font-size:38px;">⭐</div>',
            '<div class="dp-calc-rashi-body">',
              '<div class="dp-calc-rashi-name">' + nak + '</div>',
              '<div class="dp-calc-rashi-deg">' + t(lang,'pada') + ' ' + nakPada + ' | ' + tc(lang,'lordLabel') + ': ' + lord + ' | ' + tc(lang,'deityLabel') + ': ' + deity + ' | ' + tc(lang,'symbolLabel') + ': ' + sym + '</div>',
              isGanda ? '<div class="dp-info-box dp-bad-box" style="margin-top:10px;"><strong>' + t(lang,'gandaBadge') + '</strong> — ' + t(lang,'gandaNote') + '</div>' : '',
            '</div>',
          '</div>',
        '</div>',
        '<div class="dp-card">',
          '<h2>🌙 ' + tc(lang,'moonPosition') + '</h2>',
          '<div class="dp-nakshatra-name" style="font-size:18px;">' + getRashiName(lang, chart.moon ? chart.moon.sign : 0) + '</div>',
          '<p class="dp-nakshatra-pada">' + (chart.moon ? chart.moon.degree.toFixed(2) + '° in ' + getRashiName(lang, chart.moon.sign) : '') + ' | ' + tc(lang,'nakshatra') + ' ' + (nakIdx+1) + '/27</p>',
          '<p class="dp-ayanamsha">' + t(lang,'ayanamsha') + (data.ayanamsha||0).toFixed(4) + '°</p>',
        '</div>',
        '<div class="dp-card">',
          '<h2>📋 ' + tc(lang,'planetPos') + '</h2>',
          planetTableHtml(chart, lang),
        '</div>',
        '<div class="dp-card dp-full">',
          '<h2>' + t(lang,'aboutPrefix') + tc(lang,'janmaNakTitle') + '</h2>',
          '<div class="dp-info-box">' + calcMeta('janma-nakshatra').info + '</div>',
        '</div>',
      ].join('');
    }

    function rudrakshCard() {
      var lagnaSign = chart.lagna ? chart.lagna.sign : 0;
      var moonSign  = chart.moon  ? chart.moon.sign  : 0;
      var sunSign   = chart.sun   ? chart.sun.sign   : 0;
      var lagnaLord = RASHI_LORDS_KEY[lagnaSign] || 'jupiter';
      var moonLord  = RASHI_LORDS_KEY[moonSign]  || 'moon';
      var sunLord   = RASHI_LORDS_KEY[sunSign]   || 'sun';
      var primaryR  = PLANET_RUDRAKSH[lagnaLord] || PLANET_RUDRAKSH.jupiter;
      var moonR     = PLANET_RUDRAKSH[moonLord]  || PLANET_RUDRAKSH.moon;
      var sunR      = PLANET_RUDRAKSH[sunLord]   || PLANET_RUDRAKSH.sun;

      // Build birth date string from pInfo
      var MONTH_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      var DAY_FULL   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      var pName = pInfo.name || '';
      var dobStr = '', timeStr = '';
      if (pInfo.year && pInfo.month && pInfo.day) {
        var dobDate = new Date(pInfo.year, (pInfo.month - 1), pInfo.day);
        dobStr  = MONTH_FULL[pInfo.month - 1] + ' ' + pInfo.day + ', ' + pInfo.year + ', ' + DAY_FULL[dobDate.getDay()];
        timeStr = String(pInfo.hour12 || 12).padStart(2,'0') + ':' + String(pInfo.min || 0).padStart(2,'0') + ' ' + (pInfo.ampm || 'AM');
      }

      var RUDRA_COLORS = {sun:'#e65100',moon:'#37474f',mars:'#b71c1c',mercury:'#1b5e20',jupiter:'#f57f17',venus:'#880e4f',saturn:'#1a237e',rahu:'#4e342e',ketu:'#5d4037'};
      function rudraCol(labelKey, lord, rudra) {
        var col = RUDRA_COLORS[lord] || '#c8590a';
        return '<div class="rudra-trio-col">'
          + '<div class="rudra-trio-label">' + tc(lang, labelKey) + '</div>'
          + '<div class="rudra-trio-mukhi">' + rudra.mukhi + '</div>'
          + '<div class="rudra-trio-img" style="background:' + col + '22;border:2px solid ' + col + '55;">'
          +   '<span style="font-size:36px;">📿</span>'
          +   '<div class="rudra-trio-color-dot" style="background:' + col + ';"></div>'
          + '</div>'
          + '<div class="rudra-trio-deity">' + rudra.deity + '</div>'
          + '</div>';
      }

      var tableRows = [
        [tc(lang,'rudraTableMukhi'),   primaryR.mukhi,    moonR.mukhi,    sunR.mukhi],
        [tc(lang,'rudraTableDeity'),   primaryR.deity,    moonR.deity,    sunR.deity],
        [tc(lang,'gemTableMantra'),    primaryR.mantra,   moonR.mantra,   sunR.mantra],
        [tc(lang,'gemTableDay'),       primaryR.wearDay,  moonR.wearDay,  sunR.wearDay],
        [tc(lang,'gemTableMetal'),     primaryR.metal,    moonR.metal,    sunR.metal],
        [tc(lang,'gemTableProcess'),   primaryR.howToWear,moonR.howToWear,sunR.howToWear],
        [tc(lang,'rudraTableBenefit'), primaryR.benefit,  moonR.benefit,  sunR.benefit],
      ];

      var colColors = [RUDRA_COLORS[lagnaLord]||'#c8590a', RUDRA_COLORS[moonLord]||'#c8590a', RUDRA_COLORS[sunLord]||'#c8590a'];

      var tableHtml = '<table class="rudra-compare-table">'
        + '<thead><tr>'
        + '<th></th>'
        + '<th style="color:' + colColors[0] + '">' + tc(lang,'rudraPrimary') + '</th>'
        + '<th style="color:' + colColors[1] + '">' + tc(lang,'rudraMoon')    + '</th>'
        + '<th style="color:' + colColors[2] + '">' + tc(lang,'rudraSun')     + '</th>'
        + '</tr></thead><tbody>'
        + tableRows.map(function(row) {
            return '<tr>'
              + '<td class="rudra-row-label">' + row[0] + '</td>'
              + '<td>' + (row[1]||'') + '</td>'
              + '<td>' + (row[2]||'') + '</td>'
              + '<td>' + (row[3]||'') + '</td>'
              + '</tr>';
          }).join('')
        + '</tbody></table>';

      return [
        '<div class="dp-card dp-full">',
          '<h2>📿 ' + (pName ? pName + ' — ' : '') + tc(lang,'rudraResult') + '</h2>',
          dobStr ? '<p class="rudra-result-dob">' + tc(lang,'gemBirthdate') + ': <strong>' + dobStr + '</strong> &nbsp;|&nbsp; ' + tc(lang,'gemTime') + ': <strong>' + timeStr + '</strong></p>' : '',
          '<p class="rudra-basis-note">Based on Lagna (<strong>' + getRashiName(lang,lagnaSign) + '</strong>), Moon sign (<strong>' + getRashiName(lang,moonSign) + '</strong>), Sun sign (<strong>' + getRashiName(lang,sunSign) + '</strong>).</p>',
          '<div class="rudra-trio">',
            rudraCol('rudraPrimary', lagnaLord, primaryR),
            rudraCol('rudraMoon',    moonLord,  moonR),
            rudraCol('rudraSun',     sunLord,   sunR),
          '</div>',
        '</div>',
        '<div class="dp-card dp-full">',
          tableHtml,
        '</div>',
        '<div class="dp-card dp-full">',
          '<h2>ℹ️ About Rudraksha in Vedic Astrology</h2>',
          '<div class="dp-info-box">' + calcMeta('rudraksh-calculator').info + '</div>',
          '<div class="dp-info-box" style="margin-top:10px;">' + tc(lang,'rudraNote') + '</div>',
        '</div>',
      ].join('');
    }

    function gemstoneCard() {
      var lagnaSign   = chart.lagna ? chart.lagna.sign : 0;
      var fifthSign   = (lagnaSign + 4) % 12;
      var ninthSign   = (lagnaSign + 8) % 12;
      var lifeLord    = RASHI_LORDS_KEY[lagnaSign] || 'jupiter';
      var beneficLord = RASHI_LORDS_KEY[fifthSign]  || 'moon';
      var luckyLord   = RASHI_LORDS_KEY[ninthSign]  || 'mars';
      var lifeGem     = PLANET_GEMS[lifeLord]    || PLANET_GEMS.jupiter;
      var beneficGem  = PLANET_GEMS[beneficLord] || PLANET_GEMS.moon;
      var luckyGem    = PLANET_GEMS[luckyLord]   || PLANET_GEMS.mars;

      // Build birth date string from pInfo
      var MONTH_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      var DAY_FULL   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      var pName    = pInfo.name || '';
      var dobStr   = '', timeStr = '';
      if (pInfo.year && pInfo.month && pInfo.day) {
        var dobDate = new Date(pInfo.year, (pInfo.month - 1), pInfo.day);
        dobStr  = MONTH_FULL[pInfo.month - 1] + ' ' + pInfo.day + ', ' + pInfo.year + ', ' + DAY_FULL[dobDate.getDay()];
        timeStr = String(pInfo.hour12 || 12).padStart(2,'0') + ':' + String(pInfo.min || 0).padStart(2,'0') + ' ' + (pInfo.ampm || 'AM');
      }

      function gemCol(label, gem) {
        return '<div class="gem-trio-col">'
          + '<div class="gem-trio-label">' + label + '</div>'
          + '<div class="gem-trio-shortname">' + gem.shortName + '</div>'
          + '<div class="gem-trio-img" style="background:' + gem.color + '22;border:2px solid ' + gem.color + '55;">'
          +   '<span style="font-size:36px;">💎</span>'
          +   '<div class="gem-trio-color-dot" style="background:' + gem.color + ';"></div>'
          + '</div>'
          + '</div>';
      }

      var tableRows = [
        [tc(lang,'gemTableName'),    lifeGem.primary,     beneficGem.primary,     luckyGem.primary],
        [tc(lang,'gemTableSub'),     lifeGem.substitute,  beneficGem.substitute,  luckyGem.substitute],
        [tc(lang,'gemTableWear'),    lifeGem.wear,         beneficGem.wear,        luckyGem.wear],
        [tc(lang,'gemTableWeight'),  lifeGem.weight,       beneficGem.weight,      luckyGem.weight],
        [tc(lang,'gemTableMetal'),   lifeGem.metal,        beneficGem.metal,       luckyGem.metal],
        [tc(lang,'gemTableDay'),     lifeGem.day,          beneficGem.day,         luckyGem.day],
        [tc(lang,'gemTableDeity'),   lifeGem.deity,        beneficGem.deity,       luckyGem.deity],
        [tc(lang,'gemTableMantra'),  lifeGem.mantra,       beneficGem.mantra,      luckyGem.mantra],
        [tc(lang,'gemTableProcess'), lifeGem.wearProcess,  beneficGem.wearProcess, luckyGem.wearProcess],
      ];

      var tableHtml = '<table class="gem-compare-table">'
        + '<thead><tr>'
        + '<th></th>'
        + '<th style="color:' + lifeGem.color    + '">' + tc(lang,'gemLifeStone')    + '</th>'
        + '<th style="color:' + beneficGem.color + '">' + tc(lang,'gemBeneficStone') + '</th>'
        + '<th style="color:' + luckyGem.color   + '">' + tc(lang,'gemLuckyStone')   + '</th>'
        + '</tr></thead><tbody>'
        + tableRows.map(function(row) {
            return '<tr>'
              + '<td class="gem-row-label">' + row[0] + '</td>'
              + '<td>' + (row[1]||'') + '</td>'
              + '<td>' + (row[2]||'') + '</td>'
              + '<td>' + (row[3]||'') + '</td>'
              + '</tr>';
          }).join('')
        + '</tbody></table>';

      return [
        '<div class="dp-card dp-full">',
          '<h2>💎 ' + (pName ? pName + ' — ' : '') + tc(lang,'gemResult') + '</h2>',
          dobStr ? '<p class="gem-result-dob">' + tc(lang,'gemBirthdate') + ': <strong>' + dobStr + '</strong> &nbsp;|&nbsp; ' + tc(lang,'gemTime') + ': <strong>' + timeStr + '</strong></p>' : '',
          '<p class="gem-basis-note">Based on Lagna (<strong>' + getRashiName(lang, lagnaSign) + '</strong>) — ' + tc(lang,'gemLifeStone') + ' → Lagna lord; ' + tc(lang,'gemBeneficStone') + ' → 5th lord; ' + tc(lang,'gemLuckyStone') + ' → 9th lord.</p>',
          '<div class="gem-trio">',
            gemCol(tc(lang,'gemLifeStone'),    lifeGem),
            gemCol(tc(lang,'gemBeneficStone'), beneficGem),
            gemCol(tc(lang,'gemLuckyStone'),   luckyGem),
          '</div>',
        '</div>',
        '<div class="dp-card dp-full">',
          tableHtml,
        '</div>',
        '<div class="dp-card dp-full">',
          '<h2>ℹ️ About Gemstones in Vedic Astrology</h2>',
          '<div class="dp-info-box">' + calcMeta('gemstone-calculator').info + '</div>',
          '<div class="dp-info-box" style="margin-top:10px;">' + tc(lang,'gemNote') + '</div>',
        '</div>',
      ].join('');
    }

    function sadeSatiCard() {
      var moonSign   = chart.moon ? chart.moon.sign : 0;
      var moonRashi  = getRashiName(lang, moonSign) || '';
      var satSign    = data.currentSaturnSign !== undefined ? data.currentSaturnSign : 0;
      var satRashi   = getRashiName(lang, satSign) || data.currentSaturnSignNm || '';
      var diff       = ((satSign - moonSign) + 12) % 12;

      var phase = null, phaseLabel = '', phaseClass = 'absent', phaseIcon = '✅';
      if (diff === 11) { phase = 'rising';  phaseLabel = tc(lang,'phaseRising');   phaseClass = 'present'; phaseIcon = '⚠️'; }
      if (diff === 0)  { phase = 'peak';    phaseLabel = tc(lang,'phasePeak');      phaseClass = 'present'; phaseIcon = '🔴'; }
      if (diff === 1)  { phase = 'setting'; phaseLabel = tc(lang,'phaseSetting');   phaseClass = 'present'; phaseIcon = '⚠️'; }
      if (diff === 3)  { phase = 'kantaka'; phaseLabel = tc(lang,'phaseKantaka');   phaseClass = 'partial'; phaseIcon = '🌕'; }
      if (diff === 7)  { phase = 'ashtama'; phaseLabel = tc(lang,'phaseAshtama');   phaseClass = 'partial'; phaseIcon = '🌕'; }
      var isActive = phase !== null;
      var status   = isActive ? phaseLabel : tc(lang,'sadeSatiInactive');

      var verdictEl = verdictHtml(phaseClass === 'present' ? true : (phaseClass === 'partial' ? 'partial' : false),
        phaseClass === 'present' ? tc(lang,'sadeSatiActive') : (phaseClass === 'partial' ? tc(lang,'sadeSatiDhaiya') : tc(lang,'sadeSatiNone')));

      var remedies = [
        'Chant Shani Mantra "Om Sham Shanaishcharaya Namah" 108 times every Saturday',
        'Visit Shani temple and offer sesame oil and black cloth on Saturdays',
        'Feed black sesame (til), donate food to the needy and poor on Saturdays',
        'Recite Shani Stotra, Shani Ashtottara, or Shani Chalisa regularly',
        'Wear Blue Sapphire (Neelam) or Amethyst after consulting a Vedic astrologer',
        'Observe fast on Saturdays and consume sesame-based foods only',
        'Perform Hanuman Puja — Hanuman is said to mitigate Shani\'s harsh effects',
        'Donate black clothes, blankets, iron items to the poor',
      ];

      return [
        '<div class="dp-card dp-full">',
          '<h2>🪐 ' + tc(lang,'sadeSatiStatus') + '</h2>',
          '<div class="dp-result">',
            verdictEl,
            '<div class="dp-result-body">',
              '<div class="dp-result-title">' + phaseIcon + ' ' + status + '</div>',
              '<div class="dp-result-msg">' + tc(lang,'natalMoon') + ': <strong>' + moonRashi + '</strong> | ' + tc(lang,'currentSaturn') + ': <strong>' + satRashi + '</strong> (' + (data.currentSaturnDeg||0).toFixed(1) + '°)</div>',
            '</div>',
          '</div>',
        '</div>',
        '<div class="dp-card">',
          '<h2>📊 ' + tc(lang,'phaseRefTable') + '</h2>',
          '<table class="dp-planet-table"><thead><tr><th>' + tc(lang,'phaseCol') + '</th><th>' + tc(lang,'saturnPosCol') + '</th><th>' + tc(lang,'durationCol') + '</th></tr></thead><tbody>',
          '<tr' + (diff===11?' style="background:var(--dp-bad-bg)"':'') + '><td>' + tc(lang,'phaseRising').split(' —')[0] + '</td><td>12th — ' + getRashiName(lang,(moonSign+11)%12) + '</td><td>~2.5 yrs</td></tr>',
          '<tr' + (diff===0 ?' style="background:var(--dp-bad-bg)"':'') + '><td>' + tc(lang,'phasePeak').split(' —')[0]    + '</td><td>= ' + moonRashi + '</td><td>~2.5 yrs</td></tr>',
          '<tr' + (diff===1 ?' style="background:var(--dp-bad-bg)"':'') + '><td>' + tc(lang,'phaseSetting').split(' —')[0] + '</td><td>2nd — ' + getRashiName(lang,(moonSign+1)%12) + '</td><td>~2.5 yrs</td></tr>',
          '<tr' + (diff===3 ?' style="background:var(--dp-neut-bg)"':'') + '><td>' + tc(lang,'phaseKantaka').split(' —')[0] + '</td><td>4th — ' + getRashiName(lang,(moonSign+3)%12) + '</td><td>~2.5 yrs</td></tr>',
          '<tr' + (diff===7 ?' style="background:var(--dp-neut-bg)"':'') + '><td>' + tc(lang,'phaseAshtama').split(' —')[0] + '</td><td>8th — ' + getRashiName(lang,(moonSign+7)%12) + '</td><td>~2.5 yrs</td></tr>',
          '</tbody></table>',
        '</div>',
        '<div class="dp-card">',
          '<h2>📋 ' + tc(lang,'birthChartPos') + '</h2>',
          planetTableHtml(chart, lang),
        '</div>',
        isActive ? [
          '<div class="dp-card dp-full">',
            '<h2>🙏 ' + tc(lang,'sadeSatiRemedies') + '</h2>',
            '<ul class="dp-remedy-list">',
              remedies.map(function(r){ return '<li>' + r + '</li>'; }).join(''),
            '</ul>',
          '</div>',
        ].join('') : '',
        '<div class="dp-card dp-full">',
          '<h2>' + t(lang,'aboutPrefix') + dName('shani-sade-sati', lang) + '</h2>',
          '<div class="dp-info-box">' + calcMeta('shani-sade-sati').info + '</div>',
        '</div>',
      ].join('');
    }

    var cards = '';
    if      (calcSlug === 'moon-sign')           cards = rashiCard('moon', '🌙', dName('moon-sign', lang) + ' (Chandra Rashi)');
    else if (calcSlug === 'sun-sign')            cards = rashiCard('sun',  '☀️', dName('sun-sign', lang) + ' (Surya Rashi)');
    else if (calcSlug === 'janma-nakshatra')     cards = nakshatraCard();
    else if (calcSlug === 'rudraksh-calculator') cards = rudrakshCard();
    else if (calcSlug === 'gemstone-calculator') cards = gemstoneCard();
    else if (calcSlug === 'shani-sade-sati')     cards = sadeSatiCard();

    return '<div class="dp-grid">' + cards + '</div>';
  }

  // ── Calc renderer ───────────────────────────────────────────────────────────

  function renderCalc(container, info) {
    var lang     = (info && info.lang) || 'en';
    var calcSlug = info.calcSlug;
    var meta     = calcMeta(calcSlug);
    var saved    = {}; // Always start with a fresh empty form when navigating to a calculator

    var backHref = langPrefix(info) + '/astrology/utilities';
    container.innerHTML = [
      '<div class="dp-crumb">' + crumb(info) + '</div>',
      '<div class="dp-dosha-topbar">',
        '<div class="dp-section-tab">' + dName(calcSlug, lang) + '</div>',
        '<a class="dp-back-btn" href="' + backHref + '" data-pp-ds-link="1">' + t(lang,'backBtn') + '</a>',
      '</div>',
      formHtml(calcSlug, saved, lang, true),
      '<div id="dp-results"></div>',
    ].join('');

    container.querySelectorAll('.dp-gender-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        container.querySelectorAll('.dp-gender-btn').forEach(function(b){ b.classList.remove('dp-gender-active'); });
        btn.classList.add('dp-gender-active');
        container.querySelector('#dp-gender').value = btn.dataset.gender;
      });
    });

    var clearBtn = container.querySelector('#dp-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        var now = new Date();
        container.querySelector('#dp-name').value   = '';
        container.querySelector('#dp-city').value   = '';
        container.querySelector('#dp-lat').value    = '';
        container.querySelector('#dp-lng').value    = '';
        container.querySelector('#dp-gender').value = 'male';
        container.querySelectorAll('.dp-gender-btn').forEach(function(b){ b.classList.toggle('dp-gender-active', b.dataset.gender === 'male'); });
        ['#dp-month','#dp-day','#dp-year','#dp-hour','#dp-min','#dp-ampm','#dp-tz'].forEach(function(sel) {
          var el = container.querySelector(sel); if (!el) return;
          if (sel === '#dp-month') el.value = now.getMonth() + 1;
          else if (sel === '#dp-day')  el.value = now.getDate();
          else if (sel === '#dp-year') el.value = now.getFullYear();
          else if (sel === '#dp-hour') el.value = now.getHours() % 12 || 12;
          else if (sel === '#dp-min')  el.value = now.getMinutes();
          else if (sel === '#dp-ampm') el.value = now.getHours() >= 12 ? 'PM' : 'AM';
          else if (sel === '#dp-tz') { for (var i=0;i<el.options.length;i++) { if (parseFloat(el.options[i].value)===5.5){el.selectedIndex=i;break;} } }
        });
        var cr = container.querySelector('#dp-city-results'); if (cr) cr.innerHTML = '';
        var st = container.querySelector('#dp-status');       if (st) st.textContent = '';
        container.querySelector('#dp-results').innerHTML = '';
        clearSaved('calc-' + calcSlug);
      });
    }

    function guessTz(cc, lng) {
      var TZ = {'in':5.5,'pk':5,'bd':6,'lk':5.5,'np':5.75,'af':4.5,'mm':6.5,'th':7,'vn':7,'cn':8,'hk':8,'jp':9,'kr':9,'sg':8,'my':8,'ph':8,'id':7,'au':10,'nz':12,'gb':0,'ie':0,'fr':1,'de':1,'it':1,'es':1,'nl':1,'se':1,'no':1,'fi':2,'pl':1,'ro':2,'bg':2,'gr':2,'ua':2,'ru':3,'tr':3,'il':2,'sa':3,'ae':4,'om':4,'eg':2,'tn':1,'za':2,'ng':1,'br':-3,'ar':-3,'cl':-4,'co':-5,'pe':-5,'mx':-6};
      return (cc && TZ.hasOwnProperty(cc)) ? TZ[cc] : Math.round(lng / 15 * 2) / 2;
    }
    function applyTz(tz) {
      var tzSel = container.querySelector('#dp-tz');
      for (var i=0;i<tzSel.options.length;i++) { if (parseFloat(tzSel.options[i].value)===tz){tzSel.selectedIndex=i;break;} }
    }

    var cityInput     = container.querySelector('#dp-city');
    var citySearchBtn = container.querySelector('#dp-city-search');
    var cityResults   = container.querySelector('#dp-city-results');
    var status        = container.querySelector('#dp-status');

    function doSearchCity() {
      var q = (cityInput.value || '').trim(); if (!q) { cityResults.innerHTML=''; return; }
      citySearchBtn.disabled=true; citySearchBtn.textContent='⏳';
      cityResults.innerHTML='<div class="dp-city-searching">'+t(lang,'citySearching')+'</div>';
      fetch('https://nominatim.openstreetmap.org/search?q='+encodeURIComponent(q)+'&format=json&limit=6&addressdetails=1',{headers:{'Accept-Language':'en-US,en'}})
        .then(function(r){return r.json();})
        .then(function(places){
          citySearchBtn.disabled=false; citySearchBtn.textContent=t(lang,'btnSearch');
          if(!places||!places.length){cityResults.innerHTML='<div class="dp-city-none">'+t(lang,'cityNone')+'</div>';return;}
          cityResults.innerHTML='<div class="dp-city-list">'+places.map(function(p){
            var cc=(p.address&&p.address.country_code)?p.address.country_code:'';
            return '<button type="button" class="dp-city-item" data-lat="'+p.lat+'" data-lng="'+p.lon+'" data-cc="'+cc+'" data-display="'+p.display_name.replace(/"/g,'&quot;')+'"><span class="dp-city-icon">📍</span><span class="dp-city-label">'+p.display_name+'</span></button>';
          }).join('')+'</div>';
          cityResults.querySelectorAll('.dp-city-item').forEach(function(item){
            item.addEventListener('click',function(){
              var lat=parseFloat(item.dataset.lat),lng=parseFloat(item.dataset.lng);
              container.querySelector('#dp-lat').value=lat.toFixed(4);
              container.querySelector('#dp-lng').value=lng.toFixed(4);
              cityInput.value=item.dataset.display; cityResults.innerHTML='';
              applyTz(guessTz(item.dataset.cc,lng)); status.textContent=t(lang,'citySuccess');
            });
          });
        })
        .catch(function(){citySearchBtn.disabled=false;citySearchBtn.textContent=t(lang,'btnSearch');cityResults.innerHTML='<div class="dp-city-none">'+t(lang,'cityFail')+'</div>';});
    }
    citySearchBtn.addEventListener('click', doSearchCity);
    cityInput.addEventListener('keydown', function(e){if(e.key==='Enter'){e.preventDefault();doSearchCity();}});
    cityInput.addEventListener('keyup', function(e){if(e.key==='Enter'){e.preventDefault();doSearchCity();}});
    function closeCRHandler(e){
      var t=e.target;
      if(!cityResults.contains(t)&&t!==cityInput&&t!==citySearchBtn&&!citySearchBtn.contains(t)){
        cityResults.innerHTML='';
        document.removeEventListener('touchstart',closeCRHandler);
        document.removeEventListener('click',closeCRHandler);
      }
    }
    document.addEventListener('touchstart', closeCRHandler, { passive: true });
    document.addEventListener('click', closeCRHandler);

    var locate = container.querySelector('#dp-locate');
    locate.addEventListener('click', function(){
      if(!navigator.geolocation){status.textContent=t(lang,'detectDenied');return;}
      status.textContent=t(lang,'detectStatus'); locate.disabled=true;
      navigator.geolocation.getCurrentPosition(function(pos){
        container.querySelector('#dp-lat').value=pos.coords.latitude.toFixed(4);
        container.querySelector('#dp-lng').value=pos.coords.longitude.toFixed(4);
        applyTz(-(new Date().getTimezoneOffset())/60);
        status.textContent=t(lang,'detectSuccess'); locate.disabled=false;
      },function(){status.textContent=t(lang,'detectDenied');locate.disabled=false;});
    });

    var btn = container.querySelector('#dp-submit');
    btn.addEventListener('click', function(){
      var lat=container.querySelector('#dp-lat').value, lng=container.querySelector('#dp-lng').value;
      if(!lat||!lng){status.textContent=t(lang,'errCoords');container.querySelector('#dp-city').focus();return;}
      var hour12=parseInt(container.querySelector('#dp-hour').value);
      var ampm=container.querySelector('#dp-ampm').value;
      var hour24=ampm==='PM'?(hour12===12?12:hour12+12):(hour12===12?0:hour12);
      var baseBody={
        year:parseInt(container.querySelector('#dp-year').value),
        month:parseInt(container.querySelector('#dp-month').value),
        day:parseInt(container.querySelector('#dp-day').value),
        hour:hour24, min:parseInt(container.querySelector('#dp-min').value),
        lat:parseFloat(lat), lng:parseFloat(lng),
        tz:parseFloat(container.querySelector('#dp-tz').value)||5.5,
      };
      var pName = container.querySelector('#dp-name').value;
      setSaved('calc-'+calcSlug,{name:pName,gender:container.querySelector('#dp-gender').value,city:container.querySelector('#dp-city').value,year:baseBody.year,month:baseBody.month,day:baseBody.day,hour12:hour12,min:baseBody.min,ampm:ampm,lat:lat,lng:lng,tz:baseBody.tz});
      var pInfo={name:pName,year:baseBody.year,month:baseBody.month,day:baseBody.day,hour12:hour12,min:baseBody.min,ampm:ampm};
      var resultsEl=container.querySelector('#dp-results');

      function doCalcFetch(){
        var body=Object.assign({},baseBody,{ayanamsa:kcOpts.ayanamsa});
        status.textContent=''; btn.disabled=true; btn.textContent=t(lang,'btnCalc');
        resultsEl.innerHTML='<div class="dp-loading">'+t(lang,'loading')+'</div>';
        fetch('/api/calc/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
          .then(function(r){return r.json();})
          .then(function(data){
            btn.disabled=false; btn.textContent='Get '+dName(calcSlug,lang);
            if(data.error){resultsEl.innerHTML='<div class="dp-info-box dp-bad-box">Error: '+data.error+'</div>';return;}
            resultsEl.innerHTML=calcResultHtml(calcSlug,data,lang,pInfo);
            bindLinks(container);
            bindKcTabs(resultsEl, data.chart, calcSlug, data);
            setTimeout(function(){resultsEl.scrollIntoView({behavior:'smooth',block:'start'});},100);
          })
          .catch(function(err){btn.disabled=false;btn.textContent='Get '+dName(calcSlug,lang);resultsEl.innerHTML='<div class="dp-info-box dp-bad-box">Network error: '+err.message+'</div>';});
      }

      kcRefetch = doCalcFetch;
      doCalcFetch();
    });
  }

  // ── Main loop ────────────────────────────────────────────────────────────────

  var lastPath = null;
  var pending  = false;

  function update() {
    var info = pathInfo();
    if (info) {
      document.documentElement.classList.add('pp-astro-route');
    } else {
      document.documentElement.classList.remove('pp-astro-route');
    }
    if (!info) {
      if (lastPath !== null) { deactivate(); lastPath = null; }
      return;
    }
    if (pending) return;
    var curPath = info.resolvedPath || location.pathname;
    if (curPath === lastPath) return;
    pending = true;

    (function tryRender() {
      var host = findMain();
      if (!host) { setTimeout(tryRender, 80); return; }
      pending  = false;
      lastPath = curPath;
      releaseGuard(info.resolvedPath);
      loadCss('/css/dosha.css?v=14');
      var container = ensureContainer();
      if (!container) return;
      if      (info.sub === '__index__') renderLanding(container, info);
      else if (info.sub === 'utilities') renderUtilities(container, info);
      else if (info.calcSlug)            renderCalc(container, info);
      else if (info.slug)                renderDosha(container, info);
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch(e){}
    })();
  }

  var obs = new MutationObserver(function() {
    var info = pathInfo(); if (!info) return;
    var host = findMain(); if (!host) return;
    if (!host.classList.contains('pp-dosha-active') || !host.querySelector(':scope > .pp-dosha-inline')) {
      lastPath = null; update();
    }
  });

  function start() {
    update();
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('popstate', function(){ lastPath = null; update(); });
    var _ps = history.pushState;
    history.pushState = function() { var r = _ps.apply(this, arguments); lastPath = null; setTimeout(update, 0); return r; };
    var _rs = history.replaceState;
    history.replaceState = function() { var r = _rs.apply(this, arguments); lastPath = null; setTimeout(update, 0); return r; };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
