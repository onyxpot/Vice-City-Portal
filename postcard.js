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
  const choices = panel.querySelectorAll('input[name="card-format"]');
  const images = new Map();
  let selected = matchMedia('(max-width: 600px)').matches ? 'portrait' : 'landscape';
  let displayedDate;
  let revision = 0;
  let imageURL;
  let file;

  function artwork(format) {
    if (!images.has(format)) {
      const loaded = fetch('postcards/malibu-' + format + '.png?v=3').then(async response => {
        if (!response.ok) throw new Error('Missing postcard');
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        try {
          const image = new Image();
          image.src = url;
          await image.decode();
          return {image, blob};
        } finally {
          URL.revokeObjectURL(url);
        }
      }).catch(error => {
        images.delete(format);
        throw error;
      });
      images.set(format, loaded);
    }
    return images.get(format);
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
      const [{image, blob}] = await Promise.all([
        artwork(selected),
        name && document.fonts.load('400 40px CardPen', name).catch(() => undefined)
      ]);
      if (version !== revision) return;
      const w = image.naturalWidth, h = image.naturalHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      let result = blob;
      if (name) {
        const size = Math.min(w * .052, h * .038);
        ctx.font = '400 ' + size + 'px CardPen, cursive';
        const scale = Math.min(1, w * .47 / ctx.measureText(name).width);
        ctx.font = '400 ' + (size * scale) + 'px CardPen, cursive';
        ctx.direction = getComputedStyle(pen).direction;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#59454b';
        ctx.fillText(name, w * .052, h * .975);
        result = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      }
      if (version !== revision) return;
      if (!result) throw new Error('PNG export failed');
      const date = new Date(displayedDate);
      const dated = displayedDate && Number.isFinite(date.getTime())
        ? '-' + [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
        : '';
      save.download = 'Vice-City-Portal' + dated + '-' + w + 'x' + h + '.png';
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

  for (const choice of choices) {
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
