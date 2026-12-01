// Captures while DevTools is open, so requests made before the panel is first shown still appear.
const reqs = [];
let panelWin;

chrome.devtools.network.onRequestFinished.addListener(r => {
  // Fetch the body now so the copy on right-click is synchronous (keeps the user gesture).
  r.getContent((body, encoding) => {
    r.binary = encoding === 'base64'; // images, fonts: nothing useful to copy
    r.body = r.binary ? null : body;
    if (panelWin) panelWin.add(r); else reqs.push(r);
  });
});

chrome.devtools.network.onNavigated.addListener(() => { if (!panelWin) reqs.length = 0; });

chrome.devtools.panels.create('Request Copy', '', 'panel.html', panel => {
  panel.onShown.addListener(win => {
    if (panelWin) return;
    panelWin = win;
    reqs.splice(0).forEach(r => win.add(r));
  });
});
