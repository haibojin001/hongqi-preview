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

  // Card rows (reviews, questions): arrow buttons page through the row; swipe and trackpad scrolling work without them.
  // Every card is in the HTML; data-auto="ms" also advances the row on a timer, with a pause button (not for reduced motion).
  document.querySelectorAll('.rev-carousel').forEach(function (box) {
    var track = box.querySelector('.rev-track');
    var prev = box.querySelector('.rev-prev');
    var next = box.querySelector('.rev-next');
    if (!track || !prev || !next) return;
    function step() {
      var card = track.firstElementChild;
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

    var every = parseInt(box.getAttribute('data-auto'), 10);
    if (!every || calm) return;
    var timer = null, stopped = false, hover = false, seen = true;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'carousel-toggle';
    box.appendChild(btn);
    function label() {
      btn.innerHTML = '<i class="fa fa-' + (stopped ? 'play' : 'pause') + '" aria-hidden="true"></i> ' + box.getAttribute(stopped ? 'data-play' : 'data-pause');
    }
    function tick() {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) track.scrollTo({ left: 0, behavior: 'smooth' });
      else go(1);
    }
    function run() {
      clearInterval(timer);
      timer = null;
      if (!stopped && !hover && seen && !document.hidden) timer = setInterval(tick, every);
    }
    btn.addEventListener('click', function () { stopped = !stopped; label(); run(); });
    [prev, next].forEach(function (b) { b.addEventListener('click', function () { stopped = true; label(); run(); }); });
    track.addEventListener('pointerdown', function () { stopped = true; label(); run(); });
    box.addEventListener('mouseenter', function () { hover = true; run(); });
    box.addEventListener('mouseleave', function () { hover = false; run(); });
    box.addEventListener('focusin', function () { hover = true; run(); });
    box.addEventListener('focusout', function () { hover = false; run(); });
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }).observe(box);
    }
    label();
    run();
  });

  // A YouTube video shows its still first; YouTube's player (no-cookie domain) loads only when someone presses play.
  document.querySelectorAll('.yt-facade').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var id = link.getAttribute('data-yt');
      if (!/^[\w-]{11}$/.test(id)) return;
      ev.preventDefault();
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      frame.title = link.getAttribute('data-title') || 'YouTube video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      link.parentNode.replaceChild(frame, link);
      frame.focus();
    });
  });
})();
