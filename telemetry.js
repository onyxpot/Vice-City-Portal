'use strict';

(() => {
  // Public identifier from the owner's Umami tracking snippet.
  const websiteId = 'b843a769-965a-4d1a-8966-84c2d1fdb801';
  const scriptURL = 'https://cloud.umami.is/script.js';
  const production = location.hostname === 'onyxpot.github.io' && location.pathname.startsWith('/Vice-City-Portal/');
  if (!websiteId || !production || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  // Preserve explicit opt-outs saved by the previous version of the guide.
  try {
    if (localStorage.getItem('vice-city-portal.stats-consent') === 'no') return;
  } catch { /* Storage is optional. */ }
  let started = false;
  let interacted = false;
  let since = null;

  function send(name, data) {
    if (!started || !window.umami) return;
    Promise.resolve(window.umami.track(name, data)).catch(() => {});
  }

  function flush() {
    if (since === null) return;
    const now = performance.now();
    const seconds = Math.floor(Math.min(now - since, 120000) / 1000);
    since = now;
    if (seconds > 0) send('guide-visible', {seconds, checkpoint: selected});
  }

  function visibility() {
    if (!started) return;
    if (document.visibilityState === 'visible') {
      if (since === null) since = performance.now();
    } else {
      flush();
      since = null;
    }
  }

  function begin() {
    if (started || !window.umami) return;
    started = true;
    Promise.resolve(window.umami.track()).catch(() => {});
    send('checkpoint-view', {checkpoint: selected});
    visibility();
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
  window.guideStats = {event: send, flush};
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { flush(); since = null; });
  window.addEventListener('pageshow', visibility);
  document.addEventListener('click', e => {
    if (e.isTrusted && !interacted && started && e.target.closest('.layout button')) {
      interacted = true;
      send('guide-interaction');
    }
  }, true);
  document.head.append(script);
})();
