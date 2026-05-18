/**
 * seed-festivals.js
 * Populates the festivals table with a comprehensive set of Indian festivals
 * across all 9 types: National, Hindu, Islamic, Christian, Parsi, Sikh, Modern, Jain, Tithi.
 * Uses INSERT IGNORE so it is safe to re-run.
 */
const { query } = require('./db');
const slugify = require('slugify');

function slug(name, date) {
  const year = date.slice(0, 4);
  return slugify(`${name} ${year}`, { lower: true, strict: true });
}

const FESTIVALS = [
  /* ─────────────── NATIONAL ─────────────── */
  {
    name: "New Year's Day",              date: '2026-01-01', festival_type: 'National',
    excerpt: 'The first day of the Gregorian calendar year, celebrated across India as a public holiday.',
    content: `<h2>New Year's Day in India</h2>
<p>January 1st marks the start of the Gregorian calendar year and is celebrated with great enthusiasm across India. People gather with family and friends, exchange wishes, and welcome the new year with festivities.</p>
<h3>How It Is Celebrated</h3>
<ul>
  <li>Midnight countdowns and fireworks across cities</li>
  <li>Parties, concerts, and cultural events</li>
  <li>Family gatherings and feasts</li>
  <li>Prayers for a prosperous new year</li>
</ul>
<p>While New Year's Day is a Gregorian celebration, it is widely observed as a public holiday in India alongside traditional calendar new years celebrated at different times.</p>`,
  },
  {
    name: 'Republic Day',               date: '2026-01-26', festival_type: 'National',
    excerpt: 'India celebrates the Constitution coming into force on 26 January 1950.',
    content: `<h2>Republic Day – 26 January</h2>
<p>Republic Day commemorates the date on which the Constitution of India came into effect on 26 January 1950, replacing the Government of India Act as the governing document of the nation.</p>
<h3>Main Celebrations</h3>
<ul>
  <li>Grand parade at Kartavya Path (formerly Rajpath), New Delhi</li>
  <li>Display of military might and cultural tableaux from all states</li>
  <li>President of India hoists the national flag</li>
  <li>School and college flag-hoisting ceremonies nationwide</li>
</ul>
<p>The three-day celebration begins on 24 January and concludes on 29 January with the Beating Retreat ceremony at Vijay Chowk.</p>`,
  },
  {
    name: 'Independence Day',           date: '2026-08-15', festival_type: 'National',
    excerpt: "India's Independence Day marks freedom from British rule on 15 August 1947.",
    content: `<h2>Independence Day – 15 August</h2>
<p>Independence Day is one of the three national holidays of India. It commemorates India's independence from British rule on 15 August 1947.</p>
<h3>Celebrations</h3>
<ul>
  <li>Prime Minister hoists the tricolour flag at the Red Fort, Delhi</li>
  <li>National address to the nation</li>
  <li>Flag hoisting in every school, college, government office and public space</li>
  <li>Patriotic songs, parades, and cultural programmes</li>
  <li>Kite-flying tradition especially in Gujarat and Punjab</li>
</ul>`,
  },
  {
    name: 'Gandhi Jayanti',             date: '2026-10-02', festival_type: 'National',
    excerpt: 'Birth anniversary of Mahatma Gandhi, the Father of the Nation.',
    content: `<h2>Gandhi Jayanti – 2 October</h2>
<p>Gandhi Jayanti marks the birthday of Mahatma Gandhi, born on 2 October 1869. It is observed as a national holiday and is one of three officially declared national holidays in India.</p>
<h3>Observances</h3>
<ul>
  <li>Prayer meetings and tributes at Raj Ghat, New Delhi</li>
  <li>Non-violence campaigns and community service drives</li>
  <li>School programmes and essay competitions</li>
  <li>Khadi exhibitions promoting Gandhi's vision of self-reliance</li>
</ul>
<p>The United Nations also observes 2 October as the International Day of Non-Violence in honour of Mahatma Gandhi.</p>`,
  },

  /* ─────────────── HINDU ─────────────── */
  {
    name: 'Makar Sankranti',            date: '2026-01-14', festival_type: 'Hindu',
    excerpt: 'Hindu harvest festival marking the sun entering Capricorn (Makar Rashi).',
    content: `<h2>Makar Sankranti</h2>
<p>Makar Sankranti is one of the few Hindu festivals that falls on a fixed solar date each year — 14 January. It marks the sun's transition into Makara (Capricorn), signalling the end of winter and the beginning of longer days.</p>
<h3>Regional Names</h3>
<ul>
  <li><strong>Pongal</strong> — Tamil Nadu</li>
  <li><strong>Uttarayan</strong> — Gujarat (famous for kite flying)</li>
  <li><strong>Lohri</strong> (eve) — Punjab</li>
  <li><strong>Maghi</strong> — Punjab/Haryana</li>
  <li><strong>Magh Bihu</strong> — Assam</li>
</ul>
<h3>Rituals</h3>
<p>Taking a holy dip in rivers, particularly the Ganges, is considered highly auspicious. Sesame seeds (til) and jaggery are offered and consumed. Kite flying is a beloved tradition in Gujarat and Rajasthan.</p>`,
  },
  {
    name: 'Basant Panchami',            date: '2026-02-02', festival_type: 'Hindu',
    excerpt: 'Festival welcoming spring and worshipping Goddess Saraswati, patroness of knowledge.',
    content: `<h2>Basant Panchami</h2>
<p>Basant Panchami falls on the fifth day (Panchami) of the bright half of the month of Magha. It heralds the arrival of spring and is dedicated to Goddess Saraswati, the deity of knowledge, arts, music, and wisdom.</p>
<h3>Traditions</h3>
<ul>
  <li>Students place their books and musical instruments before the goddess for blessings</li>
  <li>Yellow is the colour of the day — people wear yellow clothes and prepare yellow sweets like kesari halwa</li>
  <li>Saraswati Puja in schools, colleges, and homes</li>
  <li>Kite flying in Punjab and Haryana</li>
</ul>
<p>Basant Panchami is also considered an auspicious day for starting new ventures, marriages, and initiation of children into education (Vidyarambham).</p>`,
  },
  {
    name: 'Maha Shivratri',             date: '2026-02-26', festival_type: 'Hindu',
    excerpt: 'The Great Night of Shiva — a major Hindu festival observed in honour of Lord Shiva.',
    content: `<h2>Maha Shivratri</h2>
<p>Maha Shivratri, the "Great Night of Shiva," falls on the 14th night of the new moon in the Hindu month of Phalguna. It is one of the most sacred nights in the Hindu calendar.</p>
<h3>Significance</h3>
<p>According to legend, Maha Shivratri is the night when Lord Shiva performed the Tandava — the cosmic dance. It is also believed to be the night of Shiva's marriage to Parvati.</p>
<h3>Rituals</h3>
<ul>
  <li>Night-long vigil (jaagran) at Shiva temples</li>
  <li>Abhishekam — ritual bathing of the Shivalinga with milk, honey, water, and bilva leaves</li>
  <li>Fasting throughout the day</li>
  <li>Chanting of Om Namah Shivaya</li>
  <li>Visiting 12 Jyotirlingas</li>
</ul>`,
  },
  {
    name: 'Holi',                       date: '2026-03-04', festival_type: 'Hindu',
    excerpt: 'The festival of colours celebrating the triumph of good over evil and the arrival of spring.',
    content: `<h2>Holi – Festival of Colours</h2>
<p>Holi is one of India's most exuberant festivals, celebrated on the full moon day of Phalguna. It marks the arrival of spring and the victory of good over evil, commemorating the story of Holika and Prahlad.</p>
<h3>Two-Day Celebration</h3>
<ul>
  <li><strong>Holika Dahan (Day 1):</strong> Bonfire lit on the eve of Holi symbolising the burning of evil</li>
  <li><strong>Rangwali Holi (Day 2):</strong> People play with colours, water guns (pichkari), and water balloons</li>
</ul>
<h3>Regional Highlights</h3>
<ul>
  <li><strong>Lathmar Holi</strong> — Barsana, Mathura: Women playfully beat men with sticks</li>
  <li><strong>Phoolon wali Holi</strong> — Vrindavan: Celebrated with flower petals</li>
  <li><strong>Shigmo</strong> — Goa: Goan version of Holi</li>
</ul>
<p>Traditional delicacies include gujiya, malpua, thandai, and dahi bhalla.</p>`,
  },
  {
    name: 'Ram Navami',                 date: '2026-03-27', festival_type: 'Hindu',
    excerpt: 'Celebrates the birth of Lord Ram, the seventh avatar of Vishnu.',
    content: `<h2>Ram Navami</h2>
<p>Ram Navami celebrates the birth of Lord Rama, the seventh incarnation of Lord Vishnu, on the ninth day (Navami) of the Shukla Paksha of Chaitra month.</p>
<h3>Significance</h3>
<p>Ram Navami marks the end of the nine-day Chaitra Navratri. Lord Rama is revered as the ideal man — a dutiful son, loving husband, just king, and devoted friend.</p>
<h3>Observances</h3>
<ul>
  <li>Reading of the Ramayana and bhajans</li>
  <li>Ram Katha recitals and cultural programmes</li>
  <li>Processions (shobha yatras) through the streets</li>
  <li>Fasting by devotees</li>
  <li>Special celebrations at Ayodhya, the birthplace of Lord Rama</li>
</ul>`,
  },
  {
    name: 'Hanuman Jayanti',            date: '2026-04-11', festival_type: 'Hindu',
    excerpt: 'Birthday of Lord Hanuman, the divine devotee of Lord Rama.',
    content: `<h2>Hanuman Jayanti</h2>
<p>Hanuman Jayanti celebrates the birth of Lord Hanuman, the devoted disciple of Lord Rama. It falls on the full moon day (Purnima) of the Chaitra month.</p>
<h3>Worship</h3>
<ul>
  <li>Recitation of the Hanuman Chalisa</li>
  <li>Special puja at Hanuman temples</li>
  <li>Offerings of sindoor (vermillion), flowers, and sweets</li>
  <li>Fasting and night-long bhajan sessions</li>
</ul>
<p>Lord Hanuman is worshipped for strength, courage, and protection. He is one of the most revered deities in the Hindu pantheon.</p>`,
  },
  {
    name: 'Akshaya Tritiya',            date: '2026-04-21', festival_type: 'Hindu',
    excerpt: 'An auspicious day for new beginnings, gold purchases, and charitable acts.',
    content: `<h2>Akshaya Tritiya</h2>
<p>Akshaya Tritiya falls on the third day (Tritiya) of the bright half of Vaishakha. The word "Akshaya" means imperishable or never diminishing — anything begun or purchased on this day is believed to bring eternal prosperity.</p>
<h3>Traditions</h3>
<ul>
  <li>Buying gold, silver, or property — considered very auspicious</li>
  <li>Starting new businesses, ventures, or construction</li>
  <li>Performing charity (daana) — donations on this day are said to multiply endlessly</li>
  <li>Worshipping Lord Vishnu and Goddess Lakshmi</li>
  <li>Performing weddings and other auspicious ceremonies</li>
</ul>
<p>It is also believed that the Treta Yuga began on Akshaya Tritiya, and that Lord Parasurama was born on this day.</p>`,
  },
  {
    name: 'Guru Purnima',               date: '2026-07-11', festival_type: 'Hindu',
    excerpt: 'A day to express gratitude to spiritual and academic teachers.',
    content: `<h2>Guru Purnima</h2>
<p>Guru Purnima falls on the full moon of Ashadha. It is dedicated to all spiritual and academic gurus who guide us through life. The day commemorates Veda Vyasa, the sage who compiled the Vedas, the Mahabharata, and the Puranas.</p>
<h3>Significance</h3>
<ul>
  <li>Buddhists celebrate it as the day Buddha gave his first sermon at Sarnath</li>
  <li>Hindus offer prayers and gratitude to their guru</li>
  <li>Students visit their teachers with gifts and reverence</li>
</ul>
<p>The guru-shishya (teacher-student) tradition is one of the most sacred in Indian culture, and Guru Purnima is its annual celebration.</p>`,
  },
  {
    name: 'Raksha Bandhan',             date: '2026-08-03', festival_type: 'Hindu',
    excerpt: 'The bond of protection — sisters tie a rakhi on their brothers.',
    content: `<h2>Raksha Bandhan</h2>
<p>Raksha Bandhan ("bond of protection") is celebrated on the full moon of Shravana. Sisters tie a sacred thread (rakhi) on their brothers' wrists, and brothers promise to protect them lifelong.</p>
<h3>Traditions</h3>
<ul>
  <li>Sisters tie a rakhi on their brother's wrist</li>
  <li>Brothers give gifts and swear to protect their sisters</li>
  <li>Exchange of sweets — mohanthal, barfi, laddoo</li>
  <li>Special family gatherings</li>
</ul>
<p>The festival transcends biology — it can be tied to any close male friend or relative. In many communities, it is also tied by young girls to the sun, trees, or the environment.</p>`,
  },
  {
    name: 'Janmashtami',                date: '2026-08-14', festival_type: 'Hindu',
    excerpt: 'The birth of Lord Krishna, eighth avatar of Vishnu, celebrated with midnight pujas and Dahi Handi.',
    content: `<h2>Janmashtami</h2>
<p>Janmashtami celebrates the birth of Lord Krishna on the eighth day (Ashtami) of the dark fortnight of Bhadrapada. It is one of the most widely celebrated festivals across India.</p>
<h3>Celebrations</h3>
<ul>
  <li><strong>Midnight Puja:</strong> Krishna is said to have been born at midnight — temples and homes celebrate with prayers, bhajans, and the birth ceremony (jhoola)</li>
  <li><strong>Dahi Handi:</strong> Young men form human pyramids to break a pot of curd — a reenactment of the young Krishna stealing butter</li>
  <li><strong>Mathura & Vrindavan:</strong> The most spectacular celebrations in Krishna's birthplace</li>
  <li>Bhagavad Gita recitation and krishna lila performances</li>
</ul>`,
  },
  {
    name: 'Ganesh Chaturthi',           date: '2026-08-25', festival_type: 'Hindu',
    excerpt: "The grand festival celebrating the birth of Lord Ganesha, Remover of Obstacles.",
    content: `<h2>Ganesh Chaturthi</h2>
<p>Ganesh Chaturthi (also called Vinayaka Chaturthi) marks the birthday of Lord Ganesha, the elephant-headed son of Shiva and Parvati. It falls on the fourth day (Chaturthi) of the bright fortnight of Bhadrapada.</p>
<h3>10-Day Celebration</h3>
<p>The festival lasts 10 days, culminating in Anant Chaturdashi when Ganesha idols are immersed (visarjan) in rivers, lakes, or the sea.</p>
<h3>Maharashtra — Epicentre of Celebrations</h3>
<ul>
  <li>Huge public pandals with elaborate Ganesha idols</li>
  <li>Daily aarti (morning and evening)</li>
  <li>Cultural programmes, music, and dance</li>
  <li>Modak — Lord Ganesha's favourite sweet</li>
</ul>
<p>The festival was popularised as a public event by freedom fighter Bal Gangadhar Tilak to foster unity among Indians.</p>`,
  },
  {
    name: 'Navratri (Sharad)',          date: '2026-10-09', festival_type: 'Hindu',
    excerpt: 'Nine nights of worship dedicated to Goddess Durga in her nine forms.',
    content: `<h2>Sharad Navratri</h2>
<p>Sharad Navratri is a nine-night festival in the Hindu month of Ashvin (October), dedicated to the nine forms (Navadurga) of Goddess Durga. It is the most celebrated of the four annual Navratris.</p>
<h3>Nine Forms of the Goddess</h3>
<ol>
  <li>Shailputri</li><li>Brahmacharini</li><li>Chandraghanta</li>
  <li>Kushmanda</li><li>Skandamata</li><li>Katyayani</li>
  <li>Kaalratri</li><li>Mahagauri</li><li>Siddhidatri</li>
</ol>
<h3>Celebrations</h3>
<ul>
  <li><strong>Garba & Dandiya Raas</strong> — Gujarat's iconic dance forms</li>
  <li>Durga Puja — West Bengal's grand pandal festival</li>
  <li>Kanya Puja on Ashtami and Navami</li>
  <li>Fasting and recitation of Durga Saptashati</li>
</ul>`,
  },
  {
    name: 'Dussehra',                   date: '2026-10-19', festival_type: 'Hindu',
    excerpt: "Vijayadashami — the victory of Lord Ram over Ravana and Goddess Durga over Mahishasura.",
    content: `<h2>Dussehra – Vijayadashami</h2>
<p>Dussehra (Vijayadashami) falls on the tenth day of Navratri and celebrates the triumph of good over evil — Lord Rama's victory over Ravana, and Goddess Durga's victory over the demon Mahishasura.</p>
<h3>Ramlila & Ravan Dahan</h3>
<ul>
  <li>Month-long Ramlila performances culminating on Dussehra</li>
  <li>Burning of giant effigies of Ravana, Meghnad, and Kumbhkarna</li>
  <li>The most spectacular celebrations at Delhi's Lal Qila and Mysore</li>
</ul>
<h3>Mysore Dasara</h3>
<p>The Mysore Dasara is a 10-day state festival of Karnataka with a grand procession of the idol of Goddess Chamundeshwari on a golden howdah atop a caparisoned elephant.</p>`,
  },
  {
    name: 'Diwali',                     date: '2026-10-29', festival_type: 'Hindu',
    excerpt: 'The festival of lights — the most celebrated Hindu festival, honouring Lakshmi and the return of Lord Rama.',
    content: `<h2>Diwali – Festival of Lights</h2>
<p>Diwali is the biggest and brightest of all Hindu festivals. It is celebrated on the new moon (Amavasya) of Kartika and lasts five days. The festival honours Goddess Lakshmi, Lord Rama's return to Ayodhya, and the triumph of light over darkness.</p>
<h3>Five Days of Diwali</h3>
<ol>
  <li><strong>Dhanteras</strong> — purchase of gold, silver, and utensils</li>
  <li><strong>Naraka Chaturdashi (Chhoti Diwali)</strong> — ritual oil bath before sunrise</li>
  <li><strong>Diwali (Lakshmi Puja)</strong> — main night of worship, diyas, and fireworks</li>
  <li><strong>Govardhan Puja / Annakut</strong> — offering of food to the deity</li>
  <li><strong>Bhai Dooj</strong> — celebration of the brother-sister bond</li>
</ol>
<h3>Traditions</h3>
<ul>
  <li>Lighting of oil lamps (diyas) and candles</li>
  <li>Rangoli designs at doorways</li>
  <li>Exchange of sweets and gifts</li>
  <li>Lakshmi Puja for prosperity</li>
  <li>Fireworks and sparklers</li>
</ul>`,
  },
  {
    name: 'Kartik Purnima',             date: '2026-11-12', festival_type: 'Hindu',
    excerpt: 'The full moon of Kartika — a highly auspicious day for a holy dip and lamp lighting.',
    content: `<h2>Kartik Purnima</h2>
<p>Kartik Purnima falls on the full moon of the month of Kartika. It is one of the most sacred days in the Hindu calendar, observed as Tripuri Purnima, Dev Deepawali, and Guru Nanak Jayanti (for Sikhs).</p>
<h3>Dev Deepawali</h3>
<p>On this night, the ghats of Varanasi are illuminated with thousands of diyas in what is called "Dev Deepawali" — the Diwali of the Gods. It is believed the gods descend to earth to bathe in the Ganges.</p>
<h3>Observances</h3>
<ul>
  <li>Holy dip at the Ganges, Yamuna, and other sacred rivers</li>
  <li>Lighting of lamps at home and in temples</li>
  <li>Pushkar Mela — the famous camel fair in Rajasthan</li>
</ul>`,
  },

  /* ─────────────── ISLAMIC ─────────────── */
  {
    name: 'Eid ul-Fitr',               date: '2026-03-21', festival_type: 'Islamic',
    excerpt: 'The festival marking the end of Ramadan, the holy month of fasting.',
    content: `<h2>Eid ul-Fitr</h2>
<p>Eid ul-Fitr, also known as "Meethi Eid" (Sweet Eid), is celebrated at the conclusion of the holy month of Ramadan. The date is determined by the sighting of the crescent moon.</p>
<h3>Significance</h3>
<p>After 29–30 days of fasting (Sawm) from dawn to sunset, Muslims celebrate Eid as a day of thanksgiving to Allah and a time of joy, forgiveness, and charity.</p>
<h3>Observances</h3>
<ul>
  <li>Special Eid prayer (Salat ul-Eid) at mosques and open grounds</li>
  <li>Paying Zakat al-Fitr (charity) before prayers</li>
  <li>Wearing new clothes and visiting family</li>
  <li>Preparing traditional sweets — seviyan (vermicelli pudding), sheer khurma</li>
  <li>Exchanging greetings of "Eid Mubarak"</li>
</ul>`,
  },
  {
    name: 'Eid ul-Adha',               date: '2026-05-28', festival_type: 'Islamic',
    excerpt: "The festival of sacrifice commemorating Ibrahim's willingness to sacrifice his son.",
    content: `<h2>Eid ul-Adha</h2>
<p>Eid ul-Adha ("Festival of the Sacrifice"), also called Bakrid or Bakra Eid, is the second major Islamic festival. It commemorates the willingness of Ibrahim (Abraham) to sacrifice his son as an act of obedience to God.</p>
<h3>Observances</h3>
<ul>
  <li>Special Eid prayers at mosques</li>
  <li>Qurbani — sacrificial slaughter of a goat, sheep, cow, or camel</li>
  <li>Meat distributed in three parts: family, relatives, and the poor</li>
  <li>Pilgrimage to Mecca (Hajj) — one of the five pillars of Islam</li>
  <li>Wearing new clothes and visiting family</li>
</ul>
<p>Eid ul-Adha falls on the 10th day of Dhu al-Hijja, the last month of the Islamic calendar.</p>`,
  },
  {
    name: 'Islamic New Year (Muharram)',date: '2026-06-17', festival_type: 'Islamic',
    excerpt: 'The first day of Muharram marks the Islamic New Year (Hijri New Year).',
    content: `<h2>Islamic New Year – Muharram 1</h2>
<p>The Islamic New Year, also called the Hijri New Year, marks the beginning of the new Islamic lunar calendar. It starts with the month of Muharram, one of the four sacred months in Islam.</p>
<h3>Significance</h3>
<p>It commemorates the Hijra — the migration of Prophet Muhammad from Mecca to Medina in 622 CE. Unlike many new year celebrations, the Islamic New Year is observed with quiet reflection and prayer rather than festivities.</p>
<h3>Muharram Observances</h3>
<ul>
  <li>Recitation of the Quran</li>
  <li>Fasting on the 10th of Muharram (Ashura)</li>
  <li>Shia Muslims observe mourning for Imam Husain</li>
</ul>`,
  },
  {
    name: 'Ashura (Muharram 10)',       date: '2026-06-26', festival_type: 'Islamic',
    excerpt: 'The tenth day of Muharram — a day of fasting and, for Shia Muslims, of mourning.',
    content: `<h2>Ashura – 10th Muharram</h2>
<p>Ashura falls on the 10th day of Muharram. For Sunni Muslims it is a day of voluntary fasting, commemorating the day Moses fasted to thank God for the exodus from Egypt. For Shia Muslims it is a day of mourning for Imam Husain ibn Ali, grandson of Prophet Muhammad, who was martyred at Karbala in 680 CE.</p>
<h3>Shia Observances</h3>
<ul>
  <li>Processions (taziya/taboot) through the streets</li>
  <li>Recitation of elegies and lamentations (marsiya, noha)</li>
  <li>Matam — rituals of mourning</li>
</ul>
<h3>Sunni Observances</h3>
<ul>
  <li>Voluntary fasting on 9th and 10th (or 10th and 11th) of Muharram</li>
  <li>Prayer and reflection</li>
</ul>`,
  },
  {
    name: 'Milad un-Nabi',              date: '2026-09-03', festival_type: 'Islamic',
    excerpt: "Birthday of Prophet Muhammad, observed with prayers, processions, and charity.",
    content: `<h2>Milad un-Nabi (Eid-e-Milad)</h2>
<p>Milad un-Nabi marks the birthday of the Islamic prophet Muhammad, observed on the 12th day of Rabi' al-awwal, the third month of the Islamic calendar.</p>
<h3>Celebrations</h3>
<ul>
  <li>Recitation of naats (devotional poetry) and Quran</li>
  <li>Large processions through major cities</li>
  <li>Lights and decorations at mosques</li>
  <li>Distribution of food (langar) to the poor</li>
  <li>Lectures on the life and teachings of the Prophet</li>
</ul>
<p>Milad un-Nabi is a public holiday in India and is celebrated with great fervour in cities like Hyderabad, Mumbai, and Delhi.</p>`,
  },

  /* ─────────────── CHRISTIAN ─────────────── */
  {
    name: 'Good Friday',               date: '2026-04-03', festival_type: 'Christian',
    excerpt: 'Commemorates the crucifixion and death of Jesus Christ on the cross.',
    content: `<h2>Good Friday</h2>
<p>Good Friday is a Christian holiday commemorating the crucifixion of Jesus Christ and his death at Calvary. It is observed during Holy Week as part of the Paschal Triduum, the three days before Easter Sunday.</p>
<h3>Observances</h3>
<ul>
  <li>Church services with the reading of the Passion of Christ</li>
  <li>Veneration of the Cross</li>
  <li>Fasting and abstinence from meat</li>
  <li>Stations of the Cross processions</li>
  <li>Silent prayer and meditation</li>
</ul>
<p>Good Friday is a public holiday in India. The name "Good" is believed to derive from "God's Friday" or from "holy."</p>`,
  },
  {
    name: 'Easter Sunday',             date: '2026-04-05', festival_type: 'Christian',
    excerpt: 'The resurrection of Jesus Christ — the most important feast in the Christian calendar.',
    content: `<h2>Easter Sunday</h2>
<p>Easter Sunday celebrates the resurrection of Jesus Christ from the dead, described in the New Testament. It is the most important day of the Christian liturgical year.</p>
<h3>Holy Week Leading to Easter</h3>
<ul>
  <li><strong>Palm Sunday</strong> — Jesus's triumphal entry into Jerusalem</li>
  <li><strong>Holy Thursday</strong> — The Last Supper</li>
  <li><strong>Good Friday</strong> — The Crucifixion</li>
  <li><strong>Holy Saturday</strong> — Vigil night</li>
  <li><strong>Easter Sunday</strong> — The Resurrection</li>
</ul>
<h3>Celebrations</h3>
<ul>
  <li>Sunrise church services</li>
  <li>Easter eggs — symbols of new life and resurrection</li>
  <li>Special feasts with family</li>
  <li>Easter carol singing and candle lighting</li>
</ul>`,
  },
  {
    name: 'Christmas',                 date: '2026-12-25', festival_type: 'Christian',
    excerpt: "Celebrates the birth of Jesus Christ with midnight mass, carol singing, and gift-giving.",
    content: `<h2>Christmas</h2>
<p>Christmas is celebrated on 25 December to commemorate the birth of Jesus Christ. It is one of the most widely observed festivals in the world and a public holiday in India.</p>
<h3>Traditions</h3>
<ul>
  <li>Midnight Mass on Christmas Eve</li>
  <li>Decorating Christmas trees with lights, ornaments, and a star</li>
  <li>Exchange of gifts</li>
  <li>Carol singing and nativity plays</li>
  <li>Traditional foods — plum cake, mince pies, roast turkey</li>
  <li>Santa Claus visiting children with presents</li>
</ul>
<h3>Christmas in India</h3>
<p>India's most spectacular Christmas celebrations are in Goa, Kerala, Meghalaya, Mizoram, and Nagaland. Churches are decorated and midnight masses draw thousands of devotees.</p>`,
  },
  {
    name: 'New Year (Christian)',      date: '2026-01-01', festival_type: 'Christian',
    excerpt: "New Year's Day is celebrated in churches with special thanksgiving services.",
    content: `<h2>Christian New Year</h2>
<p>While New Year's Day on January 1 is a civil holiday, Christians around the world mark it with church services, thanksgiving, and prayers for the year ahead. The Feast of the Solemnity of Mary (January 1) also falls on this day in the Catholic Church.</p>
<h3>Church Observances</h3>
<ul>
  <li>New Year's Eve watch-night services</li>
  <li>Thanksgiving prayers for the past year</li>
  <li>Intercessions for peace, health, and prosperity</li>
</ul>`,
  },

  /* ─────────────── PARSI ─────────────── */
  {
    name: 'Nowruz (Parsi New Year)',   date: '2026-03-21', festival_type: 'Parsi',
    excerpt: 'The Zoroastrian New Year and spring festival, meaning "New Day" in Persian.',
    content: `<h2>Nowruz – Parsi New Year</h2>
<p>Nowruz (meaning "New Day") is the Zoroastrian New Year celebrated on the spring equinox. It is one of the oldest festivals in the world, with origins in ancient Persia over 3,000 years ago.</p>
<h3>Significance</h3>
<p>Nowruz marks the renewal of nature, new beginnings, and the triumph of light over darkness — central themes in Zoroastrian philosophy.</p>
<h3>Traditions</h3>
<ul>
  <li>Haft-Seen table: seven symbolic items beginning with the letter "S" (Seen) in Persian</li>
  <li>Visiting fire temples (Atash Bahram) and offering prayers</li>
  <li>Wearing new clothes and visiting relatives</li>
  <li>Traditional dishes: <em>ravo</em> (semolina pudding), <em>patra ni machhi</em> (fish in banana leaves), <em>sali boti</em></li>
  <li>Communal gatherings and festive meals</li>
</ul>`,
  },
  {
    name: 'Pateti (Parsi Forgiveness Day)', date: '2026-03-20', festival_type: 'Parsi',
    excerpt: 'The last day of the Zoroastrian year — a day of introspection and seeking forgiveness.',
    content: `<h2>Pateti</h2>
<p>Pateti is the last day of the Zoroastrian calendar year and is observed as a day of repentance, introspection, and seeking forgiveness for one's wrongdoings over the past year.</p>
<h3>Observances</h3>
<ul>
  <li>Visiting fire temples to pray and seek blessings</li>
  <li>Performing the <em>Patet</em> prayer — an act of confession and penance</li>
  <li>Seeking forgiveness from family, friends, and elders</li>
  <li>Charity and acts of kindness</li>
</ul>
<p>In the Shahenshahi calendar (followed by most Indian Parsis), Pateti falls a day before Nowruz. The name derives from "Patet" — a Zoroastrian prayer of repentance.</p>`,
  },
  {
    name: 'Khordad Sal',               date: '2026-04-26', festival_type: 'Parsi',
    excerpt: 'Birthday of Prophet Zarathustra (Zoroaster), the founder of Zoroastrianism.',
    content: `<h2>Khordad Sal</h2>
<p>Khordad Sal celebrates the birth anniversary of Prophet Zarathustra (Zoroaster), the founder of the Zoroastrian faith, one of the world's oldest monotheistic religions.</p>
<h3>Significance</h3>
<p>The name comes from "Khordad" (the sixth month of the Zoroastrian calendar) and "Sal" (year or birth). It is one of the holiest days in the Zoroastrian calendar.</p>
<h3>Observances</h3>
<ul>
  <li>Prayers and visits to the fire temple (Agiary)</li>
  <li>Recitation of the Gathas — hymns composed by Zarathustra himself</li>
  <li>Community feasts and gatherings</li>
  <li>Charity and acts of goodwill</li>
  <li>Study of the Avesta and Zoroastrian teachings</li>
</ul>`,
  },
  {
    name: 'Jamshed Navroz',            date: '2026-08-22', festival_type: 'Parsi',
    excerpt: "The Parsi New Year celebrated on the first day of the Fasli calendar month of Farvardin.",
    content: `<h2>Jamshed Navroz</h2>
<p>Jamshed Navroz is the Parsi New Year celebrated according to the Fasli (seasonal) calendar, coinciding with the first day of Farvardin. It is named after the mythological Persian king Jamshed, who is credited with the creation of the Zoroastrian calendar.</p>
<h3>Traditions</h3>
<ul>
  <li>Early morning prayers at the fire temple</li>
  <li>Wearing new clothes and decorating homes</li>
  <li>Preparing the traditional spread of ravo, sev, fish, and dahi</li>
  <li>Visiting family and exchanging gifts</li>
  <li>Charitable donations</li>
</ul>`,
  },

  /* ─────────────── SIKH ─────────────── */
  {
    name: 'Guru Gobind Singh Jayanti', date: '2026-01-05', festival_type: 'Sikh',
    excerpt: 'Birth anniversary of Guru Gobind Singh, the tenth and last human Sikh Guru.',
    content: `<h2>Guru Gobind Singh Jayanti</h2>
<p>Guru Gobind Singh Jayanti celebrates the birth of Guru Gobind Singh (1666–1708), the tenth and final human Sikh Guru. He was a philosopher, poet, warrior, and spiritual master who founded the Khalsa in 1699.</p>
<h3>Significance</h3>
<ul>
  <li>Founded the Khalsa Panth — the community of initiated Sikhs</li>
  <li>Introduced the five K's (Panj Kakars) of Sikhism</li>
  <li>Declared the Guru Granth Sahib as the eternal, living Guru</li>
  <li>Composed the Dasam Granth and Zafarnama</li>
</ul>
<h3>Celebrations</h3>
<ul>
  <li>Akhand Path — continuous recitation of the Guru Granth Sahib</li>
  <li>Nagar Kirtan (processions) through streets</li>
  <li>Free langar (community meal) at Gurudwaras</li>
</ul>`,
  },
  {
    name: 'Baisakhi',                  date: '2026-04-14', festival_type: 'Sikh',
    excerpt: 'The Sikh New Year and harvest festival — also marks the founding of the Khalsa in 1699.',
    content: `<h2>Baisakhi</h2>
<p>Baisakhi (also spelled Vaisakhi) is one of the most important festivals in Sikhism. It celebrates the founding of the Khalsa Panth by Guru Gobind Singh on Baisakhi day in 1699 at Anandpur Sahib. It also marks the harvest of the Rabi crop in Punjab.</p>
<h3>Historical Significance</h3>
<p>In 1699, Guru Gobind Singh called Sikhs to gather at Anandpur Sahib and asked for five volunteers willing to sacrifice their lives — the Panj Pyaras (Five Beloved Ones), the first members of the Khalsa.</p>
<h3>Celebrations</h3>
<ul>
  <li>Akhand Path at Gurudwaras</li>
  <li>Nagar Kirtans and processions</li>
  <li>Bhangra and Gidda folk dances</li>
  <li>Langar (free community meals)</li>
  <li>Visiting the Golden Temple (Harmandir Sahib) in Amritsar</li>
</ul>`,
  },
  {
    name: 'Hola Mohalla',              date: '2026-03-06', festival_type: 'Sikh',
    excerpt: 'The Sikh martial arts festival held the day after Holi at Anandpur Sahib.',
    content: `<h2>Hola Mohalla</h2>
<p>Hola Mohalla is a Sikh festival established by Guru Gobind Singh as an alternative to Holi. It is held the day after Holi at Anandpur Sahib, Punjab, and features mock battles, martial arts demonstrations, and gatka (Sikh martial art) displays.</p>
<h3>Highlights</h3>
<ul>
  <li>Nihangs (Sikh warriors) perform breathtaking feats of horsemanship and swordsmanship</li>
  <li>Gatka performances — traditional Sikh martial art</li>
  <li>Kirtan and religious discourses</li>
  <li>Langar for all visitors</li>
  <li>Three-day mela (fair) at Anandpur Sahib</li>
</ul>`,
  },
  {
    name: 'Guru Nanak Jayanti',        date: '2026-11-12', festival_type: 'Sikh',
    excerpt: 'Gurpurab — the birthday of Guru Nanak Dev Ji, the founder of Sikhism.',
    content: `<h2>Guru Nanak Jayanti (Gurpurab)</h2>
<p>Guru Nanak Jayanti, or Gurpurab, celebrates the birth of Guru Nanak Dev Ji (1469–1539), the founder of Sikhism and the first of the ten Sikh Gurus. It falls on the full moon of Kartika.</p>
<h3>The Night Before</h3>
<ul>
  <li>Akhand Path — 48-hour continuous reading of the Guru Granth Sahib ending on Gurpurab morning</li>
  <li>Nagarkirtan procession the day before</li>
</ul>
<h3>On Gurpurab</h3>
<ul>
  <li>Prabhat Pheris — early morning processions with singing of shabads</li>
  <li>Kirtans and religious programmes at Gurudwaras</li>
  <li>Langar open to all</li>
  <li>Illumination of Gurudwaras with lights</li>
</ul>
<p>The Golden Temple in Amritsar hosts one of the most magnificent celebrations, attracting hundreds of thousands of pilgrims.</p>`,
  },

  /* ─────────────── MODERN ─────────────── */
  {
    name: "Valentine's Day",           date: '2026-02-14', festival_type: 'Modern',
    excerpt: 'A day to celebrate love and affection between romantic partners.',
    content: `<h2>Valentine's Day</h2>
<p>Valentine's Day is celebrated on February 14 each year as a day of romantic love and affection. While its origins lie in the West, it is now widely observed in urban India among youth and couples.</p>
<h3>How It Is Celebrated</h3>
<ul>
  <li>Exchange of greeting cards, flowers (especially red roses), and chocolates</li>
  <li>Romantic dinners and outings</li>
  <li>Gifts of jewellery, perfumes, and personalised items</li>
  <li>Messages of love on social media</li>
</ul>
<p>It is named after Saint Valentine, a third-century Roman saint associated with courtly love in medieval traditions.</p>`,
  },
  {
    name: "Women's Day",               date: '2026-03-08', festival_type: 'Modern',
    excerpt: 'International Women\'s Day celebrating women\'s rights and achievements.',
    content: `<h2>International Women's Day – 8 March</h2>
<p>International Women's Day (IWD) is a global day celebrating the social, economic, cultural, and political achievements of women. It also marks a call to action for gender equality.</p>
<h3>Themes and Events</h3>
<ul>
  <li>Seminars, panel discussions, and exhibitions</li>
  <li>Awards and recognition of women achievers</li>
  <li>Marches and rallies for gender equality</li>
  <li>Social media campaigns and awareness drives</li>
</ul>
<p>The day was first celebrated in 1911 and has been recognised by the United Nations since 1977. The theme changes each year — focusing on equality, empowerment, and inclusion.</p>`,
  },
  {
    name: 'World Environment Day',     date: '2026-06-05', festival_type: 'Modern',
    excerpt: "The United Nations' principal vehicle for encouraging awareness and action for the environment.",
    content: `<h2>World Environment Day – 5 June</h2>
<p>World Environment Day is the United Nations' principal vehicle for encouraging awareness and action for the protection of our environment. It has been held annually on June 5 since 1974.</p>
<h3>Common Activities</h3>
<ul>
  <li>Tree planting drives across cities and villages</li>
  <li>Beach and river clean-up campaigns</li>
  <li>Awareness rallies and school events</li>
  <li>Pledges to reduce plastic use</li>
  <li>Exhibitions on sustainability and green living</li>
</ul>`,
  },
  {
    name: 'Friendship Day',            date: '2026-08-02', festival_type: 'Modern',
    excerpt: "International Friendship Day — celebrating bonds of friendship.",
    content: `<h2>Friendship Day</h2>
<p>International Friendship Day is celebrated on the first Sunday of August. In India, it is widely observed by friends exchanging friendship bands, greeting cards, and spending time together.</p>
<h3>Celebrations</h3>
<ul>
  <li>Tying friendship bands on each other's wrists</li>
  <li>Outings, parties, and get-togethers</li>
  <li>Social media posts and messages</li>
  <li>Gift exchanges</li>
</ul>
<p>The United Nations officially declared 30 July as World Friendship Day in 2011, but India and many Asian countries celebrate it on the first Sunday of August.</p>`,
  },
  {
    name: 'Halloween',                 date: '2026-10-31', festival_type: 'Modern',
    excerpt: 'An increasingly popular celebration in urban India involving costumes, parties, and themed events.',
    content: `<h2>Halloween – 31 October</h2>
<p>Halloween is celebrated on the night of October 31 and has gained significant popularity in urban India, particularly among youth. It originated as the Celtic festival of Samhain and later became associated with All Saints' Day.</p>
<h3>Celebrations in India</h3>
<ul>
  <li>Costume parties at pubs, clubs, and social venues</li>
  <li>Themed corporate and school events</li>
  <li>Trick-or-treating in gated communities</li>
  <li>Haunted house experiences</li>
  <li>Pumpkin carving and decoration</li>
</ul>`,
  },

  /* ─────────────── JAIN ─────────────── */
  {
    name: 'Mahavir Jayanti',           date: '2026-04-14', festival_type: 'Jain',
    excerpt: 'Birthday of Lord Mahavira, the 24th and last Tirthankara of Jainism.',
    content: `<h2>Mahavir Jayanti</h2>
<p>Mahavir Jayanti celebrates the birth of Vardhamana Mahavira, the 24th and last Tirthankara (spiritual teacher) of Jainism. He was born in 599 BCE in Vaishali (present-day Bihar) and is the principal figure of modern Jainism.</p>
<h3>Teachings of Mahavira</h3>
<ul>
  <li><strong>Ahimsa</strong> (Non-violence) — the cornerstone of Jain ethics</li>
  <li><strong>Satya</strong> (Truth)</li>
  <li><strong>Asteya</strong> (Non-stealing)</li>
  <li><strong>Brahmacharya</strong> (Chastity)</li>
  <li><strong>Aparigraha</strong> (Non-possessiveness)</li>
</ul>
<h3>Celebrations</h3>
<ul>
  <li>Abhishek (ritual bath) of Mahavira's idol with saffron water</li>
  <li>Processions with the idol of Mahavira</li>
  <li>Recitation of scriptures and discourses</li>
  <li>Fasting by devout Jains</li>
  <li>Charity and donations to the poor</li>
</ul>`,
  },
  {
    name: 'Paryushana Parva',          date: '2026-08-20', festival_type: 'Jain',
    excerpt: "The most important Jain festival — 8 days of fasting, prayer, and forgiveness.",
    content: `<h2>Paryushana Parva</h2>
<p>Paryushana is the most important festival for Shvetambara Jains, celebrated for eight days during the Jain month of Bhadrapad. For Digambara Jains, it is celebrated as Das Lakshana Parva for ten days.</p>
<h3>The Eight Qualities Celebrated</h3>
<ol>
  <li>Uttam Kshama (Supreme Forgiveness)</li>
  <li>Mardava (Humility)</li>
  <li>Arjava (Straightforwardness)</li>
  <li>Shaucha (Contentment)</li>
  <li>Satya (Truth)</li>
  <li>Sanyam (Self-restraint)</li>
  <li>Tapa (Penance)</li>
  <li>Tyaga (Renunciation)</li>
</ol>
<h3>Observances</h3>
<ul>
  <li>Extended fasting — some Jains observe Atthai (8-day fast)</li>
  <li>Reading of the Kalpa Sutra, the sacred Jain text</li>
  <li>Samvatsari — Forgiveness Day on the last day</li>
  <li>"Michhami Dukkadam" — seeking forgiveness from all beings</li>
</ul>`,
  },
  {
    name: 'Samvatsari (Forgiveness Day)', date: '2026-08-27', festival_type: 'Jain',
    excerpt: 'The last day of Paryushana when Jains seek forgiveness with "Michhami Dukkadam".',
    content: `<h2>Samvatsari – Forgiveness Day</h2>
<p>Samvatsari is the last and most sacred day of Paryushana. On this day, Jains seek and grant forgiveness to all beings — human, animal, and divine — with the words <em>"Michhami Dukkadam"</em> (May all my misdeeds be forgiven).</p>
<h3>Significance</h3>
<p>It is an annual opportunity to start fresh with a clean heart, free from grudges and ego. This practice of seeking forgiveness from all living beings embodies the Jain principle of ahimsa (non-violence) extended even to emotional harm.</p>
<h3>Observances</h3>
<ul>
  <li>Visiting Jain temples and offering prayers</li>
  <li>Personally seeking forgiveness from elders, friends, and colleagues</li>
  <li>Texts and phone calls with "Michhami Dukkadam"</li>
  <li>Community gatherings and recitation of prayers</li>
</ul>`,
  },
  {
    name: 'Mahavir Nirvana (Diwali)',  date: '2026-10-29', festival_type: 'Jain',
    excerpt: 'Jains celebrate Diwali as the day Lord Mahavira attained nirvana (moksha).',
    content: `<h2>Mahavir Nirvana – Jain Diwali</h2>
<p>While Hindus celebrate Diwali as the festival of lights honouring Goddess Lakshmi, Jains observe Diwali as the day Lord Mahavira attained nirvana (liberation from the cycle of rebirth) in 527 BCE at Pavapuri, Bihar.</p>
<h3>Jain Diwali Observances</h3>
<ul>
  <li>Lighting lamps to mark the spiritual light that Mahavira spread</li>
  <li>Prayers and scripture recitation at Jain temples</li>
  <li>Fasting on the day of Nirvana</li>
  <li>Visiting Jain pilgrimage sites, especially Pavapuri</li>
</ul>
<h3>Jain New Year</h3>
<p>The day after Mahavira's nirvana, his chief disciple Indrabhuti Gautama attained omniscience (Kevala Jnana), and Jains celebrate this as their New Year.</p>`,
  },
  {
    name: 'Jain New Year',             date: '2026-10-30', festival_type: 'Jain',
    excerpt: 'The Jain New Year starts the day after Diwali, following Mahavira\'s nirvana.',
    content: `<h2>Jain New Year</h2>
<p>The Jain New Year (Vira Nirvana Samvat) begins the day after Diwali. It marks the day when Gautama Swami (Indrabhuti Gautama), the chief disciple of Lord Mahavira, attained Kevala Jnana (omniscience) after learning of his master's nirvana.</p>
<h3>Observances</h3>
<ul>
  <li>Worship at Jain temples with new year prayers</li>
  <li>Reading the Uttaradhyayana Sutra — the scripture Mahavira delivered as his last sermon</li>
  <li>Family gatherings and exchange of greetings</li>
  <li>Reflection and setting of spiritual goals for the new year</li>
</ul>`,
  },

  /* ─────────────── TITHI ─────────────── */
  {
    name: 'Mauni Amavasya',            date: '2026-01-29', festival_type: 'Tithi',
    excerpt: 'Silent New Moon day in Magha — the most sacred Amavasya for taking a holy dip.',
    content: `<h2>Mauni Amavasya</h2>
<p>Mauni Amavasya falls on the new moon (Amavasya) of the month of Magha and is considered the most significant Amavasya of the year. "Mauni" means silent — devotees observe a complete vow of silence (mouna) for the entire day.</p>
<h3>Significance</h3>
<p>A holy dip (snan) in the Ganges or any sacred river on this day is said to wash away sins of many lifetimes. At the Kumbh Mela, this is the most auspicious bathing date (Shahi Snan).</p>
<h3>Observances</h3>
<ul>
  <li>Vow of silence throughout the day</li>
  <li>Holy dip at dawn in sacred rivers</li>
  <li>Pitru Tarpan — offerings to ancestors</li>
  <li>Charity and distribution of food</li>
  <li>Fasting and meditation</li>
</ul>`,
  },
  {
    name: 'Nirjala Ekadashi',          date: '2026-05-28', festival_type: 'Tithi',
    excerpt: 'The strictest of all 24 Ekadashis — a complete fast without even water.',
    content: `<h2>Nirjala Ekadashi</h2>
<p>Nirjala Ekadashi falls on the eleventh day (Ekadashi) of the bright fortnight of Jyeshtha. It is considered the most important of all 24 Ekadashis and is observed with a complete fast — no food, no water (nirjala = without water).</p>
<h3>Significance</h3>
<p>According to the Brahma Vaivarta Purana, Bhima (the Pandava) could not observe all 24 Ekadashis due to his insatiable appetite. Sage Vyasa told him that observing Nirjala Ekadashi alone is equivalent to the merit of all 24 Ekadashis combined.</p>
<h3>Observances</h3>
<ul>
  <li>Complete fast without food or water from sunrise to next day sunrise</li>
  <li>Worship of Lord Vishnu</li>
  <li>Charity — distributing water, clothes, and food to the poor (Jaladan)</li>
  <li>Recitation of Vishnu Sahasranam</li>
</ul>`,
  },
  {
    name: 'Vaikuntha Ekadashi',        date: '2026-01-02', festival_type: 'Tithi',
    excerpt: 'The holiest Ekadashi — the gates of Vaikuntha (Vishnu\'s heaven) are said to open.',
    content: `<h2>Vaikuntha Ekadashi</h2>
<p>Vaikuntha Ekadashi falls on the eleventh day of the bright fortnight of Margashirsha (December–January). It is considered the most sacred of all 24 Ekadashis, especially in South India.</p>
<h3>Legend</h3>
<p>It is believed that on this day, Lord Vishnu opened the "Vaikuntha Dwaram" (gates of heaven) for his devotees. Devotees who fast and worship on this day are believed to attain moksha (liberation).</p>
<h3>Special Celebrations</h3>
<ul>
  <li>At Tirupati Balaji and Srirangam temples, the "Swarga Vaasal" (heavenly door) of the temple is opened only on this day</li>
  <li>Thousands of pilgrims queue to pass through this door</li>
  <li>Night-long vigil (jaagran) with bhajans and kirtans</li>
  <li>Complete fast throughout the day</li>
</ul>`,
  },
  {
    name: 'Shattila Ekadashi',         date: '2026-01-16', festival_type: 'Tithi',
    excerpt: 'Ekadashi of Pausha Shukla — observed with sesame (til) in six forms.',
    content: `<h2>Shattila Ekadashi</h2>
<p>Shattila Ekadashi falls on the 11th day of the bright fortnight of Pausha. The name "Shattila" comes from "shat" (six) and "tila" (sesame). On this day, sesame seeds are used in six different ways.</p>
<h3>The Six Uses of Sesame</h3>
<ol>
  <li>Bathing with sesame water</li>
  <li>Rubbing sesame paste on the body</li>
  <li>Offering sesame into the fire (havan)</li>
  <li>Drinking sesame water</li>
  <li>Donating sesame</li>
  <li>Eating sesame</li>
</ol>
<h3>Observances</h3>
<ul>
  <li>Fasting and prayer to Lord Vishnu</li>
  <li>Donating sesame-based food items to Brahmins and the poor</li>
  <li>Recitation of the Shattila Ekadashi Vrat Katha</li>
</ul>`,
  },
  {
    name: 'Purnima – Phalguna',        date: '2026-03-04', festival_type: 'Tithi',
    excerpt: 'The full moon of Phalguna — Holi Purnima, one of the most celebrated full moons.',
    content: `<h2>Phalguna Purnima – Holi Purnima</h2>
<p>The full moon (Purnima) of the month of Phalguna is called Holi Purnima, as it is the day of Holi — one of the most celebrated festivals in India. Every full moon (Purnima) in the Hindu calendar has special significance.</p>
<h3>Significance of Purnima</h3>
<p>Purnima (full moon) is considered highly auspicious in Hinduism. It is associated with Goddess Lakshmi and is a popular day for fasting, charitable acts, and worship.</p>
<h3>Phalguna Purnima Observances</h3>
<ul>
  <li>Holika Dahan — the bonfire that inaugurates Holi</li>
  <li>Satyanarayan Puja performed in many homes</li>
  <li>Holy dip in sacred rivers</li>
  <li>Charity and donations</li>
</ul>`,
  },
  {
    name: 'Pradosh Vrat',              date: '2026-01-27', festival_type: 'Tithi',
    excerpt: 'A fortnightly fast observed on the 13th tithi (Trayodashi) dedicated to Lord Shiva.',
    content: `<h2>Pradosh Vrat</h2>
<p>Pradosh Vrat is observed on the 13th day (Trayodashi) of each lunar fortnight — both the waxing (Shukla Paksha) and waning (Krishna Paksha) phases. It is dedicated to Lord Shiva and is one of the most important fasts in Shaivism.</p>
<h3>Significance</h3>
<p>"Pradosh" refers to the twilight period just before and after sunset. It is believed that Lord Shiva is in a particularly benevolent mood during this time and grants boons to his devotees.</p>
<h3>Observances</h3>
<ul>
  <li>Fasting throughout the day until the evening puja</li>
  <li>Shiva Abhishekam at temples during the twilight hour</li>
  <li>Recitation of Shiva Panchakshara (Om Namah Shivaya)</li>
  <li>Reading of the Pradosh Vrat Katha</li>
</ul>`,
  },
  {
    name: 'Chaturthi – Vinayaka',      date: '2026-01-27', festival_type: 'Tithi',
    excerpt: 'Monthly Vinayaka Chaturthi — the fourth tithi dedicated to Lord Ganesha.',
    content: `<h2>Vinayaka Chaturthi – Monthly</h2>
<p>Vinayaka Chaturthi falls on the fourth day (Chaturthi) of the bright fortnight (Shukla Paksha) of every month in the Hindu calendar. It is dedicated to Lord Ganesha, the remover of obstacles.</p>
<h3>Significance</h3>
<p>The most celebrated Chaturthi is Ganesh Chaturthi in the month of Bhadrapada. However, each monthly Chaturthi is considered auspicious for beginning new ventures and seeking Ganesha's blessings.</p>
<h3>Observances</h3>
<ul>
  <li>Fasting until the moon rises in the evening</li>
  <li>Puja of Lord Ganesha with modak, durva grass, and red flowers</li>
  <li>Recitation of Ganesha Atharvashirsha</li>
  <li>Breaking the fast after seeing the moon</li>
</ul>`,
  },
  {
    name: 'Amavasya – Pitru Tarpan',   date: '2026-02-28', festival_type: 'Tithi',
    excerpt: 'New Moon (Amavasya) — an auspicious day to offer water to ancestors.',
    content: `<h2>Amavasya – Pitru Tarpan</h2>
<p>Amavasya (new moon day) occurs once every lunar month. It is particularly significant for ancestor worship (Pitru Paksha rituals) as it is believed that on this day the departed souls are closest to the earthly plane.</p>
<h3>Pitru Tarpan</h3>
<p>Tarpan is the ritual of offering water mixed with sesame seeds and barley to one's deceased ancestors. It is performed on the bank of a river, preferably the Ganges.</p>
<h3>Observances</h3>
<ul>
  <li>Holy dip in sacred rivers at dawn</li>
  <li>Pitru Tarpan — offering water to ancestors</li>
  <li>Charity — donating food, clothes, or money in the name of ancestors</li>
  <li>Fasting or eating Satvik (pure vegetarian) food</li>
  <li>Lighting a lamp at the family altar for departed souls</li>
</ul>`,
  },
];

async function seedFestivals() {
  let inserted = 0;
  let skipped = 0;
  for (const f of FESTIVALS) {
    const s = slug(f.name, f.date);
    try {
      // Check by both slug and (name + date) to avoid duplicates
      const existing = await require('./db').queryOne(
        'SELECT id FROM festivals WHERE slug = ? OR (name = ? AND date = ?)',
        [s, f.name, f.date]
      );
      if (existing) { skipped++; continue; }
      await query(
        `INSERT INTO festivals
           (name, slug, date, festival_type, excerpt, content, featured_image, status, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, NULL, 'published', 0)`,
        [f.name, s, f.date, f.festival_type, f.excerpt || null, f.content || null]
      );
      inserted++;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') { skipped++; continue; }
      console.warn(`[seed-festivals] Failed to insert "${f.name}":`, err.message);
    }
  }
  console.log(`[seed-festivals] ${inserted} festivals inserted, ${skipped} already existed.`);
}

module.exports = { seedFestivals };
