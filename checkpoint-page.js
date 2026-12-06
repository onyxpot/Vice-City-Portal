'use strict';

const selected = Number(document.documentElement.dataset.step);
let done = 0;
try {
  const saved = JSON.parse(localStorage.getItem('vice-city-portal.progress.v1'));
  if (Number.isInteger(saved?.done) && saved.done >= 0 && saved.done <= 14) done = saved.done;
} catch { /* The guide also works without storage. */ }
const count = document.getElementById('count');
const total = Number(document.getElementById('segments').getAttribute('aria-valuemax'));
renderQuestProgress(done, total, count.dataset.format.replace('{n}', done).replace('{total}', total));
const stateOf = id => id <= done ? 'done' : id === done + 1 ? 'active' : 'pending';
const video = document.querySelector('video');
video.addEventListener('playing', () => window.guideStats?.event('video-play'), {once:true});
video.addEventListener('ended', () => window.guideStats?.event('video-end'), {once:true});

attachClipControls(video, document.querySelector('.clip-controls'),
  [0, Number(video.dataset.arrival), Number(video.dataset.action)], selected);
