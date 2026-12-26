document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, ui, el, pad } = App;
  const $ = id => document.getElementById(id);
  const time = $('time'), phaseEl = $('phase'), startBtn = $('start'), secondBtn = $('second'), muteBtn = $('mute'), splitsEl = $('splits');
  const hms = ms => { const s = Math.floor(ms / 1000); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };

  // ---- sound: two-note chime (C5 then E5), synthesised, no audio files --------
  const alarm = {
    enabled: store.bool('timer-alarm-sound', true), ctx: null, loop: null, limit: null,
    unlock() { this.ctx ??= new AudioContext(); return this.ctx.resume(); }, // needs a user click first
    chime() {
      if (!this.enabled || this.ctx?.state !== 'running') return;
      const t = this.ctx.currentTime, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      for (const [at, freq, len] of [[0, 523.25, 0.18], [0.22, 659.25, 0.23]]) {
        osc.frequency.setValueAtTime(freq, t + at);
        gain.gain.setValueAtTime(1e-4, t + at);
        gain.gain.linearRampToValueAtTime(0.12, t + at + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + at + len);
      }
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.6);
    },
    ring() { this.stop(); if (!this.enabled) return; this.chime(); this.loop = setInterval(() => this.chime(), 1600); this.limit = setTimeout(() => this.stop(), 60000); muteBtn.hidden = false; },
    stop() { clearInterval(this.loop); clearTimeout(this.limit); muteBtn.hidden = true; },
  };

  // Browsers slow down timers in background tabs, but not inside a worker.
  let worker = null;
  try {
    worker = new Worker(URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearTimeout(t);if(e.data!==null)t=setTimeout(()=>postMessage(0),e.data)}'])));
    worker.onmessage = () => update();
  } catch { /* no worker: the timer still works while the tab is visible */ }

  // ---- settings -----------------------------------------------------------------
  let mode = 'countdown', type = 'normal', showMs = store.bool('timer-show-milliseconds', false);
  const field = (label, h, m, s) => {
    const row = el(`<div class="field"><span>${label}</span><div>${[['H', 23, h], ['M', 59, m], ['S', 59, s]].map(([u, max, v]) => `<label><input type="number" min="0" max="${max}" value="${v}" aria-label="${label} ${u}">${u}</label>`).join('')}</div></div>`);
    const inputs = [...row.querySelectorAll('input')];
    return { row, ms: () => { const [a, b, c] = inputs.map(i => Math.max(0, parseInt(i.value, 10) || 0)); return (a * 3600 + b * 60 + c) * 1000; } };
  };
  const f = { normal: field('Time', 0, 25, 0), work: field('Work', 0, 25, 0), rest: field('Rest', 0, 5, 0), total: field('Total', 0, 30, 0), bell: field('Bell every', 0, 5, 0) };
  const rounds = el('<label class="row"><span>Rounds</span><input type="number" id="rounds" min="1" value="5"></label>');
  const groups = { normal: [f.normal.row], interval: [f.work.row, f.rest.row, rounds], meditation: [f.total.row, f.bell.row] };
  const typeRow = ui.segment('Type', [['normal', 'Normal'], ['interval', 'Interval'], ['meditation', 'Meditation']], type, v => { type = v; layout(); reset(); });
  const soundRow = ui.toggle('Alarm sound', 'opt-sound', alarm.enabled, v => { alarm.enabled = v; store.set('timer-alarm-sound', v); if (!v) alarm.stop(); });
  const msRow = ui.toggle('Milliseconds', 'opt-ms', showMs, v => { showMs = v; store.set('timer-show-milliseconds', v); draw(); });
  ui.mount(ui.segment('Mode', [['countdown', 'Countdown'], ['stopwatch', 'Stopwatch']], mode, v => { mode = v; layout(); reset(); }), typeRow, ...Object.values(groups).flat(), soundRow, msRow, ui.scale(), ui.themes());
  Object.values(groups).flat().forEach(row => row.addEventListener('change', () => {
    // Editing a plain countdown while it runs restarts it from the new time; other types go back to the start.
    const wasRunning = running && type === 'normal';
    reset();
    if (wasRunning) start();
  }));
  function layout() {
    const cd = mode === 'countdown';
    typeRow.hidden = soundRow.hidden = !cd;
    msRow.hidden = cd;
    for (const [name, rows] of Object.entries(groups)) rows.forEach(r => { r.hidden = !cd || name !== type; });
  }

  // ---- engine --------------------------------------------------------------------
  // A countdown is a list of steps. The only state is "which step" and "when it ends",
  // so it does not matter whether the worker or the screen refresh notices first.
  let steps = [], step = 0, bells = [], running = false, done = false, anchor = 0, held = 0, splits = [];
  const now = () => performance.now();
  const remaining = () => running ? anchor - now() : held;   // countdown
  const elapsed = () => running ? now() - anchor : held;     // stopwatch

  function reset() {
    running = done = false; step = 0; splits = [];
    alarm.stop(); worker?.postMessage(null);
    if (type === 'interval') {
      const n = Math.max(1, parseInt(rounds.querySelector('input').value, 10) || 1);
      steps = Array.from({ length: n }, (_, i) => [{ label: `WORK ${i + 1}/${n}`, ms: f.work.ms() }, { label: `REST ${i + 1}/${n}`, ms: f.rest.ms() }]).flat().filter(s => s.ms > 0);
      if (!steps.length) steps = [{ label: `WORK 1/${n}`, ms: 0 }];
    } else steps = [{ label: '', ms: type === 'meditation' ? f.total.ms() : f.normal.ms() }];
    bells = [];
    if (type === 'meditation') { const every = f.bell.ms(); for (let t = steps[0].ms - every; every > 0 && t > 0; t -= every) bells.push(t); }
    held = mode === 'countdown' ? steps[0].ms : 0;
    draw();
  }
  function start() {
    if (done) reset();
    anchor = mode === 'countdown' ? now() + held : now() - held;
    running = true;
    // After the anchor: opening the audio device can block the page for a while.
    if (mode === 'countdown') alarm.unlock().catch(() => {});
    update(); requestAnimationFrame(frame);
  }
  function pause() { held = mode === 'countdown' ? remaining() : elapsed(); running = false; worker?.postMessage(null); draw(); }
  function frame() { if (running) { update(); requestAnimationFrame(frame); } }

  let overtime = false;
  function update() {
    if (!running) return;
    if (mode === 'countdown') {
      let rang = false;
      while (step < steps.length - 1 && remaining() <= 0) { step += 1; anchor += steps[step].ms; rang = true; } // no drift between steps
      if (rang) alarm.ring();
      if (bells.length && remaining() <= bells[0]) { const left = remaining(); bells = bells.filter(b => b < left); if (left > 0) alarm.chime(); }
      const over = step === steps.length - 1 && remaining() <= 0;
      if (over && type !== 'normal') { running = false; done = true; held = 0; worker?.postMessage(null); alarm.ring(); }
      else if (over && !overtime) alarm.ring();              // a plain countdown keeps counting below zero
      overtime = over && type === 'normal';
      schedule();
    }
    draw();
  }
  let scheduledFor = null;
  function schedule() {
    if (!running || overtime) { scheduledFor = null; return; }
    const target = anchor - (bells[0] ?? 0);
    if (target === scheduledFor) return;
    scheduledFor = target;
    worker?.postMessage(Math.max(0, Math.ceil(target - now())));
  }

  // ---- screen ----------------------------------------------------------------------
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const stopwatchText = ms => hms(ms) + (showMs ? `.${String(Math.floor(ms % 1000)).padStart(3, '0')}` : '');
  function draw() {
    const cd = mode === 'countdown';
    if (!running) { scheduledFor = null; overtime = cd && type === 'normal' && held < 0; }
    const ms = cd ? remaining() : elapsed();
    setText(time, cd ? (ms <= -1000 ? '-' : '') + hms(Math.abs(ms)) : stopwatchText(ms));
    time.classList.toggle('negative', overtime);
    time.classList.toggle('with-ms', !cd && showMs);
    phaseEl.hidden = !(cd && type === 'interval');
    setText(phaseEl, steps[step]?.label ?? '');
    setText(startBtn, running ? 'Pause' : 'Start');
    const fresh = !running && !done && (cd ? step === 0 && held === steps[0].ms : held === 0);
    secondBtn.hidden = fresh;
    setText(secondBtn, !cd && running ? 'Split' : 'Reset');
    splitsEl.hidden = cd || !splits.length;
    if (splitsEl.childElementCount !== splits.length) splitsEl.replaceChildren(...splits.map(s => { const li = document.createElement('li'); li.textContent = s; return li; }));
  }
  startBtn.onclick = () => running ? pause() : start();
  secondBtn.onclick = () => { if (mode === 'stopwatch' && running) { splits.push(stopwatchText(elapsed())); draw(); } else reset(); };
  muteBtn.onclick = () => alarm.stop();
  layout(); reset();
});
