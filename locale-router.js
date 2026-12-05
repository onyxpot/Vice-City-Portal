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
  location.replace(GuideLanguages.url(explicit || GuideLanguages.preferred()));
}
