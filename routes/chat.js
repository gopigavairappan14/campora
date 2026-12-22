const router = require('express').Router(), Fuse = require('fuse.js'), db = require('../db');

// whole-word match so "od" does not match inside "good"
const has = (t, w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?([^a-z0-9]|$)').test(t);

function findAnswer(q) {
  const faqs = db.prepare('SELECT * FROM faqs').all();
  const t = q.toLowerCase();
  let best = null, len = 0;
  // 1) longest matching keyword wins
  for (const f of faqs)
    for (const k of String(f.keywords).split('|')) {
      const w = k.trim().toLowerCase();
      if (w && has(t, w) && w.length > len) { best = f; len = w.length; }
    }
  if (best) return best;
  // 2) fuzzy match on the question text as backup
  const r = new Fuse(faqs, { keys: ['question'], threshold: 0.35 }).search(q)[0];
  return r ? r.item : null;
}

router.post('/', (req, res) => {
  try {
    const q = String((req.body && req.body.question) || '').trim().slice(0, 300);
    if (!q) return res.json({ answer: 'Please type a question.' });
    const u = req.session.user, faq = findAnswer(q);
    db.prepare('INSERT INTO chat_logs(user_id,question,matched_faq_id) VALUES(?,?,?)').run(u ? u.id : null, q, faq ? faq.id : null);
    if (faq) return res.json({ matched: true, answer: faq.answer });
    // 3) not found: send to staff as a ticket
    if (!u) return res.json({ matched: false, answer: "I don't have this answer yet. Please log in so I can send your question to the staff and you can see their reply." });
    const t = db.prepare("INSERT INTO tickets(user_id,question,category) VALUES(?,?,'General')").run(u.id, q);
    res.json({ matched: false, answer: `I don't have this yet, so I sent it to the staff (ticket #${t.lastInsertRowid}). Click "My questions" later to see their reply.` });
  } catch (e) {
    console.error('CHAT ERROR:', e);
    res.json({ answer: 'Server problem: ' + e.message });
  }
});

router.get('/my-tickets', (req, res) => {
  try {
    const u = req.session.user;
    if (!u) return res.json([]);
    res.json(db.prepare('SELECT id,question,status,reply,created_at FROM tickets WHERE user_id=? ORDER BY id DESC LIMIT 20').all(u.id));
  } catch (e) { console.error(e); res.json([]); }
});

router.findAnswer = findAnswer;
module.exports = router;