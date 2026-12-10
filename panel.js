const $ = id => document.getElementById(id);
const records = [];
let selected = null;
const marked = new Set(); // rows picked with Ctrl+click; survive filter changes so a flow can be collected across filters
const PREFS = 'request-copy-prefs';
const KNOWN_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

const filters = () => ({ text: $('q').value.trim(), method: $('method').value, status: $('status').value, type: $('type').value });
const format = () => document.querySelector('input[name=fmt]:checked').value;
const visible = () => { const f = filters(); return records.filter(r => matches(r, f)); };

const fmtSize = n => n < 0 ? '' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} kB` : `${(n / 1048576).toFixed(1)} MB`;
const fmtTime = ms => ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`;

let toastTimer;
function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1400);
}

// navigator.clipboard is blocked inside DevTools panels; execCommand still works.
function copy(text, msg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.append(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  toast(msg);
}

const fmtLabel = f => ({ json: 'JSON', compact: 'compacto' }[f] || 'texto');
const copyOne = (r, fmt = format()) => copy(exportAs([r], fmt), `Copiado como ${fmtLabel(fmt)}`);

function cell(text, cls) {
  const td = document.createElement('td');
  td.textContent = text;
  if (cls) td.className = cls;
  return td;
}

function urlCell(url) {
  const td = cell('', 'url');
  td.title = url;
  let path = url, host = '';
  try { const u = new URL(url); if (u.host) { host = u.host; path = u.pathname + u.search; } } catch {}
  const p = document.createElement('span');
  p.textContent = path;
  const h = document.createElement('span');
  h.className = 'host';
  h.textContent = host;
  td.append(p, h);
  return td;
}

function row(r) {
  const tr = document.createElement('tr');
  tr.tabIndex = 0;
  if (r === selected) tr.className = 'selected';
  if (marked.has(r)) tr.classList.add('marked');

  const badge = document.createElement('span');
  badge.className = `badge m-${KNOWN_METHODS.includes(r.method) ? r.method : 'other'}`;
  badge.textContent = r.method;
  const m = cell('');
  m.append(badge);

  tr.append(
    m,
    cell(r.status || '—', `status s-${String(r.status)[0]}`),
    cell(r.type, 'type'),
    urlCell(r.url),
    cell(fmtTime(r.time), 'num'),
    cell(fmtSize(r.size), 'num'),
  );
  tr.onclick = e => (e.ctrlKey || e.metaKey ? toggleMark(r, tr) : select(r, tr));
  tr.onkeydown = e => {
    if (e.key === 'Enter') select(r, tr);
    if (e.key === ' ') { e.preventDefault(); toggleMark(r, tr); }
  };
  tr.oncontextmenu = e => {
    e.preventDefault();
    select(r, tr);
    copyOne(r);
    tr.classList.remove('flash');
    void tr.offsetWidth; // restart the animation
    tr.classList.add('flash');
  };
  return tr;
}

function select(r, tr) {
  selected = r;
  document.querySelectorAll('tr.selected').forEach(el => el.classList.remove('selected'));
  tr?.classList.add('selected');
  $('main').classList.add('has-detail');
  $('detail').hidden = false;
  $('d-title').textContent = `${r.method} ${r.status || '—'}`;
  $('d-url').textContent = r.url;
  $('d-req').textContent = pretty(r.requestBody);
  $('d-res').textContent = pretty(r.responseBody);
}

function updateMarks() {
  $('copyAll').textContent = marked.size ? `Copiar marcados (${marked.size})` : 'Copiar visíveis';
}

function toggleMark(r, tr) {
  if (!marked.delete(r)) marked.add(r);
  tr.classList.toggle('marked', marked.has(r));
  updateMarks();
}

function clearMarks() {
  marked.clear();
  document.querySelectorAll('tr.marked').forEach(el => el.classList.remove('marked'));
  updateMarks();
}

function closeDetail() {
  selected = null;
  $('detail').hidden = true;
  $('main').classList.remove('has-detail');
  document.querySelectorAll('tr.selected').forEach(el => el.classList.remove('selected'));
}

function updateCount() {
  const n = $('rows').children.length;
  $('count').textContent = `${n} de ${records.length}`;
  $('empty').hidden = n > 0;
}

function render() {
  $('rows').replaceChildren(...visible().map(row));
  updateCount();
}

function clearAll() {
  records.length = 0;
  clearMarks();
  closeDetail();
  render();
}

// Called by devtools.js for each finished request.
window.add = har => {
  const r = toRecord(har);
  records.push(r);
  if (matches(r, filters())) $('rows').append(row(r));
  updateCount();
};

function savePrefs() {
  try {
    const { method, status, type } = filters();
    localStorage.setItem(PREFS, JSON.stringify({ method, status, type, fmt: format(), preserve: $('preserve').checked }));
  } catch {}
}

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS)) || {};
    for (const k of ['method', 'status', 'type']) if (p[k] != null) $(k).value = p[k];
    if (p.fmt) document.querySelector(`input[name=fmt][value=${p.fmt}]`).checked = true;
    $('preserve').checked = !!p.preserve;
  } catch {}
}

document.querySelector('.toolbar').addEventListener('input', () => { savePrefs(); render(); });
$('copyAll').onclick = () => {
  const list = marked.size ? records.filter(r => marked.has(r)) : visible();
  if (!list.length) return toast('Nada para copiar');
  copy(exportAs(list, format()), `${list.length} request(s) copiados como ${fmtLabel(format())}`);
};
$('clear').onclick = clearAll;
$('close').onclick = closeDetail;
document.querySelectorAll('[data-fmt]').forEach(b => { b.onclick = () => selected && copyOne(selected, b.dataset.fmt); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('detail').hidden) clearMarks(); else closeDetail();
});
chrome.devtools.network.onNavigated.addListener(() => { if (!$('preserve').checked) clearAll(); });

loadPrefs();
updateCount();
