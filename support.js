'use strict';

(() => {
  const supportPage = 'https://ko-fi.com/jspace';
  if (!supportPage) return;

  let url;
  try { url = new URL(supportPage); } catch { return; }
  if (url.protocol !== 'https:' || url.username || url.password) return;

  const labels = {
    cs: ['Podpořit JSpace', 'Poděkovat'], en: ['Support JSpace', 'Say thanks'],
    de: ['JSpace unterstützen', 'Danke sagen'], es: ['Apoyar a JSpace', 'Dar las gracias'],
    'es-MX': ['Apoyar a JSpace', 'Dar las gracias'], fr: ['Soutenir JSpace', 'Dire merci'],
    it: ['Sostieni JSpace', 'Ringrazia'], pl: ['Wesprzyj JSpace', 'Podziękuj'],
    'pt-BR': ['Apoiar JSpace', 'Agradecer'], ru: ['Поддержать JSpace', 'Поблагодарить'],
    ja: ['JSpaceを応援する', '応援する'], ko: ['JSpace 후원하기', '응원하기'],
    'zh-Hans': ['支持 JSpace', '表示感谢'], 'zh-Hant': ['支持 JSpace', '表達感謝']
  };
  const [fullLabel, shortLabel] = labels[document.documentElement.lang] || labels.en;
  const footer = document.querySelector('footer');
  if (!footer) return;
  const link = document.createElement('a');
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'support-link';
  link.textContent = fullLabel;
  link.title = url.hostname + url.pathname;
  footer.insertBefore(link, footer.querySelector('small'));

  function trackLink(element, name) {
    element.addEventListener('click', () => window.guideStats?.event(name));
    element.addEventListener('auxclick', event => {
      if (event.button === 1) window.guideStats?.event(name);
    });
  }
  trackLink(link, 'kofi-footer-click');

  const byline = document.querySelector('.byline');
  const articleHeader = document.querySelector('.step-article header');
  if (!byline && !articleHeader) return;
  const invitation = link.cloneNode(false);
  invitation.className = 'support-invitation';
  invitation.textContent = shortLabel;
  invitation.setAttribute('aria-label', shortLabel + ' · ' + fullLabel + ' (Ko-fi)');
  invitation.title = fullLabel + ' · Ko-fi';
  const heart = document.createElement('span');
  heart.className = 'support-heart';
  heart.setAttribute('aria-hidden', 'true');
  invitation.prepend(heart);
  trackLink(invitation, 'kofi-heart-click');
  if (byline) byline.append(invitation);
  else articleHeader.append(invitation);

  const welcomeActions = document.querySelector('.welcome-actions');
  if (welcomeActions) {
    const thanks = invitation.cloneNode(true);
    thanks.className = 'welcome-thanks';
    trackLink(thanks, 'kofi-welcome-click');
    welcomeActions.append(thanks);
  }

  const challengingSteps = new Set([6, 13, 14]);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let lastStep;
  let observer;

  function enterStep(step) {
    if (step === lastStep) return;
    lastStep = step;
    observer?.disconnect();
    invitation.classList.remove('acknowledge');
    if (!challengingSteps.has(step) || reducedMotion.matches) return;
    observer = new IntersectionObserver(entries => {
      if (step !== lastStep || !entries.some(entry => entry.intersectionRatio >= .75)) return;
      observer.disconnect();
      if (!reducedMotion.matches) invitation.classList.add('acknowledge');
    }, {threshold:.75});
    observer.observe(invitation);
  }

  if (byline) {
    document.addEventListener('guide:active-step', event => enterStep(event.detail));
    enterStep(stateOf(selected) === 'active' ? selected : 0);
  } else {
    enterStep(Number(document.documentElement.dataset.step));
  }
})();
