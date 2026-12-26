const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'carousel-')), 'db.json');
delete process.env.MONGO_URI;
const app = require('../src/app');

let server, base, token, projectId;
test.before(async () => {
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const call = async (method, pathName, body, auth = true) => {
  const res = await fetch(base + pathName, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
};

test('health', async () => {
  const r = await call('GET', '/api/health', null, false);
  assert.equal(r.status, 200);
  assert.equal(r.data.backend, 'json');
});

test('auth, project CRUD with embedded slides, brand kit, theme stats', async () => {
  let r = await call('POST', '/api/auth/register',
    { name: 'Test Maker', email: 'maker@example.com', password: 'secret1' }, false);
  assert.equal(r.status, 201);
  token = r.data.token;
  assert.ok(token);

  const { sampleProject } = await import('../../shared/carousel.mjs');
  r = await call('POST', '/api/projects', sampleProject());
  assert.equal(r.status, 201);
  projectId = r.data.project.id;
  assert.equal(r.data.project.slides.length, 6);

  const edited = { ...r.data.project, title: 'Edited carousel', theme: 'minimal' };
  edited.slides = edited.slides.slice(0, 3);
  r = await call('PUT', `/api/projects/${projectId}`, edited);
  assert.equal(r.status, 200);
  assert.equal(r.data.project.slides.length, 3);
  assert.equal(r.data.project.theme, 'minimal');

  r = await call('GET', '/api/projects');
  assert.equal(r.data.projects.length, 1);

  r = await call('PUT', '/api/brand-kit', { brand: { handle: '@maker', logoText: 'MAKER', primary: '#123456', secondary: '#111014' } });
  assert.equal(r.data.brand.handle, '@maker');
  r = await call('GET', '/api/brand-kit');
  assert.equal(r.data.brand.primary, '#123456');

  r = await call('GET', '/api/stats/themes');
  assert.deepEqual(r.data.themes[0], { theme: 'minimal', count: 1 });

  r = await call('POST', '/api/projects', { slides: [] });
  assert.equal(r.status, 400);

  r = await call('DELETE', `/api/projects/${projectId}`);
  assert.equal(r.data.ok, true);
  r = await call('GET', '/api/projects');
  assert.equal(r.data.projects.length, 0);
});

test('unauthenticated project access is rejected', async () => {
  const r = await call('GET', '/api/projects', null, false);
  assert.equal(r.status, 401);
});
