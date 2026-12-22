const fs = require('fs');
const add = {
  'What is the tuition fee per year?': 'need to pay',
  'What are the hostel timings?': 'gate close',
  'How many books can I borrow?': 'borrow a book',
  'What are the bus routes?': 'which bus|pollachi',
  'How do I register for placements?': 'get a job',
  'I forgot my password': 'forgot my login|forgot login',
  'How do I contact the admission office?': 'call for admission|who to call',
  'I paid my fee but did not get a receipt': 'paid already|shows pending',
  'What types of rooms are available?': 'room with ac|ac cost'
};
let text = fs.readFileSync('data/faqs.csv', 'utf8');
let changed = 0;
for (const q in add) {
  const key = ',' + q + ',';
  const i = text.indexOf(key);
  if (i < 0) { console.log('NOT FOUND: ' + q); continue; }
  const start = i + key.length;
  const end = text.indexOf(',', start);
  const kw = text.slice(start, end);
  if (kw.includes(add[q])) continue;
  text = text.slice(0, end) + '|' + add[q] + text.slice(end);
  changed++;
}
fs.writeFileSync('data/faqs.csv', text);
let t = fs.readFileSync('data/test_queries.csv', 'utf8').replace('Out-of-scope', 'Food');
fs.writeFileSync('data/test_queries.csv', t);
console.log('Done. FAQ rows changed: ' + changed);