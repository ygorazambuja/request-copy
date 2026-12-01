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

const exportAs = (recs, fmt) => fmt === 'json'
  ? JSON.stringify(recs.length === 1 ? toJsonObj(recs[0]) : recs.map(toJsonObj), null, 2)
  : recs.map(toText).join(`\n${'='.repeat(60)}\n\n`);

if (typeof module !== 'undefined') module.exports = { parse, pretty, toRecord, matches, exportAs };
