'use strict';

(() => {
  const production = location.hostname === 'onyxpot.github.io' && location.pathname.startsWith('/Vice-City-Portal/');
  if (!production) return;
  const entry = document.documentElement.hasAttribute('data-entry');
  const choiceKey = 'vice-city-portal.ga4.v1';
  const lifetime = 180 * 86400;
  const cookiePath = '/Vice-City-Portal/';
  let optedOut = false;
  try { optedOut = localStorage.getItem('vice-city-portal.stats-consent') === 'no'; } catch {}
  const restricted = navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
    optedOut || !!window['ga-disable-G-PFBGK1TPSB'];

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(choiceKey));
      if (saved?.until > Date.now() && typeof saved.allowed === 'boolean') return saved.allowed;
    } catch { /* No stored permission. */ }
    return null;
  }

  // The preference UI has no dependency on either analytics provider.
  const listeners = new Set();
  function notify(value) {
    if (value === false) {
      for (const name of ['vcp_ga', 'vcp_ga_PFBGK1TPSB', 'vcp_ga_Y0J51YWTSR']) {
        document.cookie = name + '=; Path=' + cookiePath + '; Max-Age=0; Secure; SameSite=Lax';
      }
    }
    for (const update of listeners) update(value);
  }
  function saveChoice(allowed) {
    try {
      localStorage.setItem(choiceKey, JSON.stringify({allowed, until: Date.now() + lifetime * 1000}));
    } catch { /* Apply the choice for this page only. */ }
    notify(allowed);
  }
  if (!restricted) {
    window.portalPrivacy = Object.freeze({
      choiceKey, lifetime, cookiePath, readChoice,
      subscribe(update) { listeners.add(update); }
    });
    window.addEventListener('storage', event => {
      if (event.key !== choiceKey && event.key !== null) return;
      notify(readChoice());
      const status = document.querySelector('#welcome[open] .intro-off');
      if (status) {
        status.remove();
        addIntroChoice();
      }
    });
    if (readChoice() === false) notify(false);
    if (!entry) {
      import('./analytics-choice.js?v=1').then(({showChoice}) => {
        listeners.add(showChoice(readChoice(), saveChoice));
      });
    }
  }

  // Optional choice on the existing introduction only. A dismissal is never a grant.
  function addIntroChoice() {
    const dialog = document.querySelector('#welcome[open]');
    const start = dialog?.querySelector('.welcome-brief #welcomeStart');
    if (!start || dialog.querySelector('.intro-measure')) return;
    const lang = dialog.lang || document.documentElement.lang;
    if (restricted || readChoice() === false) {
      const off = {
        cs: 'Analytické cookies jsou vypnuté.', en: 'Analytics cookies are off.',
        es: 'Las cookies de análisis están desactivadas.', de: 'Analyse-Cookies sind deaktiviert.',
        fr: 'Les cookies de mesure d’audience sont désactivés.', it: 'I cookie di analisi sono disattivati.',
        ja: '分析用 Cookie はオフです。', ko: '분석 쿠키가 꺼져 있습니다.',
        pl: 'Analityczne pliki cookie są wyłączone.', pt: 'Os cookies de análise estão desativados.',
        ru: 'Аналитические файлы cookie отключены.',
        'zh-Hans': '分析 Cookie 已关闭。', 'zh-Hant': '分析 Cookie 已關閉。'
      };
      const status = document.createElement('div');
      status.className = 'intro-measure intro-off';
      status.textContent = off[lang] || off[lang.split('-')[0]] || off.en;
      start.before(status);
      dialog.addEventListener('close', () => status.remove(), {once:true});
      return;
    }
    const texts = {
      cs: 'Souhlasím s měřením postupu v misi pomocí cookies.',
      en: 'Allow cookies to measure mission progress',
      de: 'Cookies zur Messung des Missionsfortschritts zulassen',
      es: 'Permitir cookies para medir el progreso de la misión',
      fr: 'Autoriser les cookies pour mesurer la progression dans la mission',
      it: 'Consenti i cookie per misurare i progressi nella missione',
      ja: 'ミッションの進行状況を測定するための Cookie を許可する',
      ko: '미션 진행 상황 측정을 위한 쿠키 허용',
      pl: 'Zezwól na pliki cookie do pomiaru postępu misji',
      pt: 'Permitir cookies para medir o progresso na missão',
      ru: 'Разрешить файлы cookie для оценки прохождения миссии',
      'zh-Hans': '允许使用 Cookie 衡量任务进度',
      'zh-Hant': '允許使用 Cookie 衡量任務進度'
    };
    const prior = readChoice();
    const label = document.createElement('label');
    label.className = 'intro-measure';
    label.innerHTML = '<input type="checkbox" autocomplete="off"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 18 23 2" stroke="#ff438e" stroke-width="5"/><path d="M5 12.5 10 18 23 2" stroke="#fff1dd" stroke-width="2.4"/></svg>';
    const box = label.querySelector('input');
    box.checked = prior === true;
    const caption = document.createElement('span');
    caption.textContent = texts[lang] || texts[lang.split('-')[0]] || texts.en;
    label.append(caption);
    start.before(label);
    function removeOption() {
      label.remove();
      window.removeEventListener('storage', syncChoice);
      start.removeEventListener('click', commit, true);
    }
    function syncChoice(event) {
      if (event.key === choiceKey || event.key === null) {
        removeOption();
        addIntroChoice();
      }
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
  addIntroChoice();
  if (!entry) window.addEventListener('hashchange', addIntroChoice);
})();
