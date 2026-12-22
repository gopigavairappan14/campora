(async function () {
  const c = await fetch('/site_content.json').then(r => r.json());
  const quick = await api('/api/info/quick_questions');
  const box = document.createElement('div');
  box.innerHTML = `<button id="cb" aria-label="Open assistant" title="Ask the assistant">💬</button>
  <div id="cp" hidden>
    <div id="ch"><b>${c.assistant.name}</b><button id="ct">My questions</button><button id="cx" aria-label="Close">✕</button></div>
    <div id="cm"></div><div id="cc"></div>
    <div id="cf"><input id="ci" placeholder="${c.assistant.placeholder}"><button id="cs">Send</button></div>
  </div>`;
  document.body.appendChild(box);
  const $ = id => document.getElementById(id);
  const add = (t, who) => { const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = t; $('cm').appendChild(d); $('cm').scrollTop = 1e9; };
  async function send(q) {
    if (!q.trim()) return;
    add(q, 'me'); $('ci').value = '';
    const r = await api('/api/chat', 'POST', { question: q });
    add(r.answer || r.error, 'bot');
  }
  add(c.assistant.greeting, 'bot');
  $('cc').innerHTML = quick.map(q => `<button class="chip" data-q="${q.question}">${q.label}</button>`).join('');
  $('cc').onclick = e => { if (e.target.dataset.q) send(e.target.dataset.q); };
  $('cb').onclick = () => { $('cp').hidden = false; $('cb').hidden = true; $('ci').focus(); };
  $('cx').onclick = () => { $('cp').hidden = true; $('cb').hidden = false; };
  $('cs').onclick = () => send($('ci').value);
  $('ci').onkeydown = e => { if (e.key === 'Enter') send($('ci').value); };
  $('ct').onclick = async () => {
    const t = await api('/api/chat/my-tickets');
    if (!t.length) return add('You have not asked the staff anything yet.', 'bot');
    t.forEach(x => add(`#${x.id}: ${x.question}\n` + (x.status === 'done' ? '✅ Staff reply: ' + x.reply : '⏳ Waiting for staff'), 'bot'));
  };
})();