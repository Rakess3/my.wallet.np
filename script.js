
/* ── DATA ───────────────────────────────────────────────── */
const USERS = [{ email:'demo@vaulta.com', pass:'123456', name:'Alex Johnson' }];
let currentUser = null;
let balance = 12840.50;
let amountStr = '';

const CONTACTS = [
  { name:'Sarah K.', color:'#5B9EF0', bg:'rgba(91,158,240,0.15)' },
  { name:'Mike R.', color:'#C9A84C', bg:'rgba(201,168,76,0.15)' },
  { name:'Emma L.', color:'#2ECC8A', bg:'rgba(46,204,138,0.15)' },
  { name:'James T.', color:'#E85555', bg:'rgba(232,85,85,0.15)' },
];

const TRANSACTIONS = [
  { id:1, name:'Salary Deposit', icon:'💼', type:'credit', amount:3200, date:'Apr 15, 2026', cat:'income' },
  { id:2, name:'Netflix', icon:'🎬', type:'debit', amount:15.99, date:'Apr 14, 2026', cat:'transfer' },
  { id:3, name:'Sarah K.', icon:'👤', type:'credit', amount:120, date:'Apr 13, 2026', cat:'transfer' },
  { id:4, name:'Grocery Store', icon:'🛒', type:'debit', amount:84.20, date:'Apr 12, 2026', cat:'debit' },
  { id:5, name:'Uber', icon:'🚗', type:'debit', amount:12.50, date:'Apr 11, 2026', cat:'debit' },
  { id:6, name:'Freelance Project', icon:'💻', type:'credit', amount:800, date:'Apr 10, 2026', cat:'income' },
  { id:7, name:'Electric Bill', icon:'⚡', type:'debit', amount:98, date:'Apr 9, 2026', cat:'debit' },
  { id:8, name:'Mike R.', icon:'👤', type:'debit', amount:50, date:'Apr 8, 2026', cat:'transfer' },
  { id:9, name:'Amazon', icon:'📦', type:'debit', amount:143.99, date:'Apr 7, 2026', cat:'debit' },
  { id:10, name:'Dividend', icon:'📈', type:'credit', amount:210, date:'Apr 5, 2026', cat:'income' },
];

/* ── AUTH ───────────────────────────────────────────────── */
function switchTab(t) {
  document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', (i===0&&t==='login')||(i===1&&t==='signup')));
  document.getElementById('tab-login').classList.toggle('active', t==='login');
  document.getElementById('tab-signup').classList.toggle('active', t==='signup');
}

function fillDemo() {
  document.getElementById('login-email').value = 'demo@vaulta.com';
  document.getElementById('login-pass').value = '123456';
}

function doLogin() {
  const em = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-pass').value;
  const err = document.getElementById('login-error');
  const u = USERS.find(u => u.email===em && u.pass===pw);
  if (!u) { err.classList.add('show'); return; }
  err.classList.remove('show');
  currentUser = u;
  launchApp(u);
}

function doSignup() {
  const name = document.getElementById('signup-name').value.trim();
  const em = document.getElementById('signup-email').value.trim();
  const pw = document.getElementById('signup-pass').value;
  const err = document.getElementById('signup-error');
  if (!name || !em || !pw) { err.textContent = 'Please fill in all fields.'; err.classList.add('show'); return; }
  if (pw.length < 6) { err.textContent = 'Password must be at least 6 characters.'; err.classList.add('show'); return; }
  if (USERS.find(u => u.email===em)) { err.textContent = 'Email already registered.'; err.classList.add('show'); return; }
  const u = { email:em, pass:pw, name };
  USERS.push(u);
  currentUser = u;
  launchApp(u);
}

function launchApp(u) {
  document.getElementById('login-page').classList.remove('active');
  document.getElementById('app-page').classList.add('active');
  const init = u.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
  document.getElementById('user-avatar').textContent = init;
  document.getElementById('profile-avatar').textContent = init;
  document.getElementById('profile-name').textContent = u.name;
  document.getElementById('profile-email').textContent = u.email;
  renderRecentTx(); renderHistory(); buildContacts(); buildNumpad(); drawQR();
}

function doLogout() {
  currentUser = null;
  document.getElementById('app-page').classList.remove('active');
  document.getElementById('login-page').classList.add('active');
  goNav('home'); goScreen('home');
}

/* ── NAVIGATION ─────────────────────────────────────────── */
function goNav(id) {
  ['home','history','receive','profile'].forEach(n => {
    document.getElementById('nav-'+n)?.classList.toggle('active', n===id);
  });
  const map = { home:'home', history:'history', receive:'receive', profile:'profile' };
  goScreen(map[id] || 'home');
}

function goScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-'+id)?.classList.add('active');
}

/* ── RENDER TRANSACTIONS ────────────────────────────────── */
function txHTML(tx) {
  const sign = tx.type==='credit' ? '+' : '-';
  const cls = tx.type==='credit' ? 'credit' : 'debit';
  return `<div class="tx-item">
    <div class="tx-icon" style="background:${tx.type==='credit'?'rgba(46,204,138,0.1)':'rgba(255,255,255,0.05)'}">${tx.icon}</div>
    <div class="tx-info"><div class="tx-name">${tx.name}</div><div class="tx-date">${tx.date}</div></div>
    <div class="tx-amount ${cls}">${sign}$${tx.amount.toFixed(2)}</div>
  </div>`;
}

function renderRecentTx() {
  document.getElementById('recent-tx').innerHTML = TRANSACTIONS.slice(0,4).map(txHTML).join('');
}

function renderHistory(filter='all') {
  const list = document.getElementById('history-list');
  const filtered = filter==='all' ? TRANSACTIONS : TRANSACTIONS.filter(t => {
    if (filter==='credit') return t.type==='credit';
    if (filter==='debit') return t.type==='debit' && t.cat==='debit';
    if (filter==='transfer') return t.cat==='transfer';
    return true;
  });
  const groups = {};
  filtered.forEach(tx => {
    const month = tx.date.split(' ').slice(0,2).join(' ');
    const key = tx.date.split(' ')[0] + ' 2026';
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  });
  list.innerHTML = Object.entries(groups).map(([k,txs]) =>
    `<div class="month-group"><div class="month-label">${k}</div><div class="tx-list">${txs.map(txHTML).join('')}</div></div>`
  ).join('');
}

function filterTx(f, el) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderHistory(f);
}

/* ── CONTACTS ───────────────────────────────────────────── */
function buildContacts() {
  document.getElementById('contact-list').innerHTML = CONTACTS.map(c => {
    const init = c.name.split(' ').map(n=>n[0]).join('');
    return `<div class="contact-item" onclick="selectContact('${c.name}')">
      <div class="contact-avatar" style="background:${c.bg};color:${c.color}">${init}</div>
      <div class="contact-name">${c.name.split(' ')[0]}</div>
    </div>`;
  }).join('');
}

function selectContact(name) {
  document.getElementById('send-to').value = name;
}

/* ── NUMPAD ─────────────────────────────────────────────── */
function buildNumpad() {
  const keys = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];
  document.getElementById('numpad').innerHTML = keys.map(k =>
    `<div class="num-key${k==='⌫'?' del':''}" onclick="numPress('${k}')">${k}</div>`
  ).join('');
}

function numPress(k) {
  if (k==='⌫') { amountStr = amountStr.slice(0,-1); }
  else if (k==='.' && amountStr.includes('.')) return;
  else if (amountStr.length >= 9) return;
  else amountStr += k;
  document.getElementById('amount-disp').textContent = amountStr || '0';
}

function doSend() {
  const to = document.getElementById('send-to').value.trim();
  const amt = parseFloat(amountStr);
  if (!to) { showToast('Please enter a recipient'); return; }
  if (!amt || amt <= 0) { showToast('Please enter an amount'); return; }
  if (amt > balance) { showToast('Insufficient balance!'); return; }
  balance -= amt;
  document.getElementById('disp-balance').textContent = '$' + balance.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
  const note = document.getElementById('send-note').value;
  TRANSACTIONS.unshift({ id: Date.now(), name:to, icon:'↑', type:'debit', amount:amt, date:'Just now', cat:'transfer' });
  renderRecentTx(); renderHistory();
  document.getElementById('success-sub').textContent = `$${amt.toFixed(2)} sent to ${to}${note ? ' — "'+note+'"' : ''}`;
  document.getElementById('send-form').style.display = 'none';
  document.getElementById('send-success').style.display = 'block';
}

function resetSend() {
  amountStr = '';
  document.getElementById('amount-disp').textContent = '0';
  document.getElementById('send-to').value = '';
  document.getElementById('send-note').value = '';
  document.getElementById('send-form').style.display = '';
  document.getElementById('send-success').style.display = 'none';
  goScreen('home'); goNav('home');
}

/* ── QR CODE (Simple SVG-based) ─────────────────────────── */
function drawQR() {
  const canvas = document.getElementById('qr-canvas');
  const ctx = canvas.getContext('2d');
  const size = 150;
  canvas.width = size; canvas.height = size;
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
  ctx.fillStyle = '#000';
  const cell = 5;
  // seed random based on email
  let s = 0;
  for (let c of (currentUser?.email||'demo')) s += c.charCodeAt(0);
  function rng() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
  // draw finder patterns
  function finder(ox,oy) {
    ctx.fillRect(ox,oy,7*cell,7*cell);
    ctx.fillStyle='#fff'; ctx.fillRect(ox+cell,oy+cell,5*cell,5*cell);
    ctx.fillStyle='#000'; ctx.fillRect(ox+2*cell,oy+2*cell,3*cell,3*cell);
  }
  finder(0,0); finder(size-7*cell,0); finder(0,size-7*cell);
  // data area
  for (let i=0;i<size/cell;i++) for (let j=0;j<size/cell;j++) {
    if ((i<8&&j<8)||(i>size/cell-9&&j<8)||(i<8&&j>size/cell-9)) continue;
    if (rng()>0.55) { ctx.fillStyle='#000'; ctx.fillRect(i*cell,j*cell,cell,cell); }
  }
}

function copyAddr() {
  const addr = document.getElementById('wallet-addr').textContent;
  navigator.clipboard.writeText(addr).catch(()=>{});
  showToast('Address copied!');
}

/* ── TOAST ──────────────────────────────────────────────── */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

/* ── ENTER key support ──────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key==='Enter') {
    if (document.getElementById('tab-login').classList.contains('active')) doLogin();
    else if (document.getElementById('tab-signup').classList.contains('active')) doSignup();
  }
});