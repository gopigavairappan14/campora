const router = require('express').Router(), bcrypt = require('bcrypt'), db = require('../db');

router.post('/register', (req, res) => {
  const { name, email, password, roll_no, department, year, phone } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: 'Enter name, email and a password of 6+ characters' });
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email))
    return res.status(400).json({ error: 'This email is already registered' });
  db.prepare('INSERT INTO users(name,email,password_hash,role,roll_no,department,year,phone) VALUES(?,?,?,?,?,?,?,?)')
    .run(name, email, bcrypt.hashSync(password, 10), 'student', roll_no || '', department || '', year || '', phone || '');
  res.json({ ok: true });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(email || '');
  if (!u || !bcrypt.compareSync(password || '', u.password_hash))
    return res.status(401).json({ error: 'Wrong email or password' });
  req.session.user = { id: u.id, name: u.name, role: u.role };
  db.prepare('INSERT INTO login_logs(user_id,action,ip) VALUES(?,?,?)').run(u.id, 'login', req.ip);
  res.json({ user: req.session.user });
});

router.post('/logout', (req, res) => {
  if (req.session.user)
    db.prepare('INSERT INTO login_logs(user_id,action,ip) VALUES(?,?,?)').run(req.session.user.id, 'logout', req.ip);
  req.session.destroy(() => res.json({ ok: true }));
});

router.get('/me', (req, res) => {
  const s = req.session.user;
  if (!s) return res.json({ user: null });
  res.json({ user: db.prepare('SELECT id,name,email,role,roll_no,department,year,phone FROM users WHERE id=?').get(s.id) });
});

router.put('/profile', (req, res) => {
  const s = req.session.user;
  if (!s) return res.status(401).json({ error: 'Please log in' });
  db.prepare('UPDATE users SET name=?, phone=? WHERE id=?').run(req.body.name, req.body.phone, s.id);
  req.session.user.name = req.body.name;
  res.json({ ok: true });
});
module.exports = router;