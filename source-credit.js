// Preserve the source of a passage copied from the walkthrough.
document.addEventListener('copy', event => {
  const selection = document.getSelection();
  if (event.defaultPrevented || !event.clipboardData || !selection?.rangeCount || selection.isCollapsed) return;
  if (document.activeElement?.matches('input, textarea, [contenteditable]')) return;

  const range = selection.getRangeAt(0);
  const start = range.startContainer.nodeType === Node.ELEMENT_NODE
    ? range.startContainer : range.startContainer.parentElement;
  const guide = start?.closest('#guide-content, .step-article, .welcome-letter, .welcome-rules');
  if (!guide || !guide.contains(range.endContainer)) return;
  if (start.closest('button, a, nav, [contenteditable], #coords, #rideAddress, #symbol')) return;

  const text = selection.toString();
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical || !text.trim()) return;
  const source = new URL(canonical.href);
  if (/^#checkpoint-\d+$/.test(location.hash)) source.hash = location.hash;
  const credit = 'Vice City Portal · JSpace (onyxpot)';
  const markup = document.createElement('div');
  markup.append(range.cloneContents());
  const attribution = document.createElement('p');
  const link = document.createElement('a');
  link.href = source.href;
  link.textContent = credit;
  attribution.append(link);
  markup.append(attribution);
  event.clipboardData.setData('text/plain', text + '\n\n' + credit + ' · ' + source.href);
  event.clipboardData.setData('text/html', markup.innerHTML);
  event.preventDefault();
});
