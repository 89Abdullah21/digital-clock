// Shared shell: saved settings, themes, nav bar, settings panel, fullscreen, keep-screen-on.
// Runs in <head> so the saved theme and size are applied before the first paint.
(() => {
  'use strict';
  const root = document.documentElement;
  const page = root.dataset.page;
  const DIGITAL = ['digital', 'digital-blue', 'digital-red', 'digital-amber', 'digital-orange', 'pure-dark', 'dark', 'light', 'classic', 'green'];
  const FLIP = ['pure-dark', 'dark', 'light', 'green', 'flip-blue', 'flip-red', 'flip-orange', 'flip-yellow', 'flip-purple', 'flip-pink'];
  const PAGES = [['digital', '/', 'Digital Clock'], ['flip', '/flip-clock', 'Flip Clock'], ['timer', '/timer', 'Timer'], ['world', '/world-clock', 'World Clock']];
  const themes = page === 'flip' ? FLIP : DIGITAL;
  const prefix = { digital: 'digital-clock', flip: 'flip-clock', timer: 'timer-clock' }[page];

  const store = {
    get(key, fallback = null) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* private mode: settings just don't persist */ } },
    bool(key, fallback) { const v = this.get(key); return v === 'true' ? true : v === 'false' ? false : fallback; },
  };
  const clampScale = v => { const n = Math.round(parseInt(v, 10) / 10) * 10; return Number.isFinite(n) ? Math.min(180, Math.max(60, n)) : 100; };
  const setScale = v => root.style.setProperty('--scale', clampScale(v) / 100);

  if (prefix) {
    const saved = store.get(`${prefix}-template`);
    root.dataset.theme = themes.includes(saved) ? saved : themes[0];
    if (page !== 'flip') setScale(store.get(`${prefix}-scale`, 100));
  }

  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const icon = body => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${body}</svg>`;

  // ---- keep screen on -------------------------------------------------------
  const wake = {
    lock: null, on: store.bool('stay-on-enabled', false), pending: false,
    wanted() { return this.on || !!document.fullscreenElement; },
    // Safe to call at any time: brings the real lock in line with what is wanted.
    async sync() {
      if (!this.wanted()) { const l = this.lock; this.lock = null; await l?.release(); return; }
      if (this.lock || this.pending || document.hidden || !navigator.wakeLock) return;
      this.pending = true;
      try {
        const lock = await navigator.wakeLock.request('screen');
        this.lock = lock;
        lock.addEventListener('release', () => { if (this.lock === lock) this.lock = null; });
      } catch { /* refused, e.g. low battery: retried on next return to the page or click */ }
      this.pending = false;
      if (!this.wanted()) this.sync();
    },
  };
  // Browsers drop the lock whenever the page is hidden, so take it again on return.
  document.addEventListener('visibilitychange', () => wake.sync());
  document.addEventListener('fullscreenchange', () => wake.sync());
  document.addEventListener('click', () => wake.sync());

  // ---- settings panel ---------------------------------------------------------
  let panel;
  function openPanel(open) { panel.classList.toggle('open', open); document.body.classList.toggle('panel-open', open); }

  const ui = {
    segment(label, options, value, onChange) {
      const row = el(`<div class="row"><span>${label}</span><div class="segment" role="group" aria-label="${label}"></div></div>`);
      const buttons = options.map(([id, text]) => {
        const b = el(`<button type="button" data-value="${id}" aria-pressed="${id === value}">${text}</button>`);
        b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; buttons.forEach(x => x.setAttribute('aria-pressed', x === b)); onChange(id); };
        return b;
      });
      row.lastChild.append(...buttons);
      return row;
    },
    toggle(label, id, value, onChange) {
      const row = el(`<label class="row"><span>${label}</span><input type="checkbox" id="${id}" class="switch"></label>`);
      const input = row.querySelector('input');
      input.checked = value;
      input.onchange = () => onChange(input.checked);
      return row;
    },
    scale() {
      const key = `${prefix}-scale`;
      const row = el(`<label class="row"><span>Font size</span><input type="range" id="scale" min="60" max="180" step="10"><output></output></label>`);
      const input = row.querySelector('input'), out = row.querySelector('output');
      input.value = clampScale(store.get(key, 100));
      out.textContent = `${input.value}%`;
      input.oninput = () => { store.set(key, input.value); setScale(input.value); out.textContent = `${input.value}%`; };
      return row;
    },
    themes() {
      const box = el('<div class="themes"><h3>Clock template</h3></div>');
      const buttons = themes.map(name => {
        const title = name.replace('flip-', '').replace('-', ' ');
        const b = el(`<button type="button" data-theme-name="${name}" aria-pressed="${name === root.dataset.theme}"><span class="preview" data-theme="${name}">24:00</span>${title}</button>`);
        b.onclick = () => { store.set(`${prefix}-template`, name); apply(name); };
        return b;
      });
      const apply = name => { root.dataset.theme = name; buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.themeName === name)); };
      // Another tab changed the theme: follow it.
      addEventListener('storage', e => { if (e.key === `${prefix}-template`) apply(themes.includes(e.newValue) ? e.newValue : themes[0]); });
      box.append(...buttons);
      return box;
    },
    mount(...rows) {
      panel.append(...rows);
      if (innerWidth >= 1024) openPanel(true);
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    const nav = el(`<nav class="nav"><a class="brand" href="/">Clock</a><div class="pages">${PAGES.map(([id, href, text]) => `<a href="${href}"${id === page ? ' aria-current="page"' : ''}>${text.replace(' Clock', '<span> Clock</span>')}</a>`).join('')}</div><div class="tools"></div></nav>`);
    document.body.prepend(nav);
    if (!prefix) return; // no settings on the world clock and 404 pages
    const tool = (id, title, body, fn) => { const b = el(`<button type="button" id="${id}" title="${title}" aria-label="${title}">${icon(body)}</button>`); b.onclick = fn; nav.lastChild.append(b); return b; };
    tool('fullscreen', 'Fullscreen', '<path d="M8 3H3v5m18 0V3h-5m0 18h5v-5M3 16v5h5"/>', () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.());
    const stay = tool('stay-on', 'Keep screen on', '<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>', () => { wake.on = !wake.on; store.set('stay-on-enabled', wake.on); stay.setAttribute('aria-pressed', wake.on); });
    stay.setAttribute('aria-pressed', wake.on);
    wake.sync();
    const gear = tool('settings', 'Settings', '<path d="M4 6h10m4 0h2M4 12h2m4 0h10M4 18h8m4 0h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>', () => openPanel(!panel.classList.contains('open')));
    panel = el('<aside class="panel" aria-label="Settings"><h2>Settings</h2></aside>');
    document.body.append(panel);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') openPanel(false); });
    document.addEventListener('click', e => { if (!panel.contains(e.target) && !gear.contains(e.target) && innerWidth < 1024) openPanel(false); });
  });

  // Calls fn just after every whole second (or minute), and at once when the page is shown again.
  function everyTick(fn, unit = 1000) {
    let id;
    const run = () => { clearTimeout(id); if (document.hidden) return; fn(new Date()); id = setTimeout(run, unit - (Date.now() % unit) + 2); };
    document.addEventListener('visibilitychange', run);
    run();
  }
  const pad = n => String(n).padStart(2, '0');
  const longDate = d => d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Format / seconds / date switches used by both the digital and flip pages.
  function clockSettings(onChange) {
    const s = { h24: store.bool(`${prefix}-24hour`, true), seconds: store.bool(`${prefix}-seconds`, true), date: store.bool(`${prefix}-date`, false) };
    const set = (key, name) => v => { s[key] = v; store.set(`${prefix}-${name}`, v); onChange(); };
    ui.mount(
      ui.segment('Format', [['24', '24H'], ['12', '12H']], s.h24 ? '24' : '12', v => set('h24', '24hour')(v === '24')),
      ui.toggle('Seconds', 'opt-seconds', s.seconds, set('seconds', 'seconds')),
      ui.toggle('Day and year', 'opt-date', s.date, set('date', 'date')),
      ...(page === 'digital' ? [ui.scale()] : []), ui.themes());
    return s;
  }
  window.App = { store, ui, el, pad, longDate, everyTick, clockSettings };
})();
