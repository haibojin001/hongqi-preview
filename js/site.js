// Site behavior without jQuery. The booking form keeps its own script (contactform/appointment.js).
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.innerHTML = open ? '<i class="fa fa-times"></i>' : '<i class="fa fa-bars"></i>';
    });
    nav.addEventListener('click', function (ev) {
      if (ev.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight today's row in every hours table (shop time zone: America/Chicago).
  var day;
  try {
    day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'America/Chicago' }).format(new Date()).toLowerCase();
  } catch (err) {
    day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];
  }
  document.querySelectorAll('.hours tr[data-days]').forEach(function (row) {
    if (row.getAttribute('data-days').split(' ').indexOf(day) !== -1) row.classList.add('today');
  });

  // Hero video: desktop only, and not when the visitor asks for less motion or less data.
  var vid = document.querySelector('.hero-video[data-src]');
  var saveData = navigator.connection && navigator.connection.saveData;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (vid && window.innerWidth >= 768 && !saveData && !calm) {
    vid.addEventListener('playing', function () { vid.classList.add('ready'); }, { once: true });
    vid.preload = 'auto';
    vid.src = vid.getAttribute('data-src');
    var started = vid.play();
    if (started && started.catch) started.catch(function () {}); // autoplay refused: the still stays.
  }
})();
