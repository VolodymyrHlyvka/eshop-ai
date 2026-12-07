import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const seed = JSON.parse(await readFile('db.json', 'utf8')).products;
const browser = await chromium.launch({ headless: true });
const base = 'http://127.0.0.1:5173';
const preview = 'http://127.0.0.1:4173';
const page = await browser.newPage();
const cards = page.locator('.product-card');
const waitCards = async () => {
  await page.waitForFunction(() => document.querySelectorAll('.product-card').length === 10);
};
async function noOverflow() {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}
try {
  for (const origin of [base, preview]) {
    const response = await fetch(origin + '/api/products');
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), seed);
    for (const path of [...seed.map(p => p.image), '/images/products/fallback.svg']) {
      const image = await fetch(origin + path);
      assert.equal(image.status, 200);
      assert.match(image.headers.get('content-type'), /svg/);
    }
    await page.goto(origin);
    await waitCards();
    for (const p of seed) {
      const card = cards.filter({ has: page.getByRole('heading', { name: p.name, exact: true }) });
      assert.equal(await card.count(), 1);
      const text = await card.innerText();
      assert(text.includes(p.description) && text.includes(p.category) && text.includes(new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(p.price)));
      const img = card.getByRole('img', { name: p.name, exact: true });
      await img.waitFor();
      assert.equal(await img.getAttribute('src'), p.image);
      await page.waitForFunction(name => [...document.images].some(i => i.alt === name && i.complete && i.naturalWidth > 0), p.name);
    }
    assert.equal(await page.getByRole('button').count(), 0);
    assert.equal(await page.getByRole('link').count(), 0);
    console.log('PASS real backend, proxy, assets, 10 cards, read-only:', origin);
  }
  await page.goto(base);
  await waitCards();
  const columnCounts = [];
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await noOverflow();
    const columns = await page.locator('.product-grid').evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length);
    columnCounts.push(columns);
    console.log('PASS responsive viewport', width, 'columns', columns);
  }
  assert(columnCounts[0] < columnCounts[1] && columnCounts[1] < columnCounts[2]);
  await page.screenshot({path:'catalog-desktop.png',fullPage:true});
  await page.setViewportSize({width:320,height:900});
  await page.screenshot({path:'catalog-mobile.png',fullPage:true});

  // Controlled network scenarios, without modifying the actual seed database.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/api/products', async route => { await gate; await route.fulfill({json:seed}); });
  await page.goto(base, {waitUntil:'domcontentloaded'});
  await page.getByRole('status').filter({hasText:'Loading products'}).waitFor();
  release();
  await waitCards();
  await page.unroute('**/api/products');
  console.log('PASS loading then success');

  await page.route('**/api/products', route => route.fulfill({json:[]}));
  await page.reload();
  await page.getByText('No products available.').waitFor();
  assert.equal(await cards.count(),0);
  await page.unroute('**/api/products');
  console.log('PASS empty state');

  await page.route('**/api/products', route => route.abort('failed'));
  await page.reload();
  await page.getByRole('alert').waitFor();
  await page.keyboard.press('Tab');
  assert(await page.getByRole('button',{name:'Retry'}).evaluate(e=>document.activeElement===e));
  await page.unroute('**/api/products');
  await page.keyboard.press('Enter');
  await waitCards();
  console.log('PASS network failure and keyboard retry to real backend');

  await page.route('**/api/products', route => route.fulfill({json:[{...seed[0],name:'Long'.repeat(100),description:'Long'.repeat(200),image:'/images/products/missing.svg'}]}));
  await page.route('**/images/products/missing.svg', route => route.fulfill({status:404,body:''}));
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.product-card img')?.getAttribute('src') === '/images/products/fallback.svg');
  await page.waitForFunction(() => {const img=document.querySelector('.product-card img');return img?.complete && img.naturalWidth>0;});
  await noOverflow();
  console.log('PASS image fallback and long text at 320px');
} finally {
  await browser.close();
}
