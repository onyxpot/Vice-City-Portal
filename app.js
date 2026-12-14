/**
 * Vice City Portal — original interactive guide by JSpace (GitHub: onyxpot).
 * Created 2026-12-05. First project commit: 4f27c1d.
 * JSpace’s concept: help players find each checkpoint, recognise success
 * in the game and choose how much of the solution to reveal.
 */
'use strict';

const $ = id => document.getElementById(id);
const points = QUEST.points;
const total = points.length;
const key = 'vice-city-portal.progress.v1';
const pad = n => String(n).padStart(2, '0');
let done = QUEST.initialDone;
let storageFailed = false;
let stepStartedAt;
let completedOn;
function calendarDay(timestamp) {
  const date = new Date(timestamp);
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}
function validCalendarDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(value + 'T');
}
function readProgress() {
  stepStartedAt = null;
  completedOn = null;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Number.isInteger(saved?.done) && saved.done >= 0 && saved.done <= total) {
      if (Number.isSafeInteger(saved.stepStartedAt) && saved.stepStartedAt > 0 && saved.stepStartedAt <= Date.now()) {
        stepStartedAt = saved.stepStartedAt;
      }
      if (saved.done === total) {
        completedOn = validCalendarDay(saved.completedOn)
          ? saved.completedOn : stepStartedAt && calendarDay(stepStartedAt);
      }
      return saved.done;
    }
  } catch (error) {
    storageFailed = error.name !== 'SyntaxError';
  }
  return QUEST.initialDone;
}
done = readProgress();
let selected = Math.min(done + 1, total);
let mode = 'detail';
let zoom = 1;
let panX = 0, panY = 0;
const map = $('map');
const stateOf = id => id <= done ? 'done' : id === done + 1 ? 'active' : 'pending';

const currentId = () => Math.min(done + 1, total);
const point = () => points[selected - 1];
const language = document.documentElement.lang;
const viewKey = 'vice-city-portal.language-switch';
function t(id, values = {}) {
  return GUIDE_LOCALE.messages[id].replace(/\{(\w+)\}/g, (_, field) => String(values[field]));
}
function photoCaption(view) {
  const [kind, mark] = (language === 'cs' ? view.label : view.enLabel).split(' · ');
  return {label: GUIDE_LOCALE.captions[kind] || kind, mark};
}
function writePhotoCaption(element, caption, prefix = '') {
  element.textContent = prefix + caption.label;
  if (!caption.mark) return;
  const mark = document.createElement('span');
  mark.className = 'photo-mark';
  if (caption.mark === '•') {
    mark.classList.add('dot');
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', GUIDE_LOCALE.messages.dotMark);
  } else {
    mark.textContent = caption.mark;
  }
  element.append(' ', mark);
}
$('language').onchange = () => {
  const choice = $('language').value;
  const target = choice === 'auto' ? GuideLanguages.device() : choice;
  try {
    if (choice === 'auto') localStorage.removeItem(GuideLanguages.key);
    else localStorage.setItem(GuideLanguages.key, target);
    sessionStorage.setItem(viewKey, JSON.stringify({
      target, selected, mode, zoom, panX, panY, landmarks: document.querySelector('.landnotes').open
    }));
  } catch { /* The guide also works with storage disabled. */ }
  window.guideStats?.event('language-change', {target});
  location.assign(GuideLanguages.url(target));
};
function choose(id, showDetail = true, source = 'navigation') {
  if ($('welcome').open) $('welcome').close();
  if (id !== selected && $('videoDialog').open) $('videoDialog').close();
  if (id !== selected) {
    window.guideStats?.view(id, selected, source);
  }
  selected = id;
  if ((checkpointFromLink() && checkpointFromLink() !== id) ||
      (location.hash === '#postcard' && (id !== total || done !== total))) {
    history.replaceState(null, '', location.pathname + location.search + '#checkpoint-' + id);
  }
  if (showDetail) mode = 'detail';
  resetView();
  render();
}
function resetView() { zoom = 1; panX = 0; panY = 0; }
function updateProgress(value) {
  window.guideStats?.progress(value);
  stepStartedAt = Date.now();
  done = value;
  completedOn = value === total ? calendarDay(stepStartedAt) : null;
  try {
    localStorage.setItem(key, JSON.stringify({done, stepStartedAt, completedOn}));
    storageFailed = false;
  } catch { storageFailed = true; }
  choose(currentId(), true, 'progress');
}
function labeledMark(label, value) {
  const pair = document.createElement('span');
  const mark = document.createElement('strong');
  if (value === '•') {
    mark.className = 'photo-mark dot';
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', GUIDE_LOCALE.messages.dotMark);
  } else {
    mark.textContent = value;
  }
  pair.append(label + ' ', mark);
  return pair;
}
function renderGuidance(p, copy) {
  const {startRule, startCue, reactorRule, reactorAction, reactorCue, reactorSpoiler} = GUIDE_LOCALE.guidance;
  const first = p.id === 1;
  const last = p.id === total;
  const sms = p.id === total - 1;
  document.querySelector('.step-guide').dataset.cue = first ? 'tv' : sms ? 'sms' : last ? 'portal' : '';
  const rule = $('rule');
  rule.hidden = !first && !last;
  rule.textContent = first ? startRule : last ? reactorRule : '';
  const symbol = $('symbol');
  symbol.hidden = first || last;
  if (!symbol.hidden) {
    symbol.replaceChildren(
      labeledMark(t('wall'), p.wall), ' ',
      labeledMark(t(p.control === 'páka' ? 'lever' : 'button'), p.symbol)
    );
  }
  $('action').textContent = last ? reactorAction : copy.action;
  const signal = $('signal');
  signal.hidden = !(first || sms || last);
  signal.classList.toggle('important', first || sms || last);
  signal.textContent = first ? startCue : last && done < total ? reactorCue : copy.signal || '';
  const emphasis = first ? 'Malibu Club' : sms ? 'U-235 REACTOR2 19-06' : '';
  if (emphasis && signal.textContent.includes(emphasis)) {
    const [before, after] = signal.textContent.split(emphasis);
    const strong = document.createElement('strong');
    strong.textContent = emphasis;
    signal.replaceChildren(before, strong, after);
  }
  const smsHelp = $('smsHelp');
  if (smsHelp) {
    smsHelp.hidden = !sms;
    if (!sms) smsHelp.open = false;
  }
  const details = $('controlNote');
  if (details.dataset.step !== String(p.id)) details.open = false;
  details.dataset.step = p.id;
  const offerEnding = last && done < total;
  details.hidden = !offerEnding;
  if (!details.hidden) {
    details.querySelector('summary').textContent = reactorSpoiler;
    details.querySelector('p').textContent = copy.signal;
  }
}
const rideLocations = {
  keys: [-6250, -6596], city: [-517, 555], isle: [1622, 2511],
  gellhorn: [-7321, 3221], hamlet: [-1971, -3557], sparrow: [-6040, -2429]
};

function renderRideMap(wide) {
  const checkpoint = point();
  const region = GUIDE_LOCALE.points[checkpoint.id - 1].ride;
  const [x, y] = rideLocations[region];
  const photo = $('rideMapImage');
  const aircraft = $('rideAircraft');
  const marker = $('rideCheckpoint');
  const stepLabel = $('rideMapStep');
  $('rideDetail').setAttribute('aria-pressed', String(!wide));
  $('rideArea').setAttribute('aria-pressed', String(wide));
  marker.hidden = stepLabel.hidden = !wide;
  $('rideMap').setAttribute('aria-labelledby', wide ? 'ridePlace rideMapStep' : 'ridePlace');

  const showApproach = !wide && region === 'isle';
  $('rideApproachKey').hidden = !showApproach;
  if (!wide) {
    photo.src = showApproach ? 'maps/ride-isle-approach.webp' : 'maps/ride-' + region + '.webp';
    photo.style.width = '100%';
    photo.style.left = photo.style.top = '0';
    // The street detail is cropped from (225,153) to (450,278); the roof was at (360,200).
    aircraft.style.left = showApproach ? '60%' : '50%';
    aircraft.style.top = showApproach ? '37.6%' : '50%';
    return;
  }

  const {size, centerX, centerY, unitsPerPixel, photo: overview} = QUEST.overview;
  const px = worldX => size / 2 + (worldX - centerX) / unitsPerPixel;
  const py = worldY => size / 2 - (worldY - centerY) / unitsPerPixel;
  const startX = px(checkpoint.x), startY = py(checkpoint.y);
  const endX = px(x), endY = py(y);
  const aspect = 9 / 5;
  const width = Math.min(size, Math.max(100, 1.4 * Math.abs(endX - startX), 1.4 * aspect * Math.abs(endY - startY)));
  const height = width / aspect;
  const left = Math.max(0, Math.min(size - width, (startX + endX - width) / 2));
  const top = Math.max(0, Math.min(size - height, (startY + endY - height) / 2));
  photo.src = overview;
  photo.style.width = (100 * size / width) + '%';
  photo.style.left = (-100 * left / width) + '%';
  photo.style.top = (-100 * top / height) + '%';
  aircraft.style.left = (100 * (endX - left) / width) + '%';
  aircraft.style.top = (100 * (endY - top) / height) + '%';
  marker.style.left = (100 * (startX - left) / width) + '%';
  marker.style.top = (100 * (startY - top) / height) + '%';
  marker.textContent = pad(checkpoint.id);
  stepLabel.textContent = pad(checkpoint.id) + ' · ' + checkpoint.name;
}

const rideHint = $('rideHint');
const rideChoice = $('rideChoice');
function resetRideChoice() {
  if (!rideChoice) return;
  rideChoice.hidden = false;
  $('rideAddress').hidden = true;
}
if (rideHint) {
  function closeRide() {
    rideHint.open = false;
    resetRideChoice();
  }
  function showPickup() {
    renderRideMap(false);
    if (GUIDE_LOCALE.points[selected - 1].ride === 'isle' && !$('rideWalk').hasChildNodes()) {
      $('rideWalk').append($('crimsonWalk').content.cloneNode(true));
    }
    if (rideChoice) {
      rideChoice.hidden = true;
      $('rideAddress').hidden = false;
      $('rideAddress').focus({preventScroll:true});
    }
  }
  rideHint.addEventListener('toggle', () => {
    if (!rideHint.open) resetRideChoice();
    else if (!rideChoice) showPickup();
  });
  document.querySelector('.landnotes').addEventListener('toggle', event => {
    if (!event.currentTarget.open) closeRide();
  });
  $('rideExplore')?.addEventListener('click', () => {
    closeRide();
    rideHint.querySelector('summary').focus();
  });
  $('rideReveal')?.addEventListener('click', showPickup);
  $('rideDetail').onclick = () => renderRideMap(false);
  $('rideArea').onclick = () => renderRideMap(true);
  $('rideMapCredit').onclick = () => {
    $('dialog').showModal();
    $('tileCredit').focus();
  };
}
function render() {
  const p = point();
  const status = stateOf(selected);
  document.dispatchEvent(new CustomEvent('guide:step-view', {detail:selected}));
  const copy = GUIDE_LOCALE.points[selected - 1];
  renderQuestProgress(done, total, t('count', {n:done, total}));
  [...$('list').children].forEach((b, i) => {
    const id = i+1, state = stateOf(id);
    b.className = 'row ' + state + (id === selected ? ' selected' : '');
    b.setAttribute('aria-pressed', id === selected);
    b.setAttribute('aria-label', pad(id) + ' ' + points[i].name + ', ' + t(state));
    b.lastChild.textContent = state === 'done' ? '✓' : state === 'active' ? '●' : '·';
    if (id === selected && matchMedia('(max-width:900px)').matches) {
      $('list').scrollLeft += b.getBoundingClientRect().left - $('list').getBoundingClientRect().left - 40;
    }
  });
  $('step-number').textContent = pad(selected);
  $('step-total').textContent = '/ ' + total;
  $('name').textContent = p.name;
  $('area').textContent = p.area + ' · ' + (copy.location ?? p.location);
  $('badge').textContent = t(status); $('badge').className = status;
  $('landmark').textContent = copy.landmark;
  if (rideHint && rideHint.dataset.step !== String(p.id)) {
    $('rideWalk').replaceChildren();
    const [place, directions] = GUIDE_LOCALE.rides[copy.ride];
    $('ridePlace').textContent = place;
    $('rideDirections').textContent = directions;
    rideHint.open = false;
    resetRideChoice();
    rideHint.dataset.step = p.id;
  }
  renderGuidance(p, copy);
  const gps = 'https://gta6gps.com/?p=pin-' + p.pin;
  $('gps').href = gps;
  const clipPoster = $('clipPoster');
  if (clipPoster) clipPoster.src = 'clips/posters/' + pad(p.id) + '.jpg';
  $('videoTime').textContent = Math.floor(p.clip.duration / 60) + ':' + pad(p.clip.duration % 60);
  const complete = $('complete');
  complete.className = status === 'done' ? 'undo' : '';
  complete.textContent = status === 'done' ? (selected === done ? t('undo',{n:selected}) : t('rewind',{n:selected})) : status === 'pending' ? t('return',{n:currentId()}) : selected === total ? t('finish') : t('continue');
  $('postcard-hint').hidden = !(status === 'active' && selected >= total - 1);
  renderCompletion();
  $('storage').hidden = !storageFailed;
  $('storage').textContent = storageFailed ? t('storage') : '';
  $('detailTab').setAttribute('aria-pressed',mode==='detail'); $('routeTab').setAttribute('aria-pressed',mode==='route');
  renderGallery(p);
  updateMap();
}
points.forEach(p => {
  const row = document.createElement('button');
  row.innerHTML = '<span class="num"></span><span class="rowname"></span><span class="rowtail" aria-hidden="true"></span>';
  row.children[0].textContent = pad(p.id); row.children[1].textContent = p.name;
  row.onclick = () => choose(p.id, true, 'list'); $('list').append(row);
});
$('complete').onclick = () => {
  const previous = selected;
  if (selected <= done) {
    if (selected < done && !confirm(t('confirm',{n:selected}))) return;
    updateProgress(selected - 1);
  } else if (awaitingArrival()) {
    arrival.returnValue = '';
    arrival.showModal();
    window.guideStats?.event('arrival-prompt');
  } else if (selected === done + 1) {
    updateProgress(selected);
  } else choose(currentId());
  if (selected !== previous) {
    const heading = $('name');
    heading.focus({preventScroll:true});
    if (heading.getBoundingClientRect().top < 0) heading.scrollIntoView({block:'start'});
  }
};
const arrival = $('arrival-dialog');
function awaitingArrival() {
  return selected === total && done === total - 1;
}
function renderCompletion(entry = 'return') {
  const eligible = done === total && selected === total;
  const showPostcard = eligible && location.hash === '#postcard';
  if (arrival.open && !awaitingArrival()) arrival.close('cancel');
  $('guide-content').hidden = showPostcard;
  $('open-card').hidden = !eligible;
  $('open-card').setAttribute('aria-expanded', String(showPostcard));
  setPostcardVisible(showPostcard, completedOn, entry);
}
function openPostcard(entry = 'return') {
  if (done !== total || selected !== total) return;
  history.pushState(null, '', location.pathname + location.search + '#postcard');
  renderCompletion(entry);
  $('souvenir-title').focus({preventScroll:true});
  $('souvenir').scrollIntoView({block:'start'});
}
arrival.addEventListener('close', () => {
  if (!awaitingArrival()) return;
  if (arrival.returnValue === 'confirm') {
    updateProgress(total);
    openPostcard('completion');
  } else {
    window.guideStats?.event('arrival-cancel');
  }
});
const postcardButton = $('open-card');
postcardButton.onclick = () => openPostcard();
if ('IntersectionObserver' in window) {
  const firstView = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.6) return;
    firstView.disconnect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    postcardButton.animate([
      {boxShadow:'0 0 0 0 color-mix(in srgb, var(--reward-pink) 62%, transparent)'},
      {boxShadow:'0 0 0 7px transparent'}
    ], {duration:1050, iterations:2, easing:'ease-out'});
  }, {threshold:0.6});
  firstView.observe(postcardButton);
}
$('return-to-guide').onclick = () => {
  history.pushState(null, '', location.pathname + location.search + '#checkpoint-' + total);
  choose(total);
  $('name').focus();
};
window.addEventListener('storage', e => {
  if (e.key !== key && e.key !== null) return;
  const wasCurrent = selected === currentId();
  done = readProgress();
  if (wasCurrent) choose(currentId()); else render();
});
$('sources').onclick = () => $('dialog').showModal();
$('mapCredit').onclick = () => {
  $('dialog').showModal();
  $('tileCredit').focus();
};
$('close').onclick = () => $('dialog').close();
// Use the browser's light dismiss when available. Older browsers also need
// to distinguish a tap on the backdrop from padding or a drag out of the card.
for (const modal of document.querySelectorAll('dialog')) {
  if ('closedBy' in modal) {
    modal.closedBy = 'any';
    continue;
  }
  function onBackdrop(event) {
    if (event.target !== modal) return false;
    const rect = modal.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX >= rect.right ||
      event.clientY < rect.top || event.clientY >= rect.bottom;
  }
  let startedOutside = false;
  modal.addEventListener('pointerdown', event => {
    startedOutside = event.isPrimary && event.button === 0 && onBackdrop(event);
  });
  modal.addEventListener('pointercancel', () => { startedOutside = false; });
  modal.addEventListener('click', event => {
    if (startedOutside && modal.getAttribute('closedby') !== 'none' && onBackdrop(event)) modal.close();
    startedOutside = false;
  });
}
function switchMode(next) {
  if (next !== mode) window.guideStats?.event('map-mode', {mode: next, checkpoint: selected});
  mode = next; resetView(); render();
  if (portraitPhone.matches) {
    const toolbar = document.querySelector('.map-views');
    const viewportHeight = window.visualViewport?.height || innerHeight;
    if (toolbar.getBoundingClientRect().top < 0 || map.getBoundingClientRect().bottom > viewportHeight) {
      toolbar.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
}
$('detailTab').onclick = () => switchMode('detail');
$('routeTab').onclick = () => switchMode('route');

const overview = QUEST.overview;
const portraitPhone = matchMedia('(max-width:680px) and (orientation:portrait)');
function detailHeight() { return portraitPhone.matches ? 1600 : 832; }
portraitPhone.addEventListener('change', () => { resetView(); updateMap(); });
let routeLayoutKey = '';
function position(p) {
  return [(p.x-overview.centerX)/overview.unitsPerPixel+overview.size/2,
          (overview.centerY-p.y)/overview.unitsPerPixel+overview.size/2];
}
function updateMap() {
  routeLayoutKey = '';
  const isRoute = mode === 'route', p = point();
  $('locator').hidden = isRoute;
  const [locatorX,locatorY] = position(p);
  $('locatorDot').style.left = locatorX/overview.size*100+'%';
  $('locatorDot').style.top = locatorY/overview.size*100+'%';
  const detailPhoto = portraitPhone.matches ? 'maps/portrait/' + pad(p.id) + '.webp' : p.photo;
  const file = isRoute ? overview.photo : detailPhoto;
  if ($('base').getAttribute('src') !== file) {
    $('mapError').hidden = true; $('base').src = file;
  }
  $('base').alt = isRoute ? t('routeAlt') : t('detailAlt',{name:p.name});
  $('coords').textContent = isRoute ? t('routeLabel') : '≈ X ' + p.x + '   Y ' + p.y;
  $('coords').title = isRoute ? t('routeHint') : t('units',{source:p.coordSource});
  const list = isRoute ? points : [p];
  $('connections').replaceChildren();
  if (isRoute) {
    const line = document.createElementNS('http://www.w3.org/2000/svg','polyline');
    line.setAttribute('points',points.map(q=>position(q).join(',')).join(' '));
    line.setAttribute('fill','none'); line.setAttribute('stroke','#9c335a'); line.setAttribute('stroke-width','2.3'); line.setAttribute('stroke-dasharray','6 4'); line.setAttribute('vector-effect','non-scaling-stroke');
    $('connections').append(line);
  }
  $('markers').replaceChildren(...list.map(q => {
    const marker = document.createElement(isRoute ? 'button' : 'span');
    const [x,y] = isRoute ? position(q) : [640,detailHeight()/2];
    marker.className = 'pin ' + stateOf(q.id) + (q.id===selected ? ' chosen' : '') + (isRoute ? '' : ' detailpin');
    marker.style.left = x+'px'; marker.style.top = y+'px';
    marker.textContent = pad(q.id);
    const mapName = q.mapName || q.name;
    if (isRoute) {
      marker.setAttribute('aria-label',t('openPoint',{n:q.id}) + ' · ' + mapName);
      marker.title = mapName;
      marker.onclick = () => {
        choose(q.id, true, 'map-pin');
        $('name').focus();
      };
    } else {
      const label = document.createElement('span'); label.className = 'pinlabel'; label.textContent = mapName; marker.append(label);
    }
    return marker;
  }));
  paint();
}
$('base').onerror = () => { $('mapError').hidden = false; };
$('base').onload = () => { $('mapError').hidden = true; };
function placeRouteLabels(w, h, cx, cy, scale) {
  const key = [w,h,scale].join('/');
  if (routeLayoutKey === key) return;
  routeLayoutKey = key;
  const pins = [...$('markers').children];
  const radius = pins[0].offsetWidth / 2;
  const spacing = radius * 2 + 5;
  const atFit = zoom === 1;
  const mapBox = map.getBoundingClientRect();
  const controls = [...map.querySelectorAll('.zoom, .north, .coord')].map(control => {
    const box = control.getBoundingClientRect();
    return {left:box.left-mapBox.left, right:box.right-mapBox.left, top:box.top-mapBox.top, bottom:box.bottom-mapBox.top};
  });
  const placed = [];
  const ties = [];
  const anchors = points.map(position);
  for (const [i, [x, y]] of anchors.entries()) {
    const originX = w / 2 + (x - cx) * scale;
    const originY = h / 2 + (y - cy) * scale;
    // Keep displacement in screen pixels so the callout shrinks back to its map point on zoom.
    function fits(px, py) {
      if (atFit && (px < radius+2 || px > w-radius-2 || py < radius+2 || py > h-radius-2)) return false;
      if (atFit && controls.some(box => px+radius > box.left && px-radius < box.right && py+radius > box.top && py-radius < box.bottom)) return false;
      return placed.every(label => Math.hypot(label.x-px, label.y-py) >= spacing);
    }
    let dx = 0, dy = 0;
    if (!fits(originX, originY)) {
      search: for (let distance = 6; distance < Math.max(w,h); distance += 6) {
        for (let direction = 0; direction < 16; direction++) {
          const angle = direction * Math.PI / 8;
          const testX = Math.cos(angle) * distance, testY = Math.sin(angle) * distance;
          if (fits(originX+testX,originY+testY)) {
            dx = testX; dy = testY; break search;
          }
        }
      }
    }
    placed.push({x:originX+dx, y:originY+dy});
    const labelX = x + dx / scale, labelY = y + dy / scale;
    pins[i].style.left = labelX+'px';
    pins[i].style.top = labelY+'px';
    if (dx || dy) ties.push('M'+x+' '+y+' L'+labelX+' '+labelY);
  }
  const svg = $('connections');
  let leaders = svg.querySelector('path');
  if (!leaders) {
    leaders = document.createElementNS(svg.namespaceURI,'path');
    leaders.setAttribute('stroke','#342a3d');
    leaders.setAttribute('stroke-width','2');
    leaders.setAttribute('stroke-linecap','round');
    leaders.setAttribute('vector-effect','non-scaling-stroke');
    svg.append(leaders);
  }
  leaders.setAttribute('d',ties.join(' '));
}
function paint() {
  const w = map.clientWidth, h = map.clientHeight;
  if (!w || !h) return;
  const route = mode === 'route';
  const sw = route ? overview.size : 1280, sh = route ? overview.size : detailHeight();
  let cx = sw/2, cy = sh/2, fit = Math.max(w/sw,h/sh);
  if (route) {
    const xy = points.map(position), xs = xy.map(p=>p[0]), ys = xy.map(p=>p[1]);
    const xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys);
    cx=(xmin+xmax)/2; cy=(ymin+ymax)/2;
    fit=Math.min((w-82)/(xmax-xmin),(h-56)/(ymax-ymin));
  }
  const scale = fit*zoom;
  if (route) placeRouteLabels(w,h,cx,cy,scale);
  const clamp = (v,limit) => Math.max(-limit,Math.min(limit,v));
  const boundX = route ? sw*scale/2 : Math.max(0,(sw*scale-w)/2);
  const boundY = route ? sh*scale/2 : Math.max(0,(sh*scale-h)/2);
  panX=clamp(panX,boundX); panY=clamp(panY,boundY);
  Object.assign($('scene').style,{width:sw+'px',height:sh+'px',transform:'translate('+(w/2-cx*scale+panX)+'px,'+(h/2-cy*scale+panY)+'px) scale('+scale+')'});
  $('scene').style.setProperty('--inv',1/scale);
  map.toggleAttribute('data-page-scroll', portraitPhone.matches && !route && zoom === 1);
  const pin = !route && portraitPhone.matches && $('markers').firstElementChild;
  if (pin) {
    const label = pin.querySelector('.pinlabel');
    const centerY = h/2 + panY, centerX = w/2 + panX;
    pin.classList.toggle('label-below', centerY < pin.offsetHeight/2 + label.offsetHeight + 13);
    const half = label.offsetWidth/2 + 5;
    const shift = centerX >= 0 && centerX <= w
      ? Math.min(w-half, Math.max(half, centerX)) - centerX : 0;
    label.style.setProperty('--label-shift', shift + 'px');
  }
  $('plus').disabled=zoom>=8; $('minus').disabled=zoom<=1;
}
function changeZoom(factor) {
  const next = Math.min(8,Math.max(1,zoom*factor));
  panX *= next/zoom; panY *= next/zoom; zoom=next;
  if (next === 1) resetView();
  paint();
}
$('plus').onclick=()=>changeZoom(1.5); $('minus').onclick=()=>changeZoom(1/1.5);
$('fit').onclick=()=>{resetView();paint();};
map.addEventListener('wheel', e=>{e.preventDefault();changeZoom(e.deltaY<0?1.18:1/1.18);},{passive:false});
let drag=null;
map.onpointerdown=e=>{
  if (e.button!==0 || e.target.closest('button,a')) return;
  if (e.pointerType === 'touch' && map.hasAttribute('data-page-scroll')) return;
  map.setPointerCapture(e.pointerId); drag=[e.clientX,e.clientY]; map.classList.add('drag');
};
map.onpointermove=e=>{
  if (!drag) return;
  panX+=e.clientX-drag[0]; panY+=e.clientY-drag[1]; drag=[e.clientX,e.clientY]; paint();
};
map.onlostpointercapture=()=>{drag=null;map.classList.remove('drag');};
$('locator').onclick = () => switchMode('route');
let galleryPoint = 0;
let galleryLanguage;
let shotIndex = 0;
// A guide map and an entrance photo can replace only those two types of view.
function backupShot(p, index) {
  if (index === 0) return {src:p.photo, caption:{label:$('viewer').dataset.mapLabel}};
  if (index === 1 && p.id < total) {
    const caption = p.id === 1 ? {label:$('viewer').dataset.towerEntrance} : photoCaption(p.views[index]);
    return {src:'maps/entrances/' + pad(p.id) + '.webp', caption};
  }
  return null;
}
function loadShot(img, p, index, onBackup, onVideo) {
  const view = p.views[index];
  const backup = backupShot(p, index);
  img.onerror = () => {
    if (backup && img.getAttribute('src') !== backup.src) {
      img.onerror = onVideo;
      onBackup(backup.caption);
      img.src = backup.src;
    } else {
      onVideo();
    }
  };
  img.src = view.url;
}
function galleryVideo(p, index, trigger) {
  openVideo(index === 0 ? 0 : index === 1 ? p.clip.arrival : p.clip.action, trigger);
}
function renderGallery(p) {
  if (galleryPoint === p.id && galleryLanguage === language) return;
  galleryLanguage = language;
  if ($('viewer').open) $('viewer').close();
  if (galleryPoint !== p.id) document.querySelector('.landnotes').open = false;
  galleryPoint = p.id;
  $('towerCredit').hidden = p.id !== 1;
  $('pictures').replaceChildren(...p.views.slice(1).map((view,i) => {
    const card = document.createElement('button');
    card.className = 'shot';
    const frame = document.createElement('span');
    frame.className = 'ink-frame shot-frame';
    const img = document.createElement('img');
    img.className = 'ink-image';
    img.loading = 'lazy';
    img.alt = '';
    img.addEventListener('load', () => {
      frame.style.setProperty('--shot-source', 'url("' + img.currentSrc + '")');
    });
    const label = document.createElement('b');
    writePhotoCaption(label, photoCaption(view));
    loadShot(img, p, i+1, caption => writePhotoCaption(label, caption), () => {
      const offer = document.createElement('span');
      offer.className = 'badPhoto';
      offer.textContent = $('video').querySelector('span').textContent;
      frame.replaceWith(offer);
      card.onclick = () => galleryVideo(p, i+1, card);
    });
    frame.append(img);
    card.append(frame,label);
    card.onclick = () => { showShot(i+1); $('viewer').showModal(); };
    return card;
  }));
}
$('fallback').onclick = $('gameMap').onclick = () => { showShot(0); $('viewer').showModal(); };
function showShot(i) {
  window.guideStats?.event('photo-view', {checkpoint: selected, image: i + 1});
  const p = point();
  shotIndex = i;
  const view = p.views[i];
  const caption = photoCaption(view);
  writePhotoCaption($('viewTitle'), caption, p.name + ' — ');
  const frame = $('viewer').querySelector('.viewer-frame');
  const offer = $('viewClip');
  const mapCredit = $('viewMapCredit');
  frame.hidden = false;
  delete frame.dataset.mapPin;
  offer.hidden = mapCredit.hidden = true;
  const img = $('largeShot').cloneNode(false);
  img.removeAttribute('src');
  $('largeShot').replaceWith(img);
  const markName = caption.mark === '•' ? GUIDE_LOCALE.messages.dotMark : caption.mark;
  img.alt = [p.name, caption.label, markName].filter(Boolean).join(', ');
  loadShot(img, p, i, replacement => {
    if (!img.isConnected) return;
    writePhotoCaption($('viewTitle'), replacement, p.name + ' — ');
    img.alt = $('viewTitle').textContent;
    if (i === 0) {
      frame.dataset.mapPin = pad(p.id);
      mapCredit.hidden = false;
    }
  }, () => {
    if (!img.isConnected) return;
    writePhotoCaption($('viewTitle'), caption, p.name + ' — ');
    frame.hidden = true;
    mapCredit.hidden = true;
    offer.hidden = false;
    offer.onclick = () => galleryVideo(p, i, offer);
  });
  $('backShot').disabled = i === 0;
  $('nextShot').disabled = i === p.views.length-1;
}
$('backShot').onclick = () => showShot(shotIndex-1);
$('nextShot').onclick = () => showShot(shotIndex+1);
$('viewClose').onclick = () => $('viewer').close();
$('viewer').onkeydown = e => {
  if (e.key === 'ArrowLeft' && shotIndex > 0) {e.preventDefault();showShot(shotIndex-1);}
  if (e.key === 'ArrowRight' && shotIndex < point().views.length-1) {e.preventDefault();showShot(shotIndex+1);}
};
new ResizeObserver(paint).observe(map);
$('language').value = language;
let expandLandmarks = false;
let restoredPoint = null;
try {
  const restored = JSON.parse(sessionStorage.getItem(viewKey));
  sessionStorage.removeItem(viewKey);
  if (restored?.target === language && Number.isInteger(restored.selected) &&
      restored.selected >= 1 && restored.selected <= total) {
    selected = restored.selected;
    restoredPoint = selected;
    mode = restored.mode === 'route' ? 'route' : 'detail';
    zoom = Math.max(1, Math.min(8, Number(restored.zoom) || 1));
    panX = Number(restored.panX) || 0;
    panY = Number(restored.panY) || 0;
    expandLandmarks = restored.landmarks === true;
  }
} catch { /* Use the current checkpoint on a fresh visit. */ }
function checkpointFromLink() {
  const match = /^#checkpoint-(\d+)(?:-helicopter)?$/.exec(location.hash);
  const number = match ? Number(match[1]) : 0;
  return number >= 1 && number <= total ? number : null;
}
const welcome = $('welcome');
const welcomeKey = 'vice-city-portal.welcome.v1';
const introCard = $('introContent')?.content.firstElementChild;
const rulesCard = welcome.firstElementChild;
function showWelcome(rules = false) {
  if (introCard) {
    welcome.replaceChildren(rules ? rulesCard : introCard);
    $('guideSheet').media = rules ? 'all' : 'not all';
    $('inviteSheet').media = rules ? 'not all' : 'all';
    welcome.scrollTop = 0;
  }
  welcome.setAttribute('closedby', rules ? 'any' : 'none');
  welcome.showModal();
  window.guideStats?.event('guide-intro-open', {card:rules ? 'rules' : 'welcome'});
  $('welcomeTitle').focus({preventScroll:true});
}
for (const trigger of [$('welcomeGuide'), $('welcomeAgain')]) {
  trigger.hidden = false;
  trigger.onclick = () => {
    trigger.focus({preventScroll:true});
    showWelcome(true);
  };
}
welcome.addEventListener('cancel', event => {
  if (welcome.getAttribute('closedby') === 'none') event.preventDefault();
});
welcome.addEventListener('click', event => {
  if (event.target.closest('#welcomeClose')) { welcome.close(); return; }
  if (!event.target.closest('#welcomeStart')) return;
  if (introCard && welcome.firstElementChild === rulesCard) { welcome.close(); return; }
  choose(1, true, 'welcome');
  $('name').focus({preventScroll:true});
  $('map').scrollIntoView({block:'center'});
});
function openWelcomeLink() {
  const rules = location.hash === '#rules';
  if (!rules && location.hash !== '#welcome') return false;
  history.replaceState(null, '', location.pathname + location.search + '#checkpoint-' + selected);
  showWelcome(rules);
  if (rules) return true;
  try { localStorage.setItem(welcomeKey, 'seen'); } catch { /* Storage is optional. */ }
  return true;
}
welcome.addEventListener('close', () => {
  if (introCard && !welcome.open) {
    $('guideSheet').media = 'all';
    $('inviteSheet').media = 'not all';
  }
  if (document.activeElement === document.body) $('name').focus({preventScroll:true});
});
const linkedPoint = checkpointFromLink();
if (!openWelcomeLink() && !location.hash && selected === 1 && done === 0) {
  try {
    if (!localStorage.getItem(welcomeKey) && !localStorage.getItem(key)) {
      showWelcome();
      localStorage.setItem(welcomeKey, 'seen');
    }
  } catch { showWelcome(); }
}
if (!location.hash && done === total && selected === total && restoredPoint === null) {
  history.replaceState(null, '', location.pathname + location.search + '#postcard');
}
function syncPostcardRoute() {
  selected = currentId();
  if (done !== total) history.replaceState(null, '', location.pathname + location.search + '#checkpoint-' + selected);
}
if (location.hash === '#postcard') syncPostcardRoute();
if (linkedPoint) {
  selected = linkedPoint;
  if (linkedPoint !== restoredPoint) mode = 'detail';
}
function openLinkedRideHint() {
  if (!rideHint || !checkpointFromLink() || !location.hash.endsWith('-helicopter')) return;
  document.querySelector('.landnotes').open = true;
  rideHint.open = false;
  const trigger = rideHint.querySelector('summary');
  trigger.focus({preventScroll:true});
  trigger.scrollIntoView({block:'center'});
}
window.addEventListener('hashchange', () => {
  if (arrival.open) arrival.close('cancel');
  if (openWelcomeLink()) { renderCompletion(); return; }
  const id = checkpointFromLink();
  if (id) {
    choose(id, true, 'link');
    openLinkedRideHint();
  } else {
    if (location.hash === '#postcard') syncPostcardRoute();
    render();
  }
});
render();
document.querySelector('.landnotes').open = expandLandmarks;
openLinkedRideHint();

const stopOverview = $('stopOverview');
const overviewTrigger = $('allStops');
const fullGuide = document.querySelector('details.walkthrough');
if (stopOverview && overviewTrigger && fullGuide) {
  const overviewBody = $('stopOverviewBody');
  for (const child of Array.from(fullGuide.children)) {
    if (child.tagName !== 'SUMMARY') overviewBody.append(child);
  }
  fullGuide.remove();
  const links = Array.from(overviewBody.querySelectorAll('li h3 a'));
  const directions = overviewBody.querySelectorAll('p');
  const detailToggle = $('overviewDetails');
  function showDirections(show) {
    for (const paragraph of directions) paragraph.hidden = !show;
  }
  detailToggle.onchange = () => showDirections(detailToggle.checked);
  overviewTrigger.hidden = false;
  overviewTrigger.onclick = () => {
    detailToggle.checked = false;
    showDirections(false);
    links.forEach((link, index) => {
      if (index + 1 === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    stopOverview.showModal();
    stopOverview.scrollTop = 0;
    $('stopOverviewTitle').focus({preventScroll:true});
  };
  $('stopOverviewClose').onclick = () => stopOverview.close();
  overviewBody.addEventListener('click', event => {
    const link = event.target.closest('a');
    const index = links.indexOf(link);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    stopOverview.close();
    choose(index + 1, true, 'overview');
    $('name').focus({preventScroll:true});
    $('name').scrollIntoView({block:'start'});
  });
}
