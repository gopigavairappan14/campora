const { parse } = require('csv-parse/sync'), fs = require('fs');
const { findAnswer } = require('./routes/chat');
const rows = parse(fs.readFileSync('data/test_queries.csv', 'utf8'), { columns: true, skip_empty_lines: true });
let ok = 0;
rows.forEach(r => {
  const f = findAnswer(r.query), got = f ? f.category : 'NO MATCH';
  const pass = got === r.expected_category; if (pass) ok++;
  console.log((pass ? '✅' : '❌') + ' ' + r.query + '  →  ' + got + ' (expected ' + r.expected_category + ')');
});
console.log(`\nScore: ${ok}/${rows.length}`);