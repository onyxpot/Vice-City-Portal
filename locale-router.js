'use strict';

const GuideLanguages = (() => {
  const codes = ['cs','en','de','fr','it','pl','ru','es','es-MX','pt-BR','ja','ko','zh-Hans','zh-Hant'];
  const key = 'vice-city-portal.language';
  function match(tag) {
    if (!tag) return;
    let locale;
    try { locale = new Intl.Locale(tag); } catch { return; }
    if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans';
    if (locale.language === 'pt') return 'pt-BR';
    if (locale.language === 'es') return !locale.region || ['ES','GQ'].includes(locale.region) ? 'es' : 'es-MX';
    return codes.find(code => code === locale.language);
  }
  function device() {
    return Array.from(navigator.languages || [navigator.language], match).find(Boolean) || 'en';
  }
  function preferred() {
    try {
      const value = localStorage.getItem(key);
      if (codes.includes(value)) return value;
    } catch { /* Device language is also available without storage. */ }
    return device();
  }
  function url(code) {
    const path = code.toLowerCase() + '/' + (location.protocol === 'file:' ? 'index.html' : '');
    const next = new URL(path, document.baseURI);
    next.search = location.search;
    next.searchParams.delete('lang');
    next.hash = location.hash;
    return next;
  }
  return {key, match, device, preferred, url};
})();

if (document.documentElement.hasAttribute('data-entry')) {
  const explicit = GuideLanguages.match(new URLSearchParams(location.search).get('lang'));
  const preferred = GuideLanguages.preferred();
  let hasProgress = false;
  try {
    const saved = JSON.parse(localStorage.getItem('vice-city-portal.progress.v1'));
    hasProgress = Number.isInteger(saved?.done) && saved.done > 0 && saved.done <= 14;
  } catch { /* An unreadable save must still allow a new player to enter. */ }
  if (explicit || location.hash || hasProgress) {
    location.replace(GuideLanguages.url(explicit || preferred));
  } else {
    const start = document.querySelector('.mission-start');
    const labels = {
      cs: 'Začít misi Vice City Portal u Badger Tower',
      de: 'Die Vice City Portal-Mission am Badger Tower starten',
      es: 'Empezar la misión Vice City Portal en Badger Tower',
      'es-MX': 'Iniciar la misión Vice City Portal en Badger Tower',
      fr: 'Commencer la mission Vice City Portal à Badger Tower',
      it: 'Inizia la missione Vice City Portal alla Badger Tower',
      pl: 'Rozpocznij misję Vice City Portal przy Badger Tower',
      'pt-BR': 'Começar a missão Vice City Portal na Badger Tower',
      ru: 'Начать миссию Vice City Portal у башни Badger Tower',
      ja: 'Badger Tower から Vice City Portal ミッションを始める',
      ko: 'Badger Tower에서 Vice City Portal 미션 시작하기',
      'zh-Hans': '从 Badger Tower 开始 Vice City Portal 任务',
      'zh-Hant': '從 Badger Tower 開始 Vice City Portal 任務'
    };
    if (start && labels[preferred]) {
      start.textContent = labels[preferred];
      start.href = preferred.toLowerCase() + '/checkpoints/badger-tower/';
      start.lang = start.hreflang = preferred;
    }
    const welcome = document.getElementById('welcome');
    if (welcome) {
      const localized = document.querySelector(`template[data-intro-lang="${preferred}"]`);
      if (localized) {
        welcome.replaceChildren(localized.content);
        welcome.lang = preferred;
      }
      if (typeof welcome.showModal === 'function') {
        welcome.removeAttribute('open');
        welcome.showModal();
        welcome.querySelector('#welcomeTitle').focus({preventScroll:true});
      }
      welcome.addEventListener('cancel', event => event.preventDefault());
      welcome.addEventListener('click', event => {
        if (event.target.closest('a')) {
          try { localStorage.setItem('vice-city-portal.welcome.v1', 'seen'); } catch { /* Optional. */ }
        }
      });
    }
  }
}
