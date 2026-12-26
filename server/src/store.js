// Data store with two backends, same interface:
//  - MONGO_URI set   -> MongoDB via Mongoose (the learning path)
//  - MONGO_URI unset -> local JSON file, so the app runs anywhere
// Honest note: the Mongoose path mirrors the tested JSON path but has not
// been run against a real Atlas cluster yet. That is exercise zero in LEARN.md.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'db.json');
const useMongo = Boolean(process.env.MONGO_URI);
let models = null;
let memory = null;

function loadJson() {
  if (memory) return memory;
  try { memory = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { memory = { users: [], projects: [], brandKits: [] }; }
  return memory;
}
function saveJson() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(memory, null, 2));
}
const id = () => crypto.randomUUID();

async function connect() {
  if (!useMongo) return 'json';
  const mongoose = require('mongoose');
  await mongoose.connect(process.env.MONGO_URI);
  models = require('./models');
  return 'mongo';
}

const pubProject = (p) => ({
  id: String(p._id || p.id), title: p.title, theme: p.theme,
  caption: p.caption, hashtags: p.hashtags, brand: p.brand,
  slides: p.slides, updatedAt: p.updatedAt
});

module.exports = {
  connect,
  backend: () => (useMongo ? 'mongo' : 'json'),

  async createUser({ name, email, passwordHash }) {
    if (useMongo) return models.User.create({ name, email, passwordHash });
    const db = loadJson();
    const user = { id: id(), name, email, passwordHash };
    db.users.push(user); saveJson(); return user;
  },
  async findUserByEmail(email) {
    if (useMongo) return models.User.findOne({ email }).lean();
    return loadJson().users.find((u) => u.email === email) || null;
  },
  async listProjects(userId) {
    if (useMongo) {
      const rows = await models.Project.find({ user: userId }).sort({ updatedAt: -1 }).lean();
      return rows.map(pubProject);
    }
    return loadJson().projects.filter((p) => p.userId === userId).map(pubProject);
  },
  async createProject(userId, data) {
    if (useMongo) return pubProject(await models.Project.create({ user: userId, ...data }));
    const db = loadJson();
    const project = { id: id(), userId, ...data, updatedAt: new Date().toISOString() };
    db.projects.unshift(project); saveJson(); return pubProject(project);
  },
  async updateProject(userId, projectId, data) {
    // Updating embedded slides = replacing the nested array in one write.
    if (useMongo) {
      const row = await models.Project.findOneAndUpdate(
        { _id: projectId, user: userId }, data, { new: true }).lean();
      return row ? pubProject(row) : null;
    }
    const db = loadJson();
    const project = db.projects.find((p) => p.id === projectId && p.userId === userId);
    if (!project) return null;
    Object.assign(project, data, { updatedAt: new Date().toISOString() });
    saveJson(); return pubProject(project);
  },
  async deleteProject(userId, projectId) {
    if (useMongo) {
      const r = await models.Project.deleteOne({ _id: projectId, user: userId });
      return r.deletedCount > 0;
    }
    const db = loadJson();
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => !(p.id === projectId && p.userId === userId));
    saveJson(); return db.projects.length < before;
  },
  async getBrandKit(userId) {
    if (useMongo) {
      const row = await models.BrandKit.findOne({ user: userId }).lean();
      return row ? row.brand : null;
    }
    const row = loadJson().brandKits.find((b) => b.userId === userId);
    return row ? row.brand : null;
  },
  async saveBrandKit(userId, brand) {
    if (useMongo) {
      const row = await models.BrandKit.findOneAndUpdate(
        { user: userId }, { brand }, { new: true, upsert: true }).lean();
      return row.brand;
    }
    const db = loadJson();
    const row = db.brandKits.find((b) => b.userId === userId);
    if (row) row.brand = brand; else db.brandKits.push({ userId, brand });
    saveJson(); return brand;
  },
  async themeStats(userId) {
    // Aggregation pipeline: group projects by theme, count, sort.
    if (useMongo) {
      const mongoose = require('mongoose');
      return models.Project.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: '$theme', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, theme: '$_id', count: 1 } }
      ]);
    }
    const counts = {};
    for (const p of loadJson().projects.filter((x) => x.userId === userId)) {
      counts[p.theme] = (counts[p.theme] || 0) + 1;
    }
    return Object.entries(counts).map(([theme, count]) => ({ theme, count }))
      .sort((a, b) => b.count - a.count);
  }
};
