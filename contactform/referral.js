// Referral form: posts to Formspree, which emails the office (questionnaire section 10).
(function () {
  var form = document.getElementById('referralForm');
  if (!form) return;
  var msg = document.getElementById('referralMessage');
  var button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    msg.className = '';
    msg.textContent = '';
    button.disabled = true;
    var label = button.textContent;
    button.textContent = 'Sending...';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error(String(res.status));
      msg.className = 'success';
      msg.textContent = 'Thank you! We received your referral. Our office will verify it and contact you.';
      form.reset();
    }).catch(function () {
      msg.className = 'error';
      msg.textContent = 'Sorry, the referral could not be sent. Please try again or call us at (217) 607-0031.';
    }).then(function () {
      button.disabled = false;
      button.textContent = label;
    });
  });
})();
