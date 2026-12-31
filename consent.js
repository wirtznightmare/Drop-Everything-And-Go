/*
  Cookie consent for Drop Everything And Go.
  Nothing that sets non-essential cookies (Google Analytics, Travelpayouts)
  loads until the visitor accepts it, all together or one by one in Settings.
  Rejecting is remembered and neither is loaded.
  Cloudflare Web Analytics counts visits for everyone, without cookies or
  browser storage, unless they turned it off on the privacy page.
  Include on every page with:
    <script src="consent.js?v=4" defer></script>          (root pages)
    <script src="../consent.js?v=4" defer></script>       (pages in a folder)
  Add data-travelpayouts="1" to the tag on pages that use Travelpayouts.
*/
(function () {
  var GA_ID = 'G-S59LVL96RN';
  var CF_TOKEN = '578d319f1ae64d36bb4327e2aeae7a39'; // Cloudflare Web Analytics site token (public, not a secret)
  var me = document.currentScript;
  var useTP = me && me.getAttribute('data-travelpayouts') === '1';
  var root = me ? me.getAttribute('src').replace(/consent\.js.*$/, '') : '';

  // Saved choice: 'y' both kinds, 'a' analytics only, 't' affiliate only, 'n' neither.
  function get() { try { return localStorage.getItem('ck'); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem('ck', v); } catch (e) {} }
  function wantsGA(v) { return v === 'y' || v === 'a'; }
  function wantsTP(v) { return v === 'y' || v === 't'; }
  var gaOn = false, tpOn = false;

  function loadGA() {
    window['ga-disable-' + GA_ID] = false;
    if (gaOn) return;
    gaOn = true;
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }

  function loadTP() {
    if (tpOn || !useTP) return;
    tpOn = true;
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://emrldtp.com/NTIxMTA3.js?t=521107';
    document.head.appendChild(t);
  }

  // Cookie-free visit counter. 'deag-nocount' is only stored if someone opts out.
  function countOff() { try { return localStorage.getItem('deag-nocount') === '1'; } catch (e) { return false; } }
  function loadCounter() {
    if (!CF_TOKEN || countOff() || location.hostname !== 'dropeverythingandgo.com') return;
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.body.appendChild(s);
  }

  // The on/off button on the privacy page.
  function counterButton() {
    var b = document.getElementById('count-toggle');
    if (!b) return;
    function label() { b.textContent = countOff() ? 'Turn the visit counter back on' : 'Turn off the visit counter in this browser'; }
    b.onclick = function () {
      try {
        if (countOff()) localStorage.removeItem('deag-nocount');
        else localStorage.setItem('deag-nocount', '1');
      } catch (e) {}
      label();
    };
    label();
    b.hidden = false;
  }

  function row(id, title, text, attrs) {
    return '<label class="ck-row" for="' + id + '"><span><strong>' + title + '</strong>' + text + '</span>' +
      '<input class="ck-switch" type="checkbox" role="switch" id="' + id + '"' + (attrs || '') + '></label>';
  }

  // A native dialog, so the page behind is dimmed and focus stays inside.
  // Closing it with Escape saves nothing and loads nothing.
  function banner() {
    var c = document.getElementById('ck');
    if (c) return c;
    c = document.createElement('dialog');
    c.className = 'ck';
    c.id = 'ck';
    c.setAttribute('aria-labelledby', 'ck-title');
    c.innerHTML =
      '<img class="ck-logo" src="' + root + 'deag-peak-ink.svg?v=2" alt="" width="104" height="40">' +
      '<h2 class="ck-title" id="ck-title" tabindex="-1">Your cookie choices</h2>' +
      '<div class="ck-main">' +
        '<p class="ck-text">I use cookies to see which guides people read, and to earn a small commission from some travel links. ' +
        'They stay off unless you turn them on. You can change your mind any time using \u201cCookie settings\u201d at the bottom of the page.</p>' +
        '<div class="ck-btns"><button class="ck-dec" type="button">Reject all</button>' +
        '<button class="ck-acc" type="button">Accept all</button>' +
        '<button class="ck-set" type="button">Settings</button></div>' +
      '</div>' +
      '<div class="ck-panel" hidden>' +
        row('ck-need', 'Necessary', 'Remembers this choice, and your ticks if you use a packing list.', ' checked disabled') +
        row('ck-ga', 'Analytics', 'Google Analytics shows me which pages get read and how people found them.') +
        row('ck-tp', 'Affiliate links', 'Travelpayouts lets some links earn me a commission, at no extra cost to you.') +
        '<div class="ck-btns"><button class="ck-dec" type="button">Reject all</button>' +
        '<button class="ck-acc" type="button">Accept all</button>' +
        '<button class="ck-save" type="button">Save my choices</button></div>' +
      '</div>' +
      '<p class="ck-foot"><a href="' + root + 'privacy.html#cookies">Privacy and cookie policy</a></p>';
    document.body.appendChild(c);
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button, a');
      if (!b) return;
      if (b.className === 'ck-acc') choose('y');
      else if (b.className === 'ck-dec') choose('n');
      else if (b.className === 'ck-set') panel(true);
      else if (b.className === 'ck-save') {
        var g = c.querySelector('#ck-ga').checked, t = c.querySelector('#ck-tp').checked;
        choose(g && t ? 'y' : g ? 'a' : t ? 't' : 'n');
      } else if (b.tagName === 'A') c.close();
    });
    return c;
  }

  function panel(on) {
    var c = banner(), v = get();
    c.querySelector('.ck-main').hidden = on;
    c.querySelector('.ck-panel').hidden = !on;
    c.querySelector('#ck-ga').checked = wantsGA(v);
    c.querySelector('#ck-tp').checked = wantsTP(v);
    c.querySelector('.ck-title').textContent = on ? 'Cookie settings' : 'Your cookie choices';
    if (c.open) c.querySelector('.ck-title').focus();
  }

  function open(settings) {
    var c = banner();
    panel(settings);
    if (!c.open && c.showModal) c.showModal();
    c.querySelector('.ck-title').focus();
  }

  function choose(v) {
    var hadTP = tpOn;
    set(v);
    banner().close();
    if (wantsGA(v)) loadGA(); else dropAnalytics();
    if (wantsTP(v)) loadTP();
    // A script that has already run can't be unloaded, so start the page afresh without it.
    else if (hadTP) location.reload();
  }

  // Analytics turned off: stop it now and remove its cookies.
  function dropAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    document.cookie.split(';').forEach(function (p) {
      var n = p.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  // Used by "Change your cookie choice" on the privacy page.
  window.ckReset = function () { open(true); };

  // The footer's Cookies link opens the settings; without JavaScript it goes to the policy.
  document.querySelectorAll('footer a[href$="privacy.html#cookies"]').forEach(function (a) {
    a.textContent = 'Cookie settings';
    a.onclick = function (e) { e.preventDefault(); open(true); };
  });

  loadCounter();
  counterButton();

  var choice = get();
  if (wantsGA(choice)) loadGA();
  if (wantsTP(choice)) loadTP();
  // Not on the privacy page, so the policy can be read before choosing.
  if (!choice && !/\/privacy(\.html)?$/.test(location.pathname)) setTimeout(function () { open(false); }, 600);
})();
