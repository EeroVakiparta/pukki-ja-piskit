const { chromium } = require('D:/gitrepoja/news-swimlanes/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1200, height: 800 } });
  for (const id of ['usa', 'finland', 'switzerland', 'japan', 'vietnam']) {
    await p.goto('file:///' + path.resolve('docs/layouts/img/' + id + '.html').replace(/\\/g, '/'));
    await p.locator('body').screenshot({ path: 'docs/layouts/img/' + id + '.png' });
  }
  await b.close();
})();
