/* Out of Office newsletter sign-up. Runs every newsletter form on the site.
   Put this on any page with a newsletter form (../ in front for pages in a folder):
     <link rel="stylesheet" href="newsletter.css"/>
     <script src="newsletter.js" defer></script>

   KIT_FORM is the number of the "Out of Office" form in Kit (kit.com), which sends the emails.
   While it is empty, sign-ups go to Formspree, as they always have.
   PACKING is the packing lists page. While it is empty, nothing mentions packing lists.

   The visitor stays on the page and sees the result where the form was. If anything
   unexpected comes back, the form is sent the ordinary way instead, so no sign-up is lost. */
(function () {
  var KIT_FORM = '10368931';
  var PACKING = 'packing-lists.html';

  var me = document.currentScript;
  var root = me ? me.getAttribute('src').replace(/newsletter\.js.*$/, '') : '';
  var forms = document.querySelectorAll('form.nl-form, form.nl-interrupt-form, .nl3 form');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function link(href, text) {
    var a = el('a', '', text);
    a.href = root + href;
    return a;
  }

  Array.prototype.forEach.call(forms, function (form) {
    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('button');
    if (!input || !button) return;

    if (KIT_FORM) {
      form.action = 'https://app.kit.com/forms/' + KIT_FORM + '/subscriptions';
      input.name = 'email_address';
    }

    var box = el('div', 'nl-box');
    form.parentNode.insertBefore(box, form);
    box.appendChild(form);

    var err = el('p', 'nl-err');
    err.id = 'nl-err-' + Math.random().toString(36).slice(2, 8);
    err.setAttribute('role', 'alert');
    err.hidden = true;
    box.appendChild(err);

    var note = el('p', 'nl-note');
    note.appendChild(document.createTextNode(KIT_FORM
      ? 'I’ll email you a link to confirm. Unsubscribe any time. '
      : 'Unsubscribe any time. '));
    note.appendChild(link('privacy.html#newsletter', 'What happens to your email'));
    box.appendChild(note);

    var label = button.textContent;
    var busy = false;

    function setBusy(on) {
      busy = on;
      button.setAttribute('aria-disabled', on ? 'true' : 'false');
      button.textContent = on ? 'Signing you up…' : label;
    }
    function fail(text) {
      setBusy(false);
      err.textContent = text;
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', err.id);
      input.focus();
    }
    function clear() {
      err.hidden = true;
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    function done() {
      var d = el('div', 'nl-done');
      d.tabIndex = -1;
      if (KIT_FORM) {
        d.appendChild(el('strong', '', 'Nearly there, check your inbox'));
        d.appendChild(el('p', '', 'I’ve sent an email to ' + input.value.trim() + '. Press the button in it and you’re in' +
          (PACKING ? ', then pick a packing list for your next trip.' : '.')));
        d.appendChild(el('p', '', 'Nothing there after a few minutes? Have a look in your spam or promotions folder.'));
      } else {
        d.appendChild(el('strong', '', 'You’re in, thanks for signing up!'));
        var p = el('p', '', 'I’ll email you when the next guide goes up.');
        if (PACKING && location.pathname.indexOf(PACKING) < 0) {
          p.appendChild(document.createTextNode(' Going somewhere soon? Have a look at '));
          p.appendChild(link(PACKING, 'my packing lists'));
          p.appendChild(document.createTextNode('.'));
        }
        d.appendChild(p);
      }
      form.hidden = true;
      note.hidden = true;
      box.appendChild(d);
      d.focus({ preventScroll: true });
      // Only exists if the visitor accepted cookies (see consent.js)
      if (window.gtag) window.gtag('event', 'sign_up', { method: 'newsletter' });
    }
    function sendNormally() { HTMLFormElement.prototype.submit.call(form); }

    input.addEventListener('input', clear);
    // Coming back with the browser's Back button: make the form usable again
    window.addEventListener('pageshow', function (e) { if (e.persisted) setBusy(false); });

    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      if (busy) return;
      clear();
      setBusy(true);
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          return r.json().then(function (data) { return { ok: r.ok, status: r.status, data: data || {} }; });
        })
        .then(function (res) {
          var d = res.data;
          if (KIT_FORM ? d.status === 'success' : res.ok && (d.ok || d.next)) return done();
          // Kit sometimes wants an "I'm not a robot" tick first, on its own page
          if (KIT_FORM && d.status === 'quarantined' && /^https:\/\/([a-z0-9-]+\.)*(kit|convertkit)\.com\//.test(d.url || '')) {
            location.href = d.url;
            return;
          }
          if (KIT_FORM ? d.status === 'failed' : res.status === 422) {
            return fail('That email address didn’t go through. Can you check it and try again?');
          }
          sendNormally();
        })
        .catch(sendNormally);
    });
  });
})();
