'use strict';

(() => {
  // Public identifier from the owner's Umami tracking snippet.
  const websiteId = 'b843a769-965a-4d1a-8966-84c2d1fdb801';
  const scriptURL = 'https://cloud.umami.is/script.js';
  const production = location.hostname === 'onyxpot.github.io' && location.pathname.startsWith('/Vice-City-Portal/');
  if (!websiteId || !production || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const panel = document.getElementById('usagePreference');
  const box = document.getElementById('allowStats');
  const consentKey = 'vice-city-portal.stats-consent';
  let enabled = false;
  let loading = false;
  let started = false;
  let interacted = false;
  let since = null;
  let timer;

  function send(name, data) {
    if (!enabled || !started || !window.umami) return;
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
    if (!started || !enabled) return;
    if (document.visibilityState === 'visible') {
      if (since === null) since = performance.now();
    } else {
      flush();
      since = null;
    }
  }

  function begin() {
    if (started || !enabled || !window.umami) return;
    started = true;
    Promise.resolve(window.umami.track()).catch(() => {});
    send('checkpoint-view', {checkpoint: selected});
    visibility();
    timer = setInterval(flush, 120000);
  }

  // Keep only the referring origin. A withdrawn preference also blocks late sends.
  window.guideStatsBeforeSend = (type, payload) => {
    if (!enabled || type !== 'event') return false;
    let referrer = '';
    try { if (payload.referrer) referrer = new URL(payload.referrer).origin; } catch {}
    return {...payload, url: location.pathname, referrer};
  };

  function setEnabled(value) {
    enabled = value;
    box.checked = value;
    if (!value) {
      started = false;
      since = null;
      interacted = false;
      clearInterval(timer);
      return;
    }
    if (window.umami) { begin(); return; }
    if (loading) return;
    loading = true;
    const script = document.createElement('script');
    script.src = scriptURL;
    Object.assign(script.dataset, {
      websiteId, autoPageview: 'false', excludeSearch: 'true', excludeHash: 'true',
      doNotTrack: 'true', beforeSend: 'guideStatsBeforeSend'
    });
    script.onload = () => { loading = false; begin(); };
    script.onerror = () => { loading = false; script.remove(); };
    document.head.append(script);
  }

  window.guideStats = {event: send, flush};
  box.addEventListener('change', () => {
    try { localStorage.setItem(consentKey, box.checked ? 'yes' : 'no'); } catch {}
    setEnabled(box.checked);
  });
  window.addEventListener('storage', e => {
    if (e.key === consentKey || e.key === null) setEnabled(e.newValue === 'yes');
  });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { flush(); since = null; });
  window.addEventListener('pageshow', visibility);
  document.addEventListener('click', e => {
    if (e.isTrusted && !interacted && enabled && started && e.target.closest('.layout button')) {
      interacted = true;
      send('guide-interaction');
    }
  }, true);
  panel.hidden = false;
  try { setEnabled(localStorage.getItem(consentKey) === 'yes'); } catch {}
})();
