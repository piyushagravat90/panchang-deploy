/**
 * Calendar Festival Enrichment
 * -------------------------------------------------------------------
 * The /calendar page is rendered by the React app — its design and
 * functionality are untouched. This script ONLY enriches the existing
 * day cells with festival names sourced from /api/calendar/month.
 *
 * What we do per visible month:
 *   1. Locate the React calendar grid (Tailwind signature
 *      `.grid-cols-7.divide-x.divide-y`)
 *   2. Read the month/year from the page <h1> (e.g. "April 2026")
 *   3. Read the active language from the URL (`/<lang>/calendar`)
 *   4. Fetch /api/calendar/month?year=&month=&lang=
 *   5. Inject festival pills (matching the React calendar's existing
 *      Tailwind class signature) into each non-padding cell that has
 *      festivals on that day
 *   6. Re-run when the user navigates to a new month, opens the day
 *      detail panel, or switches language
 *
 * Pills carry `data-pp-festival` so we never double-inject and can
 * cheaply remove them when the month changes.
 */
(function () {
  const LANGS = ['en','hi','te','ta','bn','gu','mr','kn','ml','pa','or'];
  const MONTH_NAMES_EN = [
    'january','february','march','april','may','june',
    'july','august','september','october','november','december',
  ];
  // Localized month → 1..12 for non-English page headers
  const MONTH_NAMES_LOCALIZED = {
    hi: ['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','सितम्बर','अक्टूबर','नवंबर','नवम्बर','दिसंबर','दिसम्बर'],
    te: ['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జులై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్'],
    ta: ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'],
    bn: ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
    gu: ['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઑગસ્ટ','સપ્ટેમ્બર','ઑક્ટોબર','નવેમ્બર','ડિસેમ્બર'],
    mr: ['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'],
    kn: ['ಜನವರಿ','ಫೆಬ್ರವರಿ','ಮಾರ್ಚ್','ಏಪ್ರಿಲ್','ಮೇ','ಜೂನ್','ಜುಲೈ','ಆಗಸ್ಟ್','ಸೆಪ್ಟೆಂಬರ್','ಅಕ್ಟೋಬರ್','ನವೆಂಬರ್','ಡಿಸೆಂಬರ್'],
    ml: ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ','ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'],
    pa: ['ਜਨਵਰੀ','ਫਰਵਰੀ','ਮਾਰਚ','ਅਪ੍ਰੈਲ','ਮਈ','ਜੂਨ','ਜੁਲਾਈ','ਅਗਸਤ','ਸਤੰਬਰ','ਅਕਤੂਬਰ','ਨਵੰਬਰ','ਦਸੰਬਰ'],
    or: ['ଜାନୁଆରୀ','ଫେବୃଆରୀ','ମାର୍ଚ୍ଚ','ଏପ୍ରିଲ','ମେ','ଜୁନ','ଜୁଲାଇ','ଅଗଷ୍ଟ','ସେପ୍ଟେମ୍ବର','ଅକ୍ଟୋବର','ନଭେମ୍ବର','ଡିସେମ୍ବର'],
  };

  function isCalendarRoute() {
    return /^(?:\/[a-z]{2})?\/calendar\/?$/i.test(location.pathname);
  }
  function detectLang() {
    const m = location.pathname.match(/^\/([a-z]{2})\//i);
    if (m && LANGS.includes(m[1].toLowerCase())) return m[1].toLowerCase();
    return 'en';
  }

  function findCalendarGrid() {
    // The React calendar's day-grid uses a fairly unique class signature.
    // We require all four classes to avoid false matches (the weekday header
    // grid has `grid-cols-7` too but no `divide-x divide-y`).
    return document.querySelector(
      '.grid.grid-cols-7.divide-x.divide-y, ' +
      '.grid.grid-cols-7.divide-y.divide-x'
    );
  }

  function findPageHeader() {
    // The page header is the only <h1> with "font-serif font-bold" inside
    // <main>. It contains text like "April 2026" / "अप्रैल 2026".
    const main = document.querySelector('main') || document.body;
    const h1s = main.querySelectorAll('h1');
    for (const h of h1s) {
      const t = (h.textContent || '').trim();
      if (/\b(19|20)\d{2}\b/.test(t)) return h;
    }
    return null;
  }

  function parseMonthYear(headerText, lang) {
    if (!headerText) return null;
    const yearMatch = headerText.match(/\b(19|20)\d{2}\b/);
    if (!yearMatch) return null;
    const year = parseInt(yearMatch[0], 10);
    const lower = headerText.toLowerCase();
    // Try English first
    for (let i = 0; i < MONTH_NAMES_EN.length; i++) {
      if (lower.indexOf(MONTH_NAMES_EN[i]) !== -1) return { year, month: i + 1 };
    }
    // Then localized variants for the active language
    const arr = MONTH_NAMES_LOCALIZED[lang];
    if (arr) {
      for (let i = 0; i < arr.length; i++) {
        if (headerText.indexOf(arr[i]) !== -1) {
          // Some scripts have multiple spellings (e.g. सितंबर/सितम्बर); fold to 1..12
          const m = i < 12 ? i + 1 : ((i - 12) >= 0 ? Math.min(12, [9,9,11,11,12,12][i - 9] || (i + 1)) : i + 1);
          return { year, month: m };
        }
      }
    }
    return null;
  }

  function isPaddingCell(cell) {
    return cell.classList.contains('bg-muted/5') ||
           cell.className.indexOf('min-h-[120px] sm:min-h-[150px]') === 0 &&
           !cell.querySelector('span');
  }

  /**
   * Returns an ordered list of { cell, day } for every non-padding cell.
   * Day number is read from the large day-number span the React calendar
   * renders (`text-lg sm:text-xl font-bold font-mono`).
   */
  function collectDayCells(grid) {
    const out = [];
    const cells = grid.children;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      // Padding cells are ~empty divs with `bg-muted/5` and no text content.
      const numSpan = cell.querySelector('span.font-mono.font-bold');
      const text = numSpan ? numSpan.textContent.trim() : '';
      const day = parseInt(text, 10);
      if (Number.isFinite(day) && day >= 1 && day <= 31) {
        out.push({ cell, day });
      }
    }
    return out;
  }

  function festivalImportanceClasses(importance) {
    // Mirror the React calendar's existing pill aesthetic but tint by
    // importance. Major festivals get a stronger primary tint, medium
    // gets the same as React's default, minor goes muted.
    if (importance === 'major') {
      return 'text-[9px] sm:text-[10px] font-semibold text-orange-700 dark:text-orange-300 bg-orange-500/15 px-1 py-0.5 rounded truncate leading-tight';
    }
    if (importance === 'minor') {
      return 'text-[9px] sm:text-[10px] font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1 py-0.5 rounded truncate leading-tight';
    }
    return 'text-[9px] sm:text-[10px] font-semibold text-primary bg-primary/10 px-1 py-0.5 rounded truncate leading-tight';
  }

  function clearOurInjections(grid) {
    grid.querySelectorAll('[data-pp-festival]').forEach((el) => el.remove());
  }

  function injectIntoCells(grid, days) {
    // Find the inner container in each cell where existing festival pills
    // already live: it's the `mt-auto space-y-0.5 pt-0.5` wrapper.
    const dayCells = collectDayCells(grid);
    let injected = 0;
    for (const { cell, day } of dayCells) {
      const dayInfo = days.find((d) => d.gDay === day);
      if (!dayInfo || !dayInfo.festivals || !dayInfo.festivals.length) continue;
      // Find the existing pill container; if the React DOM has changed and
      // we can't find it, fall back to appending to the cell directly.
      let host = cell.querySelector('.mt-auto.space-y-0\\.5');
      if (!host) {
        host = document.createElement('div');
        host.className = 'mt-auto space-y-0.5 pt-0.5';
        cell.appendChild(host);
      }
      // Don't double-inject if this cell already has our markers.
      if (host.querySelector('[data-pp-festival]')) continue;
      // Limit to 2 visible pills (React calendar shows max 2) plus a "+N more"
      const existing = host.querySelectorAll('div:not([data-pp-festival])').length;
      const slots = Math.max(0, 2 - existing);
      const visible = dayInfo.festivals.slice(0, slots);
      const overflow = dayInfo.festivals.length - visible.length;
      for (const f of visible) {
        const pill = document.createElement('div');
        pill.className = festivalImportanceClasses(f.importance);
        pill.setAttribute('data-pp-festival', '1');
        pill.title = f.name;
        pill.textContent = f.name;
        host.appendChild(pill);
      }
      if (overflow > 0) {
        const more = document.createElement('div');
        more.className = 'text-[9px] text-muted-foreground';
        more.setAttribute('data-pp-festival', 'more');
        more.textContent = '+' + overflow;
        host.appendChild(more);
      }
      injected++;
    }
    // Also enrich the open day-detail panel (the slide-in card under the grid)
    enrichDetailPanel(days);
    return injected;
  }

  /**
   * The calendar's per-day detail panel (opened by clicking a cell) renders
   * its own festival pills (🎉 Name) using `O.festivals.map(...)`. If React
   * had no festival data, the wrap is empty. We append matching pills.
   */
  function enrichDetailPanel(days) {
    // The detail panel sits below the grid as an `animate-in slide-in-from-bottom-2`
    // card. Look for an h2 inside it that contains a long date and read the
    // matching day's festivals from our data.
    const panels = document.querySelectorAll('.animate-in.slide-in-from-bottom-2');
    for (const panel of panels) {
      const h2 = panel.querySelector('h2');
      if (!h2) continue;
      const text = h2.textContent || '';
      // Format: "Sunday, April 12, 2026" — extract the day number.
      const m = text.match(/\b(\d{1,2})\b/);
      if (!m) continue;
      const day = parseInt(m[1], 10);
      const info = days.find((d) => d.gDay === day);
      if (!info || !info.festivals.length) continue;

      // Find the pill row immediately under the header. The React markup is:
      //   <div class="flex flex-wrap gap-2 mb-4"> ... 🎉 pills ... </div>
      let pillRow = panel.querySelector(':scope > .flex.flex-wrap.gap-2.mb-4');
      if (!pillRow) {
        // React renders the row only when it has data — create one if missing
        pillRow = document.createElement('div');
        pillRow.className = 'flex flex-wrap gap-2 mb-4';
        // Insert after the header block (the first child of the panel)
        const header = panel.firstElementChild;
        if (header && header.nextSibling) panel.insertBefore(pillRow, header.nextSibling);
        else panel.appendChild(pillRow);
      }
      if (pillRow.querySelector('[data-pp-festival-detail]')) continue;
      for (const f of info.festivals) {
        const pill = document.createElement('span');
        pill.className = 'text-xs font-semibold bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20';
        pill.setAttribute('data-pp-festival-detail', '1');
        pill.textContent = '🎉 ' + f.name;
        pillRow.appendChild(pill);
      }
    }
  }

  // -------- Lifecycle -------- //
  const cache = new Map(); // `${y}-${m}-${lang}` → days[]
  let lastKey = null;
  let inFlight = false;

  async function refresh(force) {
    if (!isCalendarRoute()) {
      lastKey = null;
      return;
    }
    const grid = findCalendarGrid();
    if (!grid) return;
    const lang = detectLang();
    const header = findPageHeader();
    const headerText = header ? header.textContent.trim() : '';
    const ym = parseMonthYear(headerText, lang);
    if (!ym) return;
    const key = `${ym.year}-${ym.month}-${lang}`;
    if (!force && key === lastKey) {
      // Same month — just refresh injections in case React re-rendered
      const cached = cache.get(key);
      if (cached) injectIntoCells(grid, cached);
      return;
    }
    if (inFlight) return;
    inFlight = true;
    try {
      let data = cache.get(key);
      if (!data) {
        const res = await fetch(`/api/calendar/month?year=${ym.year}&month=${ym.month}&lang=${lang}`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();
        data = json.days || [];
        cache.set(key, data);
      }
      const grid2 = findCalendarGrid();
      if (!grid2) return;
      clearOurInjections(grid2);
      injectIntoCells(grid2, data);
      lastKey = key;
    } catch (err) {
      console.warn('[calendar-overlay] enrich failed:', err.message);
    } finally {
      inFlight = false;
    }
  }

  // Re-run on any DOM change inside <main> — month nav, lang switch, detail
  // panel open/close all trigger React re-renders that we need to follow.
  let scheduled = false;
  function schedule(force) {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      refresh(force === true);
    });
  }

  function start() {
    // Initial pass + observer
    schedule(true);
    const obs = new MutationObserver(() => schedule(false));
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener('popstate', () => schedule(true));
    const _ps = history.pushState;
    history.pushState = function () {
      const r = _ps.apply(this, arguments);
      schedule(true);
      return r;
    };
    const _rs = history.replaceState;
    history.replaceState = function () {
      const r = _rs.apply(this, arguments);
      schedule(true);
      return r;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
