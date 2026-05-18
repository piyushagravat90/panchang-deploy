(function () {
  var NATIVE_TO_CODE = {
    'English':    'EN',
    'हिन्दी':     'HI',
    'తెలుగు':    'TE',
    'தமிழ்':     'TA',
    'বাংলা':     'BN',
    'ગુજરાતી':   'GU',
    'मराठी':     'MR',
    'ಕನ್ನಡ':    'KN',
    'മലയാളം':   'ML',
    'ਪੰਜਾਬੀ':   'PA',
    'ଓଡ଼ିଆ':    'OR',
  };

  function applyShortLabel() {
    var btn = document.querySelector('[data-testid="language-switcher"]');
    if (!btn) return false;
    var span = btn.querySelector('span');
    if (!span) return false;
    var full = span.textContent.trim();
    var short = NATIVE_TO_CODE[full];
    if (short && span.textContent !== short) {
      span.textContent = short;
    }
    return true;
  }

  var applied = false;

  function tryApply() {
    if (applyShortLabel()) applied = true;
  }

  var observer = new MutationObserver(function () {
    applyShortLabel();
  });

  function start() {
    tryApply();
    [300, 800, 1500, 3000].forEach(function (ms) {
      setTimeout(tryApply, ms);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
