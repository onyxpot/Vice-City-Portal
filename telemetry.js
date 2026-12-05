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
  const openedAt = Date.now();
  const seen = new Set();
  const pending = [];
  let started = false;
  let interacted = false;
  let since = null;

  function send(name, data) {
    const properties = {checkpoint: selected, completed: done, ...data};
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

  function view(id, from) {
    flush();
    send('checkpoint-view', {
      checkpoint: id, from_checkpoint: from, revisit: seen.has(id), status: stateOf(id)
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
  visibility();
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
