'use strict';

const setPostcardVisible = (() => {
  const panel = document.getElementById('souvenir');
  const canvas = panel.querySelector('canvas');
  const save = document.getElementById('save-card');
  const share = document.getElementById('share-card');
  const copy = document.getElementById('copy-guide');
  const status = document.getElementById('share-status');
  const greeting = document.getElementById('souvenir-title').textContent;
  const guideURL = new URL(location.pathname, location.origin).href;
  let revision = 0;
  let displayedDate;
  let file;
  let imageURL;

  function draw(scene, completedAt) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ede3ce';
    ctx.fillRect(0, 0, 1200, 760);
    ctx.fillStyle = '#30293b';
    ctx.fillRect(24, 24, 1152, 550);
    if (scene) {
      const height = scene.naturalWidth * 550 / 1152;
      ctx.drawImage(scene, 0, (scene.naturalHeight-height)/2, scene.naturalWidth, height, 24, 24, 1152, 550);
    }
    const shade = ctx.createLinearGradient(0, 130, 0, 574);
    shade.addColorStop(0, 'transparent');
    shade.addColorStop(1, '#181322f2');
    ctx.fillStyle = shade;
    ctx.fillRect(24, 24, 1152, 550);
    ctx.fillStyle = '#ffbfcb';
    ctx.font = 'italic bold 118px Georgia, serif';
    ctx.fillText('Vice City', 65, 495);
    ctx.fillStyle = '#f9efdd';
    ctx.font = 'bold 25px monospace';
    ctx.fillText('P O R T A L', 73, 544);

    // A postmark records the finished route and the local date of the last checkpoint.
    ctx.save();
    ctx.translate(1000, 144);
    ctx.rotate(.10);
    ctx.fillStyle = '#191822e8';
    ctx.strokeStyle = '#f0d7c6';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, 2*Math.PI); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 87, 0, 2*Math.PI); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4e3cd';
    ctx.font = 'bold 18px monospace'; ctx.fillText('REACTOR 2', 0, -31);
    ctx.font = 'bold 46px monospace'; ctx.fillText('14/14', 0, 18);
    ctx.font = '17px monospace';
    const date = completedAt && new Date(completedAt);
    const stamp = date ? [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-') : 'VICE CITY';
    ctx.fillText(stamp, 0, 48);
    ctx.restore();

    ctx.fillStyle = '#342a32';
    ctx.font = 'italic bold 48px Georgia, serif';
    ctx.fillText(greeting, 62, 654, 1075);
    ctx.fillStyle = '#5c4e52';
    ctx.font = '25px monospace';
    ctx.fillText('Badger Tower  →  Reactor 2', 64, 710);
  }

  async function prepare(completedAt, version) {
    const scene = new Image();
    scene.src = new URL('coastal-dusk.webp', document.baseURI).href;
    try { await scene.decode(); } catch { /* The printed card also works without the photo. */ }
    if (version !== revision) return;
    draw(scene.naturalWidth ? scene : null, completedAt);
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
      draw(null, completedAt);
      prepare(completedAt, revision);
    }
  };
})();
