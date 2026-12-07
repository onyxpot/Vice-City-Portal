'use strict';

const setPostcardVisible = (() => {
  const panel = document.getElementById('souvenir');
  const canvas = panel.querySelector('canvas');
  const save = document.getElementById('save-card');
  const share = document.getElementById('share-card');
  const copy = document.getElementById('copy-guide');
  const status = document.getElementById('share-status');
  const greeting = panel.dataset.greeting;
  const guideURL = new URL(location.pathname, location.origin).href;
  const formatChoices = panel.querySelectorAll('input[name="card-format"]');
  let portrait = window.matchMedia('(max-width: 600px)').matches;
  for (const choice of formatChoices) {
    choice.checked = choice.value === (portrait ? 'portrait' : 'landscape');
    choice.onchange = () => {
      portrait = choice.value === 'portrait';
      update(true, displayedDate);
    };
  }
  let revision = 0;
  let displayedDate;
  let file;
  let imageURL;

  function postmark(ctx, completedAt, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(-0.09);
    ctx.strokeStyle = ctx.fillStyle = '#80475b';
    ctx.lineWidth = 2;
    for (const radius of [79, 72]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Cancellation lines meet the outer rim and taper out at the paper edge.
    for (const offset of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(81, offset);
      ctx.bezierCurveTo(104, offset - 14, 126, offset + 13, 146, offset);
      ctx.quadraticCurveTo(155, offset - 5, 164, offset - 3);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px ui-monospace, monospace';
    ctx.fillText('REACTOR 2', 0, -28);
    ctx.font = 'bold 42px ui-monospace, monospace';
    ctx.fillText('14/14', 0, 12);
    ctx.fillRect(-39, 21, 78, 1.5);
    ctx.font = '16px ui-monospace, monospace';
    const date = completedAt ? new Date(completedAt) : null;
    const label = date && Number.isFinite(date.getTime())
      ? new Intl.DateTimeFormat(document.documentElement.lang, {year:'numeric', month:'2-digit', day:'2-digit'}).format(date)
      : 'VICE CITY';
    ctx.fillText(label, 0, 42, 119);
    ctx.restore();
  }

  function renderLogo(ctx, signature, portal, x, y, width) {
    if (signature && portal) {
      ctx.drawImage(signature, x, y, width, width * 290 / 545.17);
      ctx.drawImage(portal, x + width * .36, y + width * .34,
        width * .54, width * .54 * 292 / 969);
    } else {
      ctx.font = 'italic bold ' + Math.round(width / 7) + 'px Georgia, serif';
      ctx.fillStyle = '#fff3ec';
      ctx.fillText('Vice City Portal', x, y + width * .45);
    }
  }

  function drawPortrait([scene, signature, portal], completedAt) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f6eddb';
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.save();
    // The angled edge follows the mosaic frames used throughout the quest.
    ctx.beginPath();
    ctx.moveTo(24, 24);
    ctx.lineTo(1056, 24);
    ctx.lineTo(1056, 1260);
    ctx.lineTo(24, 1370);
    ctx.closePath();
    ctx.clip();
    const dusk = ctx.createLinearGradient(0, 24, 0, 1370);
    dusk.addColorStop(0, '#142d40');
    dusk.addColorStop(.65, '#bd7d81');
    dusk.addColorStop(1, '#292136');
    ctx.fillStyle = dusk;
    ctx.fillRect(24, 24, 1032, 1346);
    if (scene) {
      const crop = scene.naturalHeight * 1032 / 1346;
      ctx.drawImage(scene, (scene.naturalWidth - crop) * .075, 0,
        crop, scene.naturalHeight, 24, 24, 1032, 1346);
    }
    const ink = ctx.createLinearGradient(0, 660, 0, 1360);
    ink.addColorStop(0, '#27172800');
    ink.addColorStop(1, '#2115279c');
    ctx.fillStyle = ink;
    ctx.fillRect(24, 660, 1032, 710);
    renderLogo(ctx, signature, portal, 73, 775, 778);
    ctx.restore();

    ctx.fillStyle = '#3e2535';
    ctx.font = 'italic bold 75px Georgia, serif';
    const scale = Math.min(1, 900 / ctx.measureText(greeting).width);
    ctx.font = 'italic bold ' + Math.floor(75 * scale) + 'px Georgia, serif';
    ctx.fillText(greeting, 68, 1510);
    ctx.strokeStyle = '#b89e90';
    ctx.setLineDash([6, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 1580);
    ctx.lineTo(1056, 1580);
    ctx.stroke();
    ctx.setLineDash([]);
    // Fourteen stops on the tear-off section, like the player's progress meter.
    const left = 73, right = 659, y = 1728;
    ctx.fillStyle = '#ad6176';
    ctx.fillRect(left, y - 2, right - left, 4);
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(left + i * (right - left) / 13, y, i === 0 || i === 13 ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '31px ui-monospace, monospace';
    ctx.fillStyle = '#564651';
    ctx.fillText('Badger Tower', left, 1689);
    ctx.textAlign = 'right';
    ctx.fillText('Reactor 2', right, 1793);
    ctx.textAlign = 'left';
    postmark(ctx, completedAt, 870, 1733, 1.16);
  }

  function drawLandscape([scene, signature, portal], completedAt) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f6eddb';
    ctx.fillRect(0, 0, 1200, 760);
    const x = 20, y = 20, width = 1160, height = 532;
    const dusk = ctx.createLinearGradient(0, y, 0, y + height);
    dusk.addColorStop(0, '#162f42');
    dusk.addColorStop(.7, '#aa7375');
    dusk.addColorStop(1, '#3a3346');
    ctx.fillStyle = dusk;
    ctx.fillRect(x, y, width, height);
    if (scene) {
      const cropHeight = scene.naturalWidth * height / width;
      ctx.drawImage(scene, 0, (scene.naturalHeight - cropHeight) * .55,
        scene.naturalWidth, cropHeight, x, y, width, height);
    }
    // Keep the horizon and the distant city lights visible beside the lettering.
    const shade = ctx.createLinearGradient(x, 0, 650, 0);
    shade.addColorStop(0, '#1d132544');
    shade.addColorStop(1, '#1d132500');
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, width, height);

    renderLogo(ctx, signature, portal, 61, 280, 434);
    ctx.fillStyle = '#3e2535';
    ctx.font = 'italic bold 62px Georgia, serif';
    const available = 820;
    const measured = ctx.measureText(greeting).width;
    if (measured > available) ctx.font = 'italic bold ' + Math.floor(62 * available / measured) + 'px Georgia, serif';
    ctx.fillText(greeting, 54, 645);

    ctx.font = '28px ui-monospace, monospace';
    ctx.fillStyle = '#564651';
    ctx.fillText('Badger Tower', 57, 704);
    const start = 57 + ctx.measureText('Badger Tower').width + 23;
    ctx.fillStyle = '#aa586a';
    ctx.fillRect(start, 693, 67, 2);
    for (const end of [start, start + 67]) {
      ctx.beginPath();
      ctx.arc(end, 694, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#564651';
    ctx.fillText('Reactor 2', start + 90, 704);
    postmark(ctx, completedAt, 1002, 650);
  }

  async function loadImage(path) {
    const image = new Image();
    image.src = new URL(path, document.baseURI).href;
    try {
      await image.decode();
      return image;
    } catch {
      return null;
    }
  }

  let artwork;
  function paint(images, completedAt) {
    canvas.width = portrait ? 1080 : 1200;
    canvas.height = portrait ? 1920 : 760;
    if (portrait) drawPortrait(images, completedAt);
    else drawLandscape(images, completedAt);
  }

  async function prepare(completedAt, version) {
    artwork ??= Promise.all([
      loadImage('coastal-dusk.webp'),
      loadImage('maps/vice-city-signature.svg'),
      loadImage('maps/portal-wordmark.png')
    ]);
    const images = await artwork;
    if (version !== revision) return;
    paint(images, completedAt);
    canvas.toBlob(blob => {
      if (!blob || version !== revision) return;
      imageURL = URL.createObjectURL(blob);
      save.href = imageURL;
      save.hidden = false;
      file = new File([blob], save.download, {type:blob.type});
      share.hidden = !(navigator.share && navigator.canShare?.({files:[file]}));
    }, 'image/png');
  }

  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(guideURL);
      status.textContent = panel.dataset.copied;
    } catch {
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = guideURL;
      input.setAttribute('aria-label',copy.textContent);
      status.replaceChildren(input);
      input.focus(); input.select();
    }
  };
  share.onclick = async () => {
    if (!file) return;
    try {
      await navigator.share({files:[file],title:greeting,text:panel.dataset.message + ' ' + guideURL});
    } catch (error) {
      if (error.name !== 'AbortError') { share.hidden = true; save.focus(); }
    }
  };

  function update(visible, completedAt) {
    revision++;
    displayedDate = completedAt;
    panel.hidden = !visible;
    status.replaceChildren();
    file = undefined;
    save.hidden = share.hidden = true;
    save.removeAttribute('href');
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = undefined;
    if (visible) {
      save.download = portrait ? 'Vice-City-Portal-1080x1920.png' : 'Vice-City-Portal.png';
      paint([], completedAt);
      prepare(completedAt, revision);
    }
  }

  return (visible, completedAt) => {
    if (visible !== !panel.hidden || (visible && displayedDate !== completedAt)) update(visible, completedAt);
  };
})();
