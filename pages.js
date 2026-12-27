// Fills in the optional settings from config.js on the About, Privacy and Terms pages.
(function () {
  var C = window.ARCHIVE || {};
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  // contact address: shown only once one is set
  each('[data-contact]', function (el) {
    if (!C.contactEmail) { el.hidden = true; return; }
    // a page can name its own address (data-contact="contact@..."); otherwise the support address from config.js
    var addr = el.getAttribute('data-contact') || C.contactEmail, a = el.querySelector('a.mail') || el;
    if (a.tagName === 'A') { a.href = 'mailto:' + addr; a.textContent = addr; }
  });
  each('[data-no-contact]', function (el) { el.hidden = !!C.contactEmail; });

  // mailing list form
  each('form.letters', function (f) {
    var input = f.querySelector('input[type=email]'), btn = f.querySelector('button'), note = document.getElementById('letters-note');
    if (!C.mailingListAction) {
      input.disabled = true; btn.disabled = true; btn.textContent = 'Opens soon';
      if (note) note.textContent = 'The mailing list isn’t open yet. Check back soon.';
      return;
    }
    f.action = C.mailingListAction; f.method = 'post'; f.target = '_blank';
    input.name = C.mailingListField || 'email';
    f.addEventListener('submit', function (e) {
      var trap = f.querySelector('.hp input');
      if (trap && trap.value) { e.preventDefault(); return; } // filled in by a spam bot, not a person
      if (!(window.ARCHIVE && window.ARCHIVE.mailingListAction)) { e.preventDefault(); if (note) note.textContent = 'Sign-ups open soon.'; return; } // no list yet
      if (note) note.textContent = 'Thanks! Check your inbox to confirm.';
    });
  });

  // visit counter, same as the app page
  if (C.analyticsScript) {
    var s = document.createElement('script'); s.async = true; s.src = C.analyticsScript;
    var a = C.analyticsAttrs || {}; Object.keys(a).forEach(function (k) { s.setAttribute(k, a[k]); });
    document.head.appendChild(s);
  }
  each('[data-counter-on]', function (el) { el.hidden = !C.analyticsScript; });
  each('[data-counter-off]', function (el) { el.hidden = !!C.analyticsScript; });
})();
