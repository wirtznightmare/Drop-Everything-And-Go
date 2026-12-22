/* "Which resort suits you?" quiz on ski.html.
   Four questions, scored against what each ski guide says. No data is stored or sent.
   When a new ski guide goes live, add it to RESORTS and give it scores in QUESTIONS.
   A score with no matching `why` line is allowed, but it won't show up as a reason. */
(function () {
  'use strict';

  var RESORTS = {
    'les-gets': {
      name: 'Les Gets & Morzine', where: 'France', w: 1600, h: 1200, pos: 'center 40%',
      line: 'Seven trips in, with Morzine one lift away.',
      catch: "It isn't a high resort, so go between January and early March for the best chance of good snow.",
      why: {
        first: "The ski schools are very good, and it's the resort I'd send most people to first.",
        cruise: 'Skiing all the way back down into the village at the end of the day never gets old.',
        blacks: "The Yeti is a bumpy black right under the chairlift, so everyone gets to watch you.",
        family: "Most of my seven trips here were with family, and it's a really good family resort.",
        mixed: 'It suits a mixed group, with easy runs home and harder stuff off the Rosta chair.',
        mates: "There's a boardercross with banked turns, which is a good laugh in a group.",
        apres: "There are bars right by the slopes, and Morzine next door is bigger with more going on in the evenings.",
        quiet: "It's a proper village with quieter evenings than Morzine.",
        town: "It's a proper village, so you can walk to the lifts, shops and bars.",
        size: "It's part of the Portes du Soleil, which has around 600km of pistes.",
        close: "It's about 1h15 from Geneva, and three days is enough to ski the Les Gets side.",
        cheap: 'Three days covers the Les Gets side properly, so you can get away with a shorter trip.',
        steep: "You've got the Yeti, the boardercross and a freeride area for trying skiing off the groomed runs."
      }
    },
    'champery': {
      name: 'Champéry & Avoriaz', where: 'Switzerland', w: 857, h: 1600, pos: 'center 45%',
      line: 'The Swiss side, and over the Swiss Wall into France.',
      catch: 'Switzerland is very expensive. Plan to have your lunches on the French side when you ski across.',
      why: {
        blacks: 'The Swiss Wall is a serious black full of moguls, and it was my favourite run of the trip.',
        mates: 'Skiing over the border into another country is a good day out with a group.',
        quiet: "Champéry is an old Swiss village with a cable car straight up to the slopes.",
        size: "It's part of the Portes du Soleil, which has around 600km of pistes across two countries.",
        close: "It's about 1h30 from Geneva.",
        steep: "You get the Swiss Wall, and Avoriaz has some of the most creative snow parks I've skied."
      },
      but: {
        apres: "I can't vouch for the après myself, but from what I've read it's a quiet village with a few bars. Switzerland is also very expensive."
      }
    },
    'chamonix': {
      name: 'Chamonix', where: 'France', w: 894, h: 1600, pos: 'center 80%',
      line: 'Free buses, the Aiguille du Midi and a day in Italy.',
      catch: "The ski areas aren't linked by lifts, so you'll be getting the bus between them.",
      why: {
        blacks: "It's best for confident skiers, with a different mountain to ski each day.",
        family: 'I came here with my family for five days, and there was plenty to do off the slopes too.',
        mates: 'You can get the bus through the tunnel to Courmayeur and have a day skiing in Italy.',
        couple: "You don't need a car, because free buses run from town to all the ski areas.",
        town: "It's a real town with streets, shops and restaurants, and Mont Blanc over the top of it.",
        size: 'There are several separate ski areas along the valley, so you can pick a new one each day.',
        close: "It's only about 1h15 from Geneva.",
        cheap: 'The buses are free with the guest card, so you can skip the car.',
        steep: "The Vallée Blanche is here, a long off-piste route you do with a guide. It's on my list for next time."
      }
    },
    'la-thuile': {
      name: 'La Thuile', where: 'Italy', w: 1200, h: 1600, pos: 'center 62%',
      line: 'A quiet Italian resort with Courmayeur down the road.',
      catch: "It's about two hours from Geneva, so have a look at flights to Turin as well.",
      why: {
        first: "It's a relaxed resort with lots of space on the slopes, and easy to find your way round.",
        cruise: "What I remember most is a relaxed resort with loads of space on the slopes.",
        family: 'I went with family and family friends, and it suited all of us.',
        mixed: "It's a good pick for a group with mixed abilities.",
        couple: 'You can get the bus to Courmayeur for a livelier day, then come back to the quiet.',
        quiet: "It's a lot quieter than the bigger names nearby.",
        size: "It links over the border to La Rosière, so you can have lunch in France.",
        cheap: "You get Italian food and prices, and smaller resorts like this are often cheaper."
      }
    },
    'val-thorens': {
      name: 'Val Thorens', where: 'France', w: 1200, h: 1600, pos: 'center 62%',
      line: 'A week skiing the whole Three Valleys.',
      catch: "The transfer from Geneva is 2h30 to 3h, and it gets very cold up there in January.",
      why: {
        cruise: 'You get big open slopes above the treeline, and you ski out of your door.',
        blacks: "You can ski the whole Three Valleys from here, over to Courchevel and back.",
        mates: 'This was my uni ski trip, and it was made for a big group.',
        apres: 'The après is some of the best in the Alps. We loved Le 360 and La Folie Douce.',
        snow: "It's the highest ski resort in Europe, so it has snow when lower places are struggling.",
        size: 'There are around 600km of pistes, so you can ski for a week and hardly repeat a run.'
      }
    },
    'les-deux-alpes': {
      name: 'Les Deux Alpes', where: 'France', w: 1600, h: 1200, pos: 'center 40%',
      line: 'A family week with glacier skiing at the top.',
      catch: 'Geneva is a long transfer from here, so check flights to Grenoble or Lyon first.',
      why: {
        family: 'I came here with my family for five days of skiing.',
        town: "The village runs along one main street, with floodlit night skiing right above it.",
        snow: "There's a glacier at about 3,600m, so there's good skiing up top even in a poor snow year."
      }
    },
    'obergurgl': {
      name: 'Obergurgl', where: 'Austria', w: 1600, h: 1200, pos: 'center center',
      line: 'A school ski week at the top of the Ötztal.',
      catch: "I went on a school trip a while ago, so my guide to this one is short.",
      why: {
        first: "It's a compact ski area that's easy to find your way around.",
        cruise: "It's compact, easy to find your way around and quieter than the big party resorts.",
        family: "It suits family groups as well as school trips like mine.",
        mixed: "It's a good one for groups, and quieter than the big party resorts.",
        quiet: 'The village is small and quiet in the evenings.',
        snow: "The village itself is at about 1,930m, and the snow is about as reliable as it gets in Austria.",
        close: "It's about 1h30 from Innsbruck."
      }
    },
    'yllas': {
      name: 'Ylläs', where: 'Finnish Lapland', w: 1200, h: 1600, pos: 'center 60%',
      line: "One day on the fell and the best night skiing I've done.",
      catch: "It's a lot smaller than the Alps, and I only skied there for a day (I regret that).",
      why: {
        first: "The skiing is gentler and quieter than in the Alps.",
        cruise: "The skiing is gentle and quiet, and the night skiing was the highlight of my trip.",
        family: "There's loads to do besides skiing, like snowmobiling and fat biking.",
        mixed: "It's small and gentle, so it's an easy one for the beginners in your group.",
        couple: "Get an Airbnb with its own sauna. After a day in the cold it's the best thing you can do.",
        mates: 'I went with friends and we stayed in an Airbnb with its own sauna.',
        lights: "You can ski under floodlights in the Arctic dark, and you might see the Northern Lights too.",
        close: "It's only about 45 minutes from Kittilä airport."
      },
      but: {
        cheap: 'Food is expensive in Lapland, so we cooked for ourselves. It also gets properly cold, often below minus 20.',
        steep: "Don't expect Alpine steeps. It's one gentle fell, so this is a trip for the Arctic more than the runs.",
        blacks: "Don't expect Alpine steeps. It's one gentle fell, so this is a trip for the Arctic more than the runs."
      }
    }
  };

  /* Resort order also settles ties: earlier wins. */
  var ORDER = ['les-gets', 'chamonix', 'val-thorens', 'la-thuile', 'les-deux-alpes', 'champery', 'obergurgl', 'yllas'];

  /* s: points in ORDER. */
  var QUESTIONS = [
    { q: 'How well do you ski?', a: [
      { k: 'first',  t: "It's my first time",             s: [4, -9, 0, 2, 1, -9, 2, 2] },
      { k: 'cruise', t: "I'm happy on blues and reds",    s: [2, 1, 2, 2, 2, 1, 2, 1] },
      { k: 'blacks', t: "I'll ski anything, blacks too",  s: [1, 3, 2, 0, 1, 3, 0, 0] }
    ] },
    { q: "Who's going?", a: [
      { k: 'family', t: 'Family',                         s: [3, 1, 0, 2, 3, 0, 2, 1] },
      { k: 'mates',  t: 'A group of mates',               s: [1, 1, 3, 0, 1, 2, 0, 2] },
      { k: 'mixed',  t: 'A mix of beginners and experts', s: [3, -1, 1, 3, 1, -2, 2, 0] },
      { k: 'couple', t: 'Just me, or two of us',          s: [0, 2, 0, 1, 0, 1, 1, 1] }
    ] },
    { q: 'What do you want after skiing?', a: [
      { k: 'apres',  t: 'Après, the louder the better',   s: [3, -2, 5, -3, 0, -1, -3, 0] },
      { k: 'quiet',  t: 'A quiet village',                s: [2, -2, -3, 4, 0, 2, 4, 1] },
      { k: 'town',   t: 'Shops, restaurants and a wander', s: [3, 5, -2, -1, 3, 0, -1, 0] },
      { k: 'lights', t: 'Northern Lights and a sauna',    s: [0, 0, 0, 0, 0, 0, 0, 15] }
    ] },
    { q: 'What matters most to you?', a: [
      { k: 'snow',  t: 'Snow I can rely on',              s: [-2, -2, 5, 0, 5, 0, 5, 0] },
      { k: 'size',  t: 'Loads of runs',                   s: [4, 1, 5, 1, 0, 4, -1, 0] },
      { k: 'close', t: 'A short airport transfer',        s: [4, 4, -3, -1, -3, 2, 2, 4] },
      { k: 'cheap', t: 'Keeping the cost down',           s: [2, 1, -3, 5, 0, -9, 0, 0] },
      { k: 'steep', t: 'Steep runs and snow parks',       s: [3, 2, -1, -1, 0, 7, -1, 0] }
    ] }
  ];

  /* picks: one answer index per question. Returns resort ids, best first. */
  function rank(picks) {
    var total = ORDER.map(function (id, i) {
      return { id: id, i: i, n: picks.reduce(function (sum, p, q) { return sum + QUESTIONS[q].a[p].s[i]; }, 0) };
    });
    total.sort(function (x, y) { return y.n - x.n || x.i - y.i; });
    return total.map(function (t) { return t.id; });
  }

  /* Up to three reasons, the last question first because it's what they said matters most. */
  function result(picks) {
    var ids = rank(picks), r = RESORTS[ids[0]];
    var keys = picks.map(function (p, q) { return QUESTIONS[q].a[p].k; });
    var show = [3, 2, 0, 1].map(function (q) { return keys[q]; });
    var but = r.but || {};
    var butKey = show.filter(function (k) { return but[k]; })[0];
    return {
      id: ids[0], next: ids[1],
      why: show.map(function (k) { return r.why[k]; }).filter(Boolean).slice(0, 3),
      but: butKey ? but[butKey] : r.catch
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RESORTS: RESORTS, ORDER: ORDER, QUESTIONS: QUESTIONS, result: result };
    return;
  }

  var root = document.getElementById('ski-quiz');
  if (!root) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var picks = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* The slope: a skier who drops one gate per answer. Gates use the piste colours. */
  var GATES = [
    { at: 0.22, c: '#2E8B57' }, { at: 0.44, c: '#2F6DB5' }, { at: 0.66, c: '#C2382E' }, { at: 0.87, c: '#1F1C18' }
  ];
  var slope = el('div', 'sq-slope');
  slope.setAttribute('aria-hidden', 'true');
  slope.innerHTML =
    '<svg viewBox="0 -18 600 128" focusable="false">' +
    '<path class="sq-snow" d="M0 16C70 14 100 40 170 42S270 50 320 66S430 74 480 88S560 98 600 98V110H0Z"/>' +
    '<path class="sq-line" d="M0 16C70 14 100 40 170 42S270 50 320 66S430 74 480 88S560 98 600 98"/>' +
    '<g class="sq-gates"></g>' +
    '<g class="sq-skier"><path class="sq-skis" d="M-15 -1H11Q15 -1 16 -4"/><path class="sq-body" d="M-2 -3L4 -9L-3 -13L3 -20"/>' +
    '<path class="sq-pole" d="M1 -16L8 -13L4 -2"/><circle cx="5" cy="-26" r="4"/></g></svg>';
  var line = slope.querySelector('.sq-line');
  var skier = slope.querySelector('.sq-skier');
  var gates = slope.querySelector('.sq-gates');
  var card = el('div', 'sq-card');
  root.textContent = '';
  root.appendChild(slope);
  root.appendChild(card);
  root.hidden = false;

  var length = line.getTotalLength();
  var pos = 0.04, frame = 0;

  GATES.forEach(function (g) {
    var p = line.getPointAtLength(length * g.at);
    var n = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    n.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
    n.innerHTML = '<path class="sq-stick" d="M0 2V-30"/><path class="sq-flag" fill="' + g.c + '" d="M0 -30H16L12 -24.5L16 -19H0Z"/>';
    gates.appendChild(n);
  });

  function place(t) {
    pos = t;
    var a = line.getPointAtLength(length * t - 3), b = line.getPointAtLength(length * t + 3);
    var deg = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    skier.setAttribute('transform', 'translate(' + (a.x + b.x) / 2 + ' ' + (a.y + b.y) / 2 + ') rotate(' + deg + ')');
  }

  function skiTo(t) {
    cancelAnimationFrame(frame);
    if (still.matches) { place(t); return; }
    var from = pos, start = null;
    frame = requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var k = Math.min((now - start) / 700, 1);
      place(from + (t - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) frame = requestAnimationFrame(step);
    });
  }

  function show(nodes, focusOn) {
    card.textContent = '';
    nodes.forEach(function (n) { card.appendChild(n); });
    Array.prototype.forEach.call(gates.childNodes, function (g, i) { g.classList.toggle('is-done', i < picks.length); });
    skiTo(picks.length ? GATES[picks.length - 1].at + 0.06 : 0.04);
    if (!focusOn) return;
    focusOn.tabIndex = -1;
    focusOn.focus({ preventScroll: true });
    /* On a phone the next question can start above the screen, so bring it back. */
    if (root.getBoundingClientRect().top < 70) {
      window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 90, behavior: still.matches ? 'auto' : 'smooth' });
    }
  }

  function button(cls, text, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function goBack() { picks.pop(); question(true); }

  function question(focus) {
    var i = picks.length, item = QUESTIONS[i];
    var head = el('h3', 'sq-q', item.q);
    head.id = 'sq-q';
    var list = el('div', 'sq-answers');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', 'sq-q');
    item.a.forEach(function (a, n) {
      list.appendChild(button('sq-answer', a.t, function () {
        picks.push(n);
        if (picks.length < QUESTIONS.length) question(true); else finish();
      }));
    });
    var nodes = [el('p', 'sq-step', 'Question ' + (i + 1) + ' of ' + QUESTIONS.length), head, list];
    if (i) nodes.push(button('sq-back', 'Back a question', goBack));
    show(nodes, focus && head);
  }

  function finish() {
    var res = result(picks), r = RESORTS[res.id], next = RESORTS[res.next];

    var fig = el('a', 'sq-photo');
    fig.href = 'ski/' + res.id + '.html';
    fig.tabIndex = -1;
    fig.setAttribute('aria-hidden', 'true');
    var img = el('img');
    img.width = r.w; img.height = r.h; img.alt = '';
    img.style.objectPosition = r.pos;
    img.src = 'images/ski/' + res.id + '/cover.webp';
    fig.appendChild(img);

    var body = el('div', 'sq-result');
    var head = el('h3', 'sq-name', r.name);
    var pre = el('span', 'sq-pre', "I'd send you to ");
    head.insertBefore(pre, head.firstChild);
    var why = el('ul', 'sq-why');
    res.why.forEach(function (w) { why.appendChild(el('li', '', w)); });
    var catchP = el('p', 'sq-catch');
    catchP.appendChild(el('strong', '', 'Worth knowing: '));
    catchP.appendChild(document.createTextNode(res.but));
    var go = el('a', 'sq-go', 'Read my ' + r.name + ' guide');
    go.href = 'ski/' + res.id + '.html';
    [head, el('p', 'sq-where', r.where), why, catchP, go].forEach(function (n) { body.appendChild(n); });

    var also = el('p', 'sq-also', 'Also worth a look: ');
    var link = el('a', '', next.name);
    link.href = 'ski/' + res.next + '.html';
    also.appendChild(link);
    also.appendChild(document.createTextNode('. ' + next.line));
    var both = el('a', '', 'Compare the two side by side');
    both.href = '?compare=' + res.id + ',' + res.next + '#compare';
    also.appendChild(document.createTextNode(' '));
    also.appendChild(both);
    also.appendChild(document.createTextNode('.'));

    var foot = el('div', 'sq-foot');
    foot.appendChild(button('sq-back', 'Start again', function () { picks = []; question(true); }));
    foot.appendChild(button('sq-back', 'Change my last answer', goBack));
    show([fig, body, also, foot], head);
  }

  place(pos);
  question(false);
})();
