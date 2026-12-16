'use strict';

(() => {
  const production = location.hostname === 'onyxpot.github.io' && location.pathname.startsWith('/Vice-City-Portal/');
  if (!production || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  // The owner's localhost comparisons embed two live pages side by side.
  const referrer = document.referrer ? new URL(document.referrer) : null;
  if (window.parent !== window && ['localhost', '127.0.0.1', '[::1]'].includes(referrer?.hostname)) return;

  // Preserve explicit opt-outs saved by the previous version of the guide.
  try {
    if (localStorage.getItem('vice-city-portal.stats-consent') === 'no') return;
  } catch { /* Storage is optional. */ }

  const entry = document.documentElement.hasAttribute('data-entry');
  const choiceKey = 'vice-city-portal.ga4.v1';
  const lifetime = 180 * 86400;
  const cookiePath = '/Vice-City-Portal/';
  const disableGA = 'ga-disable-G-PFBGK1TPSB';
  // Container v2 also targets a second property. Keep this release on the portal stream.
  window['ga-disable-G-Y0J51YWTSR'] = true;
  const disabled = navigator.webdriver || !!window[disableGA];
  const container = document.currentScript?.dataset.gtmSrc || 'https://www.googletagmanager.com/gtm.js?id=GTM-MC5BDPTJ';
  let googleStarted = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(choiceKey));
      if (saved?.until > Date.now() && typeof saved.allowed === 'boolean') return saved.allowed;
    } catch { /* No stored permission. */ }
    return null;
  }

  function setMeasurement(allowed) {
    window[disableGA] = disabled || allowed === false;
    const analytics_storage = allowed === true ? 'granted' : 'denied';
    if (googleStarted) window.gtag('consent', 'update', {analytics_storage});
    if (allowed === false) {
      for (const name of ['vcp_ga', 'vcp_ga_PFBGK1TPSB', 'vcp_ga_Y0J51YWTSR']) {
        document.cookie = name + '=; Path=' + cookiePath + '; Max-Age=0; Secure; SameSite=Lax';
      }
      return;
    }
    if (googleStarted) return;
    googleStarted = true;
    // The container configures GA4. Do not send a second page_view on consent.
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage, ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('set', {
      page_location: location.origin + location.pathname,
      page_referrer: referrer?.origin || '',
      cookie_prefix: 'vcp', cookie_path: cookiePath, cookie_domain: 'none',
      cookie_expires: lifetime, cookie_update: false
    });
    window.gtag('js', new Date());
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = container;
    document.head.append(tag);
  }

  setMeasurement(readChoice());
  if (!entry && !disabled) {
    import('./analytics-choice.js?v=1').then(({showChoice}) => {
      const update = showChoice(readChoice(), allowed => {
        try {
          localStorage.setItem(choiceKey, JSON.stringify({allowed, until: Date.now() + lifetime * 1000}));
        } catch { /* Apply the choice for this page only. */ }
        setMeasurement(allowed);
      });
      window.addEventListener('storage', event => {
        if (event.key !== choiceKey && event.key !== null) return;
        const allowed = readChoice();
        setMeasurement(allowed);
        update(allowed);
      });
    });
  }

  // The landing page has no checkpoint state. Keep Umami on the guide and articles.
  if (navigator.webdriver || entry) return;
  const websiteId = 'b843a769-965a-4d1a-8966-84c2d1fdb801';
  const scriptURL = 'https://cloud.umami.is/script.js';
  const openedAt = Date.now();
  const seen = new Set();
  const pending = [];
  let started = false;
  let interacted = false;
  let since = null;

  const standalone = document.documentElement.hasAttribute('data-step');
  const pageType = standalone ? 'checkpoint' : 'guide';

  function send(name, data) {
    const properties = {
      page_type: pageType, guide_language: document.documentElement.lang,
      checkpoint: selected, completed: done, ...data
    };
    if (!started) {
      if (pending.length < 50) pending.push([name, properties]);
      return;
    }
    Promise.resolve(window.umami.track(name, properties)).catch(() => {});
  }

  function flush() {
    if (since === null) return;
    const now = performance.now();
    const seconds = Math.round((now - since) / 100) / 10;
    since = now;
    if (seconds > 0) send('guide-visible', {seconds, checkpoint: selected});
  }

  function visibility() {
    if (document.visibilityState === 'visible') {
      if (since === null) since = performance.now();
    } else {
      flush();
      since = null;
    }
  }

  function view(id, from, source = 'entry') {
    flush();
    send('checkpoint-view', {
      checkpoint: id, from_checkpoint: from, source, revisit: seen.has(id), status: stateOf(id)
    });
    seen.add(id);
  }

  function progress(next) {
    flush();
    const advancing = next > done;
    const change = {before: done, completed: next};
    if (advancing) {
      change.elapsed_seconds = Math.max(0, Math.round((Date.now() - (stepStartedAt ?? openedAt)) / 1000));
      change.timed_from = stepStartedAt ? 'previous-progress-change' : 'guide-open';
    }
    send(advancing ? 'checkpoint-complete' : 'checkpoint-undo', change);
    if (advancing && next === total) send('route-complete', change);
    if (next === 0 && done > 0) send('progress-reset', change);
  }

  function begin() {
    if (started || !window.umami) return;
    started = true;
    Promise.resolve(window.umami.track()).catch(() => {});
    for (const [name, properties] of pending.splice(0)) send(name, properties);
    setInterval(flush, 120000);
  }

  // Keep only the referring origin. Discard query strings and fragments.
  window.guideStatsBeforeSend = (type, payload) => {
    if (type !== 'event') return false;
    let referrer = '';
    try { if (payload.referrer) referrer = new URL(payload.referrer).origin; } catch {}
    return {...payload, url: location.pathname, referrer};
  };

  const script = document.createElement('script');
  script.src = scriptURL;
  Object.assign(script.dataset, {
    websiteId, autoPageview: 'false', excludeSearch: 'true', excludeHash: 'true',
    doNotTrack: 'true', beforeSend: 'guideStatsBeforeSend'
  });
  script.onload = begin;
  window.guideStats = {event: send, view, progress};
  view(selected, 0);
  const intro = document.querySelector('#welcome[open]');
  if (intro) send('guide-intro-open', {card:intro.getAttribute('closedby') === 'none' ? 'welcome' : 'rules'});
  visibility();
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { flush(); since = null; });
  window.addEventListener('pageshow', visibility);
  function markInteraction() {
    if (interacted) return;
    interacted = true;
    send('guide-interaction');
  }

  document.addEventListener('click', event => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const target = event.target;
    if (target.closest('.layout button, .layout summary, .step-open, .clip-controls button, #welcomeStart, #welcomeGuide, #allStops')) {
      markInteraction();
    }
    const hint = target.closest('.landnotes > summary');
    if (hint && !hint.parentElement.open) send('hint-open');
    if (target.closest('.step-open')) send('open-interactive-guide');
  }, true);
  document.addEventListener('playing', event => {
    if (event.isTrusted && event.target instanceof HTMLVideoElement) markInteraction();
  }, true);
  document.head.append(script);
})();
