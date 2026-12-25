// Website-only layer for Alteria Archive. The Android app never loads this file.
(function () {
  var C = window.ARCHIVE || {};
  var KEY = 'archive.adult';

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---- 18+ check, once per browser ----
  function ageGate() {
    if (store(KEY) === 'yes') return;
    var d = document.createElement('div');
    d.id = 'age-gate';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'age-title');
    d.innerHTML =
      '<div class="ag-card">' +
      '<div class="ag-moon" aria-hidden="true"></div>' +
      '<h1 id="age-title">' + (C.name || 'Alteria Archive') + '</h1>' +
      '<p>This site is for adults, 18 and older.</p>' +
      '<div class="ag-btns"><button type="button" class="ag-yes">I’m 18 or older</button><button type="button" class="ag-no">I’m under 18</button></div>' +
      '<p class="ag-fine">By continuing, you understand that readings here are for reflection and entertainment, not medical, legal, financial or mental health advice. ' +
      '<a href="terms.html">Terms</a> · <a href="privacy.html">Privacy</a></p>' +
      '</div>';
    document.body.appendChild(d);
    document.documentElement.classList.add('gated');
    d.querySelector('.ag-yes').onclick = function () {
      store(KEY, 'yes');
      d.remove();
      document.documentElement.classList.remove('gated');
      // the gate already showed the reflection-and-entertainment note, so skip the app's own copy of it
      var tries = 0, ack = function () {
        var b = document.querySelector('[data-act="ackDisclaimer"]');
        if (b) b.click(); else if (++tries < 10) setTimeout(ack, 150);
      };
      ack();
    };
    d.querySelector('.ag-no').onclick = function () {
      d.querySelector('.ag-card').innerHTML = '<div class="ag-moon" aria-hidden="true"></div><h1>Come back when you’re 18</h1><p>Thanks for being honest.</p>';
    };
    setTimeout(function () { var b = d.querySelector('.ag-yes'); if (b) b.focus(); }, 50);
  }

  // ---- works offline after the first visit ----
  function offline() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }

  // ---- cookie-free visit counter, only if one is set up ----
  function counter() {
    if (!C.analyticsScript) return;
    var s = document.createElement('script');
    s.async = true; s.src = C.analyticsScript;
    var a = C.analyticsAttrs || {};
    Object.keys(a).forEach(function (k) { s.setAttribute(k, a[k]); });
    document.head.appendChild(s);
  }

  // ---- a small "Get the app" note on Android phones, once the Play listing exists ----
  function appNote() {
    if (!C.playStoreUrl || !/Android/i.test(navigator.userAgent) || store('archive.appnote') === 'no') return;
    var n = document.createElement('div');
    n.id = 'app-note';
    n.innerHTML = '<span>Alteria is also an Android app that works offline.</span><a href="' + C.playStoreUrl + '" target="_blank" rel="noopener">Get it</a><button type="button" aria-label="Dismiss">×</button>';
    n.querySelector('button').onclick = function () { store('archive.appnote', 'no'); n.remove(); };
    document.body.appendChild(n);
  }

  // Lets the app add website links (About, Privacy, Terms, mailing list) to Settings.
  window.ARCHIVE_WEB = {
    linksHTML: function () {
      return '<div class="panel web-links"><div class="small muted">' + (C.name || 'Alteria Archive') + '</div>' +
        '<div class="btns"><a class="btn ghost sm" href="about.html">About</a><a class="btn ghost sm" href="about.html#letters">Mailing list</a>' +
        '<a class="btn ghost sm" href="privacy.html">Privacy</a><a class="btn ghost sm" href="terms.html">Terms</a></div></div>';
    }
  };

  document.addEventListener('DOMContentLoaded', function () { if (C.ageGate) ageGate(); appNote(); });
  offline();
  counter();
})();
