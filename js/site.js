// Site behavior without jQuery. The booking form keeps its own script (contactform/appointment.js).
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');

  if (header && toggle && nav) {
    var groups = nav.querySelectorAll('.nav-group');

    function closeGroups(keep) {
      groups.forEach(function (group) {
        if (group !== keep) group.open = false;
      });
    }

    function setMenu(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.querySelector('i').className = open ? 'fa fa-times' : 'fa fa-bars';
      if (!open) closeGroups();
    }

    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });

    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!header.contains(target) || target.closest('.main-nav a')) {
        setMenu(false);
      } else {
        closeGroups(target.closest('.nav-group'));
      }
    });

    header.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var activeGroup = nav.querySelector('.nav-group[open]');
      if (activeGroup) {
        activeGroup.open = false;
        activeGroup.querySelector('summary').focus();
      } else if (nav.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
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

  // Review cards: arrow buttons page through the row; swipe and trackpad scrolling work without them.
  document.querySelectorAll('.rev-carousel').forEach(function (box) {
    var track = box.querySelector('.rev-track');
    var prev = box.querySelector('.rev-prev');
    var next = box.querySelector('.rev-next');
    if (!track || !prev || !next) return;
    function step() {
      var card = track.querySelector('.rev-card');
      return card ? card.getBoundingClientRect().width + 16 : track.clientWidth;
    }
    function update() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    function go(dir) {
      track.scrollBy({ left: dir * step(), behavior: calm ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    prev.hidden = false;
    next.hidden = false;
    box.classList.add('ready');
    update();
  });
})();
