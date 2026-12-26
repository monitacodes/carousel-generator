const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('./store');

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Shared validation/normalisation lives in shared/carousel.mjs (ESM).
// Loaded lazily so this CommonJS server can import it.
let shared = null;
async function loadShared() {
  if (!shared) shared = await import('../../shared/carousel.mjs');
  return shared;
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in first.' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Your session expired. Please log in again.' });
  }
}
const sign = (user) => jwt.sign(
  { sub: String(user._id || user.id), email: user.email, name: user.name },
  SECRET, { expiresIn: '7d' });

app.get('/api/health', (req, res) => res.json({ ok: true, backend: store.backend() }));

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, email and a 6+ character password are required.' });
  }
  const cleanEmail = String(email).toLowerCase().trim();
  if (await store.findUserByEmail(cleanEmail)) {
    return res.status(409).json({ error: 'That email already has an account. Log in instead.' });
  }
  const user = await store.createUser({
    name: String(name).slice(0, 80), email: cleanEmail,
    passwordHash: await bcrypt.hash(password, 10)
  });
  res.status(201).json({ token: sign(user), user: { name: user.name, email: user.email } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = email ? await store.findUserByEmail(String(email).toLowerCase().trim()) : null;
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ error: 'Email or password did not match.' });
  }
  res.json({ token: sign(user), user: { name: user.name, email: user.email } });
});

app.get('/api/projects', auth, async (req, res) => {
  res.json({ projects: await store.listProjects(req.user.sub) });
});

app.post('/api/projects', auth, async (req, res) => {
  const { normalizeProject, validateProject } = await loadShared();
  const errors = validateProject(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors[0], errors });
  const project = await store.createProject(req.user.sub, normalizeProject(req.body));
  res.status(201).json({ project });
});

app.put('/api/projects/:id', auth, async (req, res) => {
  const { normalizeProject, validateProject } = await loadShared();
  const errors = validateProject(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors[0], errors });
  const project = await store.updateProject(req.user.sub, req.params.id, normalizeProject(req.body));
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json({ project });
});

app.delete('/api/projects/:id', auth, async (req, res) => {
  const ok = await store.deleteProject(req.user.sub, req.params.id);
  if (!ok) return res.status(404).json({ error: 'Project not found.' });
  res.json({ ok: true });
});

app.get('/api/brand-kit', auth, async (req, res) => {
  res.json({ brand: await store.getBrandKit(req.user.sub) });
});

app.put('/api/brand-kit', auth, async (req, res) => {
  const { normalizeProject } = await loadShared();
  const brand = normalizeProject({ brand: req.body?.brand || req.body, slides: [{ title: 'x' }] }).brand;
  res.json({ brand: await store.saveBrandKit(req.user.sub, brand) });
});

app.get('/api/stats/themes', auth, async (req, res) => {
  res.json({ themes: await store.themeStats(req.user.sub) });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

module.exports = app;
