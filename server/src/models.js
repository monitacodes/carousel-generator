// Mongoose models. The MongoDB lesson in this repo: EMBEDDED documents.
// Slides live INSIDE the project document because they are always read and
// written together with it. BrandKit is its own collection, REFERENCED by
// user, because one kit is shared across many projects.
// See LEARN.md for when to embed and when to reference.
const mongoose = require('mongoose');

const slideSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['hook', 'point', 'quote', 'list', 'stat', 'cta'], default: 'point' },
  title: { type: String, maxlength: 140, default: '' },
  body: { type: String, maxlength: 600, default: '' },
  background: { type: String, enum: ['theme', 'accent', 'ink', 'soft'], default: 'theme' },
  textSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
  align: { type: String, enum: ['left', 'center'], default: 'left' },
  pattern: { type: String, enum: ['none', 'dots', 'grid', 'waves', 'confetti'], default: 'none' },
  gradient: { type: String, enum: ['none', 'holly', 'pine', 'cranberry', 'gold', 'cream'], default: 'none' },
  stickers: { type: [String], default: [] },
  titleScale: { type: Number, min: 0.7, max: 1.4, default: 1 },
  spacing: { type: Number, min: 0, max: 24, default: 8 }
}, { _id: false });

const brandSchema = new mongoose.Schema({
  handle: { type: String, maxlength: 60, default: '@yourhandle' },
  logoText: { type: String, maxlength: 40, default: 'YOUR BRAND' },
  primary: { type: String, default: '#c1272d' },
  secondary: { type: String, default: '#0b3d2e' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, maxlength: 120, default: 'Untitled carousel' },
  theme: { type: String, enum: ['bold', 'minimal', 'playful', 'elegant'], default: 'bold', index: true },
  caption: { type: String, maxlength: 1000, default: '' },
  hashtags: { type: String, maxlength: 300, default: '' },
  brand: { type: brandSchema, default: () => ({}) },
  slides: { type: [slideSchema], default: [] } // embedded: read/written with the project
}, { timestamps: true });

const brandKitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  brand: { type: brandSchema, default: () => ({}) }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Project: mongoose.models.Project || mongoose.model('Project', projectSchema),
  BrandKit: mongoose.models.BrandKit || mongoose.model('BrandKit', brandKitSchema)
};
