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
  const restriction = navigator.globalPrivacyControl ? 'GPC'
    : navigator.doNotTrack === '1' ? 'Do Not Track'
    : optedOut ? 'opt-out'
    : window['ga-disable-G-PFBGK1TPSB'] ? 'GA opt-out' : '';
  const limitedText = {
    cs: 'Měření blokováno', en: 'Measurement blocked', de: 'Messung blockiert',
    es: 'Medición bloqueada', fr: 'Mesure bloquée', it: 'Misurazione bloccata',
    ja: '計測がブロックされています', ko: '측정 차단됨', pl: 'Pomiar zablokowany',
    pt: 'Medição bloqueada', ru: 'Измерение заблокировано',
    'zh-Hans': '统计已被阻止', 'zh-Hant': '統計已遭封鎖'
  };
  function explanation(lang) {
    return (limitedText[lang] || limitedText[lang.split('-')[0]] || limitedText.en) + ' · ' + restriction;
  }
  function showNotice(message) {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const note = document.createElement('p');
    note.className = 'privacy-note' + (footer.classList.contains('shell') ? ' shell' : '');
    note.textContent = message;
    footer.before(note);
  }

function readChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(choiceKey));
    if (saved?.until > Date.now() &&
        typeof saved.allowed === 'boolean')
      return saved.allowed;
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
  if (restriction) {
    if (!entry) showNotice(explanation(document.documentElement.lang));
  } else {
    window.portalPrivacy = Object.freeze({
      choiceKey, lifetime, cookiePath, readChoice,
      subscribe(update) { listeners.add(update); }
    });
    window.addEventListener('storage', event => {
      if (event.key !== choiceKey && event.key !== null) return;
      notify(readChoice());
    });
    if (readChoice() === false) notify(false);
    if (!entry) {
      import('./analytics-choice.js?v=1').then(({showChoice}) => {
        listeners.add(showChoice(readChoice(), saveChoice));
      }).catch(() => {
        const lang = document.documentElement.lang;
        const text = {
          cs: 'Nastavení cookies se nepodařilo načíst.', en: 'Cookie settings could not be loaded.',
          de: 'Cookie-Einstellungen konnten nicht geladen werden.', es: 'No se pudieron cargar los ajustes de cookies.',
          fr: 'Impossible de charger les paramètres des cookies.', it: 'Impossibile caricare le impostazioni dei cookie.',
          ja: 'Cookie 設定を読み込めませんでした。', ko: '쿠키 설정을 불러올 수 없습니다.',
          pl: 'Nie udało się wczytać ustawień cookies.', pt: 'Não foi possível carregar as configurações de cookies.',
          ru: 'Не удалось загрузить настройки cookie.', 'zh-Hans': '无法加载 Cookie 设置。', 'zh-Hant': '無法載入 Cookie 設定。'
        };
        showNotice(text[lang] || text[lang.split('-')[0]] || text.en);
      });
    }
  }

  // Optional choice on the existing introduction only. A dismissal is never a grant.
  function addIntroChoice() {
    const dialog = document.querySelector('#welcome[open]');
    const start = dialog?.querySelector('.welcome-brief #welcomeStart');
    if (!start || dialog.querySelector('.intro-measure')) return;
    const lang = dialog.lang || document.documentElement.lang;
    if (restriction) {
      const note = document.createElement('label');
      note.className = 'intro-measure';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.disabled = true;
      note.append(box, explanation(lang));
      start.before(note);
      dialog.addEventListener('close', () => note.remove(), {once:true});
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
    const label = document.createElement('label');
    label.className = 'intro-measure';
    label.innerHTML = '<input type="checkbox" autocomplete="off"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 18 23 2" stroke="#ff438e" stroke-width="5"/><path d="M5 12.5 10 18 23 2" stroke="#fff1dd" stroke-width="2.4"/></svg>';
    const box = label.querySelector('input');
    box.checked = readChoice() === true;
    const caption = document.createElement('span');
    caption.textContent = texts[lang] || texts[lang.split('-')[0]] || texts.en;
    label.append(caption);
    start.before(label);
    function syncChoice(event) {
      if (event.key === choiceKey || event.key === null) box.checked = readChoice() === true;
    }
    function change(event) {
      if (!event.isTrusted || !label.isConnected) return;
      saveChoice(box.checked);
    }
    box.addEventListener('change', change);
    dialog.addEventListener('close', () => {
      label.remove();
      window.removeEventListener('storage', syncChoice);
    }, {once:true});
    window.addEventListener('storage', syncChoice);
  }
  document.documentElement.dataset.preferencesReady = '1';
  addIntroChoice();
  if (!entry) window.addEventListener('hashchange', addIntroChoice);
})();
