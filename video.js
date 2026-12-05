'use strict';

const videoDialog = $('videoDialog');
const videoScreen = $('videoScreen');
const phaseButtons = Array.from($('clipPhases').querySelectorAll('button'));
let clipPlayer;
let phaseStarts = [];

function highlightPhase() {
  if (!clipPlayer) return;
  const time = clipPlayer.currentTime;
  const current = time >= phaseStarts[2] ? 2 : time >= phaseStarts[1] ? 1 : 0;
  phaseButtons.forEach((button, index) => {
    if (index === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

phaseButtons.forEach((button, index) => {
  button.onclick = () => {
    if (!clipPlayer || !Number.isFinite(clipPlayer.duration)) return;
    window.guideStats?.event('video-chapter', {checkpoint: selected, chapter: button.dataset.phase});
    clipPlayer.currentTime = phaseStarts[index];
    highlightPhase();
  };
});

function seekClip(offset) {
  if (!clipPlayer || !Number.isFinite(clipPlayer.duration)) return;
  clipPlayer.currentTime = Math.max(0, Math.min(clipPlayer.currentTime + offset, clipPlayer.duration));
}

function openVideo() {
  const {id, name, clip} = point();
  $('videoTitle').textContent = pad(id) + ' · ' + name;
  $('videoExternal').href = 'https://www.youtube.com/watch?v=RQKhlKn6AEQ&t=' + Math.floor(clip.sourceStart) + 's';
  $('videoError').hidden = true;
  $('seekBack').disabled = $('seekForward').disabled = true;

  phaseStarts = [0, clip.arrival, clip.action];
  phaseButtons.forEach(button => { button.disabled = true; });
  const actionButton = phaseButtons[2];
  actionButton.textContent = id === total ? actionButton.dataset.portalLabel : actionButton.dataset.controlLabel;
  const media = document.createElement('video');
  media.addEventListener('playing', () => window.guideStats?.event('video-play', {checkpoint: id}), {once:true});
  media.addEventListener('ended', () => window.guideStats?.event('video-end', {checkpoint: id}), {once:true});
  media.addEventListener('timeupdate', highlightPhase);
  media.controls = true;
  media.playsInline = true;
  media.preload = 'metadata';
  media.tabIndex = 0;
  media.setAttribute('aria-labelledby', 'videoTitle');
  media.addEventListener('loadedmetadata', () => {
    if (clipPlayer !== media) return;
    $('seekBack').disabled = $('seekForward').disabled = false;
    phaseButtons.forEach(button => { button.disabled = false; });
  });
  media.addEventListener('error', () => {
    if (clipPlayer !== media) return;
    $('videoError').hidden = false;
    phaseButtons.forEach(button => { button.disabled = true; });
    $('seekBack').disabled = $('seekForward').disabled = true;
  });
  clipPlayer = media;
  highlightPhase();
  media.src = clip.src;
  videoScreen.replaceChildren(media);
  videoDialog.showModal();
  media.focus({preventScroll: true});
  media.play().catch(() => { /* The native play control stays available if autoplay is blocked. */ });
}

$('video').onclick = openVideo;
$('seekBack').onclick = () => seekClip(-5);
$('seekForward').onclick = () => seekClip(5);
$('videoClose').onclick = () => videoDialog.close();
videoDialog.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    seekClip(event.key === 'ArrowLeft' ? -5 : 5);
  }
}, {capture:true});
videoDialog.addEventListener('click', event => {
  if (event.target !== videoDialog) return;
  const r = videoDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) videoDialog.close();
});
videoDialog.addEventListener('close', () => {
  if (videoDialog.open || !clipPlayer) return;
  const media = clipPlayer;
  clipPlayer = null;
  media.pause();
  media.removeAttribute('src');
  media.load();
  videoScreen.replaceChildren();
  $('video').focus({preventScroll: true});
});
