const router = require('express').Router(), db = require('../db');
const allowed = ['college_info','departments','fees','hostel_rooms','mess_menu','bus_routes','contacts','syllabus','announcements','facilities','quick_questions'];
router.get('/:table', (req, res) => {
  if (!allowed.includes(req.params.table)) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare(`SELECT * FROM ${req.params.table}`).all());
});
module.exports = router;