// Booking request form (index.html#appointment). It posts to Formspree; the shop confirms every request.
$(function () {
  var form = $('form.appointmentForm');
  if (!form.length) return;
  var el = form[0];
  var year = $('#bk-year'), make = $('#bk-make'), list = $('#bk-models'), date = $('#bk-date'), time = $('#bk-time'), day = $('#bk-day');

  // Today's date and time at the shop (America/Chicago), whatever the visitor's own clock says.
  function shopNow() {
    var p = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, time: p.hour + ':' + p.minute };
  }
  var closedDates = (form.attr('data-closed-dates') || '').split(' ');
  date.attr('min', shopNow().date);

  // Model suggestions from NHTSA's public vehicle API for the chosen make and year. The field stays free text,
  // so the form works the same if the API is slow, down, or has no list for the make.
  var cache = {};
  function fillModels(names) {
    list.empty();
    names.forEach(function (n) { list.append($('<option>').attr('value', n)); });
  }
  function loadModels() {
    var y = year.val(), m = make.val(), key = m + '|' + y;
    list.empty();
    if (!/^\d{4}$/.test(y) || !m || m === 'Other') return;
    if (cache[key]) return fillModels(cache[key]);
    // All models for the year, minus the make's motorcycles (Honda, BMW and others list both).
    var base = 'https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/' + encodeURIComponent(m) + '/modelyear/' + y;
    function get(path) { return $.ajax({ url: base + path + '?format=json', dataType: 'json', timeout: 8000 }); }
    // NHTSA matches the make as part of a name (Ram also finds "Tram Trailer"), so keep this make's models only.
    var want = m.toUpperCase();
    $.when(get(''), get('/vehicletype/moto')).done(function (all, moto) {
      var bikes = {}, names = [];
      (moto[0].Results || []).forEach(function (r) { bikes[r.Model_Name] = true; });
      (all[0].Results || []).forEach(function (r) {
        if (String(r.Make_Name).toUpperCase() !== want) return;
        if (r.Model_Name && !bikes[r.Model_Name] && names.indexOf(r.Model_Name) < 0) names.push(r.Model_Name);
      });
      names.sort();
      cache[key] = names;
      if (year.val() === y && make.val() === m) fillModels(names);
    });
  }
  year.on('change', loadModels);
  make.on('change', loadModels);

  // Time slots depend on the day: data-days on each option lists weekday, sat and/or sun. Holidays
  // (data-closed-dates) get Sunday's list. On today's date, a slot with data-by goes away at that time.
  function showSlots() {
    var v = date.val(), kind = '', closed = false, now = shopNow();
    if (v) {
      var w = new Date(v + 'T12:00:00').getDay();
      closed = w === 0 || closedDates.indexOf(v) >= 0;
      kind = closed ? 'sun' : (w === 6 ? 'sat' : 'weekday');
    }
    time.find('option[data-days]').each(function () {
      var by = this.getAttribute('data-by');
      var ok = !kind || (' ' + this.getAttribute('data-days') + ' ').indexOf(' ' + kind + ' ') >= 0;
      if (ok && v === now.date && by && by <= now.time) ok = false;
      this.hidden = !ok;
      this.disabled = !ok;
    });
    if (time.find('option:selected').prop('disabled')) time.val('');
    day.text(closed ? form.data('closed') : '').prop('hidden', !closed);
  }
  date.on('change', showSlots);

  form.on('submit', function (ev) {
    ev.preventDefault();
    var btn = form.find('button[type="submit"]'), msg = $('#appointmentMessage'), label = btn.text();
    msg.removeClass('success error').text('');
    btn.prop('disabled', true).text(form.data('sending'));
    $.ajax({
      type: 'POST', url: form.attr('action'), data: new FormData(el), dataType: 'json', processData: false, contentType: false
    }).done(function () {
      msg.addClass('success').text(form.data('ok'));
      el.reset();
      list.empty();
      showSlots();
    }).fail(function () {
      msg.addClass('error').text(form.data('err'));
    }).always(function () {
      btn.prop('disabled', false).text(label);
      $('html, body').animate({ scrollTop: msg.offset().top - 120 }, 400);
    });
  });
});
