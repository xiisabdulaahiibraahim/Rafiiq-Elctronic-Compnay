import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { makeImage } from './images.js';

const base = process.env.TEST_URL;
const shots = process.env.TEST_SHOTS;
const DEFAULT_HEADLINE = 'Creative work &\nmarketing\nsolutions';
let browser;
let context;
let page;
const problems = [];

const shot = async (name, target = page, options = {}) => {
  if (shots) await target.screenshot({ path: path.join(shots, `${name}.png`), ...options });
};
const toast = (text) => page.getByText(text, { exact: true }).waitFor();
const dialog = () => page.getByRole('dialog').last();
// The last one is the button of the pop-up when one is open.
const save = () => page.getByRole('button', { name: 'Kaydi', exact: true }).last().click();
const TITLE = 'Cinwaan / Magac';
const TEXT = 'Qoraal / Xirfad';
const open = async (name) => {
  await page.goto(`${base}/admin/${name}`);
  await page.getByRole('heading', { level: 1 }).waitFor();
};
/** Opens the public site as a visitor would after a reload. */
async function onSite(check) {
  const site = await context.newPage();
  await site.goto(base);
  await check(site);
  await site.close();
}
const imageLoaded = (locator) =>
  locator.evaluate(async (img) => {
    img.loading = 'eager';
    await img.decode();
    return img.naturalWidth > 0;
  });

before(async () => {
  for (const channel of ['msedge', 'chrome']) {
    browser = await chromium.launch({ channel, args: ['--disable-gpu', '--disable-extensions', '--renderer-process-limit=2'] }).catch(() => null);
    if (browser) break;
  }
  assert.ok(browser, 'These tests need Microsoft Edge or Google Chrome');
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  context.setDefaultTimeout(25000); // generous, for computers that are short of memory
  context.on('page', (p) => {
    p.on('pageerror', (err) => problems.push(`${p.url()}: ${err.message}`));
    p.on('console', (msg) => msg.type() === 'error' && problems.push(`${p.url()}: ${msg.text()} ${msg.location().url}`));
  });
  page = await context.newPage();
});
after(() => browser?.close());

test('public site: order, links and layout at every width', async () => {
  await page.goto(base);
  assert.equal(await page.locator('h1').innerText(), DEFAULT_HEADLINE);
  const ids = await page.locator('main > section').evaluateAll((s) => s.map((x) => x.id));
  assert.deepEqual(ids, ['', 'about', 'mission', 'services', 'projects', 'process', 'contact', 'team']);
  assert.equal(await page.locator('footer a[href*="admin"], footer a[href*="login"]').count(), 0);
  assert.match(await page.locator('footer').innerText(), new RegExp(`RAFIIQ Marketing Agency\\s+© ${new Date().getFullYear()}`));
  assert.equal(await page.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href'), 'https://wa.me/252610223191');

  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 768 ? 740 : 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${width}px scrolls sideways by ${overflow}px`);
    await shot(`site-${width}`, page, { fullPage: true });
    await shot(`site-${width}-top`);
  }
  // Login is the last item at the far right on desktop.
  const right = await page.getByRole('link', { name: 'Login' }).boundingBox();
  const contact = await page.locator('header a[href="#contact"]').boundingBox();
  assert.ok(right.x > contact.x);
});

test('mobile menu has Login at the bottom and closes with Escape', async () => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  const links = await page.locator('#mobile-menu a').allInnerTexts();
  assert.deepEqual(links.map((l) => l.replace(/^🔒\s*/, '')), ['About', 'Services', 'Projects', 'Process', 'Team', 'Contact', 'Login']);
  await shot('mobile-menu');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#mobile-menu').count(), 0);
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('contact form sends and offers WhatsApp', async () => {
  await page.goto(`${base}/#contact`);
  await page.getByLabel('Your name').fill('Aamina');
  await page.getByLabel('Your phone number').fill('061 000 0000');
  await page.getByLabel('How can we help?').fill('Waxaan rabaa website cusub.');
  await page.getByRole('button', { name: 'Send message' }).click();
  const link = page.getByRole('link', { name: 'Continue on WhatsApp' });
  assert.match(decodeURIComponent(await link.getAttribute('href')), /wa\.me\/252610223191\?text=.*Aamina.*website cusub/);
});

test('dashboard needs a login; errors are clear; the asked-for page opens', async () => {
  await page.goto(`${base}/admin/messages`);
  await page.waitForURL('**/login');
  assert.ok(await imageLoaded(page.getByAltText('RAFIIQ')));
  await page.getByLabel('Username').fill('tester');
  const password = page.getByLabel('Password', { exact: true });
  await password.fill('wrong');
  await page.getByRole('button', { name: 'Show password' }).click();
  assert.equal(await password.getAttribute('type'), 'text');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByText('Wrong username or password').waitFor();
  await shot('login');
  await password.fill('first-password-1');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL('**/admin/messages');
  // The refused login above is expected to be logged by the browser.
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('/api/auth/login')));
});

test('messages can be read and deleted', async () => {
  await page.getByRole('button', { name: /^Aamina/ }).click();
  await dialog().getByText('Waxaan rabaa website cusub.').waitFor();
  assert.equal(await dialog().getByRole('link', { name: 'WhatsApp' }).getAttribute('href'), 'https://wa.me/252610000000');
  await page.keyboard.press('Escape');
  await page.getByText('Cusub', { exact: true }).waitFor({ state: 'detached' });
  await page.reload();
  await page.getByRole('button', { name: /^Aamina/ }).waitFor();
  assert.equal(await page.getByText('Cusub', { exact: true }).count(), 0);
  await page.getByRole('button', { name: 'Tirtir fariinta Aamina' }).click();
  await dialog().getByRole('button', { name: 'Tirtir', exact: true }).click();
  await toast('Fariinta waa la tirtiray');
  await page.reload();
  await page.getByText(/Weli fariin ma jirto/).waitFor();
});

test('every sidebar page opens from its own address, at the top', async () => {
  await open('overview');
  await shot('admin-overview', page, { fullPage: true });
  const links = page.locator('aside nav a[href^="/admin"]');
  const names = (await links.allInnerTexts()).map((name) => name.split('\n').pop().trim());
  assert.deepEqual(names, [
    'Guudmar', 'Logo & Brand', 'Hero', 'About', 'Mission & Vision', 'Values', 'Services', 'Projects', 'Process',
    'Industries', 'Why us', 'Contact', 'Team', 'Fariimaha', 'Koontada',
  ]);
  for (const name of names) {
    await page.evaluate(() => window.scrollTo(0, 9999));
    await page.locator('aside nav').getByRole('link', { name, exact: true }).click();
    await page.getByRole('heading', { level: 1, name, exact: true }).waitFor();
    assert.equal(await page.evaluate(() => window.scrollY), 0, name);
  }
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Koontada' }).waitFor();
});

const PNG = async (color) => ({ name: 'photo.png', mimeType: 'image/png', buffer: await makeImage('png', color) });

test('project: add with image, edit, reorder, delete', async () => {
  await open('projects');
  await page.getByRole('button', { name: 'Ku dar mid cusub' }).click();
  await dialog().getByLabel(TITLE).fill('Test project');
  await dialog().getByLabel(TEXT).fill('Testing');
  await dialog().locator('input[type=file]').setInputFiles({ name: 'a.gif', mimeType: 'image/gif', buffer: await makeImage('gif') });
  await page.getByText('Kaliya sawirro JPG, PNG iyo WebP ah ayaa la oggol yahay').waitFor();
  await dialog().locator('input[type=file]').setInputFiles(await PNG('#0a7'));
  assert.ok(await imageLoaded(page.getByAltText('Sawirka la doortay')));
  await shot('admin-dialog');
  await save();
  await toast('Waa lagu daray');
  await onSite(async (site) => {
    assert.ok(await imageLoaded(site.getByAltText('Test project, Testing')));
    assert.equal(await site.locator('#projects li').count(), 5);
  });

  await page.getByRole('button', { name: 'Kor u qaad Test project' }).click();
  await toast('Kala horreynta waa la kaydiyey');
  await page.getByRole('button', { name: 'Beddel Test project' }).click();
  await dialog().getByLabel(TITLE).fill('Renamed');
  await dialog().getByRole('button', { name: 'Tirtir sawirka' }).click();
  await save();
  await toast('Waa la kaydiyey');
  await page.reload();
  await page.getByRole('heading', { name: 'Renamed' }).waitFor();
  await shot('admin-projects');
  await onSite(async (site) => {
    const names = await site.locator('#projects h3').allInnerTexts();
    assert.deepEqual(names, ['BEYTII GROUP', 'LIYANA CAFE', 'GURIZONE', 'Renamed', 'HIMILO ACADEMY']);
    assert.equal(await site.locator('#projects img').count(), 4);
  });

  await page.getByRole('button', { name: 'Tirtir Renamed' }).click();
  await dialog().getByRole('button', { name: 'Jooji' }).click();
  await page.getByRole('button', { name: 'Tirtir Renamed' }).click();
  await dialog().getByRole('button', { name: 'Tirtir', exact: true }).click();
  await toast('Waa la tirtiray');
  await page.reload();
  await page.getByRole('heading', { name: 'GURIZONE' }).waitFor();
  assert.equal(await page.getByRole('heading', { name: 'Renamed' }).count(), 0);
});

test('service, step, team member and value can be added, edited and deleted', async () => {
  const cases = [
    ['services', { [TITLE]: 'Zed', [TEXT]: 'Text' }, '#services'],
    ['process', { [TITLE]: 'Zed', [TEXT]: 'Text' }, '#process'],
    ['team', { [TITLE]: 'Zed', [TEXT]: 'Design' }, '#team'],
    ['values', { [TITLE]: 'Zed' }, null],
  ];
  for (const [address, fields, section] of cases) {
    await open(address);
    await page.getByRole('button', { name: 'Ku dar mid cusub' }).click();
    for (const [label, value] of Object.entries(fields)) await dialog().getByLabel(label, { exact: true }).fill(value);
    if (address === 'services') await dialog().getByRole('radio', { name: 'camera' }).check({ force: true });
    if (address === 'team') await dialog().locator('input[type=file]').setInputFiles(await PNG('#07a'));
    await save();
    await toast('Waa lagu daray');
    await page.getByRole('button', { name: 'Beddel Zed' }).click();
    await dialog().getByLabel(TITLE, { exact: true }).fill('Zed two');
    await save();
    await toast('Waa la kaydiyey');
    await page.reload();
    await page.getByRole('heading', { name: 'Zed two' }).waitFor();
    if (section) {
      await onSite(async (site) => {
        assert.equal(await site.locator(`${section} h3`).last().innerText(), 'Zed two');
        if (address === 'team') assert.ok(await imageLoaded(site.getByAltText('Portrait of Zed two')));
      });
    }
    await page.getByRole('button', { name: 'Tirtir Zed two' }).click();
    await dialog().getByRole('button', { name: 'Tirtir', exact: true }).click();
    await toast('Waa la tirtiray');
  }
});

test('headings and show/hide switches change the website', async () => {
  await open('values');
  await page.getByLabel(TITLE).fill('What we stand for');
  await save();
  await toast('Waa la kaydiyey');
  await page.getByRole('checkbox', { name: 'Ka muuji website-ka' }).click();
  await toast('Qaybtu hadda way muuqataa');
  await onSite(async (site) => {
    await site.getByRole('heading', { name: 'What we stand for' }).waitFor();
    assert.equal(await site.locator('#values li').count(), 6);
    if (shots) await site.locator('#values').screenshot({ path: path.join(shots, 'values.png') });
  });
  await page.getByRole('checkbox').click();
  await toast('Qaybtu hadda way qarsoon tahay');

  await open('projects');
  await page.getByRole('checkbox').click();
  await toast('Qaybtu hadda way qarsoon tahay');
  await onSite(async (site) => assert.equal(await site.locator('a[href="#projects"], #projects').count(), 0));
  await page.getByRole('checkbox').click();
  await toast('Qaybtu hadda way muuqataa');
});

test('hero: unsaved warning, image, reset', async () => {
  await open('hero');
  await page.getByLabel(TITLE).fill('New headline');
  await page.locator('aside').getByRole('link', { name: 'About' }).click();
  await dialog().getByRole('button', { name: 'Sii wad tafatirka' }).click();
  assert.equal(await page.getByLabel(TITLE).inputValue(), 'New headline');
  let asked = false;
  page.once('dialog', (d) => {
    asked = d.type() === 'beforeunload';
    d.dismiss();
  });
  await page.reload({ timeout: 1500 }).catch(() => {});
  assert.ok(asked, 'reload should warn');

  await page.locator('input[type=file]').setInputFiles(await PNG('#fa0'));
  await save();
  await toast('Waa la kaydiyey');
  await page.reload();
  assert.equal(await page.getByLabel(TITLE).inputValue(), 'New headline');
  await shot('admin-hero', page, { fullPage: true });
  await onSite(async (site) => {
    assert.equal(await site.locator('h1').innerText(), 'New headline');
    assert.match(await site.locator('.hero-panel img').getAttribute('src'), /^\/uploads\//);
    await shot('hero-image', site);
  });
  await page.getByRole('button', { name: 'Ku celi sidii asalka' }).click();
  await dialog().getByRole('button', { name: 'Ku celi', exact: true }).click();
  await toast('Waa lagu celiyey sidii asalka');
  assert.equal(await page.getByLabel(TITLE).inputValue(), DEFAULT_HEADLINE);
  await onSite(async (site) => assert.equal(await site.locator('h1').innerText(), DEFAULT_HEADLINE));
});

test('logo and social links appear on the website; bad links are explained', async () => {
  await open('brand');
  await page.getByRole('group', { name: 'Sawir', exact: true }).getByRole('button', { name: 'Tirtir sawirka' }).click();
  await page.locator('input[type=file]').first().setInputFiles(await PNG('#93003a'));
  await save();
  await toast('Waa la kaydiyey');
  await open('contact');
  await page.getByLabel('Facebook link').fill('http://facebook.com/x');
  await save();
  await page.getByText('Facebook: link-gu waa inuu ku bilowdaa https://').first().waitFor();
  await page.getByLabel('Facebook link').fill('https://www.facebook.com/example');
  await save();
  await toast('Waa la kaydiyey');
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('/api/admin/sections/contact')));
  await onSite(async (site) => {
    assert.ok(await imageLoaded(site.locator('header img')));
    assert.equal(await site.locator('#contact').getByRole('link', { name: 'Facebook' }).getAttribute('href'), 'https://www.facebook.com/example');
  });
});

test('mission and vision: edit, move, delete, add', async () => {
  const titles = (site) => site.locator('#mission h3').allInnerTexts();
  await open('mission-vision');
  await page.getByRole('button', { name: 'Kor u qaad Our vision' }).click();
  await toast('Waa la kaydiyey');
  await onSite(async (site) => assert.deepEqual(await titles(site), ['Our vision', 'Our mission']));
  await page.reload();
  await page.getByRole('button', { name: 'Tirtir Our vision' }).click();
  await dialog().getByRole('button', { name: 'Tirtir', exact: true }).click();
  await toast('Waa la kaydiyey');
  await onSite(async (site) => assert.deepEqual(await titles(site), ['Our mission']));
  await page.reload();
  // Changes in the page form survive saving a pop-up, and still count as unsaved.
  await page.getByLabel(TITLE).fill('Why we exist');
  await page.getByRole('button', { name: 'Ku dar mid cusub' }).click();
  await dialog().getByLabel(TITLE).fill('Our dream');
  await dialog().getByLabel(TEXT).fill('Dream text');
  await save();
  await toast('Waa la kaydiyey');
  await page.locator('aside').getByRole('link', { name: 'About' }).click();
  await dialog().getByRole('button', { name: 'Sii wad tafatirka' }).click();
  assert.equal(await page.getByLabel(TITLE).inputValue(), 'Why we exist');
  await onSite(async (site) => assert.deepEqual(await titles(site), ['Our mission', 'Our dream']));
  await page.getByRole('button', { name: 'Ku celi sidii asalka' }).click();
  await dialog().getByRole('button', { name: 'Ku celi', exact: true }).click();
  await toast('Waa lagu celiyey sidii asalka');
  await onSite(async (site) => assert.deepEqual(await titles(site), ['Our mission', 'Our vision']));
});

test('mobile dashboard uses a drawer and never scrolls sideways', async () => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const address of ['overview', 'services', 'brand', 'account']) {
    await open(address);
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= 360, address);
  }
  await open('services');
  await shot('admin-mobile');
  await page.getByRole('button', { name: 'Fur menu-ga' }).click();
  await shot('admin-drawer');
  await dialog().getByRole('link', { name: 'Projects' }).click();
  await page.getByRole('heading', { level: 1, name: 'Projects' }).waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('change password, log out, log in again', async () => {
  await open('account');
  const fill = async (current, next, repeat) => {
    await page.getByLabel('Password-ka hadda', { exact: true }).fill(current);
    await page.getByLabel('Password cusub', { exact: true }).fill(next);
    await page.getByLabel('Ku celi password-ka cusub', { exact: true }).fill(repeat);
    await page.getByRole('button', { name: 'Beddel password-ka' }).click();
  };
  await fill('first-password-1', 'second-password-2', 'different-pass');
  await page.getByText('Password-yada cusub isku mid ma aha').waitFor();
  await fill('first-password-1', 'short-123', 'short-123');
  await page.getByText('Waa 9 xaraf. Waxaa loo baahan yahay ugu yaraan 10.').waitFor();
  await fill('first-password-1', 'second-password-2', 'second-password-2');
  await toast('Password-ka waa la beddelay. Qalabka kale waa laga saaray.');
  await page.locator('aside').getByRole('button', { name: 'Ka bax' }).click();
  await page.waitForURL('**/login');
  await page.getByLabel('Username').fill('tester');
  await page.getByLabel('Password', { exact: true }).fill('second-password-2');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL('**/admin/**');
  await page.locator('aside').getByRole('button', { name: 'Ka bax' }).click();
  await page.waitForURL('**/login');
  await page.goto(`${base}/admin/hero`);
  await page.waitForURL('**/login');
});

test('unknown pages explain themselves', async () => {
  await page.goto(`${base}/nothing-here`);
  await page.getByRole('heading', { name: 'This page does not exist' }).waitFor();
});

test('no errors in the browser console', () => assert.deepEqual(problems, []));
