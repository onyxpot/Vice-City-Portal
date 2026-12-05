'use strict';

(() => {
  // Paste the public HTTPS address of JSpace's connected payment page here.
  const supportPage = 'https://ko-fi.com/jspace';
  if (!supportPage) return;

  let url;
  try { url = new URL(supportPage); } catch { return; }
  if (url.protocol !== 'https:' || url.username || url.password) return;

  const labels = {
    cs: 'Podpořit JSpace', en: 'Support JSpace', de: 'JSpace unterstützen',
    es: 'Apoyar a JSpace', 'es-MX': 'Apoyar a JSpace', fr: 'Soutenir JSpace',
    it: 'Sostieni JSpace', pl: 'Wesprzyj JSpace', 'pt-BR': 'Apoiar JSpace',
    ru: 'Поддержать JSpace', ja: 'JSpaceを応援する', ko: 'JSpace 후원하기',
    'zh-Hans': '支持 JSpace', 'zh-Hant': '支持 JSpace'
  };
  const footer = document.querySelector('footer');
  if (!footer) return;
  const link = document.createElement('a');
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'support-link';
  link.textContent = labels[document.documentElement.lang] || labels.en;
  link.title = url.hostname + url.pathname;
  footer.insertBefore(link, footer.querySelector('small'));
})();
