// Guards files.txt (the zip allowlist): every file the extension loads must be listed and exist.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const listed = read('files.txt').split(/\r?\n/).filter(Boolean);
const covered = f => listed.some(l => f === l || f.startsWith(`${l}/`));

test('files.txt covers every file the extension loads', () => {
  const manifest = JSON.parse(read('manifest.json'));
  const refs = [manifest.devtools_page, ...Object.values(manifest.icons || {})];
  for (const [, page] of read('devtools.js').matchAll(/'([\w-]+\.html)'/g)) refs.push(page);
  for (const html of listed.filter(f => f.endsWith('.html'))) {
    for (const [, src] of read(html).matchAll(/<script src="([^"]+)"/g)) refs.push(src);
  }
  for (const f of refs) {
    assert.ok(covered(f), `${f} é usado pela extensão mas não está em files.txt`);
    assert.ok(fs.existsSync(path.join(__dirname, f)), `${f} não existe`);
  }
});
