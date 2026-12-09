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
  footer.insertBefore(link, footer.querySelector('.footer-signature, small'));

  function trackLink(element, name) {
    element.addEventListener('click', () => window.guideStats?.event(name));
    element.addEventListener('auxclick', event => {
      if (event.button === 1) window.guideStats?.event(name);
    });
  }
  trackLink(link, 'kofi-footer-click');

  const postcardTip = document.getElementById('postcard-tip-link');
  if (postcardTip) {
    trackLink(postcardTip, 'kofi-postcard-click');
    let inView = false;
    function recordView() {
      if (!inView || document.hidden || !window.guideStats) return;
      window.guideStats.event('kofi-postcard-view');
      tipObserver.disconnect();
      document.removeEventListener('visibilitychange', recordView);
    }
    const tipObserver = new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].intersectionRatio >= 0.5;
      recordView();
    }, {threshold:0.5});
    tipObserver.observe(postcardTip);
    document.addEventListener('visibilitychange', recordView);
  }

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
  if (byline) byline.before(invitation);
  else articleHeader.append(invitation);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let lastStep;
  let observer;

  function enterStep(step) {
    if (step === lastStep) return;
    lastStep = step;
    observer?.disconnect();
    invitation.classList.remove('acknowledge');
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(entries => {
      if (step !== lastStep || !entries.some(entry => entry.intersectionRatio >= .75)) return;
      observer.disconnect();
      invitation.classList.add('acknowledge');
    }, {threshold:.75});
    observer.observe(invitation);
  }

  if (byline) {
    const summary = byline.closest('.summary');
    const meta = byline.closest('.guide-meta');
    const reward = document.getElementById('souvenir');
    const rewardLabel = document.createElement('span');
    rewardLabel.className = 'reward-support-label';
    rewardLabel.textContent = document.documentElement.lang === 'cs' ? 'Podpořit' : fullLabel;
    const guideLabel = document.createElement('span');
    guideLabel.className = 'guide-support-label';
    guideLabel.textContent = shortLabel;
    invitation.replaceChildren(heart, guideLabel, rewardLabel);
    invitation.removeAttribute('aria-label');
    // Keep the existing navigation row in view when the logo scrolls out.
    function measureHeader() {
      const header = summary.getBoundingClientRect();
      const offset = meta.getBoundingClientRect().top - header.top;
      summary.style.setProperty('--pin-offset', -offset + 'px');
      reward.style.scrollMarginTop = (header.height - offset + 8) + 'px';
    }
    const size = new ResizeObserver(measureHeader);
    size.observe(summary);
    size.observe(meta);
    measureHeader();
    document.addEventListener('guide:step-view', event => enterStep(event.detail));
    enterStep(selected);
  } else {
    enterStep(Number(document.documentElement.dataset.step));
  }
})();
