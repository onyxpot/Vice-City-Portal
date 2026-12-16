// Only the Google Analytics cookie preference lives here. The guide works either way.
const copy = {
  cs: [
    'Pomůžeš mi vylepšit návod?', 'Díky cookies Google Analytics zjistím, ke kterým částem návodu se hráči vracejí.',
    'Souhlasím', 'Odmítám', 'Volbu si zapamatuji na 180 dní. Tady ji můžeš kdykoli změnit.',
    'Analytické cookies', 'povolené', 'odmítnuté', 'Změnit'
  ],
  en: [
    'Help me improve the guide?', 'Google Analytics cookies show me which parts of the guide players come back to.',
    'Accept', 'Decline', 'Your choice lasts 180 days. Change it here at any time.',
    'Analytics cookies', 'allowed', 'declined', 'Change'
  ],
  de: [
    'Hilfst du mir, den Guide zu verbessern?', 'Mit Cookies von Google Analytics sehe ich, welche Abschnitte Spieler wieder aufrufen.',
    'Zustimmen', 'Ablehnen', 'Deine Wahl gilt 180 Tage. Du kannst sie hier jederzeit ändern.',
    'Analyse-Cookies', 'erlaubt', 'abgelehnt', 'Ändern'
  ],
  es: [
    '¿Me ayudas a mejorar la guía?', 'Las cookies de Google Analytics me permiten ver qué partes de la guía vuelven a consultar los jugadores.',
    'Aceptar', 'Rechazar', 'Tu elección se guarda durante 180 días. Puedes cambiarla aquí en cualquier momento.',
    'Cookies de análisis', 'aceptadas', 'rechazadas', 'Cambiar'
  ],
  fr: [
    'Tu veux m’aider à améliorer le guide ?', 'Les cookies de Google Analytics me permettent de voir quelles parties du guide les joueurs consultent à nouveau.',
    'Accepter', 'Refuser', 'Ton choix est enregistré pour 180 jours. Tu peux le modifier ici à tout moment.',
    'Cookies de mesure d’audience', 'acceptés', 'refusés', 'Modifier'
  ],
  it: [
    'Mi aiuti a migliorare la guida?', 'I cookie di Google Analytics mi mostrano quali parti della guida i giocatori tornano a consultare.',
    'Accetto', 'Rifiuto', 'La scelta viene salvata per 180 giorni. Puoi cambiarla qui quando vuoi.',
    'Cookie di analisi', 'accettati', 'rifiutati', 'Modifica'
  ],
  pl: [
    'Pomożesz mi ulepszyć poradnik?', 'Dzięki plikom cookie Google Analytics widzę, do których części poradnika wracają gracze.',
    'Zgadzam się', 'Odmawiam', 'Twój wybór zostanie zapisany na 180 dni. Możesz go tu zmienić w dowolnej chwili.',
    'Analityczne pliki cookie', 'zaakceptowane', 'odrzucone', 'Zmień'
  ],
  ru: [
    'Поможешь улучшить гайд?', 'Файлы cookie Google Analytics показывают, к каким разделам гайда возвращаются игроки.',
    'Принять', 'Отклонить', 'Выбор сохраняется на 180 дней. Его можно изменить здесь в любой момент.',
    'Аналитические cookie', 'разрешены', 'отклонены', 'Изменить'
  ],
  'pt-BR': [
    'Quer me ajudar a melhorar o guia?', 'Os cookies do Google Analytics me mostram quais partes do guia os jogadores voltam a consultar.',
    'Aceitar', 'Recusar', 'Sua escolha fica salva por 180 dias. Você pode alterá-la aqui a qualquer momento.',
    'Cookies de análise', 'aceitos', 'recusados', 'Alterar'
  ],
  ja: [
    '攻略ガイドの改善にご協力いただけますか？', 'Google Analytics の Cookie を使って、プレイヤーが繰り返し読む箇所を調べます。',
    '同意する', '拒否する', '設定は180日間保存され、ここでいつでも変更できます。',
    '分析用 Cookie', '許可', '拒否', '変更'
  ],
  ko: [
    '공략을 개선하는 데 도움을 주시겠어요?', 'Google Analytics 쿠키로 플레이어가 공략에서 어떤 부분을 다시 보는지 알 수 있어요.',
    '동의', '거부', '선택은 180일 동안 저장되며 여기에서 언제든지 변경할 수 있어요.',
    '분석 쿠키', '허용됨', '거부됨', '변경'
  ],
  'zh-Hans': [
    '愿意帮我改进攻略吗？', '借助 Google Analytics 的 Cookie，我可以了解玩家会反复查看攻略的哪些部分。',
    '同意', '拒绝', '你的选择会保存 180 天，随时可以在这里更改。',
    '分析 Cookie', '已允许', '已拒绝', '更改'
  ],
  'zh-Hant': [
    '願意幫我改善攻略嗎？', '透過 Google Analytics 的 Cookie，我可以了解玩家會反覆查看攻略的哪些部分。',
    '同意', '拒絕', '你的選擇會保留 180 天，隨時可以在這裡更改。',
    '分析 Cookie', '已允許', '已拒絕', '更改'
  ]
};

export function showChoice(saved, onChoose) {
  const lang = document.documentElement.lang;
  const [heading, text, accept, decline, note, label, yes, no, change] =
    copy[lang] || copy[lang.split('-')[0]] || copy.en;
  const footer = document.querySelector('footer');
  const section = document.createElement('section');
  section.id = 'analytics-choice';
  if (footer.classList.contains('shell')) section.className = 'shell';
  section.setAttribute('aria-label', label);
  section.innerHTML = `
    <div class="analytics-question">
      <div>
        <strong></strong>
        <p></p>
        <small><a href="mailto:onyxpot@gmail.com">JSpace</a> · </small>
      </div>
      <div class="analytics-actions">
        <button type="button" data-choice="yes"></button>
        <button type="button" data-choice="no"></button>
      </div>
    </div>
    <button class="analytics-settings" type="button" hidden>
      <span></span> <u></u>
    </button>`;
  const question = section.querySelector('.analytics-question');
  const settings = section.querySelector('.analytics-settings');
  const [allow, refuse] = question.querySelectorAll('button');
  const privacy = document.createElement('a');
  privacy.href = 'https://policies.google.com/technologies/partner-sites?hl=' + encodeURIComponent(lang);
  privacy.target = '_blank';
  privacy.rel = 'noopener noreferrer';
  privacy.textContent = 'Google Analytics';
  const [before, after] = text.split(privacy.textContent);
  question.querySelector('strong').textContent = heading;
  question.querySelector('p').append(before, privacy, after);
  question.querySelector('small').append(note);
  allow.textContent = accept;
  refuse.textContent = decline;
  settings.querySelector('u').textContent = change;

  function display(value) {
    question.hidden = value !== null;
    settings.hidden = value === null;
    settings.querySelector('span').textContent = label + ' · ' + (value ? yes : no);
  }
  function choose(value) {
    onChoose(value);
    display(value);
    settings.focus({preventScroll: true});
  }
  allow.onclick = () => choose(true);
  refuse.onclick = () => choose(false);
  settings.onclick = () => {
    display(null);
    allow.focus();
  };
  display(saved);
  footer.before(section);
  return display;
}
