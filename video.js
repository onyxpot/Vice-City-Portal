'use strict';

const videoDialog = $('videoDialog');
const videoId = 'RQKhlKn6AEQ';
let player;
let frame;
let playerReady = false;
let apiScript;
let clip;

function attachPlayer() {
  if (!frame?.isConnected || !window.YT?.Player || player) return;
  player = new YT.Player(frame, {
    events: {
      onReady(event) {
        if (event.target !== player) return;
        playerReady = true;
        $('seekBack').disabled = $('seekForward').disabled = false;
        event.target.getIframe().focus();
      },
      onError(event) {
        if (event.target !== player) return;
        $('videoError').hidden = false;
        $('seekBack').disabled = $('seekForward').disabled = true;
        playerReady = false;
      }
    }
  });
}
window.onYouTubeIframeAPIReady = attachPlayer;
function openVideo() {
  const p = point();
  clip = {start: p.seconds, end: points[selected]?.seconds};
  $('videoTitle').textContent = pad(selected) + ' · ' + p.name;
  $('videoExternal').href = 'https://www.youtube.com/watch?v=' + videoId + '&t=' + clip.start + 's';
  $('seekBack').disabled = $('seekForward').disabled = true;
  $('videoError').hidden = true;
  videoDialog.showModal();

  const url = new URL('https://www.youtube.com/embed/' + videoId);
  const params = {start: clip.start, playsinline: 1, autoplay: 1, controls: 1, enablejsapi: 1, hl: language, rel: 0};
  if (location.origin !== 'null') params.origin = location.origin;
  if (clip.end) params.end = clip.end;
  url.search = new URLSearchParams(params);
  frame = document.createElement('iframe');
  frame.title = $('videoTitle').textContent;
  frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = url;
  $('videoScreen').replaceChildren(frame);
  frame.focus();
  if (window.YT?.Player) attachPlayer();
  else if (!apiScript) {
    apiScript = document.createElement('script');
    apiScript.src = 'https://www.youtube.com/iframe_api';
    apiScript.onerror = () => { apiScript.remove(); apiScript = null; };
    document.head.append(apiScript);
  }
}
function seekClip(seconds) {
  if (!playerReady) return;
  const time = player.getCurrentTime() + seconds;
  player.seekTo(Math.max(clip.start, Math.min(time, clip.end ?? Infinity)), true);
}
$('video').onclick = openVideo;
$('seekBack').onclick = () => seekClip(-5);
$('seekForward').onclick = () => seekClip(5);
$('videoClose').onclick = () => videoDialog.close();
videoDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    seekClip(event.key === 'ArrowLeft' ? -5 : 5);
  }
});
videoDialog.addEventListener('click', event => {
  if (event.target !== videoDialog) return;
  const r = videoDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) videoDialog.close();
});
videoDialog.addEventListener('close', () => {
  playerReady = false;
  player?.destroy();
  player = null;
  frame = null;
  $('videoScreen').replaceChildren();
  $('video').focus({preventScroll: true});
});
