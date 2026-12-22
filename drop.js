/* "Drop everything" trip picker (homepage).
   Facts come from the post or guide each trip links to, plus Blake's own budget groups (22 Dec 2026).
   When a post gets a total cost or a trip length, update its line here too.
   Ski trips have no totals on purpose: Blake didn't pay for all of them himself, so they just say how pricey they are.
   cost: 1 cheap, 2 middle, 3 expensive. A bigger budget still includes the cheaper trips.
   days: [shortest, longest], or null if the post doesn't say.
   when: seasons the posts say it works in. want: what it suits. who: who I went with, or who the post says it suits.
   card: the line on the picture people share. A trip only gets a "Share this trip" button once it has one, and it also needs
   images/share/<img>.jpg, images/share/<img>-link.jpg and trip/<img>.html, which all come from the share-cards script. */
(function () {
  var TRIPS = [
    { n: 'Gdańsk', img: 'gdansk', url: 'gdansk-christmas-market.html', cost: 1, days: [2, 3], when: 'winter', want: 'city', who: 'couple friends',
      exc: 'Two snowy nights, a lot of food and my first time in Poland.',
      trip: '2 nights in December, with my girlfriend', spend: 'Under €470 for my whole trip, everything included',
      card: '2 nights in December, under €470 all in' },
    { n: 'Salzburg', img: 'salzburg', url: 'salzburg.html', cost: 1, days: [5, 5], when: 'winter spring summer autumn', want: 'city', who: 'couple',
      exc: 'Five days in March, the Gaisberg walk and what it all cost.',
      trip: '5 days in late March, with my girlfriend', spend: 'Under €600 for my whole trip, everything included',
      card: '5 days in March, under €600 all in' },
    { n: 'Ylläs, Lapland', img: 'lapland', url: 'lapland.html', skiUrl: 'ski/yllas.html', cost: 1, days: [7, 7], when: 'winter spring', want: 'ski lights', who: 'friends',
      exc: 'Northern Lights, snowmobiles and a sauna in Ylläs.',
      trip: '7 nights in January, with friends', spend: 'Around €800 for my whole trip, everything included',
      card: '7 nights in January, around €800 all in' },
    { n: 'La Thuile', img: 'la-thuile', url: 'ski/la-thuile.html', cost: 1, days: [5, 5], when: 'winter', want: 'ski', who: 'family friends',
      exc: 'A quiet Italian resort with Courmayeur down the road.',
      trip: '5 days of skiing, with family and family friends', spend: 'Cheaper than my French ski trips. What you spend depends a lot on eating and drinking on the slopes',
      card: '5 days of skiing, cheaper than France' },
    { n: 'Athens', img: 'athens', url: 'blog/athens.html', cost: 2, days: [5, 6], when: 'spring autumn', want: 'city sun', who: 'family',
      exc: 'The Acropolis, a beach day and a pirate ship to the islands.',
      trip: '6 nights in April, with family', spend: 'Around €750 for my whole trip, everything included. That was in the Easter holidays, so flights cost more',
      card: '6 nights in April, around €750 all in' },
    { n: 'Les Gets', img: 'les-gets', url: 'ski/les-gets.html', cost: 3, days: [3, 5], when: 'winter', want: 'ski', who: 'family',
      exc: 'Seven trips in, with Morzine one lift away.',
      trip: '3 to 5 days of skiing each time, mostly with family', spend: 'Pretty expensive, like all my French ski trips. Three days is enough if you’re short on money',
      card: '3 to 5 days of skiing, with Morzine one lift away' },
    { n: 'Chamonix', img: 'chamonix', url: 'ski/chamonix.html', cost: 3, days: [5, 5], when: 'winter', want: 'ski', who: 'family',
      exc: 'Free buses, the Aiguille du Midi and a day in Italy.',
      trip: '5 days of skiing, with family', spend: 'Pretty expensive, like all my French ski trips. The buses between the ski areas are free',
      card: '5 days of skiing, with one of them in Italy' },
    { n: 'Les Deux Alpes', img: 'les-deux-alpes', url: 'ski/les-deux-alpes.html', cost: 3, days: [5, 5], when: 'winter spring', want: 'ski', who: 'family',
      exc: 'A family week with glacier skiing at the top.',
      trip: '5 days of skiing, with family', spend: 'Pretty expensive, like all my French ski trips. It depends how much you eat and drink on the slopes',
      card: '5 days of skiing, with a glacier at the top' },
    { n: 'Val Thorens', img: 'val-thorens', url: 'ski/val-thorens.html', cost: 3, days: [7, 7], when: 'winter spring', want: 'ski', who: 'friends',
      exc: 'A week skiing the whole Three Valleys.',
      trip: '7 days of skiing in late January, on a uni trip', spend: 'Pretty expensive, like all my French ski trips. It depends how much you eat and drink on the slopes',
      card: '7 days of skiing across the Three Valleys' },
    { n: 'Champéry', img: 'champery', url: 'ski/champery.html', cost: 3, days: [5, 5], when: 'winter', want: 'ski', who: '',
      exc: 'The Swiss side, and over the Swiss Wall into France.',
      trip: '5 days, 4 of them skiing', spend: 'Switzerland is very expensive, especially food and drinks. Lunch on the French side helps',
      card: '4 days of skiing, over the Swiss Wall and into France' }
  ];
  var LENGTHS = { short: [2, 3], mid: [4, 5], week: [5, 7] };

  var root = document.getElementById('drop');
  if (!root) return;
  var form = root.querySelector('form'), table = root.querySelector('.drop-table'),
      out = root.querySelector('.drop-out'), count = root.querySelector('.drop-count'),
      btn = root.querySelector('.drop-btn'), selects = form.querySelectorAll('select'),
      last = null, busy = false,
      // Someone opened a shared link: /?trip=salzburg#drop
      sentKey = new URLSearchParams(location.search).get('trip'),
      sent = TRIPS.filter(function (t) { return t.img === sentKey; })[0];

  function any(list) { return list[Math.floor(Math.random() * list.length)]; }
  function between(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function has(str, word) { return str.split(' ').indexOf(word) > -1; }

  /* ── Choosing ── */
  function misses(t, q) {
    var m = [], want = LENGTHS[q.days];
    if (q.budget && t.cost > +q.budget) m.push('budget');
    if (want && (t.days ? t.days[0] > want[1] || t.days[1] < want[0] : q.days === 'short')) m.push('number of days');
    if (q.when && !has(t.when, q.when)) m.push('time of year');
    if (q.want && !has(t.want, q.want)) m.push('kind of trip');
    return m;
  }
  function answers() { var q = {}; selects.forEach(function (s) { q[s.name] = s.value; }); return q; }
  function shortlist(q) {
    var scored = TRIPS.map(function (t) {
      var m = misses(t, q);
      // The kind of trip matters most if nothing fits everything
      return { t: t, miss: m, score: m.length * 10 + (m.indexOf('kind of trip') > -1 ? 5 : 0) };
    });
    var best = Math.min.apply(null, scored.map(function (s) { return s.score; }));
    var list = scored.filter(function (s) { return s.score === best; });
    // Who you're going with is a nudge, not a rule: use it when it still leaves something
    var who = q.who ? list.filter(function (s) { return has(s.t.who, q.who); }) : [];
    return who.length ? who : list;
  }
  function tally() {
    var list = shortlist(answers()), n = list.length;
    count.textContent = list[0].miss.length ? 'I haven’t done a trip that fits all of that yet, so you’ll get the closest one.'
      : n === TRIPS.length ? 'All ' + n + ' of my trips are in the running.'
      : n === 1 ? 'Only one of my trips fits that so far.' : n + ' of my trips fit that.';
  }

  /* Each dropdown is only as wide as the answer showing, so the sentence reads properly */
  var ruler = document.createElement('span');
  ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  function fit(s) {
    var c = getComputedStyle(s);
    ruler.style.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
    ruler.textContent = s.options[s.selectedIndex].text;
    s.style.width = Math.ceil(ruler.getBoundingClientRect().width + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + 3) + 'px';
  }
  function fitAll() { selects.forEach(fit); }

  /* ── Photos ── */
  function print(t, pick) {
    var d = document.createElement('div'), i = new Image(), b = document.createElement('b');
    d.className = 'print' + (pick ? ' is-pick' : '');
    i.alt = ''; i.width = i.height = 640; i.src = 'images/drop/' + t.img + '.webp';
    b.textContent = t.n;
    d.appendChild(i); d.appendChild(b);
    return d;
  }
  function at(x, y, r, s) { return 'translate(' + x + '%,' + y + '%) rotate(' + r + 'deg) scale(' + (s || 1) + ')'; }

  // Sweep whatever is on the table off the edges
  function clear() {
    var old = [].slice.call(table.children);
    old.forEach(function (d, i) {
      var a = Math.random() * 6.28;
      d.animate([{}, { transform: at(Math.cos(a) * 190, Math.sin(a) * 150, between(-70, 70)), opacity: 0 }],
        { duration: 300, delay: (old.length - 1 - i) * 14, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = function () { d.remove(); };
    });
    return old.length ? wait(260) : Promise.resolve();
  }

  // One photo dropped from above the table: big and soft-shadowed up near you, tight and small once it's down
  function fall(d, x, y, r, o) {
    d.style.transform = at(x, y, r);
    table.appendChild(d);
    var from = r + between(-1, 1) * o.twist;
    return d.animate([
      { transform: at(x * .4, y * .4 - 18, from, o.height), opacity: 0, boxShadow: '0 90px 90px rgba(31,28,24,.05)' },
      { opacity: 1, offset: .16 },
      { transform: at(x, y, r, 1), opacity: 1, boxShadow: getComputedStyle(d).boxShadow }
    ], { duration: o.ms, easing: 'cubic-bezier(.55,.05,.85,.5)' }).finished;
  }

  // The last photo hits hard enough to move the others
  function thump(pick) {
    [].forEach.call(table.children, function (d) {
      if (d === pick) return;
      var x = +d.dataset.x, y = +d.dataset.y, r = +d.dataset.r, to = at(x * 1.28, y * 1.28, r * 1.35);
      d.animate([{ transform: at(x, y, r) }, { transform: to }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      d.style.transform = to;
    });
    pick.animate([{ transform: at(0, 0, -2, 1) }, { transform: at(0, 0, -2, .965), offset: .25 }, { transform: at(0, 0, -2, 1) }], { duration: 260, easing: 'ease-out' });
    table.animate([{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  }

  function show(pick, q, only) {
    var t = pick.t;
    out.innerHTML = '<h3 class="sr-only"></h3><p class="drop-near" hidden></p><p class="drop-exc"></p><dl><dt>My trip</dt><dd></dd><dt>Cost</dt><dd></dd></dl><div class="drop-acts"><a class="drop-go"></a><button type="button" class="drop-share" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L7.500 7.500M12 3l4.500 4.500M5 12v7.500A1.500 1.500 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500V12"/></svg>Share this trip</button></div>';
    out.querySelector('h3').textContent = t.n;
    out.querySelector('.drop-exc').textContent = t.exc;
    var dd = out.querySelectorAll('dd'), a = out.querySelector('.drop-go'), near = out.querySelector('.drop-near');
    dd[0].textContent = t.trip; dd[1].textContent = t.spend;
    a.href = q.want === 'ski' && t.skiUrl || t.url;
    a.textContent = 'Read about ' + t.n;
    var share = out.querySelector('.drop-share');
    share.hidden = !t.card;
    share.addEventListener('click', function () { openShare(t); });
    if (pick.sent) {
      near.hidden = false;
      near.textContent = 'This is the trip you were sent. Fancy one of your own? Press the button.';
    } else if (pick.miss.length) {
      near.hidden = false;
      near.textContent = 'The closest I’ve got. It doesn’t match your ' + pick.miss.join(' or ') + '.';
    } else if (only) {
      near.hidden = false;
      near.textContent = 'The only trip of mine that fits so far.';
    }
  }

  // Everything except the pick goes down first, spread round the table so it peeks out from under it
  function spots(n) {
    var turn = Math.random() * 6.28;
    return Array.from({ length: n }, function (_, i) {
      var a = turn + i * 2.4, d = between(.75, 1);
      return { x: Math.cos(a) * 46 * d, y: Math.sin(a) * 34 * d, r: between(-17, 17) };
    });
  }
  function put(d, s) { d.dataset.x = s.x; d.dataset.y = s.y; d.dataset.r = s.r; d.style.transform = at(s.x, s.y, s.r); }

  async function drop(shared) {
    if (busy) return;
    busy = true;
    var q = answers(), list = shortlist(q);
    var fresh = list.filter(function (s) { return s.t !== last; });
    var pick = shared ? { t: shared, miss: [], sent: true } : any(fresh.length ? fresh : list), only = list.length === 1;
    // Your own pick now, so a refresh shouldn't bring the shared one back
    if (!shared && sent) { sent = null; history.replaceState(null, '', location.pathname + '#drop'); }
    last = pick.t;

    var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !table.animate;
    var box = table.getBoundingClientRect(), moved = box.bottom > innerHeight || box.top < 70;
    if (moved) table.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });

    var rest = shuffle(TRIPS.filter(function (t) { return t !== pick.t; }));
    var where = spots(rest.length), under = rest.map(function (t) { return print(t); }), top = print(pick.t, true);

    if (still) {
      table.replaceChildren.apply(table, under.concat(top));
      under.forEach(function (d, i) { put(d, where[i]); });
      top.style.transform = at(0, 0, -2);
    } else {
      root.classList.add('is-busy');
      try {
        var ready = Promise.all(under.concat(top).map(function (d) { return d.firstChild.decode().catch(function () {}); }));
        await Promise.all([clear(), wait(moved ? 420 : 0), Promise.race([ready, wait(1500)])]);
        for (var i = 0; i < under.length; i++) {
          put(under[i], where[i]);
          fall(under[i], where[i].x, where[i].y, where[i].r, { ms: 300, height: 2.1, twist: 50 });
          await wait(150 - i * 9);          // the drops come quicker and quicker
        }
        await wait(620);                     // then a beat before yours
        await fall(top, 0, 0, -2, { ms: 460, height: 2.7, twist: 24 });
        thump(top);
      } finally { root.classList.remove('is-busy'); }
    }
    show(pick, q, only);
    busy = false;
  }

  /* ── Sharing: the picture for stories, or the link for chats ── */
  var box, shareTrip, shareFile;
  function shareLink(t) { return 'https://dropeverythingandgo.com/trip/' + t.img; }
  function shareText(t) { return 'Drop everything, we’re going to ' + t.n; }
  function say(msg) { box.querySelector('.ds-said').textContent = msg; }
  // Closing the share sheet without picking anything isn't an error
  function trouble(e) { if (!e || e.name !== 'AbortError') say('That didn’t work here. Copy the link instead.'); }

  function buildShare() {
    box = document.createElement('dialog');
    box.className = 'ds';
    box.setAttribute('aria-labelledby', 'ds-h');
    box.innerHTML = '<div class="ds-in"><img class="ds-pic" width="1080" height="1920" alt=""><div class="ds-side"><h3 id="ds-h"></h3><p class="ds-hint"></p>' +
      '<div class="ds-btns"><button type="button" class="ds-send"></button><a class="ds-save"></a><button type="button" class="ds-link"></button><a class="ds-wa" target="_blank" rel="noopener noreferrer">Send it on WhatsApp</a></div>' +
      '<p class="ds-said" role="status"></p></div><button type="button" class="ds-x" aria-label="Close"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg></button></div>';
    root.appendChild(box);
    box.querySelector('.ds-send').textContent = 'Share the picture';
    box.querySelector('.ds-save').textContent = 'Save the picture';
    box.querySelector('.ds-x').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.querySelector('.ds-send').addEventListener('click', function () {
      // Picture on its own: apps drop one or the other when a picture and a link are sent together
      navigator.share({ files: [shareFile] }).catch(trouble);
    });
    box.querySelector('.ds-link').addEventListener('click', function () {
      if (box.classList.contains('has-sheet')) navigator.share({ text: shareText(shareTrip), url: shareLink(shareTrip) }).catch(trouble);
      else copyLink();
    });
  }
  function copyLink() {
    var url = shareLink(shareTrip);
    function byHand() { say('Couldn’t copy it for you. Here it is: ' + url); }
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(url).then(function () { say('Link copied. Paste it to your mates.'); }, byHand);
  }

  function openShare(t) {
    if (!box) buildShare();
    var pic = 'images/share/' + t.img + '.jpg', touch = matchMedia('(pointer: coarse)').matches,
        img = box.querySelector('.ds-pic'), save = box.querySelector('.ds-save'), send = box.querySelector('.ds-send');
    shareTrip = t; shareFile = null;
    img.src = pic;
    img.alt = 'Picture to share: Drop everything, we’re going to ' + t.n + '. Blake’s trip: ' + t.card + '.';
    box.querySelector('h3').textContent = 'Tell your mates you’re off to ' + t.n;
    box.querySelector('.ds-wa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(t) + ' ' + shareLink(t));
    save.href = pic; save.download = 'drop-everything-' + t.img + '.jpg';
    say('');
    // Phones get their own share sheet. Computers, and the browsers inside other apps, get save, copy and WhatsApp
    var sheet = touch && !!navigator.share && !!navigator.canShare &&
      navigator.canShare({ files: [new File([''], 'trip.jpg', { type: 'image/jpeg' })] });
    box.classList.toggle('has-sheet', sheet);
    box.querySelector('.ds-link').textContent = sheet ? 'Send the link' : 'Copy the link';
    box.querySelector('.ds-hint').textContent = sheet ? 'The picture fits a story. The link opens this trip, so it’s the one for the group chat.'
      : touch ? 'Press and hold the picture to save it, or send the link. It opens this trip.'
      : 'Save the picture for a story, or send the link. It opens this trip.';
    if (sheet) {
      // Fetched now, because the share sheet has to open straight from the tap
      send.disabled = true;
      fetch(pic).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        if (shareTrip !== t) return;
        shareFile = new File([b], 'drop-everything-' + t.img + '.jpg', { type: 'image/jpeg' });
        send.disabled = false;
      }).catch(function () { if (shareTrip === t) say('The picture won’t load, but the link still works.'); });
    }
    box.showModal();
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); drop(); });
  form.addEventListener('change', function (e) { fit(e.target); tally(); });
  form.appendChild(ruler);
  fitAll(); tally();
  if (document.fonts) document.fonts.ready.then(fitAll);
  addEventListener('resize', fitAll);

  if (sent) {
    if (document.readyState === 'complete') drop(sent);
    else addEventListener('load', function () { drop(sent); });
  }

  // Fetch the photos just before the section scrolls in, not on page load
  function preload() { TRIPS.forEach(function (t) { new Image().src = 'images/drop/' + t.img + '.webp'; }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); preload(); }
    }, { rootMargin: '300px' });
    io.observe(root);
  } else { preload(); }
})();
