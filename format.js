// Pure helpers: used by panel.js in the browser and by format.test.js in Node.

const parse = text => {
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
};

const pretty = text => {
  if (!text) return '(vazio)';
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
};

const toRecord = har => ({
  method: har.request.method,
  url: har.request.url,
  status: har.response.status,
  type: har._resourceType || 'other',
  startedAt: har.startedDateTime,
  time: Math.round(har.time || 0),
  size: har.response.content?.size ?? -1,
  requestBody: har.request.postData?.text || '',
  responseBody: har.binary ? '(conteúdo binário omitido)' : (har.body || ''),
});

const matches = (r, f) =>
  (!f.text || r.url.toLowerCase().includes(f.text.toLowerCase())) &&
  (!f.method || r.method === f.method) &&
  (!f.status || String(r.status)[0] === f.status) &&
  (f.type === 'all' || (f.type === 'fetch' ? r.type === 'xhr' || r.type === 'fetch' : r.type === f.type));

const toText = r =>
`Método: ${r.method}
URL: ${r.url}
Status: ${r.status}

--- Enviado ---
${pretty(r.requestBody)}

--- Recebido ---
${pretty(r.responseBody)}
`;

const toJsonObj = r => ({
  method: r.method,
  url: r.url,
  status: r.status,
  request: parse(r.requestBody),
  response: parse(r.responseBody),
});

// Compact format: enough for an AI agent to see the shape of the data without the bulk or the secrets.
const KEEP_ITEMS = 2;
const MAX_STRING = 200;
const SECRET = /token|passw|senha|secret|authorization|api[-_]?key|cookie|credential/i;
const SECRET_PARAM = new RegExp(`((?:^|[?&])[^=&#\\s]*(?:${SECRET.source})[^=&#\\s]*=)[^&#\\s]*`, 'gi');

const maskParams = s => s.replace(SECRET_PARAM, '$1***');
const clip = s => s.length > MAX_STRING
  ? `${maskParams(s.slice(0, MAX_STRING))}… (+${s.length - MAX_STRING} caracteres)`
  : maskParams(s);

// shortcut: only string values are masked, so counters like max_tokens survive; a numeric secret would leak. Mask numbers too if that shows up.
const compact = (v, secret = false) => {
  if (typeof v === 'string') return secret ? '***' : clip(v);
  if (Array.isArray(v)) {
    const head = v.slice(0, KEEP_ITEMS).map(x => compact(x, secret));
    return v.length > KEEP_ITEMS ? [...head, `… +${v.length - KEEP_ITEMS} itens`] : head;
  }
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, compact(x, secret || SECRET.test(k))]));
  }
  return v;
};

// startedAt + timeMs let the agent see order and slowness; the list itself is in finish order.
const toCompactObj = r => ({
  method: r.method,
  url: maskParams(r.url),
  status: r.status,
  startedAt: r.startedAt,
  timeMs: r.time,
  request: compact(parse(r.requestBody)),
  response: compact(parse(r.responseBody)),
});

const exportAs = (recs, fmt) => {
  if (fmt === 'text') return recs.map(toText).join(`\n${'='.repeat(60)}\n\n`);
  const objs = recs.map(fmt === 'compact' ? toCompactObj : toJsonObj);
  return JSON.stringify(objs.length === 1 ? objs[0] : objs, null, 2);
};

if (typeof module !== 'undefined') module.exports = { parse, pretty, toRecord, matches, exportAs };
