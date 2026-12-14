/* app.js — router, registry, progress store, helpers */
(function (global) {
  'use strict';
  const STORE_KEY = 'qstudy-18435-v1';
  const defaults = () => ({ topics: {}, labs: {}, final: {}, cards: {}, quiz: { answered: 0, correct: 0, byTopic: {} }, gen: { tried: 0, correct: 0 }, days: [] });
  let store;
  try { store = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { store = defaults(); }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } };
  function touchDay() { const d = new Date().toISOString().slice(0, 10); if (!store.days.includes(d)) { store.days.push(d); save(); } }

  const KATEX_OPTS = {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }],
    throwOnError: false,
    macros: {
      '\\ket': '\\left|#1\\right\\rangle', '\\bra': '\\left\\langle #1\\right|', '\\braket': '\\left\\langle #1\\right\\rangle',
      '\\ketbra': '\\left|#1\\right\\rangle\\!\\left\\langle #2\\right|', '\\Tr': '\\operatorname{Tr}', '\\tr': '\\operatorname{Tr}',
      '\\CNOT': '\\mathrm{CNOT}', '\\SUM': '\\mathrm{SUM}', '\\Z': '\\mathbb{Z}', '\\gcd': '\\operatorname{gcd}', '\\ord': '\\operatorname{ord}'
    },
  };
  function math(node) { if (node && global.renderMathInElement) global.renderMathInElement(node, KATEX_OPTS); return node; }
  function tex(s, display = false) { if (global.katex) return global.katex.renderToString(s, { throwOnError: false, displayMode: display, macros: KATEX_OPTS.macros }); return display ? `$$${s}$$` : `$${s}$`; }
  function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.childElementCount === 1 ? t.content.firstElementChild : t.content; }
  function esc(s) { return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const rand = n => Math.floor(Math.random() * n);
  const pick = arr => arr[rand(arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- registries ----------
  const topics = []; const labs = []; const pages = {};
  const registerTopic = t => topics.push(t);
  const registerLab = l => labs.push(l);
  const registerPage = (name, p) => { pages[name] = p; };
  const topic = id => topics.find(t => t.id === id);
  const lab = id => labs.find(l => l.id === id);

  // ---------- sidebar ----------
  function topicStatus(id) { const s = store.topics[id]; if (!s) return ''; if (s.done) return 'done'; return 'part'; }
  function buildSidebar() {
    const nav = $('#sidebar');
    const pg = Object.entries(pages).filter(([, p]) => p.nav).sort((a, b) => (a[1].order || 0) - (b[1].order || 0));
    const group = g => pg.filter(([, p]) => p.group === g).map(([k, p]) => `<a href="#/${k}" data-route="${k}"><span class="ico">${p.icon || '•'}</span>${esc(p.title)}</a>`).join('');
    nav.innerHTML = `
      ${group('main')}
      <h4>Practice</h4>${group('practice')}
      <h4>Learn · by unit</h4>
      ${topics.map(t => `<a href="#/learn/${t.id}" data-route="learn/${t.id}"><span class="dot ${topicStatus(t.id)}"></span>${esc(t.short || t.title)}</a>`).join('')}
      <h4>Interactive labs</h4>
      ${labs.map(l => `<a href="#/lab/${l.id}" data-route="lab/${l.id}"><span class="ico">${l.icon || '⚗'}</span>${esc(l.title)}</a>`).join('')}
      <h4>Reference</h4>${group('ref')}
      <p class="small muted" style="padding:0 10px;margin-top:18px">Progress is saved in this browser (localStorage).</p>`;
    highlightNav();
  }
  function highlightNav() {
    const r = (location.hash.replace(/^#\/?/, '').split('?')[0]) || 'home';
    $$('#sidebar a').forEach(a => a.classList.toggle('active', a.dataset.route === r));
  }

  // ---------- router ----------
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const params = Object.fromEntries(new URLSearchParams(qs || ''));
    const parts = (path || 'home').split('/').filter(Boolean);
    return { parts, params };
  }
  let cleanup = null;
  function route() {
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignore */ } }
    cleanup = null;
    const { parts, params } = parseHash();
    const view = $('#view'); view.innerHTML = '';
    let title = '18.435 Study Hub';
    try {
      if (parts[0] === 'learn' && topic(parts[1])) {
        const t = topic(parts[1]); title = t.title; renderTopic(view, t);
      } else if (parts[0] === 'lab' && lab(parts[1])) {
        const l = lab(parts[1]); title = l.title; store.labs[l.id] = (store.labs[l.id] || 0) + 1; save();
        view.appendChild(h(`<div><h1>${esc(l.title)}</h1><p class="muted">${l.desc || ''}</p></div>`));
        const box = document.createElement('div'); view.appendChild(box);
        cleanup = l.render(box, params) || null;
      } else if (pages[parts[0]]) {
        const p = pages[parts[0]]; title = p.title; cleanup = p.render(view, params, parts.slice(1)) || null;
      } else { title = 'Dashboard'; cleanup = pages.home.render(view, params) || null; }
    } catch (e) { console.error(e); view.innerHTML = `<div class="callout bad"><b>Something went wrong rendering this page.</b><br><code>${esc(e.message)}</code></div>`; }
    document.title = title + ' · 18.435 Study Hub';
    math(view); highlightNav(); view.focus({ preventScroll: true }); window.scrollTo(0, 0);
    $('#sidebar').classList.remove('open'); touchDay(); updateStreak();
  }

  function renderTopic(view, t) {
    store.topics[t.id] = store.topics[t.id] || { visits: 0 }; store.topics[t.id].visits++; save();
    const idx = topics.indexOf(t); const prev = topics[idx - 1], next = topics[idx + 1];
    const done = !!store.topics[t.id].done;
    view.appendChild(h(`<div>
      <div class="muted small">Unit ${idx + 1} of ${topics.length} · ${esc(t.lectures || '')}</div>
      <h1>${esc(t.title)}</h1>
      ${t.labs && t.labs.length ? `<div class="btn-row">${t.labs.map(id => { const l = lab(id); return l ? `<a class="btn small" href="#/lab/${id}">${l.icon || '⚗'} Open lab: ${esc(l.title)}</a>` : ''; }).join('')}</div>` : ''}
      <div class="topic-body">${t.html}</div>
      ${t.check && t.check.length ? `<div class="card"><h2>Check yourself</h2><p class="muted small">Try each one before opening the answer.</p>${t.check.map((q, i) => `<div class="step"><p><b>${i + 1}.</b> ${q[0]}</p><details class="reveal"><summary>Show answer</summary>${q[1]}</details></div>`).join('')}</div>` : ''}
      <div class="btn-row" style="margin-top:18px">
        ${prev ? `<a class="btn" href="#/learn/${prev.id}">← ${esc(prev.short || prev.title)}</a>` : ''}
        <button class="btn ${done ? 'good' : 'primary'}" id="markDone">${done ? '✓ Marked as understood' : 'Mark unit as understood'}</button>
        ${next ? `<a class="btn" href="#/learn/${next.id}">${esc(next.short || next.title)} →</a>` : ''}
      </div></div>`));
    $('#markDone', view).onclick = e => { store.topics[t.id].done = !store.topics[t.id].done; save(); e.target.className = 'btn ' + (store.topics[t.id].done ? 'good' : 'primary'); e.target.textContent = store.topics[t.id].done ? '✓ Marked as understood' : 'Mark unit as understood'; buildSidebar(); };
  }

  function updateStreak() { const el = $('#streak'); if (el) el.textContent = `📅 ${store.days.length} study day${store.days.length === 1 ? '' : 's'}`; }

  function start() {
    const theme = localStorage.getItem(STORE_KEY + '-theme'); if (theme) document.documentElement.dataset.theme = theme;
    $('#themeBtn').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem(STORE_KEY + '-theme', t); };
    $('#menuBtn').onclick = () => $('#sidebar').classList.toggle('open');
    buildSidebar(); window.addEventListener('hashchange', route); route();
  }

  // ---------- small shared UI helpers ----------
  /** answer checker: compares numeric/complex expressions */
  function checkExpr(input, expected, tol = 1e-3) {
    try { const v = Q.parseExpr(input); const e = typeof expected === 'number' ? Q.c(expected) : expected; return Q.abs(Q.sub(v, e)) < tol; } catch (e) { return false; }
  }
  function bars(values, labels, opts = {}) {
    const max = opts.max || Math.max(1e-9, ...values.map(Math.abs));
    return `<div class="bars" style="height:${opts.height || 160}px">${values.map((v, i) => `<div class="bar ${v < 0 ? 'neg' : ''} ${opts.hl && opts.hl.includes(i) ? 'hl' : ''}" style="height:${Math.abs(v) / max * 100}%" title="${esc(labels[i])}: ${(+v).toFixed(4)}" data-i="${i}"></div>`).join('')}</div>
      <div class="bars-labels">${labels.map(l => `<span>${esc(l)}</span>`).join('')}</div>`;
  }

  global.App = { store, save, math, tex, h, esc, $, $$, rand, pick, shuffle, registerTopic, registerLab, registerPage, topics, labs, pages, topic, lab, start, buildSidebar, checkExpr, bars, route };
})(window);
