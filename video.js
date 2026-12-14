'use strict';

const videoDialog = $('videoDialog');
const videoScreen = $('videoScreen');
const clipControls = videoDialog.querySelector('.clip-controls');
let clipPlayer;
let detachControls;

let videoTrigger;

function openVideo(startAt = 0, trigger = $('video')) {
  videoTrigger = trigger;
  const {id, name, clip} = point();
  $('videoTitle').textContent = pad(id) + ' · ' + name;
  $('videoExternal').href = 'https://www.youtube.com/watch?v=RQKhlKn6AEQ&t=' + Math.floor(clip.sourceStart + startAt) + 's';
  $('videoError').hidden = true;
  const actionButton = clipControls.querySelector('[data-phase="action"]');
  actionButton.textContent = id === total ? actionButton.dataset.portalLabel : actionButton.dataset.controlLabel;
  const media = document.createElement('video');
  media.addEventListener('playing', () => window.guideStats?.event('video-play', {checkpoint: id}), {once:true});
  media.addEventListener('ended', () => window.guideStats?.event('video-end', {checkpoint: id}), {once:true});
  media.poster = 'clips/posters/' + pad(id) + '.jpg';
  media.controls = true;
  media.playsInline = true;
  media.preload = 'metadata';
  media.tabIndex = 0;
  media.setAttribute('aria-labelledby', 'videoTitle');
  media.addEventListener('error', () => {
    if (clipPlayer !== media) return;
    $('videoError').hidden = false;
  });
  clipPlayer = media;
  detachControls = attachClipControls(media, clipControls, [0, clip.arrival, clip.action], id, videoDialog);
  if (startAt > 0) media.addEventListener('loadedmetadata', () => { media.currentTime = startAt; }, {once:true});
  media.src = clip.src;
  videoScreen.replaceChildren(media);
  videoDialog.showModal();
  media.focus({preventScroll: true});
  media.play().catch(() => { /* The native play control stays available if autoplay is blocked. */ });
}

$('video').onclick = () => openVideo();
$('videoClose').onclick = () => videoDialog.close();
videoDialog.addEventListener('close', () => {
  if (videoDialog.open || !clipPlayer) return;
  const media = clipPlayer;
  clipPlayer = null;
  detachControls();
  media.pause();
  media.removeAttribute('src');
  media.load();
  videoScreen.replaceChildren();
  (videoTrigger?.isConnected ? videoTrigger : $('video')).focus({preventScroll:true});
  videoTrigger = null;
});
