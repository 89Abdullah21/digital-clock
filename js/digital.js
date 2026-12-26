document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const time = document.getElementById('time'), date = document.getElementById('date');
  const settings = App.clockSettings(() => draw(new Date()));
  function draw(now) {
    const hours = settings.h24 ? App.pad(now.getHours()) : String(now.getHours() % 12 || 12);
    time.textContent = [hours, App.pad(now.getMinutes()), ...(settings.seconds ? [App.pad(now.getSeconds())] : [])].join(':');
    date.hidden = !settings.date;
    date.textContent = App.longDate(now);
  }
  App.everyTick(draw);
});
