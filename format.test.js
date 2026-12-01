// Run: node --test
const test = require('node:test');
const assert = require('node:assert');
const { toRecord, matches, exportAs } = require('./format.js');

const har = (method, url, status, type, req, res) => ({
  request: { method, url, postData: req ? { text: req } : undefined },
  response: { status, content: { size: 10 } },
  _resourceType: type, time: 12.4, body: res,
});

const post = toRecord(har('POST', 'https://api.test/users?x=1', 201, 'fetch', '{"name":"a"}', '{"id":1}'));
const img = toRecord({ ...har('GET', 'https://api.test/logo.png', 200, 'image'), binary: true });
const all = { text: '', method: '', status: '', type: 'all' };

test('filters', () => {
  assert.ok(matches(post, { ...all, type: 'fetch' }));
  assert.ok(!matches(img, { ...all, type: 'fetch' }));
  assert.ok(matches(post, { ...all, method: 'POST', status: '2', text: 'USERS' }));
  assert.ok(!matches(post, { ...all, status: '4' }));
  assert.ok(!matches(post, { ...all, text: 'orders' }));
});

test('json export parses bodies', () => {
  assert.deepStrictEqual(JSON.parse(exportAs([post], 'json')), {
    method: 'POST', url: 'https://api.test/users?x=1', status: 201,
    request: { name: 'a' }, response: { id: 1 },
  });
  assert.strictEqual(JSON.parse(exportAs([post, img], 'json')).length, 2);
});

test('text export', () => {
  const t = exportAs([post, img], 'text');
  assert.match(t, /Método: POST\nURL: https:\/\/api.test\/users\?x=1\nStatus: 201/);
  assert.match(t, /"name": "a"/);
  assert.match(t, /conteúdo binário omitido/);
  assert.match(exportAs([img], 'text'), /--- Enviado ---\n\(vazio\)/);
});
