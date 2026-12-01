// Builds dist/demo.html: the real panel, self-contained, with chrome.devtools stubbed and sample requests.
// Run: node dev/demo.js  → open or screenshot dist/demo.html (no browser extension needed).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const stub = 'window.chrome = { devtools: { network: { onNavigated: { addListener() {} } } } };';
const sample = `
const H = (method, url, status, type, req, res, time, size) => ({
  request: { method, url, postData: req ? { text: req } : undefined },
  response: { status, content: { size } }, _resourceType: type, time, body: res,
});
[
  H('GET', 'https://api.exemplo.com/admin/resources', 200, 'fetch', '', '{"data":[{"key":"id","label":"ID"}]}', 142, 70499),
  H('POST', 'https://api.exemplo.com/admin/orders?period=2026-12', 201, 'xhr', '{"courier_id":12,"status":"assigned"}', '{"id":981,"status":"assigned"}', 388, 412),
  H('PUT', 'https://api.exemplo.com/admin/couriers/12', 200, 'fetch', '{"name":"Ana"}', '{"ok":true}', 95, 88),
  H('DELETE', 'https://api.exemplo.com/admin/offers/7', 404, 'fetch', '', '{"error":"not found"}', 61, 24),
  H('PATCH', 'https://api.exemplo.com/admin/billing/summary?period=2026-12', 500, 'fetch', '{"closed":true}', 'Internal Server Error', 1240, 21),
  H('GET', 'https://api.exemplo.com/assets/index.js', 304, 'script', '', 'x', 12, 0),
].forEach(add);
document.querySelector('tbody tr:nth-child(2)').click();
`;

let html = read('panel.html').replace('</style>', 'html, body { height: 560px; }\n</style>');
for (const [tag, code] of [
  ['<script src="format.js"></script>', `${stub}\n${read('format.js')}`],
  ['<script src="panel.js"></script>', `${read('panel.js')}\n${sample}`],
]) {
  if (!html.includes(tag)) throw new Error(`panel.html não tem ${tag} (format.js precisa vir antes de panel.js)`);
  html = html.replace(tag, () => `<script>${code}</script>`);
}

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'demo.html');
fs.writeFileSync(out, html);
console.log(`Gerado: ${out}`);
