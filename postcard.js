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
  const guideURL = document.querySelector('link[rel="canonical"]').href;
  const formats = panel.querySelectorAll('input[name="card-format"]');
  const socialOptions = document.getElementById('social-options');
  const networkDetails = document.getElementById('network-details');
  const networkHelp = document.getElementById('network-help');
  const networkOpen = document.getElementById('network-open');
  const networkLink = document.getElementById('network-link');
  const networkDownload = document.getElementById('network-download');
  const deviceShare = document.getElementById('native-share');
  const networks = {
    instagram: 'https://www.instagram.com/',
    tiktok: 'https://www.tiktok.com/',
    facebook: 'https://www.facebook.com/',
    x: 'https://x.com/compose/post'
  };
  const images = new Map();
  let selected = matchMedia('(max-width: 600px)').matches ? 'portrait' : 'landscape';
  let displayedDate;
  let revision = 0;
  let imageURL;
  let file;
  let pendingOpen;
  // This deferred script loads before app.js and telemetry.js on every guide.
  const guideReady = new Promise(resolve => {
    document.addEventListener('DOMContentLoaded', resolve, {once:true});
  });

  function record(name, properties) {
    guideReady.then(() => window.guideStats?.event(name, properties));
  }

  function loadImage(path) {
    if (!images.has(path)) {
      const image = new Image();
      image.src = 'postcards/' + path + '?v=7';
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

  // Clear paper beneath the printed stamp, to the right of the date seal.
  const signatureAreas = {
    landscape: {left:1338, top:907, width:204, height:75},
    portrait: {left:824, top:1223, width:211, height:108}
  };

  function signatureLines(ctx, letters, width) {
    const lines = [];
    let line = '';
    for (const letter of letters) {
      if (line && ctx.measureText(line + letter).width > width) {
        const space = line.lastIndexOf(' ');
        const split = space > 0 ? space : line.length;
        lines.push(line.slice(0, split));
        line = line.slice(split).trimStart();
      }
      line += letter;
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  function sign(ctx, name) {
    const area = signatureAreas[selected];
    const letters = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(name), part => part.segment)
      : Array.from(name);
    ctx.direction = getComputedStyle(pen).direction;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#412a39';
    for (let size = 48; size >= 8; size--) {
      ctx.font = '650 ' + size + 'px CardPen, system-ui, sans-serif';
      const lines = signatureLines(ctx, letters, area.width - 6);
      if (lines.length > 1 && size > 35) continue;
      const metrics = lines.map(line => ctx.measureText(line));
      const ascent = Math.max(...metrics.map(m => m.actualBoundingBoxAscent));
      const descent = Math.max(...metrics.map(m => m.actualBoundingBoxDescent));
      const leading = Math.max(size * 1.04, ascent + descent + 2);
      const height = ascent + descent + leading * (lines.length - 1);
      if (height > area.height) continue;
      const x = area.left + area.width / 2;
      const baseline = area.top + (area.height - height) / 2 + ascent;
      lines.forEach((line, i) => ctx.fillText(line, x, baseline + i * leading, area.width));
      return;
    }
  }

  function clearDownload() {
    save.hidden = share.hidden = true;
    save.removeAttribute('href');
    networkDownload.removeAttribute('href');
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
        name && document.fonts.load('650 40px CardPen', name).catch(() => undefined)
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
      networkDownload.href = imageURL;
      networkDownload.download = save.download;
      save.hidden = false;
      file = new File([result], save.download, {type:'image/png'});
      share.hidden = false;
      deviceShare.hidden = !(navigator.share && navigator.canShare?.({files:[file]}));
      status.replaceChildren();
      if (pendingOpen) {
        record('postcard-open', {format:selected, entry:pendingOpen, native_share:!deviceShare.hidden});
        pendingOpen = null;
      }
    } catch {
      if (version === revision) status.textContent = panel.dataset.loadError;
    }
  }

  for (const choice of formats) {
    choice.checked = choice.value === selected;
    choice.onchange = () => {
      selected = choice.value;
      record('postcard-format', {format:selected});
      draw();
    };
  }
  pen.addEventListener('input', draw);

  for (const link of [save, networkDownload]) {
    link.addEventListener('click', event => {
      if (event.isTrusted && file && link.hasAttribute('href')) {
        record('postcard-save-attempt', {format:selected, source:link === save ? 'card' : 'share-menu'});
      }
    });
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
  function showSocialOptions(open) {
    socialOptions.hidden = !open;
    share.setAttribute('aria-expanded', String(open));
    if (!open) {
      networkDetails.hidden = true;
      for (const button of socialOptions.querySelectorAll('[data-network]')) {
        button.setAttribute('aria-pressed', 'false');
      }
    }
  }
  share.onclick = () => {
    const opening = socialOptions.hidden;
    showSocialOptions(opening);
    if (opening) record('postcard-share-menu', {format:selected});
  };
  socialOptions.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      showSocialOptions(false);
      share.focus();
    }
  });
  for (const button of socialOptions.querySelectorAll('[data-network]')) {
    button.onclick = () => {
      const key = button.dataset.network;
      const name = button.textContent;
      record('postcard-network-select', {format:selected, network:key});
      for (const choice of socialOptions.querySelectorAll('[data-network]')) {
        choice.setAttribute('aria-pressed', String(choice === button));
      }
      networkDetails.hidden = false;
      networkHelp.textContent = key === 'tiktok' ? socialOptions.dataset.tiktok
        : socialOptions.dataset.photo.replace('{network}', name);
      networkDetails.dataset.network = key;
      networkOpen.href = networks[key];
      networkOpen.textContent = socialOptions.dataset.open.replace('{network}', name);
      networkLink.hidden = key !== 'facebook' && key !== 'x';
      if (networkLink.hidden) networkLink.removeAttribute('href');
      else {
        const intent = new URL(key === 'facebook' ? 'https://www.facebook.com/sharer/sharer.php' : 'https://x.com/intent/post');
        intent.searchParams.set(key === 'facebook' ? 'u' : 'url', guideURL);
        networkLink.href = intent.href;
      }
    };
  }
  for (const link of [networkOpen, networkLink]) {
    link.addEventListener('click', () => {
      record('postcard-network-out', {
        format:selected, network:networkDetails.dataset.network,
        action:link === networkOpen ? 'open-site' : 'share-guide-link'
      });
    });
  }
  deviceShare.onclick = async () => {
    if (!file) return;
    const format = selected;
    record('postcard-share-attempt', {format});
    try {
      await navigator.share({files:[file],title:greeting});
      record('postcard-share-handoff', {format});
    } catch (error) {
      record(error.name === 'AbortError' ? 'postcard-share-cancel' : 'postcard-share-error', {format});
      if (error.name !== 'AbortError') {
        deviceShare.hidden = true;
        socialOptions.querySelector('[data-network]').focus();
      }
    }
  };

  return (visible, completedAt, entry) => {
    if (visible === !panel.hidden && (!visible || displayedDate === completedAt)) return;
    if (visible && panel.hidden) pendingOpen = entry;
    if (!visible) pendingOpen = null;
    displayedDate = completedAt;
    panel.hidden = !visible;
    if (!visible) showSocialOptions(false);
    status.replaceChildren();
    draw();
  };
})();
