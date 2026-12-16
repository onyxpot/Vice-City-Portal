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
  let gameplayUntil = 0;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(choiceKey));
      if (saved?.until > Date.now() && typeof saved.allowed === 'boolean') return saved.allowed;
    } catch { /* No stored permission. */ }
    return null;
  }

  function setMeasurement(allowed) {
    gameplayUntil = 0;
    if (allowed === true) {
      try { gameplayUntil = JSON.parse(localStorage.getItem(choiceKey))?.until || 0; } catch {}
      if (!gameplayUntil) gameplayUntil = Date.now() + lifetime * 1000;
    }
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

  // Optional choice on the existing introduction only. A dismissal is never a grant.
  function addIntroChoice() {
    const dialog = document.querySelector('#welcome[open]');
    const start = dialog?.querySelector('.welcome-brief #welcomeStart');
    if (!start || disabled || readChoice() === false || dialog.querySelector('.intro-measure')) return;
    const lang = dialog.lang || document.documentElement.lang;
    const texts = {
      cs: 'Souhlasím s měřením postupu v misi pomocí cookies Google Analytics.',
      en: 'Allow Google Analytics cookies to measure mission progress',
      de: 'Google Analytics-Cookies für den Missionsfortschritt zulassen',
      es: 'Permitir cookies de Google Analytics para medir el progreso de la misión',
      fr: 'Autoriser les cookies Google Analytics pour mesurer la progression dans la mission',
      it: 'Consenti i cookie di Google Analytics per misurare i progressi nella missione',
      ja: 'ミッションの進行状況を測定する Google Analytics の Cookie を許可する',
      ko: '미션 진행 상황 측정을 위한 Google Analytics 쿠키 허용',
      pl: 'Zezwól na pliki cookie Google Analytics do pomiaru postępu misji',
      pt: 'Permitir cookies do Google Analytics para medir o progresso na missão',
      ru: 'Разрешить файлы cookie Google Analytics для оценки прохождения миссии',
      'zh-Hans': '允许使用 Google Analytics Cookie 衡量任务进度',
      'zh-Hant': '允許使用 Google Analytics Cookie 衡量任務進度'
    };
    const prior = readChoice();
    const label = document.createElement('label');
    label.className = 'intro-measure';
    const style = document.createElement('style');
    style.textContent = `
      #welcome .intro-measure {
        display:grid; grid-template-columns:24px minmax(0,1fr); align-items:center;
        column-gap:12px; min-height:44px; margin:.9rem 0 0; padding:.75rem 0 .25rem;
        border-top:1px solid #fff2; color:#d5d3df; cursor:pointer;
        text-wrap:pretty; font:400 .9rem/1.4 system-ui,sans-serif;
      }
      #welcome .intro-measure input,#welcome .intro-measure svg {grid-area:1/1; margin:0; width:24px; height:24px}
      #welcome .intro-measure input {
        box-sizing:border-box; appearance:none; -webkit-appearance:none; padding:0;
        border:1.6px solid #d88ca6; background:#17151e; border-radius:6px; cursor:pointer;
      }
      #welcome .intro-measure input:focus-visible {outline:2px solid #fff2dc;outline-offset:4px}
      #welcome .intro-measure input:checked {border-color:#ff91b6; background:#431933;box-shadow:0 0 8px #f6408c66,inset 0 0 5px #ff61ae42}
      #welcome .intro-measure svg {pointer-events:none; visibility:hidden; overflow:visible; filter:drop-shadow(0 0 3px #ff2886)}
      #welcome .intro-measure input:checked + svg {visibility:visible}
      @media(forced-colors:active){#welcome .intro-measure input{appearance:auto} #welcome .intro-measure svg{display:none}}
    `;
    label.innerHTML = '<input type="checkbox" autocomplete="off"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 18 23 2" stroke="#ff438e" stroke-width="5"/><path d="M5 12.5 10 18 23 2" stroke="#fff1dd" stroke-width="2.4"/></svg>';
    const box = label.querySelector('input');
    box.checked = prior === true;
    const caption = document.createElement('span');
    caption.textContent = texts[lang] || texts[lang.split('-')[0]] || texts.en;
    label.append(caption);
    start.before(style, label);
    function removeOption() {
      label.remove();
      style.remove();
      window.removeEventListener('storage', syncChoice);
      start.removeEventListener('click', commit, true);
    }
    function syncChoice(event) {
      if (event.key === choiceKey || event.key === null) removeOption();
    }
    function commit(event) {
      if (!event.isTrusted || !label.isConnected || readChoice() !== prior) return;
      if (box.checked !== (prior === true)) saveChoice(box.checked);
      removeOption();
    }
    start.addEventListener('click', commit, true);
    dialog.addEventListener('close', removeOption, {once:true});
    window.addEventListener('storage', syncChoice);
  }
  let refreshFooter;
  function saveChoice(allowed) {
    try {
      localStorage.setItem(choiceKey, JSON.stringify({allowed, until: Date.now() + lifetime * 1000}));
    } catch { /* Apply the choice for this page only. */ }
    setMeasurement(allowed);
    refreshFooter?.(allowed);
  }
  addIntroChoice();
  // The guide reopens its intro without a page load and consumes the hash in app.js.
  if (!entry) window.addEventListener('hashchange', addIntroChoice);
  setMeasurement(readChoice());
  if (!entry && !disabled) {
    import('./analytics-choice.js?v=1').then(({showChoice}) => {
      const update = showChoice(readChoice(), saveChoice);
      refreshFooter = update;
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

  // Fixed names keep all 14 steps sortable in the standard Events report in every language.
  const steps = ['01_badger_tower', '02_zenith', '03_west_balsero', '04_chucks_tackle',
    '05_penmarch_isle', '06_quick_buck', '07_june_warehouse', '08_east_hamlet',
    '09_gloriana_key', '10_west_hamlet', '11_dirt_merchants', '12_south_hamlet',
    '13_breakwater_quarry', '14_reactor_2'];
  function measure(name, data = {}) {
    if (!googleStarted || window[disableGA] || Date.now() >= gameplayUntil) return;
    try {
      const params = {
        send_to: 'G-PFBGK1TPSB', page_type: pageType, guide_language: document.documentElement.lang,
        mission_step: steps[(data.checkpoint ?? selected) - 1], steps_done: data.completed ?? done
      };
      // Only controlled labels and counts. No form fields, signatures or tracking IDs.
      for (const key of ['before','elapsed_seconds','timed_from','from_checkpoint','status','revisit',
        'card','chapter','image','mode','format','network','entry','target','source']) {
        if (data[key] != null) params['guide_' + key] = data[key];
      }
      window.gtag('event', name, params);
    } catch { /* A blocked tag must never prevent a player from saving progress. */ }
  }

  function send(name, data) {
    if (name === 'checkpoint-complete') {
      const n = data.completed;
      if (n === 1) measure('mission_start', data);
      measure('step_' + steps[n - 1], data);
    } else if (name === 'route-complete') {
      measure('mission_complete', data);
    } else if (name !== 'guide-visible') {
      measure(name.replaceAll('-', '_'), data);
    }
    const properties = {
      page_type: pageType, guide_language: document.documentElement.lang,
      checkpoint: selected, completed: done, ...data
    };
    if (!started) {
      if (pending.length < 50) pending.push([name, properties]);
      return;
    }
    trackUmami(name, properties);
  }

  function trackUmami(name, properties) {
    Promise.resolve(window.umami.track(name, properties)).catch(() => {});
  }

  function flush() {
    if (since === null) return;
    const now = performance.now();
    const seconds = Math.round((now - since) / 100) / 10;
    since = now;
    if (seconds > 0) send('guide-visible', {seconds, checkpoint: selected});
  }

  let paused = false;
  function hide() {
    if (since === null) return;
    flush();
    since = null;
    if (!standalone && done > 0 && done < total) {
      paused = true;
      measure('mission_pause', {checkpoint: done + 1});
    }
  }
  function visibility() {
    if (document.visibilityState === 'visible') {
      if (since === null) since = performance.now();
      if (paused && done > 0 && done < total) measure('mission_resume', {checkpoint: done + 1, source:'visible'});
      paused = false;
    } else {
      hide();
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
    for (const [name, properties] of pending.splice(0)) trackUmami(name, properties);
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
  if (!standalone && done > 0 && done < total) measure('mission_resume', {checkpoint: done + 1, source:'load'});
  const intro = document.querySelector('#welcome[open]');
  if (intro) send('guide-intro-open', {card:intro.getAttribute('closedby') === 'none' ? 'welcome' : 'rules'});
  visibility();
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', visibility);
  function markInteraction() {
    if (interacted) return;
    interacted = true;
    send('guide-interaction');
  }

  document.addEventListener('click', event => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const target = event.target;
    if (target.closest('#welcomeStart') && !done && document.querySelector('#welcome[closedby="none"]')) measure('intro_continue');
    if (target.closest('#rideReveal')) measure('helicopter_reveal');
    if (target.closest('#rideExplore')) measure('helicopter_explore');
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
