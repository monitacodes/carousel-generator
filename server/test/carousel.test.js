const test = require('node:test');
const assert = require('node:assert/strict');

test('sample project, themes, validation, move, stats', async () => {
  const m = await import('../../shared/carousel.mjs');
  const sample = m.sampleProject();
  assert.equal(sample.slides.length, 6);
  assert.deepEqual(Object.keys(m.THEMES).sort(), ['bold', 'elegant', 'minimal', 'playful']);
  assert.equal(m.validateProject(sample).length, 0);
  assert.ok(m.validateProject({ slides: [] }).length > 0);
  assert.ok(m.validateProject({ slides: [{ title: '' }] }).length > 0);
  const moved = m.moveSlide(sample.slides, 0, 2);
  assert.equal(moved[2].id, 's1');
  assert.equal(m.moveSlide(sample.slides, -1, 0).length, 6);
  const stats = m.themeStats([{ theme: 'bold' }, { theme: 'bold' }, { theme: 'minimal' }]);
  assert.deepEqual(stats[0], { theme: 'bold', count: 2 });
  const norm = m.normalizeProject({ theme: 'nope', slides: [{ type: 'bogus', title: 'Hi', background: 'x' }], brand: { primary: 'red' } });
  assert.equal(norm.theme, 'bold');
  assert.equal(norm.slides[0].type, 'point');
  assert.equal(norm.brand.primary, '#c1272d');
  const colors = m.slideColors({ background: 'accent' }, m.THEMES.bold, { primary: '#123456' });
  // Interactivity fields normalize and clamp
  const inter = m.normalizeSlide({ title: 'Hi', pattern: 'confetti', gradient: 'holly', stickers: ['🎄', 'bogus', '⭐', '🎁', '✨'], titleScale: 9, spacing: 99 });
  assert.equal(inter.pattern, 'confetti');
  assert.equal(inter.gradient, 'holly');
  assert.deepEqual(inter.stickers, ['🎄', '⭐', '🎁']);
  assert.equal(inter.titleScale, 1.4);
  assert.equal(inter.spacing, 24);
  assert.equal(m.normalizeSlide({ pattern: 'x', gradient: 'y' }).pattern, 'none');
  // Templates load full generic slide sets
  assert.deepEqual(m.TEMPLATES.map((t) => t.key), ['christmas', 'tips', 'quotes', 'launch']);
  for (const t of m.TEMPLATES) {
    const proj = m.templateProject(t.key);
    assert.ok(proj.slides.length >= 5, t.key);
    assert.equal(m.validateProject(proj).length, 0, t.key);
  }
  // Hook score rewards sweet-spot length + power words + numbers
  const strong = m.hookScore({ type: 'hook', title: '5 cozy Christmas ideas', body: 'Small, warm, and easy to actually do this week.' });
  const weak = m.hookScore({ type: 'hook', title: 'Hi', body: '' });
  assert.ok(strong.score > weak.score);
  assert.ok(strong.score >= 80);
  assert.equal(colors.bg, '#123456');
});
