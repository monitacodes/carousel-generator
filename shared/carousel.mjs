// Shared carousel logic: used by the browser (standalone demo) and the API.
// Transparent, dependency-free, and easy to read in VS Code.

export const SLIDE_TYPES = ['hook', 'point', 'quote', 'list', 'stat', 'cta'];

export const SLIDE_TYPE_LABELS = {
  hook: 'Hook', point: 'Point', quote: 'Quote', list: 'List', stat: 'Stat', cta: 'Call to action'
};

// Theme packs: distinct colours + system font stacks, so canvas PNG export
// renders identically everywhere with no web-font loading race.
export const THEMES = {
  bold: {
    key: 'bold', name: 'Bold', bg: '#0b3d2e', panel: '#114b38', ink: '#fff8e7',
    accent: '#e63946', accent2: '#f2c14e', muted: '#cfe3d4',
    font: '"Arial Black", Arial, Helvetica, sans-serif', bodyFont: 'Arial, Helvetica, sans-serif',
    uppercase: true, radius: 18
  },
  minimal: {
    key: 'minimal', name: 'Minimal', bg: '#fdf6e9', panel: '#ffffff', ink: '#123524',
    accent: '#c1272d', accent2: '#dcebd8', muted: '#5a6b5e',
    font: 'Georgia, "Times New Roman", serif', bodyFont: 'Georgia, "Times New Roman", serif',
    uppercase: false, radius: 6
  },
  playful: {
    key: 'playful', name: 'Playful', bg: '#fff3d6', panel: '#ffffff', ink: '#3a2415',
    accent: '#d62828', accent2: '#2a9d5c', muted: '#6b5546',
    font: '"Comic Sans MS", "Chalkboard SE", Verdana, sans-serif', bodyFont: 'Verdana, Geneva, sans-serif',
    uppercase: false, radius: 28
  },
  elegant: {
    key: 'elegant', name: 'Elegant', bg: '#08291e', panel: '#0e3a2a', ink: '#f7ecd2',
    accent: '#d9a441', accent2: '#c1272d', muted: '#b9c9b4',
    font: '"Playfair Display", Georgia, serif', bodyFont: 'Georgia, serif',
    uppercase: false, radius: 10
  }
};

export const BACKGROUNDS = ['theme', 'accent', 'ink', 'soft'];

let counter = 0;
export function newId(prefix = 'id') {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 7)}`;
}

export function blankSlide(type = 'point') {
  const defaults = {
    hook: { title: 'Your big hook goes here', body: 'One promise. One swipe.' },
    point: { title: 'Make one clear point', body: 'Say it plainly, then prove it in the next line.' },
    quote: { title: '“A line worth saving.”', body: '— Who said it' },
    list: { title: 'Three things to remember', body: 'First thing\nSecond thing\nThird thing' },
    stat: { title: '72%', body: 'of people stop scrolling for a number they can feel.' },
    cta: { title: 'Save this for later', body: 'Follow for one practical idea every week.' }
  };
  const d = defaults[type] || defaults.point;
  return {
    id: newId('slide'), type, title: d.title, body: d.body,
    background: 'theme', textSize: 'medium', align: 'left', pattern: 'none', gradient: 'none', stickers: [], titleScale: 1, spacing: 8
  };
}

export function sampleProject() {
  return {
    id: 'sample-carousel',
    title: '5 Cozy Christmas Ideas',
    theme: 'bold',
    caption: 'Five small ways to make the season feel warm and unhurried. Swipe for the list, save it for a quiet evening.',
    hashtags: '#Christmas #CozyChristmas #HolidayIdeas #SlowLiving',
    brand: { handle: '@yourhandle', logoText: 'YOUR BRAND', primary: '#c1272d', secondary: '#0b3d2e' },
    slides: [
      { id: 's1', type: 'hook', title: '5 cozy Christmas ideas', body: 'Small, warm, and easy to actually do. Swipe →', background: 'theme', textSize: 'large', align: 'left', pattern: 'confetti', gradient: 'holly', stickers: ['🎄'], titleScale: 1, spacing: 8 },
      { id: 's2', type: 'point', title: 'Start with the lights', body: 'Dim the big lights, plug in the tree, and let the room do the decorating.', background: 'accent', textSize: 'medium', align: 'left', pattern: 'dots', gradient: 'none', stickers: ['⭐'], titleScale: 1, spacing: 8 },
      { id: 's3', type: 'stat', title: '10 min', body: 'That is all a hot cocoa break takes to reset a busy December day.', background: 'theme', textSize: 'large', align: 'center', pattern: 'none', gradient: 'pine', stickers: ['☕'], titleScale: 1, spacing: 8 },
      { id: 's4', type: 'list', title: 'A cozy evening list', body: 'Bake something simple\nWrite three cards by hand\nTake a lights walk\nEnd with a favourite film', background: 'soft', textSize: 'medium', align: 'left', pattern: 'grid', gradient: 'none', stickers: ['🍪'], titleScale: 1, spacing: 8 },
      { id: 's5', type: 'quote', title: '“The best gifts are unhurried hours.”', body: '— A note for December', background: 'ink', textSize: 'medium', align: 'center', pattern: 'waves', gradient: 'none', stickers: ['🕯️'], titleScale: 1, spacing: 8 },
      { id: 's6', type: 'cta', title: 'Save this list', body: 'Pick one idea this week. Follow for one cozy seasonal idea every week.', background: 'accent', textSize: 'large', align: 'left', pattern: 'confetti', gradient: 'cranberry', stickers: ['🎁','📌'], titleScale: 1, spacing: 8 }
    ]
  };
}


export const PATTERNS = ['none', 'dots', 'grid', 'waves', 'confetti'];
export const GRADIENTS = {
  none: null,
  holly: ['#0b3d2e', '#c1272d'],
  pine: ['#06231a', '#1d6a4a'],
  cranberry: ['#7f1d1d', '#e63946'],
  gold: ['#8a5a12', '#f2c14e'],
  cream: ['#fdf6e9', '#f6d9a8']
};
export const STICKERS = ['🎄','⭐','🎁','❄️','🔔','🕯️','🍪','☕','✨','❤️','👉','📌','💡','🔥','✅','🎉'];
export const SWEET_SPOTS = {
  hook: [18, 48], point: [14, 44], quote: [20, 70], list: [12, 40], stat: [3, 12], cta: [10, 36]
};
const POWER_WORDS = ['free','easy','simple','secret','proven','quick','best','new','save','stop','start','never','always','cozy','warm','love','how','why','mistake','ideas','tips'];
export function hookScore(slide = {}) {
  const title = String(slide.title || '').trim();
  const body = String(slide.body || '').trim();
  if (!title) return { score: 0, label: 'Add a title', tips: ['A clear title is the hook.'] };
  let score = 35; const tips = [];
  const [lo, hi] = SWEET_SPOTS[slide.type] || [14, 48];
  if (title.length >= lo && title.length <= hi) score += 25;
  else if (title.length < lo) { score += 8; tips.push('Title is short; add a specific detail.'); }
  else { score += 5; tips.push('Title is long; trim to the sharpest words.'); }
  const lower = title.toLowerCase();
  if (POWER_WORDS.some((w) => lower.includes(w))) score += 15; else tips.push('Try a power word like easy, save, or cozy.');
  if (/\d/.test(title)) score += 10;
  if (title.includes('?')) score += 5;
  if (body.length >= 30 && body.length <= 180) score += 10;
  else if (body.length > 220) tips.push('Body is dense; one idea per slide reads better.');
  score = Math.max(0, Math.min(100, score));
  const label = score >= 80 ? 'Strong hook' : score >= 60 ? 'Good hook' : score >= 40 ? 'Getting there' : 'Needs punch';
  return { score, label, tips };
}
function tplSlides(rows) {
  return rows.map((r, i) => ({ id: `tpl-${i + 1}`, background: 'theme', textSize: 'medium', align: 'left', pattern: 'none', gradient: 'none', stickers: [], titleScale: 1, spacing: 8, ...r }));
}
export const TEMPLATES = [
  { key: 'christmas', name: 'Christmas cozy', blurb: 'Warm seasonal list', theme: 'bold',
    build: () => ({ ...sampleProject(), id: 'template-christmas' }) },
  { key: 'tips', name: 'Tips that work', blurb: 'Practical how-to set', theme: 'minimal',
    build: () => ({ id: 'template-tips', title: '5 Morning Habits That Stick', theme: 'minimal',
      caption: 'Small habits, real mornings. Save this and try one tomorrow.', hashtags: '#Habits #MorningRoutine #SlowLiving',
      brand: { handle: '@yourhandle', logoText: 'YOUR BRAND', primary: '#c1272d', secondary: '#0b3d2e' },
      slides: tplSlides([
        { type: 'hook', title: '5 morning habits that stick', body: 'No 5am club required. Swipe →', textSize: 'large', pattern: 'dots', stickers: ['☀️'] },
        { type: 'point', title: 'Light before phone', body: 'Open a curtain first. Your brain wakes up faster than your feed.', background: 'soft' },
        { type: 'stat', title: '2 min', body: 'That is all a stretch-and-water reset takes.', align: 'center', textSize: 'large', gradient: 'pine' },
        { type: 'list', title: 'The tiny checklist', body: 'Make the bed\nDrink a full glass of water\nWrite one priority\nStep outside once', background: 'accent' },
        { type: 'quote', title: '“How we spend our days is how we spend our lives.”', body: '— Annie Dillard', align: 'center', background: 'ink' },
        { type: 'cta', title: 'Save this for tomorrow', body: 'Pick one habit. Follow for one practical idea every week.', textSize: 'large', stickers: ['📌'] }
      ]) }) },
  { key: 'quotes', name: 'Quote set', blurb: 'Calm words, big type', theme: 'elegant',
    build: () => ({ id: 'template-quotes', title: 'Words for a Quiet Week', theme: 'elegant',
      caption: 'A few lines to carry into the week. Which one stays with you?', hashtags: '#Quotes #MindfulLiving #SlowLiving',
      brand: { handle: '@yourhandle', logoText: 'YOUR BRAND', primary: '#c1272d', secondary: '#0b3d2e' },
      slides: tplSlides([
        { type: 'hook', title: 'Words for a quiet week', body: 'Four lines worth saving. Swipe →', textSize: 'large', pattern: 'waves', stickers: ['✨'] },
        { type: 'quote', title: '“Nature does not hurry, yet everything is accomplished.”', body: '— Lao Tzu', align: 'center' },
        { type: 'quote', title: '“Wherever you go, go with all your heart.”', body: '— Confucius', align: 'center', background: 'accent' },
        { type: 'quote', title: '“The best way out is always through.”', body: '— Robert Frost', align: 'center', gradient: 'holly' },
        { type: 'cta', title: 'Save the one you needed', body: 'Share it with someone having a loud week.', textSize: 'large', stickers: ['❤️'] }
      ]) }) },
  { key: 'launch', name: 'Product launch', blurb: 'Generic launch story', theme: 'playful',
    build: () => ({ id: 'template-launch', title: 'Meet Our New Candle', theme: 'playful',
      caption: 'Our winter candle is here: cedar, orange, and a little clove.', hashtags: '#NewLaunch #SmallBusiness #CozyHome',
      brand: { handle: '@yourhandle', logoText: 'YOUR BRAND', primary: '#c1272d', secondary: '#0b3d2e' },
      slides: tplSlides([
        { type: 'hook', title: 'It is finally here', body: 'Our winter candle, poured in small batches. Swipe →', textSize: 'large', pattern: 'confetti', stickers: ['🕯️','🎉'] },
        { type: 'point', title: 'Cedar, orange, clove', body: 'Smells like a cabin doorway in December, minus the cold.', background: 'soft' },
        { type: 'stat', title: '45 hrs', body: 'of burn time from one hand-poured jar.', align: 'center', textSize: 'large', gradient: 'cranberry' },
        { type: 'list', title: 'Why people love it', body: 'Clean soy wax\nReusable amber jar\nGift-ready box included', background: 'accent' },
        { type: 'cta', title: 'Tap the link to order', body: 'First batch is small. When it is gone, it is gone.', textSize: 'large', stickers: ['👉'] }
      ]) }) }
];
export function templateProject(key) {
  const t = TEMPLATES.find((x) => x.key === key) || TEMPLATES[0];
  return normalizeProject(t.build());
}

export function slideColors(slide, theme, brand) {
  const accent = (brand && brand.primary) || theme.accent;
  switch (slide.background) {
    case 'accent': return { bg: accent, ink: '#ffffff', muted: 'rgba(255,255,255,0.85)', accent: '#ffffff' };
    case 'ink': return { bg: '#0b3d2e', ink: '#ffffff', muted: '#cfe3d4', accent };
    case 'soft': return { bg: theme.accent2, ink: '#1c1420', muted: '#4c3a48', accent: '#a31f24' };
    default: return { bg: theme.bg, ink: theme.ink, muted: theme.muted, accent };
  }
}

const clean = (v, max) => String(v ?? '').slice(0, max).trim();
const hex = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(v || '') ? v : fallback);

export function normalizeSlide(raw = {}) {
  return {
    id: clean(raw.id, 80) || newId('slide'),
    type: SLIDE_TYPES.includes(raw.type) ? raw.type : 'point',
    title: clean(raw.title, 140),
    body: clean(raw.body, 600),
    background: BACKGROUNDS.includes(raw.background) ? raw.background : 'theme',
    textSize: ['small', 'medium', 'large'].includes(raw.textSize) ? raw.textSize : 'medium',
    align: ['left', 'center'].includes(raw.align) ? raw.align : 'left',
    pattern: PATTERNS.includes(raw.pattern) ? raw.pattern : 'none',
    gradient: GRADIENTS[raw.gradient] !== undefined ? raw.gradient : 'none',
    stickers: Array.isArray(raw.stickers) ? raw.stickers.filter((x) => STICKERS.includes(x)).slice(0, 3) : [],
    titleScale: Math.min(1.4, Math.max(0.7, Number(raw.titleScale) || 1)),
    spacing: Math.min(24, Math.max(0, Number(raw.spacing ?? 8) || 0))
  };
}

export function normalizeProject(raw = {}) {
  const slides = Array.isArray(raw.slides) ? raw.slides.slice(0, 20).map(normalizeSlide) : [];
  return {
    title: clean(raw.title, 120) || 'Untitled carousel',
    theme: THEMES[raw.theme] ? raw.theme : 'bold',
    caption: clean(raw.caption, 1000),
    hashtags: clean(raw.hashtags, 300),
    brand: {
      handle: clean(raw.brand?.handle, 60) || '@yourhandle',
      logoText: clean(raw.brand?.logoText, 40) || 'YOUR BRAND',
      primary: hex(raw.brand?.primary, '#c1272d'),
      secondary: hex(raw.brand?.secondary, '#0b3d2e')
    },
    slides: slides.length ? slides : [blankSlide('hook')]
  };
}

export function validateProject(raw = {}) {
  const errors = [];
  if (!Array.isArray(raw.slides) || raw.slides.length === 0) errors.push('A carousel needs at least one slide.');
  if (Array.isArray(raw.slides) && raw.slides.length > 20) errors.push('Keep it to 20 slides or fewer.');
  (raw.slides || []).forEach((s, i) => {
    if (!clean(s.title, 140)) errors.push(`Slide ${i + 1} needs a title.`);
  });
  return errors;
}

// Most-used themes across projects (mirrors the MongoDB aggregation).
export function themeStats(projects = []) {
  const counts = {};
  for (const p of projects) counts[p.theme] = (counts[p.theme] || 0) + 1;
  return Object.entries(counts)
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count);
}

export function moveSlide(slides, from, to) {
  const next = [...slides];
  if (from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
