const list = document.getElementById('list');

const pretty = text => {
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text || '(vazio)'; }
};

// navigator.clipboard is blocked inside DevTools panels; execCommand still works.
function copy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.append(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

window.add = r => {
  const li = document.createElement('li');
  li.textContent = `${r.request.method}  ${r.response.status}  ${r.request.url}`;
  li.title = r.request.url;
  li.oncontextmenu = e => {
    e.preventDefault();
    copy(
`Método: ${r.request.method}
URL: ${r.request.url}
Status: ${r.response.status}

--- Enviado ---
${pretty(r.request.postData?.text)}

--- Recebido ---
${pretty(r.body)}
`);
    li.classList.add('copied');
    setTimeout(() => li.classList.remove('copied'), 600);
  };
  list.append(li);
};
