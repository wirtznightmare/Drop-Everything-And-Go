/*
  Cookie consent for Drop Everything And Go.
  Nothing that sets non-essential cookies (Google Analytics, Travelpayouts)
  loads until the visitor presses Accept. Declining is remembered and
  nothing is loaded. Include on every page with:
    <script src="consent.js?v=2" defer></script>          (root pages)
    <script src="../consent.js?v=2" defer></script>       (pages in a folder)
  Add data-travelpayouts="1" to the tag on pages that use Travelpayouts.
*/
(function () {
  var GA_ID = 'G-S59LVL96RN';
  var me = document.currentScript;
  var useTP = me && me.getAttribute('data-travelpayouts') === '1';
  var root = me ? me.getAttribute('src').replace(/consent\.js.*$/, '') : '';

  function get() { try { return localStorage.getItem('ck'); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem('ck', v); } catch (e) {} }

  function loadTrackers() {
    if (window.__deagLoaded) return;
    window.__deagLoaded = true;
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
    if (useTP) {
      var t = document.createElement('script');
      t.async = true;
      t.src = 'https://emrldtp.com/NTIxMTA3.js?t=521107';
      document.head.appendChild(t);
    }
  }

  function banner() {
    var c = document.getElementById('ck');
    if (!c) {
      c = document.createElement('div');
      c.className = 'ck';
      c.id = 'ck';
      c.setAttribute('role', 'region');
      c.setAttribute('aria-labelledby', 'ck-title');
      c.innerHTML =
        '<p class="ck-title" id="ck-title">Are you OK with cookies?</p>' +
        '<p class="ck-text">They show me which guides people read and help me earn a bit from some links. ' +
        'They stay off unless you accept. <a href="' + root + 'privacy.html#cookies">Cookie policy</a></p>' +
        '<div class="ck-btns"><button class="ck-dec" type="button">Decline</button>' +
        '<button class="ck-acc" type="button">Accept</button></div>';
      // Early in the page, so keyboard users reach it right after the skip link.
      var skip = document.querySelector('body > .skip-link');
      document.body.insertBefore(c, skip ? skip.nextSibling : document.body.firstChild);
      c.querySelector('.ck-acc').onclick = function () { window.ckAccept(); };
      c.querySelector('.ck-dec').onclick = function () { window.ckDecline(); };
    }
    return c;
  }

  // Changing from Accept to Decline: stop Analytics now and remove its cookies.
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

  window.ckAccept = function () { set('y'); window['ga-disable-' + GA_ID] = false; loadTrackers(); banner().classList.remove('vis'); };
  window.ckDecline = function () { set('n'); dropAnalytics(); banner().classList.remove('vis'); };
  // Lets the privacy page offer a "change my choice" link.
  window.ckReset = function () { try { localStorage.removeItem('ck'); } catch (e) {} var c = banner(); c.classList.add('vis'); c.querySelector('.ck-dec').focus(); };

  var choice = get();
  if (choice === 'y') {
    loadTrackers();
    banner();
  } else {
    var c = banner();
    if (choice !== 'n') setTimeout(function () { c.classList.add('vis'); }, 1200);
  }
})();
