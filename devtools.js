// Captures while DevTools is open, so requests made before the panel is first shown still appear.
const reqs = [];
let panelWin;

chrome.devtools.network.onRequestFinished.addListener(r => {
  // Fetch the body now so the copy on right-click is synchronous (keeps the user gesture).
  r.getContent(body => {
    r.body = body;
    reqs.push(r);
    if (panelWin) panelWin.add(r);
  });
});

chrome.devtools.panels.create('Request Copy', '', 'panel.html', panel => {
  panel.onShown.addListener(win => {
    if (panelWin) return;
    panelWin = win;
    reqs.forEach(r => win.add(r));
  });
});
