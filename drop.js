/* "Drop everything" trip picker (homepage).
   Every fact here comes from the post or guide it links to. When a post gets a
   total cost or a trip length, update its line here too.
   cost: 1 = cheap, 2 = middle, 3 = dear. A bigger budget also includes the cheaper trips.
   days: [shortest, longest] the post says it took, or null if the post doesn't say. */
(function () {
  var TRIPS = [
    { n: 'Gdańsk', img: 'gdansk', url: 'gdansk-christmas-market.html', cost: 1, days: [2, 3],
      exc: 'Two snowy nights, a lot of food and my first time in Poland.',
      time: '2 nights in December', spend: 'Under €470 for my whole trip, everything included' },
    { n: 'Salzburg', img: 'salzburg', url: 'salzburg.html', cost: 1, days: [5, 5],
      exc: 'Five days in March, the Gaisberg walk and what it all cost.',
      time: '5 days in late March', spend: 'Just under €115 a night for our Airbnb by the river' },
    { n: 'Athens', img: 'athens', url: 'blog/athens.html', cost: 2, days: [5, 5],
      exc: 'The Acropolis, a beach day and a pirate ship to the islands.',
      time: '5 days in April', spend: 'Kolonaki, where we stayed, is expensive. Buses and the metro are far cheaper than taxis' },
    { n: 'Les Gets', img: 'les-gets', url: 'ski/les-gets.html', cost: 2, days: [3, 5],
      exc: 'Seven trips in, with Morzine one lift away.',
      time: '3 to 5 days of skiing', spend: 'No total in the guide yet. Three days is enough if you’re short on money' },
    { n: 'Chamonix', img: 'chamonix', url: 'ski/chamonix.html', cost: 2, days: [5, 5],
      exc: 'Free buses, the Aiguille du Midi and a day in Italy.',
      time: '5 days of skiing', spend: 'No total in the guide yet. The buses between the ski areas are free' },
    { n: 'La Thuile', img: 'la-thuile', url: 'ski/la-thuile.html', cost: 2, days: [5, 5],
      exc: 'A quiet Italian resort with Courmayeur down the road.',
      time: '5 days of skiing', spend: 'No total in the guide yet. Quieter resorts like this are often cheaper' },
    { n: 'Les Deux Alpes', img: 'les-deux-alpes', url: 'ski/les-deux-alpes.html', cost: 2, days: [5, 5],
      exc: 'A family week with glacier skiing at the top.',
      time: '5 days of skiing', spend: 'No total in the guide yet' },
    { n: 'Val Thorens', img: 'val-thorens', url: 'ski/val-thorens.html', cost: 2, days: [7, 7],
      exc: 'A week skiing the whole Three Valleys.',
      time: '7 days of skiing in late January', spend: 'No total in the guide yet' },
    { n: 'Champéry', img: 'champery', url: 'ski/champery.html', cost: 3, days: null,
      exc: 'The Swiss side, and over the Swiss Wall into France.',
      time: 'No trip length in the guide yet', spend: 'Switzerland is very expensive. Lunch on the French side helps' },
    { n: 'Lapland', img: 'lapland', url: 'lapland.html', cost: 3, days: null,
      exc: 'Northern Lights, snowmobiles and a sauna in Ylläs.',
      time: 'I went in January. No trip length in the post yet', spend: 'Food is very expensive, so cook. A lift pass is €60 a day' }
  ];
  var LENGTHS = { short: [2, 3], mid: [4, 5], week: [5, 7] };
  var SPIN_MS = 2800, TILES = 16;

  var root = document.getElementById('drop');
  if (!root) return;
  var form = root.querySelector('form'), reel = root.querySelector('.drop-reel'),
      strip = root.querySelector('.drop-strip'), out = root.querySelector('.drop-out'),
      last = null, busy = false;

  function matches(cost, len) {
    var want = LENGTHS[len];
    return TRIPS.filter(function (t) {
      if (t.cost > cost) return false;
      if (!t.days) return len !== 'short';
      return t.days[0] <= want[1] && t.days[1] >= want[0];
    });
  }
  function any(list) { return list[Math.floor(Math.random() * list.length)]; }

  function tile(t) {
    var d = document.createElement('div'), i = new Image(), b = document.createElement('b');
    d.className = 'drop-tile';
    i.src = 'images/drop/' + t.img + '.webp'; i.alt = ''; i.width = i.height = 640; i.decoding = 'async';
    b.textContent = t.n;
    d.appendChild(i); d.appendChild(b);
    return d;
  }

  function show(t, only) {
    out.innerHTML = '<h3 class="sr-only"></h3><p class="drop-exc"></p><dl><dt>I went for</dt><dd></dd><dt>Cost</dt><dd></dd></dl><a class="drop-go"></a>';
    out.querySelector('h3').textContent = t.n;
    out.querySelector('.drop-exc').textContent = t.exc;
    var dd = out.querySelectorAll('dd'), a = out.querySelector('.drop-go');
    if (!/^\d/.test(t.time)) out.querySelector('dt').textContent = 'How long';
    dd[0].textContent = t.time; dd[1].textContent = t.spend;
    a.href = t.url; a.textContent = 'Read about ' + t.n;
    if (only) {
      var p = document.createElement('p');
      p.className = 'drop-note';
      p.textContent = 'This is the only trip of mine that fits so far. Change the budget or the days to get more.';
      out.appendChild(p);
    }
  }

  function land(t, only) {
    // After a spin the winner is already the last tile: keep it, so the photo doesn't flash
    strip.replaceChildren(busy ? strip.lastElementChild : tile(t));
    strip.style.transform = '';
    root.classList.remove('is-spinning');
    busy = false;
    show(t, only);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var list = matches(+form.elements.budget.value, form.elements.days.value);
    var fresh = list.filter(function (t) { return t !== last; });
    var pick = any(fresh.length ? fresh : list), only = list.length === 1;
    last = pick;

    // On a phone the reel sits under the button, so bring it into view
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var r = reel.getBoundingClientRect();
    if (r.bottom > innerHeight || r.top < 60) reel.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });

    if (still || !strip.animate) { land(pick, only); return; }

    busy = true;
    root.classList.add('is-spinning');
    var prev = null, i, t;
    for (i = 1; i < TILES; i++) {
      do { t = any(TRIPS); } while (t === prev || (i === TILES - 1 && t === pick));
      strip.appendChild(tile(t)); prev = t;
    }
    strip.appendChild(tile(pick));
    strip.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-' + TILES * 100 + '%)' }],
      { duration: SPIN_MS, easing: 'cubic-bezier(.3,.05,.1,1)', fill: 'forwards' }
    ).onfinish = function () { this.cancel(); land(pick, only); };
  });

  // Fetch the reel photos just before the section scrolls in, not on page load
  function preload() { TRIPS.forEach(function (t) { new Image().src = 'images/drop/' + t.img + '.webp'; }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); preload(); }
    }, { rootMargin: '200px' });
    io.observe(root);
  } else { preload(); }
})();
