const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = 'http://127.0.0.1:8174';
const sdk = 'https://www.gstatic.com/firebasejs/11.10.0/';
const pages = ['/', '/shop.html', '/activities.html', '/kindness-passport.html',
  '/parent-corner.html', '/parent-corner-kannada.html', '/parent-corner/when-a-child-loses-kn.html',
  '/ajji-madila-haadugalu.html', '/purochi.html', '/tithigalu.html', '/account.html'];

// Supply predictable Auth responses without touching a production Firebase account.
// The browser still enforces each real page's CSP when loading both SDK imports.
const authFixture = `
  export const indexedDBLocalPersistence = {}, browserLocalPersistence = {}, browserSessionPersistence = {};
  export const browserPopupRedirectResolver = {};
  const state = {currentUser: JSON.parse(sessionStorage.getItem('test-parent'))};
  const observers = [];
  function setUser(user) {
    state.currentUser = user;
    sessionStorage.setItem('test-parent', JSON.stringify(user));
    for (const fn of observers) fn(user);
  }
  export const initializeAuth = () => state;
  export function onAuthStateChanged(auth, fn) { observers.push(fn); queueMicrotask(() => fn(state.currentUser)); }
  export class GoogleAuthProvider {}
  export const signInWithPopup = () => setUser({ displayName: 'Anu Kumar', emailVerified: true });
  export const signInWithEmailAndPassword = () => setUser({ displayName: null, emailVerified: true });
  export function updateProfile(user, data) { Object.assign(user, data); setUser(user); }
  export const signOut = () => setUser(null);
  export function createUserWithEmailAndPassword() {}
  export function sendEmailVerification() {}
  export function sendPasswordResetEmail() {}
  export function reload() {}
`;

async function checkWidth(browser, width) {
  const context = await browser.newContext({viewport: {width, height: 844}});
  for (const [file, body] of [
    ['firebase-app.js', 'export const initializeApp = options => ({options});'],
    ['firebase-auth.js', authFixture]
  ]) {
    await context.route(sdk + file, route => route.fulfill({
      headers: {'Content-Type': 'text/javascript', 'Access-Control-Allow-Origin': '*'}, body
    }));
  }
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  const slot = page.locator('[data-parent-account]');
  const summary = slot.locator('summary');
  await page.goto(origin + '/account.html');
  await slot.getByRole('link', {name:'Sign in'}).waitFor();
  await page.locator('#google').waitFor();
  if (width < 400) {
    const google = await page.locator('#google').boundingBox();
    const artwork = await page.locator('.intro img').boundingBox();
    assert.ok(google.y + google.height < 600 && google.y < artwork.y, 'Mobile sign-in precedes artwork');
  }
  await page.locator('#adult').check();
  await page.locator('#google').click();
  await page.locator('#member').waitFor();
  for (const path of pages) {
    await page.goto(origin + path);
    await summary.waitFor();
    assert.equal(await slot.locator('.cc-account-name').textContent(), 'Anu', path);
    const rect = await summary.boundingBox();
    assert.ok(rect.x > width / 2 - 10 && rect.x + rect.width <= width + 1 && rect.height >= 44,
      path + ' account control at ' + width + 'px: ' + JSON.stringify(rect));
    if (width < 400 && path !== '/account.html') {
      await page.locator('.cc-menu-toggle, .activities-menu-toggle').click();
    }
    await summary.click();
    assert.equal(await slot.locator('.cc-account-panel a:visible').count(), 4, path);
    assert.equal(await page.locator('header button[aria-expanded="true"]').count(), 0, path);
    await page.keyboard.press('Escape');
    assert.equal(await slot.locator('details[open]').count(), 0);
    assert.ok(await summary.evaluate(el => el === document.activeElement));
  }
  // Exercise the extensionless URL that Cloudflare serves in production.
  await page.route(origin + '/shop', async route => {
    await route.fulfill({ response: await context.request.get(origin + '/shop.html') });
  });
  await page.goto(origin + '/shop');
  assert.equal(await page.locator('nav a[aria-current="page"]').getAttribute('href'), '/shop.html');
  await page.goto(origin + '/account.html');
  await summary.click();
  await slot.getByRole('button', {name:'Sign out'}).click();
  await page.locator('#guest').waitFor();
  await slot.getByRole('link', {name:'Sign in'}).waitFor();
  await page.reload();
  await slot.getByRole('link', {name:'Sign in'}).waitFor();

  await page.locator('#email').fill('parent@example.invalid');
  await page.locator('#password').fill('fictional-password');
  await page.locator('#form button[type=submit]').click();
  await summary.waitFor();
  assert.equal(await slot.locator('.cc-account-name').textContent(), 'Account');
  await page.locator('#profile-name').fill('Anuradhaprasad Kumar');
  await page.locator('#profile-form button').click();
  await page.locator('#profile-form').waitFor({state:'hidden'});
  await page.goto(origin + '/');
  await summary.waitFor();
  assert.equal(await slot.locator('.cc-account-name').textContent(), 'Anuradhaprasad');
  assert.ok((await summary.boundingBox()).x + (await summary.boundingBox()).width <= width + 1);
  await context.close();
  console.log('PASS account header at', width, 'px on', pages.length, 'pages');
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 768, 1280]) await checkWidth(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
