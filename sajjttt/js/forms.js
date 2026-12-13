/* ============================================================
   Contact forms ("Start a project" and "Apply for coaching").
   Each submit is emailed to SITE.email (js/config.js) through FormSubmit,
   a free form-to-email service. No account and no server needed.

   ONE-TIME SETUP: after the site is live, send yourself one test message.
   FormSubmit emails you an activation link. Click it once (check Spam too).
   After that every message arrives in your inbox.
   ============================================================ */
(function () {
  'use strict';
  var TO = (typeof SITE !== 'undefined' && SITE.email) ? SITE.email : 'paladinbsns@gmail.com';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
  // Friendly names for the fields in the email you receive. "email" must stay "email" (it becomes the Reply-To).
  var LABEL = {
    name: 'Name', email: 'email', service: 'What they need', message: 'Message',
    track: 'Wants to learn first', level: 'Where they are now', goal: 'What their first $ looks like',
    consent: 'Agreed to be contacted', age18: '18 or older'
  };

  function statusEl(form) {
    var p = form.querySelector('.form-status');
    if (!p) {
      p = document.createElement('p');
      p.className = 'form-status';
      p.setAttribute('role', 'status');
      p.setAttribute('aria-live', 'polite');
      form.appendChild(p);
    }
    return p;
  }

  function clearStatus(form) { var p = statusEl(form); p.className = 'form-status'; p.textContent = ''; }

  function showError(form) {
    var p = statusEl(form);
    p.className = 'form-status err';
    p.textContent = 'Sorry, your message could not be sent. Please try again, or email me directly at ';
    var a = document.createElement('a');
    a.href = 'mailto:' + TO;
    a.textContent = TO;
    p.appendChild(a);
    p.appendChild(document.createTextNode('.'));
  }

  function finish() { window.location.href = new URL('thanks.html', window.location.href).href; }

  function onSubmit(e) {
    var form = e.currentTarget;
    e.preventDefault();
    if (form.getAttribute('data-busy') === '1') return;

    var fd = new FormData(form);
    // Hidden trap field: real people never fill it, bots do. Pretend it worked and send nothing.
    if (String(fd.get('_honey') || '').trim() !== '') { finish(); return; }

    var data = {};
    fd.forEach(function (value, key) {
      if (key.charAt(0) === '_') return;
      data[LABEL[key] || key] = value;
    });
    var subj = form.querySelector('[name="_subject"]');
    data._subject = subj ? subj.value : 'Cutbyte: new message';
    data._template = 'table';
    data._captcha = 'false';

    var btn = form.querySelector('button[type="submit"]');
    var label = btn ? btn.textContent : '';
    form.setAttribute('data-busy', '1');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }
    clearStatus(form);

    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    var sent = false;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
      })
      .then(function (res) {
        // "needs activation" = the very first message is held by FormSubmit and delivered once you click the link.
        var accepted = res.ok && (res.j.success === true || res.j.success === 'true' || /activat/i.test(String(res.j.message || '')));
        if (!accepted) throw new Error('rejected');
        sent = true;
        try { form.reset(); } catch (err) { /* ignore */ }
        finish();
      })
      .catch(function () { showError(form); })
      .then(function () {
        clearTimeout(timer);
        form.removeAttribute('data-busy');
        if (!sent && btn) { btn.disabled = false; btn.textContent = label; }
      });
  }

  function init() {
    var list = document.querySelectorAll('form[data-mail]');
    Array.prototype.forEach.call(list, function (form) {
      // Keep the plain-HTML fallback (works without JavaScript) in sync with config.js and the live domain.
      form.setAttribute('action', 'https://formsubmit.co/' + TO);
      var next = form.querySelector('[name="_next"]');
      if (next) next.value = new URL('thanks.html', window.location.href).href;
      form.addEventListener('submit', onSubmit);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
