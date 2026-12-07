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
  let revision = 0;
  let displayedDate;
  let file;
  let imageURL;

  function postmark(ctx, completedAt) {
    ctx.save();
    ctx.translate(1002, 650);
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

  function draw([scene, signature, portal], completedAt) {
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

    if (signature && portal) {
      const logoX = 61, logoY = 280, logoWidth = 434;
      ctx.drawImage(signature, logoX, logoY, logoWidth, logoWidth * 290 / 545.17);
      ctx.drawImage(portal, logoX + logoWidth * .36, logoY + logoWidth * .34,
        logoWidth * .54, logoWidth * .54 * 292 / 969);
    } else {
      ctx.font = 'italic bold 62px Georgia, serif';
      ctx.fillStyle = '#fff3ec';
      ctx.fillText('Vice City Portal', 62, 475);
    }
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
    postmark(ctx, completedAt);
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

  async function prepare(completedAt, version) {
    const images = await Promise.all([
      loadImage('coastal-dusk.webp'),
      loadImage('maps/vice-city-signature.svg'),
      loadImage('maps/portal-wordmark.png')
    ]);
    if (version !== revision) return;
    draw(images, completedAt);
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

  return (visible, completedAt) => {
    if (visible === !panel.hidden && (!visible || displayedDate === completedAt)) return;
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
      draw([], completedAt);
      prepare(completedAt, revision);
    }
  };
})();
