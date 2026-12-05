'use strict';

function attachClipControls(media, controls, starts, checkpoint, keyboardArea) {
  const [back, forward] = controls.querySelectorAll('.clip-seek button');
  const chapters = [...controls.querySelectorAll('[data-phase]')];

  function refresh() {
    const ready = !media.error && Number.isFinite(media.duration);
    const current = media.currentTime >= starts[2] ? 2 : media.currentTime >= starts[1] ? 1 : 0;
    for (const button of [back, forward, ...chapters]) button.disabled = !ready;
    chapters.forEach((button, index) => {
      if (current === index && ready) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }

  function seek(offset) {
    if (!Number.isFinite(media.duration)) return;
    media.currentTime = Math.max(0, Math.min(media.currentTime + offset, media.duration));
    refresh();
  }

  back.onclick = () => seek(-5);
  forward.onclick = () => seek(5);
  chapters.forEach((button, index) => {
    button.onclick = () => {
      media.currentTime = starts[index];
      refresh();
      window.guideStats?.event('video-chapter', {checkpoint, chapter: button.dataset.phase});
    };
  });

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    seek(event.key === 'ArrowLeft' ? -5 : 5);
  }
  const keyTargets = keyboardArea ? [keyboardArea] : [media, controls];
  for (const target of keyTargets) target.addEventListener('keydown', onKey, true);
  const events = ['loadedmetadata', 'durationchange', 'timeupdate', 'error'];
  for (const name of events) media.addEventListener(name, refresh);
  controls.hidden = false;
  refresh();
  return () => {
    for (const target of keyTargets) target.removeEventListener('keydown', onKey, true);
    for (const name of events) media.removeEventListener(name, refresh);
    for (const button of [back, forward, ...chapters]) button.onclick = null;
  };
}
