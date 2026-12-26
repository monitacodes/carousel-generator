import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  THEMES, SLIDE_TYPES, SLIDE_TYPE_LABELS, BACKGROUNDS, PATTERNS, GRADIENTS, STICKERS,
  TEMPLATES, SWEET_SPOTS, hookScore, templateProject,
  blankSlide, sampleProject, slideColors, normalizeProject, moveSlide, newId
} from '../../shared/carousel.mjs';

const LS_KEY = 'carousel-generator-project-v3';
const LS_TOKEN = 'carousel-generator-token';

// ---------- Canvas PNG export: drawn by hand, no html2canvas ----------
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const para of String(text || '').split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let line = words[0];
    for (const word of words.slice(1)) {
      if (ctx.measureText(`${line} ${word}`).width > maxWidth) { lines.push(line); line = word; }
      else line = `${line} ${word}`;
    }
    lines.push(line);
  }
  return lines;
}

function drawPattern(ctx, pattern, color, W, H) {
  if (!pattern || pattern === 'none') return;
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = color; ctx.strokeStyle = color;
  if (pattern === 'dots') {
    for (let x = 50; x < W; x += 90) for (let y = 50; y < H; y += 90) {
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pattern === 'grid') {
    ctx.lineWidth = 3;
    for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  } else if (pattern === 'waves') {
    ctx.lineWidth = 7;
    for (let row = 0; row < 9; row++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 90 + row * 150 + Math.sin(x / 90) * 26);
      ctx.stroke();
    }
  } else if (pattern === 'confetti') {
    const cols = ['#e63946', '#f2c14e', '#2a9d5c', '#fff8e7'];
    let seed = 42;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 130; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.save(); ctx.translate(rand() * W, rand() * H); ctx.rotate(rand() * Math.PI);
      ctx.fillRect(-14, -5, 28, 10); ctx.restore();
    }
  }
  ctx.restore();
}

export function drawSlide(canvas, slide, theme, brand, index, total) {
  const W = 1080, H = 1350;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const c = slideColors(slide, theme, brand);
  const grad = GRADIENTS[slide.gradient];
  if (grad) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, grad[0]); g.addColorStop(1, grad[1]);
    ctx.fillStyle = g;
  } else ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);
  drawPattern(ctx, slide.pattern, c.accent, W, H);
  // swipe-arrow motif: big ghost arrows top-right
  ctx.save();
  ctx.globalAlpha = 0.14; ctx.strokeStyle = c.accent; ctx.lineWidth = 26; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(760 + i * 90, 90); ctx.lineTo(850 + i * 90, 180); ctx.lineTo(760 + i * 90, 270);
    ctx.stroke();
  }
  ctx.restore();
  const pad = 92, maxW = W - pad * 2;
  const align = slide.align === 'center' ? 'center' : 'left';
  const x = align === 'center' ? W / 2 : pad;
  ctx.textAlign = align;
  // eyebrow: slide type
  ctx.fillStyle = c.accent;
  ctx.font = `700 34px ${theme.bodyFont}`;
  ctx.fillText(SLIDE_TYPE_LABELS[slide.type].toUpperCase(), x, 150);
  // title
  const titleSize = Math.round((slide.textSize === 'large' ? 104 : slide.textSize === 'small' ? 62 : 82) * (slide.titleScale || 1));
  ctx.fillStyle = c.ink;
  ctx.font = `${theme.key === 'bold' ? '900' : '700'} ${titleSize}px ${theme.font}`;
  const title = theme.uppercase ? slide.title.toUpperCase() : slide.title;
  const titleLines = wrapText(ctx, title, maxW);
  let y = slide.type === 'stat' ? 520 : 300;
  const lh = titleSize * 1.12 + (slide.spacing || 0);
  titleLines.forEach((line) => { ctx.fillText(line, x, y); y += lh; });
  // accent rule
  ctx.fillStyle = c.accent;
  const ruleX = align === 'center' ? W / 2 - 60 : pad;
  ctx.fillRect(ruleX, y + 6, 120, 12);
  y += 92;
  // body / list
  const bodySize = slide.textSize === 'large' ? 46 : slide.textSize === 'small' ? 34 : 40;
  ctx.font = `400 ${bodySize}px ${theme.bodyFont}`;
  ctx.fillStyle = c.muted;
  const bodyLines = slide.type === 'list'
    ? slide.body.split('\n').filter(Boolean).map((l) => `→  ${l}`)
    : wrapText(ctx, slide.body, maxW);
  bodyLines.forEach((line) => { ctx.fillText(line, x, y); y += bodySize * 1.45 + (slide.spacing || 0); });
  // stickers, bottom-right above footer
  if (slide.stickers?.length) {
    ctx.textAlign = 'right'; ctx.font = '92px Arial';
    ctx.fillText(slide.stickers.join(' '), W - pad, H - 210);
  }
  // footer: brand + handle + counter + dots
  ctx.textAlign = 'left';
  ctx.fillStyle = c.ink;
  ctx.font = `800 34px ${theme.bodyFont}`;
  ctx.fillText(brand.logoText || '', pad, H - 110);
  ctx.fillStyle = c.muted;
  ctx.font = `400 32px ${theme.bodyFont}`;
  ctx.fillText(brand.handle || '', pad, H - 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = c.muted;
  ctx.fillText(`${index + 1} / ${total}`, W - pad, H - 58);
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(W - pad - (total - 1 - i) * 34, H - 122, i === index ? 11 : 8, 0, Math.PI * 2);
    ctx.fillStyle = i === index ? c.accent : c.muted;
    ctx.globalAlpha = i === index ? 1 : 0.45;
    ctx.fill(); ctx.globalAlpha = 1;
  }
  if (index < total - 1) {
    ctx.textAlign = 'right'; ctx.fillStyle = c.accent;
    ctx.font = `800 36px ${theme.bodyFont}`;
    ctx.fillText('SWIPE →', W - pad, 150);
  }
  return canvas;
}

function downloadSlide(slide, theme, brand, index, total, projectTitle) {
  const canvas = document.createElement('canvas');
  drawSlide(canvas, slide, theme, brand, index, total);
  const a = document.createElement('a');
  a.download = `${projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'carousel'}-slide-${index + 1}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ---------- Slide preview (HTML mirror of the canvas export) ----------
function SlidePreview({ slide, theme, brand, index, total }) {
  const c = slideColors(slide, theme, brand);
  const title = theme.uppercase ? slide.title.toUpperCase() : slide.title;
  const grad = GRADIENTS[slide.gradient];
  const baseTitle = slide.textSize === 'large' ? 42 : slide.textSize === 'small' ? 26 : 34;
  return (
    <div className={`slide-preview bg-${slide.background}`} style={{
      background: grad ? `linear-gradient(140deg, ${grad[0]}, ${grad[1]})` : c.bg,
      color: grad ? '#fff8e7' : c.ink, fontFamily: theme.bodyFont,
      textAlign: slide.align, borderRadius: theme.radius
    }}>
      {slide.pattern && slide.pattern !== 'none' && <div className={`slide-pattern pattern-${slide.pattern}`} aria-hidden="true" />}
      <div className="slide-ghost" aria-hidden="true">›››</div>
      <div className="slide-eyebrow" style={{ color: c.accent }}>
        {SLIDE_TYPE_LABELS[slide.type]}
        {index < total - 1 && <span className="slide-swipe">Swipe →</span>}
      </div>
      <h3 className={`slide-title size-${slide.textSize}`}
        style={{ fontFamily: theme.font, fontSize: Math.round(baseTitle * (slide.titleScale || 1)) }}>{title}</h3>
      <div className="slide-rule" style={{ background: c.accent, marginLeft: slide.align === 'center' ? 'auto' : 0, marginRight: slide.align === 'center' ? 'auto' : 0 }} />
      {slide.type === 'list' ? (
        <ul className="slide-list" style={{ color: grad ? 'rgba(255,248,231,0.88)' : c.muted, gap: 8 + (slide.spacing || 0) }}>
          {slide.body.split('\n').filter(Boolean).map((l, i) => <li key={i}>→&ensp;{l}</li>)}
        </ul>
      ) : (
        <p className="slide-body" style={{ color: grad ? 'rgba(255,248,231,0.88)' : c.muted, lineHeight: 1.5 + (slide.spacing || 0) / 40 }}>{slide.body}</p>
      )}
      {slide.stickers?.length > 0 && (
        <div className="slide-stickers" aria-hidden="true">{slide.stickers.join(' ')}</div>
      )}
      <div className="slide-footer">
        <div>
          <strong>{brand.logoText}</strong>
          <span style={{ color: c.muted }}>{brand.handle}</span>
        </div>
        <div className="slide-dots" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i === index ? 'dot on' : 'dot'}
              style={{ background: i === index ? c.accent : c.muted }} />
          ))}
        </div>
        <span style={{ color: c.muted }}>{index + 1} / {total}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [project, setProject] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY));
      if (saved && saved.slides?.length) return { id: saved.id || 'local', ...normalizeProject(saved) };
    } catch { /* sample below */ }
    return sampleProject();
  });
  const [current, setCurrent] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [apiOnline, setApiOnline] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(LS_TOKEN) || '');
  const [user, setUser] = useState(null);
  const [savedProjects, setSavedProjects] = useState([]);
  const [themeStats, setThemeStats] = useState([]);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authMode, setAuthMode] = useState('register');
  const [dragIndex, setDragIndex] = useState(null);
  const [droppedIndex, setDroppedIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [playPaused, setPlayPaused] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [shuffleTick, setShuffleTick] = useState(0);
  const touchX = useRef(null);
  // Undo/redo history: debounced snapshots of the whole project.
  const historyRef = useRef({ past: [], future: [], last: null, applying: false });

  const theme = THEMES[project.theme] || THEMES.bold;
  const slide = project.slides[Math.min(current, project.slides.length - 1)];

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(project));
    const h = historyRef.current;
    if (h.applying) { h.applying = false; h.last = JSON.stringify(project); return; }
    const snap = JSON.stringify(project);
    if (h.last === null) { h.last = snap; return; }
    if (snap === h.last) return;
    const prev = h.last;
    const t = setTimeout(() => {
      h.past.push(prev); if (h.past.length > 60) h.past.shift();
      h.future = []; h.last = snap;
    }, 700);
    return () => clearTimeout(t);
  }, [project]);

  const undo = () => {
    const h = historyRef.current;
    if (!h.past.length) { setMessage('Nothing to undo yet.'); return; }
    h.future.push(JSON.stringify(project));
    const prev = h.past.pop();
    h.applying = true;
    setProject({ id: project.id, ...normalizeProject(JSON.parse(prev)) });
    setMessage('Undone.');
  };
  const redo = () => {
    const h = historyRef.current;
    if (!h.future.length) { setMessage('Nothing to redo.'); return; }
    h.past.push(JSON.stringify(project));
    const next = h.future.pop();
    h.applying = true;
    setProject({ id: project.id, ...normalizeProject(JSON.parse(next)) });
    setMessage('Redone.');
  };

  // Play mode: auto-advance like a real carousel, pause on hover/tap.
  useEffect(() => {
    if (!playing || playPaused) return undefined;
    const t = setInterval(() => {
      setCurrent((c) => (c + 1) % project.slides.length);
    }, 2600);
    return () => clearInterval(t);
  }, [playing, playPaused, project.slides.length]);

  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then((d) => setApiOnline(Boolean(d.ok)))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
      }
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (e.key === 'ArrowRight') setCurrent((c) => Math.min(c + 1, project.slides.length - 1));
      if (e.key === 'ArrowLeft') setCurrent((c) => Math.max(c - 1, 0));
      if (e.key.toLowerCase() === 'n') addSlide('point');
      if (e.key.toLowerCase() === 'd') duplicateSlide(current);
      if (e.key === ' ') { e.preventDefault(); setPlaying((v) => !v); }
      if (e.key === '?') setShowShortcuts((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const api = async (path, options = {}) => {
    const res = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  };

  const refreshSaved = async () => {
    if (!token) return;
    try {
      const [{ projects }, { themes }] = await Promise.all([
        api('/api/projects'), api('/api/stats/themes')
      ]);
      setSavedProjects(projects); setThemeStats(themes);
    } catch { /* stay silent in standalone */ }
  };
  useEffect(() => { refreshSaved(); }, [token]);

  const update = (patch) => setProject((p) => ({ ...p, ...patch }));
  const updateSlide = (patch) => setProject((p) => ({
    ...p, slides: p.slides.map((s, i) => (i === current ? { ...s, ...patch } : s))
  }));
  const updateBrand = (patch) => setProject((p) => ({ ...p, brand: { ...p.brand, ...patch } }));

  const addSlide = (type) => {
    const s = blankSlide(type);
    setProject((p) => ({ ...p, slides: [...p.slides.slice(0, current + 1), s, ...p.slides.slice(current + 1)] }));
    setCurrent(current + 1);
  };
  const duplicateSlide = (i) => {
    const copy = { ...project.slides[i], id: newId('slide') };
    setProject((p) => ({ ...p, slides: [...p.slides.slice(0, i + 1), copy, ...p.slides.slice(i + 1)] }));
    setCurrent(i + 1);
  };
  const deleteSlide = (i) => {
    if (project.slides.length <= 1) { setError('A carousel needs at least one slide.'); return; }
    setProject((p) => ({ ...p, slides: p.slides.filter((_, j) => j !== i) }));
    setCurrent(Math.max(0, Math.min(current, project.slides.length - 2)));
  };
  const move = (from, to) => {
    setProject((p) => ({ ...p, slides: moveSlide(p.slides, from, to) }));
    setCurrent(to);
  };

  const loadTemplate = (key) => {
    const t = templateProject(key);
    setProject({ ...t, brand: project.brand });
    setCurrent(0); setPlaying(false);
    setMessage(`Template loaded: ${TEMPLATES.find((x) => x.key === key)?.name}. Make it yours.`);
  };
  const shuffleStyle = () => {
    const themes = Object.keys(THEMES);
    const themeKey = themes[Math.floor(Math.random() * themes.length)];
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const gradKeys = Object.keys(GRADIENTS);
    const gradient = gradKeys[Math.floor(Math.random() * gradKeys.length)];
    setProject((p) => ({
      ...p, theme: themeKey,
      slides: p.slides.map((sl, i) => (i === current ? { ...sl, pattern, gradient } : sl))
    }));
    setShuffleTick((v) => v + 1);
    setMessage(`Shuffled: ${THEMES[themeKey].name} theme, ${pattern} pattern, ${gradient} gradient.`);
  };
  const toggleSticker = (sticker) => {
    const has = (slide.stickers || []).includes(sticker);
    const next = has ? slide.stickers.filter((x) => x !== sticker)
      : [...(slide.stickers || []), sticker].slice(-3);
    updateSlide({ stickers: next });
  };

  const exportAll = () => {
    project.slides.forEach((s, i) => {
      setTimeout(() => downloadSlide(s, theme, project.brand, i, project.slides.length, project.title), i * 350);
    });
    setMessage(`Downloading ${project.slides.length} slides at 1080×1350. Allow multiple downloads if your browser asks.`);
  };

  const copyCaption = async () => {
    const text = `${project.caption}\n\n${project.hashtags}`.trim();
    try { await navigator.clipboard.writeText(text); setMessage('Caption copied. Paste it into your post.'); }
    catch { setError('Copy was blocked by the browser. Select the caption text and copy manually.'); }
  };

  const handleAuth = async (e) => {
    e.preventDefault(); setError('');
    try {
      const path = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = authMode === 'register' ? authForm : { email: authForm.email, password: authForm.password };
      const data = await api(path, { method: 'POST', body: JSON.stringify(body) });
      localStorage.setItem(LS_TOKEN, data.token);
      setToken(data.token); setUser(data.user);
      setMessage(`Welcome, ${data.user.name}. Your projects now save to your account.`);
    } catch (err) { setError(err.message); }
  };

  const saveToAccount = async () => {
    setError('');
    try {
      const payload = JSON.stringify(normalizeProject(project));
      const isSaved = savedProjects.some((p) => p.id === project.id);
      const data = isSaved
        ? await api(`/api/projects/${project.id}`, { method: 'PUT', body: payload })
        : await api('/api/projects', { method: 'POST', body: payload });
      setProject((p) => ({ ...p, id: data.project.id }));
      await api('/api/brand-kit', { method: 'PUT', body: JSON.stringify({ brand: project.brand }) });
      await refreshSaved();
      setMessage('Saved to your account, brand kit included.');
    } catch (err) { setError(err.message); }
  };

  const progress = useMemo(
    () => Math.round(((current + 1) / project.slides.length) * 100),
    [current, project.slides.length]);

  return (
    <div className="page">
      <header className="hero no-print">
        <p className="eyebrow">Swipe-worthy, slide by slide ›››</p>
        <h1>Carousel Generator</h1>
        <p className="subtitle">Design a social carousel, preview it in a phone frame,
          export every slide at 1080×1350.</p>
        <p className="mode-note">
          {apiOnline
            ? 'Full-stack mode: accounts and saved projects are available.'
            : 'Standalone demo: sample carousel, saved on this device. Accounts need the backend running.'}
        </p>
      </header>

      {message && <div className="alert ok no-print" role="status">{message}</div>}
      {error && <div className="alert error no-print" role="alert">{error}</div>}

      <main className="layout no-print">
        <section className="panel editor" aria-label="Carousel editor">
          <label className="field">Carousel title
            <input value={project.title} onChange={(e) => update({ title: e.target.value })} />
          </label>

          <h2>Template gallery <span className="hint">one click, full slide set</span></h2>
          <div className="template-grid" role="group" aria-label="Starter templates">
            {TEMPLATES.map((t) => (
              <button key={t.key} type="button" className="template-card" onClick={() => loadTemplate(t.key)}>
                <strong>{t.name}</strong><span>{t.blurb}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" onClick={shuffleStyle}>🎲 Shuffle style</button>
            <button type="button" onClick={undo}>↩ Undo</button>
            <button type="button" onClick={redo}>↪ Redo</button>
            <button type="button" onClick={() => setShowShortcuts((v) => !v)} aria-expanded={showShortcuts}>⌨ Shortcuts</button>
          </div>
          {showShortcuts && (
            <div className="shortcuts-pop" role="note">
              <strong>Keyboard shortcuts</strong>
              <ul>
                <li>← → move between slides</li>
                <li>Space play / pause preview</li>
                <li>N new slide · D duplicate slide</li>
                <li>Ctrl+Z undo · Ctrl+Shift+Z redo</li>
                <li>? show / hide this help</li>
              </ul>
            </div>
          )}

          <h2>Theme pack</h2>
          <div className="theme-grid" role="group" aria-label="Theme packs">
            {Object.values(THEMES).map((t) => (
              <button key={t.key} type="button"
                className={project.theme === t.key ? 'theme-card selected' : 'theme-card'}
                style={{ background: t.bg, color: t.ink, fontFamily: t.font, borderRadius: t.radius }}
                onClick={() => update({ theme: t.key })}>
                <span className="theme-swatch" style={{ background: t.accent }} />
                {t.name}
              </button>
            ))}
          </div>

          <h2>Slides <span className="hint">drag to reorder, or use arrows</span></h2>
          <ol className="slide-list">
            {project.slides.map((s, i) => (
              <li key={s.id}
                className={`${i === current ? 'slide-row selected' : 'slide-row'}${droppedIndex === i ? ' dropped' : ''}${dragIndex === i ? ' dragging' : ''}`}
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (dragIndex !== null && dragIndex !== i) { move(dragIndex, i); setDroppedIndex(i); setTimeout(() => setDroppedIndex(null), 900); } setDragIndex(null); }}>
                <span className="drag-handle" aria-hidden="true">⠿</span>
                <button type="button" className="slide-row-main" onClick={() => setCurrent(i)}>
                  <strong>{i + 1}. {SLIDE_TYPE_LABELS[s.type]}</strong>
                  <span>{s.title || 'Untitled'}</span>
                </button>
                <span className="row-actions">
                  <button type="button" aria-label={`Move slide ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
                  <button type="button" aria-label={`Move slide ${i + 1} down`} disabled={i === project.slides.length - 1} onClick={() => move(i, i + 1)}>↓</button>
                  <button type="button" aria-label={`Duplicate slide ${i + 1}`} onClick={() => duplicateSlide(i)}>⧉</button>
                  <button type="button" aria-label={`Delete slide ${i + 1}`} onClick={() => deleteSlide(i)}>×</button>
                </span>
              </li>
            ))}
          </ol>
          <div className="add-row" role="group" aria-label="Add a slide">
            {SLIDE_TYPES.map((t) => (
              <button key={t} type="button" onClick={() => addSlide(t)}>+ {SLIDE_TYPE_LABELS[t]}</button>
            ))}
          </div>

          <h2>Edit slide {current + 1}</h2>
          <label className="field">Slide type
            <select value={slide.type} onChange={(e) => updateSlide({ type: e.target.value })}>
              {SLIDE_TYPES.map((t) => <option key={t} value={t}>{SLIDE_TYPE_LABELS[t]}</option>)}
            </select>
          </label>
          <label className="field">Title
            <input value={slide.title} maxLength={140} onChange={(e) => updateSlide({ title: e.target.value })} />
          </label>
          {(() => {
            const [lo, hi] = SWEET_SPOTS[slide.type] || [14, 48];
            const len = slide.title.length;
            const inSpot = len >= lo && len <= hi;
            const hook = hookScore(slide);
            return (
              <div className="meter-box">
                <div className="meter-row">
                  <span className={inSpot ? 'char-count ok' : 'char-count'}>
                    {len} chars · sweet spot {lo}–{hi} {inSpot ? '✓' : ''}
                  </span>
                  <span className="hook-label">{hook.label} · {hook.score}/100</span>
                </div>
                <div className="hook-track" role="meter" aria-valuenow={hook.score} aria-valuemin="0" aria-valuemax="100" aria-label="Hook score">
                  <div className="hook-fill" style={{ width: `${hook.score}%` }} />
                </div>
                {hook.tips[0] && <p className="hint">{hook.tips[0]}</p>}
              </div>
            );
          })()}
          <label className="field">{slide.type === 'list' ? 'List items, one per line' : 'Body'}
            <textarea rows={4} value={slide.body} maxLength={600}
              onChange={(e) => updateSlide({ body: e.target.value })} />
          </label>
          <div className="control-grid">
            <label className="field">Background
              <select value={slide.background} onChange={(e) => updateSlide({ background: e.target.value })}>
                {BACKGROUNDS.map((b) => <option key={b} value={b}>{b[0].toUpperCase() + b.slice(1)}</option>)}
              </select>
            </label>
            <label className="field">Text size
              <select value={slide.textSize} onChange={(e) => updateSlide({ textSize: e.target.value })}>
                <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
              </select>
            </label>
            <label className="field">Alignment
              <select value={slide.align} onChange={(e) => updateSlide({ align: e.target.value })}>
                <option value="left">Left</option><option value="center">Center</option>
              </select>
            </label>
          </div>

          <div className="control-grid">
            <label className="field">Pattern
              <select value={slide.pattern || 'none'} onChange={(e) => updateSlide({ pattern: e.target.value })}>
                {PATTERNS.map((pt) => <option key={pt} value={pt}>{pt[0].toUpperCase() + pt.slice(1)}</option>)}
              </select>
            </label>
            <label className="field">Gradient
              <select value={slide.gradient || 'none'} onChange={(e) => updateSlide({ gradient: e.target.value })}>
                {Object.keys(GRADIENTS).map((g) => <option key={g} value={g}>{g[0].toUpperCase() + g.slice(1)}</option>)}
              </select>
            </label>
          </div>
          <div className="gradient-row" role="group" aria-label="Gradient presets">
            {Object.entries(GRADIENTS).map(([g, cols]) => (
              <button key={g} type="button" title={g} aria-label={`${g} gradient`}
                className={(slide.gradient || 'none') === g ? 'gradient-swatch selected' : 'gradient-swatch'}
                style={{ background: cols ? `linear-gradient(140deg, ${cols[0]}, ${cols[1]})` : '#fff' }}
                onClick={() => updateSlide({ gradient: g })} />
            ))}
          </div>
          <h3>Stickers <span className="hint">tap to add, up to 3</span></h3>
          <div className="sticker-row" role="group" aria-label="Sticker picker">
            {STICKERS.map((st) => (
              <button key={st} type="button" aria-label={`Sticker ${st}`}
                className={(slide.stickers || []).includes(st) ? 'sticker-btn selected' : 'sticker-btn'}
                onClick={() => toggleSticker(st)}>{st}</button>
            ))}
          </div>
          <label className="field">Headline size · {Math.round((slide.titleScale || 1) * 100)}%
            <input type="range" min="0.7" max="1.4" step="0.05" value={slide.titleScale || 1}
              onChange={(e) => updateSlide({ titleScale: Number(e.target.value) })} />
          </label>
          <label className="field">Spacing · {slide.spacing ?? 8}px
            <input type="range" min="0" max="24" step="2" value={slide.spacing ?? 8}
              onChange={(e) => updateSlide({ spacing: Number(e.target.value) })} />
          </label>

          <h2>Brand kit</h2>
          <div className="control-grid">
            <label className="field">Handle
              <input value={project.brand.handle} onChange={(e) => updateBrand({ handle: e.target.value })} />
            </label>
            <label className="field">Logo text
              <input value={project.brand.logoText} onChange={(e) => updateBrand({ logoText: e.target.value })} />
            </label>
            <label className="field">Primary colour
              <input type="color" value={project.brand.primary} onChange={(e) => updateBrand({ primary: e.target.value })} />
            </label>
            <label className="field">Secondary colour
              <input type="color" value={project.brand.secondary} onChange={(e) => updateBrand({ secondary: e.target.value })} />
            </label>
          </div>

          <h2>Caption helper</h2>
          <label className="field">Caption
            <textarea rows={3} value={project.caption} onChange={(e) => update({ caption: e.target.value })} />
          </label>
          <label className="field">Hashtags
            <input value={project.hashtags} onChange={(e) => update({ hashtags: e.target.value })} />
          </label>
          <button type="button" onClick={copyCaption}>Copy caption + hashtags</button>
        </section>

        <section className="panel preview-panel" aria-label="Phone preview and export">
          <div className="play-row">
            <button type="button" className={playing ? 'primary' : ''}
              onClick={() => { setPlaying((v) => !v); setPlayPaused(false); }}>
              {playing ? '⏸ Pause play mode' : '▶ Play mode'}
            </button>
            <span className="hint">{playing ? (playPaused ? 'Paused — move away to resume' : 'Playing… hover or tap phone to pause') : 'Auto-plays like a real carousel'}</span>
          </div>
          {playing ? (
            <div className="play-segments" aria-hidden="true">
              {project.slides.map((sl, i) => (
                <span key={sl.id} className="play-segment">
                  <span key={`${i}-${current}-${playPaused}`}
                    className={i < current ? 'seg-fill done' : i === current ? `seg-fill active${playPaused ? ' paused' : ''}` : 'seg-fill'} />
                </span>
              ))}
            </div>
          ) : (
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          )}
          <div className={`phone${shuffleTick ? ' shuffle-pop' : ''}`} key={`phone-${shuffleTick}`}
            onMouseEnter={() => playing && setPlayPaused(true)}
            onMouseLeave={() => setPlayPaused(false)}
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (dx < -40) setCurrent((c) => Math.min(c + 1, project.slides.length - 1));
              if (dx > 40) setCurrent((c) => Math.max(c - 1, 0));
              touchX.current = null;
            }}>
            <div className="phone-notch" aria-hidden="true" />
            <div key={slide.id + current} className="slide-anim">
              <SlidePreview slide={slide} theme={theme} brand={project.brand}
                index={current} total={project.slides.length} />
            </div>
            <button type="button" className="tap-zone left" aria-label="Previous slide"
              onClick={() => { setPlayPaused(true); setCurrent((c) => Math.max(c - 1, 0)); }} />
            <button type="button" className="tap-zone right" aria-label="Next slide"
              onClick={() => { setPlayPaused(true); setCurrent((c) => Math.min(c + 1, project.slides.length - 1)); }} />
          </div>
          <div className="preview-nav">
            <button type="button" disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Prev</button>
            <span>Slide {current + 1} of {project.slides.length}</span>
            <button type="button" disabled={current === project.slides.length - 1}
              onClick={() => setCurrent(current + 1)}>Next →</button>
          </div>
          <p className="hint center">Tip: use ← → arrow keys, or swipe the phone.</p>
          <div className="export-row">
            <button type="button" className="primary"
              onClick={() => downloadSlide(slide, theme, project.brand, current, project.slides.length, project.title)}>
              Download this slide PNG
            </button>
            <button type="button" className="primary alt" onClick={exportAll}>
              Download all {project.slides.length} slides
            </button>
            <button type="button" onClick={() => window.print()}>Print contact sheet</button>
          </div>

          <hr />
          {token ? (
            <div>
              <h2>Your account</h2>
              <p>{user ? `Signed in as ${user.name}.` : 'Signed in.'}</p>
              <button type="button" className="primary" onClick={saveToAccount}>Save project + brand kit</button>
              {savedProjects.length > 0 && (
                <>
                  <h3>Saved projects</h3>
                  <ul className="saved-list">
                    {savedProjects.map((p) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => { setProject({ id: p.id, ...normalizeProject(p) }); setCurrent(0); }}>
                          {p.title} · {p.slides.length} slides · {THEMES[p.theme]?.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {themeStats.length > 0 && (
                <p className="hint">Most-used themes: {themeStats.map((t) => `${THEMES[t.theme]?.name || t.theme} (${t.count})`).join(', ')}</p>
              )}
              <button type="button" className="link-button"
                onClick={() => { localStorage.removeItem(LS_TOKEN); setToken(''); setUser(null); setSavedProjects([]); }}>
                Log out
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuth}>
              <h2>{authMode === 'register' ? 'Create account' : 'Log in'}</h2>
              <p className="hint">{apiOnline ? 'Save projects and your brand kit to your account.' : 'Accounts need the backend running (npm run dev). The demo above works without one.'}</p>
              {authMode === 'register' && (
                <label className="field">Name
                  <input value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
                </label>
              )}
              <label className="field">Email
                <input type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
              </label>
              <label className="field">Password
                <input type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
              </label>
              <button type="submit" className="primary" disabled={!apiOnline}>
                {authMode === 'register' ? 'Create account' : 'Log in'}
              </button>
              <button type="button" className="link-button"
                onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}>
                {authMode === 'register' ? 'Already have an account? Log in' : 'New here? Create account'}
              </button>
            </form>
          )}
          <button type="button" className="link-button"
            onClick={() => { setProject(sampleProject()); setCurrent(0); setMessage('Sample carousel restored.'); }}>
            Restore sample carousel
          </button>
        </section>
      </main>

      <section className="print-sheet" aria-hidden="true">
        <h1>{project.title}</h1>
        <p>{project.caption} {project.hashtags}</p>
        <div className="print-grid">
          {project.slides.map((s, i) => (
            <SlidePreview key={s.id} slide={s} theme={theme} brand={project.brand}
              index={i} total={project.slides.length} />
          ))}
        </div>
      </section>

      <footer className="site-footer no-print">
        Original full-stack project · React, Node/Express, MongoDB · Slides export at 1080×1350
      </footer>
    </div>
  );
}
