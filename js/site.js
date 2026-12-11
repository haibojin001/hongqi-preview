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

  // Hero video: every screen size, but not when the visitor asks for less motion or less data.
  // The video lies under the storefront still and gets its file only once the still is on screen, so
  // nothing of it (not even Safari's own play button) shows until it really plays; then the still fades
  // out, and it comes back whenever the video stops. Browsers sometimes refuse or pause a muted video
  // (battery saver, a background tab, the Back button), so it tries again whenever the page shows, the
  // video comes into view, or the visitor first taps, clicks or types. Safari and iPhones in Low Power Mode
  // never autoplay video: there the still stays until the first tap or click.
  var vid = document.querySelector('.hero-video[data-src]');
  var saveData = navigator.connection && navigator.connection.saveData;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (vid && !saveData && !calm) {
    var still = vid.parentNode.querySelector('img.hero-media');
    var play = function () {
      if (!vid.getAttribute('src') || !vid.paused || document.hidden) return;
      var tried = vid.play();
      if (tried && tried.catch) tried.catch(function () {}); // refused for now: the still stays until the next try.
    };
    // Some browsers refuse a start made while the page is still settling: ask again each second for ten seconds.
    var timer = null;
    var keepTrying = function () {
      var left = 10;
      clearInterval(timer);
      timer = setInterval(function () {
        if (!vid.paused || --left < 0) clearInterval(timer);
        else play();
      }, 1000);
    };
    var start = function () {
      if (vid.getAttribute('src') || (still && !still.complete)) return;
      vid.muted = true;
      vid.autoplay = true;
      vid.preload = 'auto';
      vid.src = vid.getAttribute('data-src');
      play();
      keepTrying();
    };
    vid.addEventListener('playing', function () { vid.classList.add('ready'); });
    vid.addEventListener('pause', function () { vid.classList.remove('ready'); });
    vid.addEventListener('canplay', play);
    if (still) {
      still.addEventListener('load', start);
      still.addEventListener('error', start);
    }
    start();
    document.addEventListener('visibilitychange', function () { play(); keepTrying(); });
    window.addEventListener('pageshow', function () { play(); keepTrying(); });
    ['pointerdown', 'keydown', 'touchend'].forEach(function (type) {
      document.addEventListener(type, play, { passive: true });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (seen) { if (seen[0].isIntersecting) play(); }).observe(vid);
    }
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

  // News video: the cover button starts the video (the video streams from its owner's server).
  document.querySelectorAll('.nv-cover').forEach(function (cover) {
    cover.addEventListener('click', function () {
      var v = cover.parentNode.querySelector('video');
      cover.hidden = true;
      var started = v.play();
      if (started && started.catch) started.catch(function () {});
      v.focus();
    });
  });

  // News video: the badge button swaps the window between the two videos (both stream from their owner's server).
  document.querySelectorAll('.nv-switch').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fig = btn.closest('figure');
      var v = fig.querySelector('video');
      var source = v.querySelector('source');
      var cover = fig.querySelector('.nv-cover');
      var cap = fig.querySelector('figcaption');
      var label = btn.querySelector('.nb-label');
      ['src', 'caption', 'label'].forEach(function (k) {
        var a = btn.getAttribute('data-' + k), b = btn.getAttribute('data-' + k + '-alt');
        btn.setAttribute('data-' + k, b);
        btn.setAttribute('data-' + k + '-alt', a);
        if (k === 'src') source.src = a;
        if (k === 'caption') cap.textContent = a;
        if (k === 'label') label.textContent = a;
      });
      if (cover) cover.hidden = true;
      v.load();
      var started = v.play();
      if (started && started.catch) started.catch(function () {});
      fig.querySelector('.nv-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();
