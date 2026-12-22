const router = require('express').Router(), bcrypt = require('bcrypt'), db = require('../db');

// only staff and admin can use these routes
router.use((req, res, next) => {
  const u = req.session.user;
  if (!u || !['staff', 'admin'].includes(u.role)) return res.status(403).json({ error: 'Staff only' });
  next();
});
const count = sql => db.prepare(sql).get().c;
const adminOnly = (req, res, next) => req.session.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admin only' });

router.get('/stats', (req, res) => res.json({
  open: count("SELECT COUNT(*) c FROM tickets WHERE status='open'"),
  done: count("SELECT COUNT(*) c FROM tickets WHERE status='done'"),
  questions: count('SELECT COUNT(*) c FROM chat_logs'),
  answered: count('SELECT COUNT(*) c FROM chat_logs WHERE matched_faq_id IS NOT NULL'),
  students: count("SELECT COUNT(*) c FROM users WHERE role='student'")
}));

// who logged in and out
router.get('/logs', (req, res) => res.json(db.prepare(
  'SELECT l.id,l.action,l.time,u.name,u.email,u.role FROM login_logs l JOIN users u ON u.id=l.user_id ORDER BY l.id DESC LIMIT 100').all()));

// questions the AI could not answer
router.get('/tickets', (req, res) => res.json(db.prepare(
  'SELECT t.*,u.name,u.roll_no FROM tickets t JOIN users u ON u.id=t.user_id WHERE t.status=? ORDER BY t.id DESC')
  .all(req.query.status === 'done' ? 'done' : 'open')));

// staff replies, and can teach the AI
router.post('/tickets/:id/reply', (req, res) => {
  const { reply, save, keywords, category } = req.body;
  if (!reply || !reply.trim()) return res.status(400).json({ error: 'Please write a reply' });
  const t = db.prepare('SELECT * FROM tickets WHERE id=?').get(req.params.id);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  db.prepare("UPDATE tickets SET status='done',reply=?,answered_by=?,answered_at=CURRENT_TIMESTAMP WHERE id=?").run(reply.trim(), req.session.user.id, t.id);
  if (save) {
    const kw = String(keywords || t.question.toLowerCase()).split(/[,|]/).map(s => s.trim()).filter(Boolean).join('|');
    db.prepare("INSERT INTO faqs(category,question,keywords,answer,verified,updated_by) VALUES(?,?,?,?,'yes',?)")
      .run(category || 'General', t.question, kw, reply.trim(), req.session.user.id);
  }
  res.json({ ok: true });
});

// FAQ manager
router.get('/faqs', (req, res) => res.json(db.prepare('SELECT * FROM faqs ORDER BY category,id').all()));
router.post('/faqs', (req, res) => {
  const { category, question, keywords, answer } = req.body;
  if (!question || !keywords || !answer) return res.status(400).json({ error: 'Fill question, keywords and answer' });
  db.prepare("INSERT INTO faqs(category,question,keywords,answer,verified,updated_by) VALUES(?,?,?,?,'yes',?)").run(category || 'General', question, keywords, answer, req.session.user.id);
  res.json({ ok: true });
});
router.put('/faqs/:id', (req, res) => {
  const { category, question, keywords, answer } = req.body;
  db.prepare('UPDATE faqs SET category=?,question=?,keywords=?,answer=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(category, question, keywords, answer, req.session.user.id, req.params.id);
  res.json({ ok: true });
});
router.delete('/faqs/:id', (req, res) => { db.prepare('DELETE FROM faqs WHERE id=?').run(req.params.id); res.json({ ok: true }); });

// announcements (shown on the home page)
router.post('/announcements', (req, res) => {
  if (!req.body.title || !req.body.body) return res.status(400).json({ error: 'Fill title and message' });
  db.prepare("INSERT INTO announcements(title,body,posted_by,date,verified) VALUES(?,?,?,?,'yes')")
    .run(req.body.title, req.body.body, req.session.user.name, new Date().toISOString().slice(0, 10));
  res.json({ ok: true });
});

// user accounts (admin only)
router.get('/users', adminOnly, (req, res) => res.json(db.prepare('SELECT id,name,email,role,department FROM users ORDER BY id').all()));

router.post('/users', adminOnly, (req, res) => {
  const { name, email, password, role, department } = req.body;
  if (!name || !email || !password || password.length < 8) return res.status(400).json({ error: 'Name, email and a password of 8+ characters are required' });
  if (!['staff', 'admin'].includes(role)) return res.status(400).json({ error: 'Role must be staff or admin' });
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email)) return res.status(400).json({ error: 'Email already exists' });
  db.prepare('INSERT INTO users(name,email,password_hash,role,department) VALUES(?,?,?,?,?)').run(name, email, bcrypt.hashSync(password, 10), role, department || '');
  res.json({ ok: true });
});

router.post('/users/:id/password', adminOnly, (req, res) => {
  if (!req.body.password || req.body.password.length < 8) return res.status(400).json({ error: 'Password must be 8+ characters' });
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(req.body.password, 10), req.params.id);
  res.json({ ok: true });
});

router.delete('/users/:id', adminOnly, (req, res) => {
  if (Number(req.params.id) === req.session.user.id) return res.status(400).json({ error: 'You cannot delete yourself' });
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;