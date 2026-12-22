async function api(url, method = 'GET', body) {
  try {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    return await r.json();
  } catch (e) {
    return { error: 'Cannot reach the server. Please try again in a moment.' };
  }
}
let CURRENT_USER = null;
async function buildNav() {
  const [c, me] = await Promise.all([fetch('/site_content.json').then(r => r.json()), api('/api/auth/me')]);
  CURRENT_USER = me.user;
  const u = me.user;
  const links = c.nav.map(n => `<a href="${n.href}">${n.label}</a>`).join('');
  const right = u
    ? `${u.role !== 'student' ? '<a href="staff.html">Dashboard</a>' : ''}<a href="profile.html">👤 ${safe(u.name)}</a><a href="#" id="lo">Logout</a>`
    : `<a href="login.html">Login</a><a href="register.html">Register</a>`;
  document.getElementById('nav').innerHTML = `<b>${c.brand}</b>${links}<span>${right}</span>`;
  const lo = document.getElementById('lo');
  if (lo) lo.onclick = async e => { e.preventDefault(); await api('/api/auth/logout', 'POST'); location.href = 'index.html'; };
  infoButton();
  return u;
}
async function infoButton() {
  const ci = await api('/api/info/college_info');
  const g = k => (ci.find(x => x.key === k) || {}).value || '';
  const d = document.createElement('div');
  d.innerHTML = `<button id="ib" aria-label="College details" title="College details">ℹ️</button>
  <div id="ip" hidden><h3>${g('name')}</h3><p>${g('address')}</p>
  <p>📞 ${g('main_phone')}<br>✉️ ${g('main_email')}</p>
  <h4>Admission office</h4><p>📞 ${g('admission_office_phone')}<br>✉️ ${g('admission_office_email')}<br>🕘 ${g('admission_office_hours')}</p>
  <a href="contact.html">All contacts</a></div>`;
  document.body.appendChild(d);
  document.getElementById('ib').onclick = () => { const p = document.getElementById('ip'); p.hidden = !p.hidden; };
}
const rs = v => '₹' + Number(v).toLocaleString('en-IN');
function table(cols, rows) {
  // cols = [['Heading','key', optionalFormatFunction], ...]
  return '<div class="tw"><table><tr>' + cols.map(c => `<th>${c[0]}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + cols.map(c => `<td>${c[2] ? c[2](r[c[1]], r) : safe(r[c[1]])}</td>`).join('') + '</tr>').join('') +
    '</table></div>';
}
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));