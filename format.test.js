// Run: node --test
const test = require('node:test');
const assert = require('node:assert');
const { toRecord, matches, exportAs } = require('./format.js');

const har = (method, url, status, type, req, res) => ({
  request: { method, url, postData: req ? { text: req } : undefined },
  response: { status, content: { size: 10 } },
  _resourceType: type, time: 12.4, body: res, startedDateTime: '2026-12-10T12:00:00.000Z',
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

test('compact export trims bulk and masks secrets', () => {
  const big = toRecord(har('POST', 'https://api.test/login?api_key=abc123&page=2', 200, 'fetch',
    '{"user":"ana","password":"hunter2"}',
    JSON.stringify({
      items: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }],
      html: 'x'.repeat(250),
      auth: { access_token: 'eyJ', tokens: ['a', 'b'] },
      max_tokens: 1024,
      next: 'https://api.test/next?token=zzz&page=3',
    })));
  assert.deepStrictEqual(JSON.parse(exportAs([big], 'compact')), {
    method: 'POST', url: 'https://api.test/login?api_key=***&page=2', status: 200,
    startedAt: '2026-12-10T12:00:00.000Z', timeMs: 12,
    request: { user: 'ana', password: '***' },
    response: {
      items: [{ id: 1 }, { id: 2 }, '… +2 itens'],
      html: `${'x'.repeat(200)}… (+50 caracteres)`,
      auth: { access_token: '***', tokens: ['***', '***'] },
      max_tokens: 1024,
      next: 'https://api.test/next?token=***&page=3',
    },
  });
  // Non-JSON bodies: form posts are masked, long text is clipped; small bodies pass through untouched.
  const form = toRecord(har('POST', 'https://api.test/form', 200, 'fetch', 'password=hunter2&user=ana', 'y'.repeat(300)));
  const out = JSON.parse(exportAs([form], 'compact'));
  assert.strictEqual(out.request, 'password=***&user=ana');
  assert.strictEqual(out.response.length, 200 + '… (+100 caracteres)'.length);
  assert.deepStrictEqual(JSON.parse(exportAs([post], 'compact')), {
    ...JSON.parse(exportAs([post], 'json')), startedAt: '2026-12-10T12:00:00.000Z', timeMs: 12,
  });
  assert.strictEqual(JSON.parse(exportAs([post, img], 'compact')).length, 2);
});

test('text export', () => {
  const t = exportAs([post, img], 'text');
  assert.match(t, /Método: POST\nURL: https:\/\/api.test\/users\?x=1\nStatus: 201/);
  assert.match(t, /"name": "a"/);
  assert.match(t, /conteúdo binário omitido/);
  assert.match(exportAs([img], 'text'), /--- Enviado ---\n\(vazio\)/);
});
