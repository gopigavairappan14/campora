// Run once:  node seed.js   (needs: npm i better-sqlite3 bcrypt csv-parse)
const fs = require('fs'), path = require('path');
const Database = require('better-sqlite3'), bcrypt = require('bcrypt');
const { parse } = require('csv-parse/sync');
const db = new Database('campora.db');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
const read = f => parse(fs.readFileSync(path.join(__dirname, f), 'utf8'), { columns: true, skip_empty_lines: true });

function load(file, table, mapRow) {
  const rows = read(file).map(mapRow || (r => r));
  if (!rows.length) return;
  db.prepare(`DELETE FROM ${table}`).run();
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table}(${cols.join(',')}) VALUES(${cols.map(c => '@' + c).join(',')})`);
  db.transaction(() => rows.forEach(r => stmt.run(r)))();
  console.log(table.padEnd(16), rows.length, 'rows');
}
// Content tables
['college_info','departments','fees','hostel_rooms','mess_menu','bus_routes','contacts','syllabus','announcements','facilities','quick_questions','faqs']
  .forEach(t => load(t + '.csv', t));
// Users: hash passwords
db.prepare('DELETE FROM users').run();
const ins = db.prepare('INSERT INTO users(name,email,password_hash,role,roll_no,department,year,phone) VALUES(?,?,?,?,?,?,?,?)');
read('users_seed.csv').forEach(u => ins.run(u.name, u.email, bcrypt.hashSync(u.password_plain, 10), u.role, u.roll_no, u.department, u.year, u.phone));
console.log('users'.padEnd(16), 3, 'rows (passwords hashed)');
// Sample activity so the staff dashboard has something to show
db.prepare('DELETE FROM login_logs').run(); db.prepare('DELETE FROM tickets').run();
const il = db.prepare('INSERT INTO login_logs(user_id,action,time) VALUES(?,?,?)');
read('sample_login_logs.csv').forEach(l => il.run(l.user_id, l.action, l.time));
const it = db.prepare('INSERT INTO tickets(user_id,question,category,status,reply,answered_by,answered_at) VALUES(?,?,?,?,?,?,?)');
read('sample_tickets.csv').forEach(t => it.run(t.user_id, t.question, t.category, t.status, t.reply || null, t.answered_by || null, t.answered_at || null));
console.log('Done. Database: campora.db');
