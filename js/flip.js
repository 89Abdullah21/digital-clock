document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const box = document.getElementById('flip'), date = document.getElementById('date');
  const card = '<div class="card"><i class="front"></i><i class="back"></i></div>';
  box.innerHTML = `${card}${card}<b>:</b>${card}${card}<b class="sec">:</b>${card}${card}`;
  const cards = [...box.querySelectorAll('.card')].map((node, i) => {
    if (i > 3) node.classList.add('sec');
    const front = node.querySelector('.front'), back = node.querySelector('.back');
    let shown = null;
    // At rest both faces hold the same digit. While flipping, front = old and back = new.
    const settle = () => { node.classList.remove('running'); front.dataset.n = back.dataset.n = shown; };
    node.addEventListener('animationend', settle);
    return (digit, animate) => {
      if (digit === shown) return;
      if (node.classList.contains('running')) settle();
      shown = digit;
      if (!animate) return settle();
      back.dataset.n = digit;
      node.classList.add('running');
    };
  });
  const settings = App.clockSettings(() => draw(new Date(), false));
  let last = 0;
  function draw(now, animate = true) {
    const hours = settings.h24 ? now.getHours() : now.getHours() % 12 || 12;
    const digits = [hours, now.getMinutes(), now.getSeconds()].map(App.pad).join('');
    // Only animate normal ticks, not the jump after the page was hidden.
    const steady = animate && now - last < 1900 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    last = +now;
    cards.forEach((set, i) => set(digits[i], steady));
    box.classList.toggle('no-seconds', !settings.seconds);
    date.hidden = !settings.date;
    date.textContent = App.longDate(now);
  }
  App.everyTick(d => draw(d));
});
