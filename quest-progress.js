'use strict';

function renderQuestProgress(done, total, countLabel) {
  const meter = document.querySelector('.meter');
  meter.querySelector('#pct').textContent = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'percent', maximumFractionDigits: 0
  }).format(done / total);
  meter.querySelector('#count').textContent = countLabel;
  const segments = meter.querySelector('#segments');
  segments.setAttribute('aria-valuenow', done);
  segments.replaceChildren(...Array.from({length: total}, (_, index) => {
    const tile = document.createElement('i');
    if (index < done) tile.className = 'filled';
    else if (index === done) tile.className = 'in-progress';
    return tile;
  }));
}
