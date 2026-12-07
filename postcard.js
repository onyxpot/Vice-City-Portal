'use strict';

const setPostcardVisible = (() => {
  const panel = document.getElementById('souvenir');
  const canvas = panel.querySelector('canvas');
  const pen = document.getElementById('card-signature');
  const save = document.getElementById('save-card');
  const share = document.getElementById('share-card');
  const copy = document.getElementById('copy-guide');
  const status = document.getElementById('share-status');
  const greeting = panel.dataset.greeting;
  const guideURL = new URL(location.pathname, location.origin).href;
  const formats = panel.querySelectorAll('input[name="card-format"]');
  const images = new Map();
  let selected = matchMedia('(max-width: 600px)').matches ? 'portrait' : 'landscape';
  let displayedDate;
  let revision = 0;
  let imageURL;
  let file;

  function loadImage(path) {
    if (!images.has(path)) {
      const image = new Image();
      image.src = 'postcards/' + path + '?v=4';
      images.set(path, image.decode().then(() => image).catch(error => {
        images.delete(path);
        throw error;
      }));
    }
    return images.get(path);
  }

  // Centres and radii on the two printed masters, in native image pixels.
  const seals = {landscape: [1268.5, 924, 56], portrait: [745, 1258, 65]};
  const stampAlphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  function printLine(ctx, type, text, y, letterWidth) {
    const cell = type.width / stampAlphabet.length;
    const height = letterWidth * type.height / cell;
    for (let i = 0; i < text.length; i++) {
      const glyph = stampAlphabet.indexOf(text[i]);
      if (glyph < 0) continue;
      ctx.drawImage(type, glyph * cell, 0, cell, type.height,
        (i - text.length / 2) * letterWidth, y - height / 2, letterWidth, height);
    }
  }

  function printPostmark(ctx, type) {
    const [x, y, radius] = seals[selected];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-8 * Math.PI / 180);
    if (displayedDate) {
      const [year, month, day] = displayedDate.split('-');
      printLine(ctx, type, day + ' ' + months[Number(month) - 1], -radius * .13, radius * .258);
      printLine(ctx, type, year, radius * .22, radius * .213);
    } else {
      // Older completed guides can lack a recorded date.
      printLine(ctx, type, 'MALIBU', 0, radius * .245);
    }
    ctx.restore();
  }

  function sign(ctx, name) {
    const w = canvas.width, h = canvas.height;
    const size = Math.min(w * .052, h * .038);
    ctx.font = '400 ' + size + 'px CardPen, cursive';
    const scale = Math.min(1, w * .47 / ctx.measureText(name).width);
    ctx.font = '400 ' + size * scale + 'px CardPen, cursive';
    ctx.direction = getComputedStyle(pen).direction;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#59454b';
    ctx.fillText(name, w * .052, h * .975);
  }

  function clearDownload() {
    save.hidden = share.hidden = true;
    save.removeAttribute('href');
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = file = undefined;
  }

  async function draw() {
    const version = ++revision;
    clearDownload();
    if (panel.hidden) return;
    const name = pen.value.trim();
    try {
      const [image, type] = await Promise.all([
        loadImage('malibu-' + selected + '.png'), loadImage('postmark-type.png'),
        name && document.fonts.load('400 40px CardPen', name).catch(() => undefined)
      ]);
      if (version !== revision) return;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      printPostmark(ctx, type);
      if (name) sign(ctx, name);
      const result = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (version !== revision) return;
      if (!result) throw new Error('PNG export failed');
      save.download = ['Vice-City-Portal', displayedDate,
        canvas.width + 'x' + canvas.height].filter(Boolean).join('-') + '.png';
      imageURL = URL.createObjectURL(result);
      save.href = imageURL;
      save.hidden = false;
      file = new File([result], save.download, {type:'image/png'});
      share.hidden = !(navigator.share && navigator.canShare?.({files:[file]}));
      status.replaceChildren();
    } catch {
      if (version === revision) status.textContent = panel.dataset.loadError;
    }
  }

  for (const choice of formats) {
    choice.checked = choice.value === selected;
    choice.onchange = () => {
      selected = choice.value;
      draw();
    };
  }
  pen.addEventListener('input', draw);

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
    displayedDate = completedAt;
    panel.hidden = !visible;
    status.replaceChildren();
    draw();
  };
})();
