import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeImage } from './images.js';

const base = process.env.TEST_URL;

/** A small browser stand-in: keeps the session cookie and CSRF token. */
function createClient(ip) {
  let cookie = '';
  let csrf = '';
  const call = async (method, path, body, headers = {}) => {
    const isForm = body instanceof FormData;
    const res = await fetch(base + path, {
      method,
      headers: {
        'X-Forwarded-For': ip,
        ...(cookie && { Cookie: cookie }),
        ...(csrf && { 'X-CSRF-Token': csrf }),
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    const data = await res.json().catch(() => null);
    if (data?.csrfToken) csrf = data.csrfToken;
    return { status: res.status, data, setCookie, headers: res.headers };
  };
  return {
    call,
    cookie: () => cookie,
    setCookie: (value) => (cookie = value),
    login: (password = 'first-password-1') => call('POST', '/api/auth/login', { username: 'tester', password }),
  };
}

const admin = createClient('10.0.0.1');
const visitor = createClient('10.0.0.2');
const content = async () => (await visitor.call('GET', '/api/public/content')).data;
async function upload(buffer, name, type) {
  const form = new FormData();
  form.append('image', new Blob([buffer], { type }), name);
  return admin.call('POST', '/api/admin/media', form);
}

test('every admin route refuses visitors', async () => {
  const routes = [
    ['GET', '/overview'], ['GET', '/messages'], ['PATCH', '/messages/x'], ['DELETE', '/messages/x'],
    ['GET', '/sections/hero'], ['PUT', '/sections/hero'], ['PATCH', '/sections/hero/visibility'], ['POST', '/sections/hero/reset'],
    ['POST', '/media'], ['GET', '/does-not-exist'],
    ...['/services', '/projects', '/team', '/items/process', '/items/values', '/items/industries', '/items/whyUs'].flatMap((p) => [
      ['GET', p], ['GET', `${p}/x`], ['POST', p], ['POST', `${p}/reorder`], ['PUT', `${p}/x`], ['DELETE', `${p}/x`],
    ]),
  ];
  for (const [method, path] of routes) {
    const res = await visitor.call(method, `/api/admin${path}`, method === 'GET' ? undefined : {});
    assert.equal(res.status, 401, `${method} ${path}`);
  }
  assert.equal((await visitor.call('POST', '/api/auth/password', {})).status, 401);
  assert.deepEqual((await visitor.call('GET', '/api/auth/me')).data, { user: null });
});

test('login sets a protected cookie and requires a CSRF token', async () => {
  const res = await admin.login();
  assert.equal(res.status, 200);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.match(res.setCookie, new RegExp(flag));
  assert.equal((await admin.call('GET', '/api/auth/me')).data.user.username, 'tester');

  const patch = (headers) => admin.call('PATCH', '/api/admin/sections/hero/visibility', { visible: true }, headers);
  assert.equal((await patch({ 'X-CSRF-Token': '' })).status, 403);
  assert.equal((await patch({ 'X-CSRF-Token': 'a'.repeat(64) })).status, 403);
  assert.equal((await patch({ Origin: 'https://evil.example' })).status, 403);
  assert.equal((await patch({ Origin: base })).status, 200);
});

test('CORS and security headers', async () => {
  const evil = await visitor.call('GET', '/api/public/content', undefined, { Origin: 'https://evil.example' });
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
  assert.match(evil.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(evil.headers.get('x-content-type-options'), 'nosniff');
});

test('starting content matches the brief', async () => {
  const c = await content();
  assert.equal(c.hero.content.headline, 'Creative work &\nmarketing\nsolutions');
  assert.equal(c.hero.content.subheadline, 'A marketing agency for business growth. Creative, marketing, content and design.');
  assert.deepEqual(c.services.items.map((s) => s.title), [
    'Website Development', 'Marketing', 'Advertising Production', 'Branding & Graphic Design',
    'Video Production & Editing', 'Social Media Content', 'Performance Reporting',
  ]);
  assert.deepEqual(c.projects.items.map((p) => p.title), ['BEYTII GROUP', 'LIYANA CAFE', 'GURIZONE', 'HIMILO ACADEMY']);
  for (const url of [c.brand.content.logoUrl, c.about.content.imageUrl, ...c.projects.items.map((p) => p.imageUrl), ...c.team.items.slice(0, 2).map((t) => t.photoUrl)]) {
    assert.equal((await fetch(base + url)).status, 200);
  }
  assert.deepEqual(c.process.items.map((p) => p.title), ['Discover', 'Plan', 'Create', 'Launch', 'Measure']);
  for (const key of ['values', 'industries', 'whyUs']) assert.deepEqual(c[key], { visible: false });
});

const lists = [
  ['services', '/services', { title: 'Ñew “A”', description: 'Text', icon: 'laptop' }, 'title'],
  ['projects', '/projects', { title: 'New', tagline: 'Kind', imageUrl: '' }, 'title'],
  ['team', '/team', { name: 'New', skill: 'Skill', photoUrl: null }, 'name'],
  ...['process', 'values', 'industries', 'whyUs'].map((key) => [key, `/items/${key}`, { title: 'New', description: 'Text' }, 'title']),
];
for (const [key, path, body, nameKey] of lists) {
  test(`${key}: create, view, edit, reorder, delete`, async () => {
    const url = `/api/admin${path}`;
    await admin.call('PATCH', `/api/admin/sections/${key}/visibility`, { visible: true });
    const before = (await admin.call('GET', url)).data;

    assert.equal((await admin.call('POST', url, { ...body, [nameKey]: '  ' })).status, 400);
    const created = await admin.call('POST', url, body);
    assert.equal(created.status, 201);
    const { id } = created.data;
    assert.equal((await admin.call('GET', `${url}/${id}`)).data[nameKey], body[nameKey]);
    assert.equal((await content())[key].items.at(-1).id, id);

    const edited = await admin.call('PUT', `${url}/${id}`, { ...body, [nameKey]: 'Edited' });
    assert.equal(edited.data[nameKey], 'Edited');

    const orderedIds = [id, ...before.map((i) => i.id)];
    assert.equal((await admin.call('POST', `${url}/reorder`, { orderedIds })).status, 200);
    assert.deepEqual((await content())[key].items.map((i) => i.id), orderedIds);
    assert.equal((await content())[key].items[0][nameKey], 'Edited');
    assert.equal((await admin.call('POST', `${url}/reorder`, { orderedIds: [id] })).status, 409);

    assert.equal((await admin.call('DELETE', `${url}/${id}`)).status, 200);
    assert.equal((await admin.call('DELETE', `${url}/${id}`)).status, 404);
    assert.equal((await admin.call('PUT', `${url}/${id}`, body)).status, 404);
    assert.deepEqual((await content())[key].items.map((i) => i.id), before.map((i) => i.id));
  });
}

test('items of one section cannot be changed through another', async () => {
  const [step] = (await admin.call('GET', '/api/admin/items/process')).data;
  assert.equal((await admin.call('DELETE', `/api/admin/items/values/${step.id}`)).status, 404);
});

test('sections: edit, hide, reset, validate', async () => {
  const url = '/api/admin/sections/hero';
  const { data } = await admin.call('GET', url);
  await admin.call('PUT', url, { ...data.content, headline: 'Changed', extra: 'ignored' });
  assert.equal((await content()).hero.content.headline, 'Changed');
  assert.equal((await content()).hero.content.extra, undefined);
  await admin.call('PATCH', `${url}/visibility`, { visible: false });
  assert.deepEqual((await content()).hero, { visible: false });
  await admin.call('POST', `${url}/reset`);
  await admin.call('PATCH', `${url}/visibility`, { visible: true });
  assert.equal((await content()).hero.content.headline, 'Creative work &\nmarketing\nsolutions');

  const contact = (await admin.call('GET', '/api/admin/sections/contact')).data.content;
  for (const bad of [{ facebook: 'javascript:alert(1)' }, { email: 'nope' }, { whatsapp: '061022' }]) {
    const res = await admin.call('PUT', '/api/admin/sections/contact', { ...contact, ...bad });
    assert.equal(res.status, 400);
    assert.equal(res.data.details[0].path, Object.keys(bad)[0]);
  }
  const saved = await admin.call('PUT', '/api/admin/sections/contact', { ...contact, whatsapp: '+252 61 022 3191' });
  assert.equal(saved.data.content.whatsapp, '252610223191');
  // Resetting brings the original picture back.
  const reset = await admin.call('POST', '/api/admin/sections/about/reset');
  assert.equal((await fetch(base + reset.data.content.imageUrl)).status, 200);
  assert.equal((await admin.call('GET', '/api/admin/sections/constructor')).status, 404);
});

test('uploads: JPG, PNG and WebP become WebP, everything else is refused', async () => {
  for (const format of ['jpeg', 'png', 'webp']) {
    const res = await upload(await makeImage(format), `a.${format}`, `image/${format}`);
    assert.equal(res.status, 201);
    const image = await fetch(base + res.data.url);
    assert.equal(image.headers.get('content-type'), 'image/webp');
    assert.equal(Buffer.from(await image.arrayBuffer()).subarray(8, 12).toString(), 'WEBP');
  }
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script/></svg>');
  assert.equal((await upload(svg, 'a.svg', 'image/svg+xml')).status, 400);
  assert.equal((await upload(svg, 'fake.png', 'image/png')).status, 400);
  assert.equal((await upload(await makeImage('gif'), 'fake.png', 'image/png')).status, 400);
  const big = await upload(Buffer.alloc(5 * 1024 * 1024 + 1), 'big.png', 'image/png');
  assert.equal(big.status, 400);
  assert.match(big.data.error, /5 MB/);
  assert.equal((await fetch(`${base}/uploads/missing.webp`)).status, 404);
});

test('contact form saves; admin reads and deletes', async () => {
  const body = { name: 'Aamina', email: 'a@example.com', phone: '', message: 'Salaan, waxaan rabaa website.' };
  assert.equal((await visitor.call('POST', '/api/contact', { ...body, email: 'x' })).status, 400);
  assert.equal((await visitor.call('POST', '/api/contact', body)).status, 201);
  // The website form sends a name, a phone number and a message.
  assert.equal((await visitor.call('POST', '/api/contact', { name: 'Bile', message: 'Salaan' })).status, 400);
  assert.equal((await visitor.call('POST', '/api/contact', { name: 'Bile', phone: '0610000000', message: 'Salaan' })).status, 201);
  await visitor.call('POST', '/api/contact', { ...body, name: 'Bot', website: 'spam' });
  const { data: all } = await admin.call('GET', '/api/admin/messages');
  assert.equal((await admin.call('DELETE', `/api/admin/messages/${all.find((m) => m.name === 'Bile').id}`)).status, 200);
  const { data } = await admin.call('GET', '/api/admin/messages');
  assert.deepEqual(data.map((m) => [m.name, m.body, m.read]), [['Aamina', body.message, false]]);
  const url = `/api/admin/messages/${data[0].id}`;
  assert.equal((await admin.call('PATCH', url, { read: true })).data.read, true);
  assert.equal((await admin.call('GET', '/api/admin/overview')).data.stats.unread, 0);
  assert.equal((await admin.call('DELETE', url)).status, 200);
  assert.equal((await admin.call('GET', '/api/admin/messages')).data.length, 0);
});

test('errors reveal nothing internal', async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.8' },
    body: '{bad',
  });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Invalid request', code: 'BAD_REQUEST' });
  assert.equal((await visitor.call('GET', '/api/nothing')).status, 404);
});

test('the page contains the saved title, description and safe content', async () => {
  const url = '/api/admin/sections/brand';
  const saved = (await admin.call('GET', url)).data.content;
  await admin.call('PUT', url, { ...saved, seoTitle: 'A "B" $& </script><b>', footerText: '</script><script>x' });
  const html = await (await fetch(base)).text();
  assert.ok(html.includes('<title>A &#34;B&#34; $&#38; &#60;/script&#62;&#60;b&#62;</title>'));
  assert.ok(!html.includes('</script><script>x'));
  await admin.call('POST', `${url}/reset`);
  assert.match(await (await fetch(`${base}/login`)).text(), /noindex/);
  assert.match(await (await fetch(`${base}/robots.txt`)).text(), /Disallow: \/admin/);
});

test('password change signs out other sessions; logout ends this one', async () => {
  const other = createClient('10.0.0.3');
  await other.login();
  const change = (currentPassword, newPassword) =>
    admin.call('POST', '/api/auth/password', { currentPassword, newPassword });
  assert.equal((await change('wrong', 'second-password-2')).status, 400);
  assert.equal((await change('first-password-1', 'short')).status, 400);
  assert.equal((await change('first-password-1', 'second-password-2')).status, 200);
  assert.equal((await other.call('GET', '/api/admin/overview')).status, 401);
  assert.equal((await admin.call('GET', '/api/admin/overview')).status, 200);
  assert.equal((await other.login('first-password-1')).status, 401);
  assert.equal((await other.login('second-password-2')).status, 200);

  assert.equal((await admin.call('POST', '/api/auth/logout')).status, 200);
  assert.equal((await admin.call('GET', '/api/admin/overview')).status, 401);
  admin.setCookie('rafiiq_token=forged.token.value');
  assert.equal((await admin.call('GET', '/api/admin/overview')).status, 401);
});

test('login is blocked after five failed attempts', async () => {
  const attacker = createClient('10.0.0.9');
  for (let i = 0; i < 5; i += 1) assert.equal((await attacker.login('guess')).status, 401);
  assert.equal((await attacker.login('second-password-2')).status, 429);
});
