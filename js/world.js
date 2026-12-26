document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, el, pad } = App;
  const $ = id => document.getElementById(id);
  const KEY = 'worldClockTimezones';
  const DEFAULTS = ['New York', 'Brasilia', 'London', 'Sydney'].map(c => CITIES.find(x => x.city === c));
  const formats = {};
  let zones = DEFAULTS;
  try { const saved = JSON.parse(store.get(KEY)); if (Array.isArray(saved)) zones = saved.filter(z => z && z.city && valid(z.timezone)); } catch { /* unreadable: use defaults */ }
  const save = () => store.set(KEY, JSON.stringify(zones));
  function valid(tz) { try { parts(tz, new Date()); return true; } catch { return false; } }

  // ---- time zone maths, all from the browser's own time zone database ----------
  function parts(timeZone, date) {
    const f = formats[timeZone] ??= new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, +x.value]));
    return { ...p, day0: Date.UTC(p.year, p.month - 1, p.day) };
  }
  const offsetMin = (tz, d) => { const p = parts(tz, d); return Math.round((p.day0 + (p.hour * 60 + p.minute) * 60000 - Math.floor(d / 60000) * 60000) / 60000); };
  const offsetText = min => { const a = Math.abs(min); return `GMT${min < 0 ? '-' : '+'}${Math.floor(a / 60)}${a % 60 ? ':' + pad(a % 60) : ''}`; };
  // Short names such as AEDT or CET only exist in some English locales, so try several.
  function zoneName(timeZone, d) {
    for (const loc of ['en-US', 'en-GB', 'en-AU', 'en-NZ', 'en-IN', 'en-ZA']) {
      const n = new Intl.DateTimeFormat(loc, { timeZone, timeZoneName: 'short' }).formatToParts(d).find(p => p.type === 'timeZoneName')?.value;
      if (n && /^[A-Z]{3,5}$/.test(n) && (n !== 'GMT' || offsetMin(timeZone, d) === 0)) return n;
    }
    return '';
  }

  // ---- rows ------------------------------------------------------------------------
  const rows = $('rows');
  function render() {
    const all = [{ city: 'GMT', country: 'Greenwich', timezone: 'UTC' }, ...zones];
    rows.replaceChildren(...all.map((z, i) => {
      const row = el(`<div class="zone"${i ? ' draggable="true"' : ''}><div class="info"><div><strong></strong> <small class="code"></small><small class="country"></small></div><div class="now"><strong></strong><small></small></div></div>${Array.from({ length: 24 }, (_, h) => `<div class="hour" data-hour="${h}"></div>`).join('')}</div>`);
      row.dataset.zone = z.timezone;
      row.querySelector('strong').textContent = z.city;
      row.querySelector('.country').textContent = z.country;
      if (i) {
        const del = el('<button type="button" class="delete">×</button>');
        del.setAttribute('aria-label', `Remove ${z.city}`);
        del.onclick = () => { zones = zones.filter((_, k) => k !== i - 1); save(); render(); };
        row.append(del);
        row.ondragstart = e => { e.dataTransfer.setData('text/plain', String(i - 1)); e.dataTransfer.effectAllowed = 'move'; };
        row.ondragover = e => e.preventDefault();
        row.ondrop = e => { e.preventDefault(); const from = +e.dataTransfer.getData('text/plain'); if (!zones[from]) return; const next = [...zones]; next.splice(i - 1, 0, ...next.splice(from, 1)); zones = next; save(); render(); };
      }
      return row;
    }));
    highlight(null);
    update(new Date());
  }
  function update(now) {
    const utcDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    for (const row of rows.children) {
      const tz = row.dataset.zone, p = parts(tz, now);
      row.querySelector('.now strong').textContent = `${pad(p.hour)}:${pad(p.minute)}`;
      row.querySelector('.now small').textContent = new Date(p.day0).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: '2-digit' });
      if (tz !== 'UTC') row.querySelector('.code').textContent = [zoneName(tz, now), offsetText(offsetMin(tz, now))].filter(Boolean).join(' = ');
      row.querySelectorAll('.hour').forEach((cell, h) => {
        const q = parts(tz, new Date(utcDay + h * 3600000)), diff = Math.sign(q.day0 - utcDay);
        cell.textContent = pad(q.hour) + (q.minute ? `:${pad(q.minute)}` : '');
        if (diff) cell.dataset.day = diff > 0 ? 'D+1' : 'D-1'; else delete cell.dataset.day;
      });
    }
  }

  // ---- hovered hour, outlined across every row --------------------------------------
  const column = $('column');
  function highlight(hour) {
    const cells = hour === null ? [] : rows.querySelectorAll(`[data-hour="${hour}"]`);
    column.hidden = !cells.length;
    if (!cells.length) return;
    const first = cells[0], last = cells[cells.length - 1];
    Object.assign(column.style, { left: `${first.offsetLeft}px`, width: `${first.offsetWidth}px`, top: `${first.offsetTop}px`, height: `${last.offsetTop + last.offsetHeight - first.offsetTop}px` });
  }
  rows.addEventListener('pointerover', e => { const c = e.target.closest('.hour'); if (c) highlight(c.dataset.hour); else if (e.target.closest('.info')) highlight(null); });
  $('table').addEventListener('pointerleave', () => highlight(null));
  addEventListener('resize', () => highlight(null));

  // ---- search ------------------------------------------------------------------------
  const search = $('search'), results = $('results');
  const find = q => CITIES.filter(c => `${c.city} ${c.country} ${c.alias} ${c.timezone} ${c.name ??= zoneName(c.timezone, new Date())}`.toLowerCase().includes(q)).slice(0, 10);
  search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    results.hidden = !q;
    if (!q) return;
    const found = find(q);
    results.replaceChildren(...(found.length ? found.map(c => {
      const li = el('<li><button type="button"><span></span><time></time></button></li>'), p = parts(c.timezone, new Date());
      li.querySelector('span').textContent = `${c.city} (${c.country})`;
      li.querySelector('time').textContent = `${pad(p.hour)}:${pad(p.minute)}`;
      li.firstChild.onclick = () => { zones = [...zones, { city: c.city, country: c.country, timezone: c.timezone }]; save(); render(); search.value = ''; results.hidden = true; };
      return li;
    }) : [el('<li class="empty">No matching city</li>')]));
  };
  document.addEventListener('click', e => { if (!e.target.closest('.search')) results.hidden = true; });
  search.onkeydown = e => { if (e.key === 'Escape') results.hidden = true; if (e.key === 'Enter') results.querySelector('button')?.click(); };

  render();
  App.everyTick(update, 60000);
});
