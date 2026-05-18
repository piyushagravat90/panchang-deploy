/**
 * Calendar Layout — Right-side Detail Panel  v7
 *
 * CSS is in index.html <style> block, scoped to html.pp-cal-route.
 * html.pp-cal-route is set synchronously by an inline <script> on initial load.
 *
 * This script handles:
 *  1. SPA navigation: add/remove pp-cal-route when the route changes
 *  2. Placeholder (#pp-clr-ph) in column 2 when no date is selected
 *     – hides via container class .pp-has-detail (CSS-driven, more reliable)
 */
(function () {
  'use strict';

  var PH_ID    = 'pp-clr-ph';
  var HAS_CLS  = 'pp-has-detail';   /* added to container when detail panel is open */

  function isCalRoute() {
    return /^(?:\/[a-z]{2})?\/calendar\/?$/i.test(location.pathname);
  }

  /* Sync html.pp-cal-route class with current route */
  function syncRouteClass() {
    if (isCalRoute()) {
      document.documentElement.classList.add('pp-cal-route');
    } else {
      document.documentElement.classList.remove('pp-cal-route');
      var old = document.getElementById(PH_ID);
      if (old) old.remove();
    }
  }

  /* Find the outer calendar container (max-w-7xl + py-6 inside main) */
  function findCalContainer() {
    var els = document.querySelectorAll('[class*="max-w-7xl"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var cn = el.className || '';
      if (cn.indexOf('py-6') !== -1 && el.closest('main')) return el;
    }
    return null;
  }

  /* Check if the React detail panel is present (direct child with animate-in) */
  function detailPanelExists(container) {
    /* Check direct children first */
    var ch = container.children;
    for (var i = 0; i < ch.length; i++) {
      var cn = ch[i].className || '';
      if (cn.indexOf('animate-in') !== -1 && cn.indexOf('slide-in-from-bottom') !== -1) {
        return true;
      }
    }
    /* Fallback: deeper query (in case React wraps it) */
    return !!container.querySelector('.animate-in.slide-in-from-bottom-2');
  }

  /* Show/hide placeholder via container class (CSS handles #pp-clr-ph visibility) */
  function syncPlaceholder() {
    if (!isCalRoute()) return;

    var container = findCalContainer();
    if (!container) return;

    var hasDetail = detailPanelExists(container);

    /* Toggle class on container — CSS rule hides #pp-clr-ph when this class is present */
    if (hasDetail) {
      container.classList.add(HAS_CLS);
    } else {
      container.classList.remove(HAS_CLS);
    }

    /* Ensure the placeholder element exists */
    var ph = document.getElementById(PH_ID);
    if (!ph) {
      ph = document.createElement('div');
      ph.id = PH_ID;
      ph.textContent = 'Click any date to see its full panchang details here';
      container.appendChild(ph);
    }
  }

  function tick() {
    syncRouteClass();
    syncPlaceholder();
  }

  /* Debounced scheduler */
  var _raf = null;
  function schedule() {
    if (_raf) return;
    _raf = requestAnimationFrame(function () { _raf = null; tick(); });
  }

  /* MutationObserver: watch for React adding/removing the detail panel */
  var obs = new MutationObserver(function (muts) {
    var selfOnly = muts.every(function (m) {
      /* Ignore attribute changes on the placeholder itself */
      return m.type === 'attributes' && m.target && m.target.id === PH_ID;
    });
    if (!selfOnly) schedule();
  });

  function start() {
    tick();
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    /* Handle SPA navigation */
    window.addEventListener('popstate', schedule);
    ['pushState', 'replaceState'].forEach(function (m) {
      var orig = history[m];
      history[m] = function () {
        var r = orig.apply(this, arguments);
        schedule();
        return r;
      };
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
