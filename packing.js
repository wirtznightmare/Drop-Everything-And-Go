/* Packing lists (packing/*.html): the resort, month and number of days decide what's on the
   list and how many of each. Ticks and own items are kept in this browser's local storage. */
(function () {
  var root = document.getElementById('pk');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'deag-pack-' + root.dataset.list;
  var MAX_DAYS = 21;
  var resort = $('pk-resort'), month = $('pk-month');
  function has(select, v) { return !!select && [].some.call(select.options, function (o) { return o.value === String(v); }); }
  function label(select) { return select.options[select.selectedIndex].text; }

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var state = {
    resort: has(resort, saved.resort) ? saved.resort : resort ? resort.value : '',
    month: has(month, saved.month) ? saved.month : month.value,
    days: saved.days >= 1 && saved.days <= MAX_DAYS ? saved.days : +root.dataset.days,
    ticks: Array.isArray(saved.ticks) ? saved.ticks : [],
    own: Array.isArray(saved.own) ? saved.own : []
  };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // A ski guide links straight to its own list, e.g. packing/ski.html#chamonix
  function fromHash() {
    var h = location.hash.slice(1);
    if (!has(resort, h)) return false;
    state.resort = h;
    return true;
  }

  function boxes() {
    return [].filter.call(root.querySelectorAll('.pk-group input[type="checkbox"]'), function (b) { return !b.closest('.off'); });
  }

  function count() {
    var all = boxes(), done = all.filter(function (b) { return b.checked; }).length;
    $('pk-count').textContent = !done ? all.length + ' things to pack'
      : done === all.length ? 'All packed. Off you go!'
      : done + ' of ' + all.length + ' packed';
    $('pk-fill').style.transform = 'scaleX(' + (all.length ? done / all.length : 0) + ')';
    $('pk-clear').hidden = !undo && !done;
  }

  function fits(el) {
    var d = el.dataset, range = (d.d || '').split('-');
    if (d.r && d.r.split(' ').indexOf(state.resort) < 0) return false;
    if (d.m && d.m.split(' ').indexOf(state.month) < 0) return false;
    return !d.d || (state.days >= +range[0] && (!range[1] || state.days <= +range[1]));
  }

  function showTrip() {
    root.querySelectorAll('[data-r], [data-m], [data-d]').forEach(function (el) { el.classList.toggle('off', !fits(el)); });
    root.querySelectorAll('.pk-group:not(.pk-own):not(.pk-leave):not([data-r])').forEach(function (g) {
      g.classList.toggle('off', !g.querySelector('li:not(.off)'));
    });
    root.querySelectorAll('.pk-q').forEach(function (q) {
      var r = q.dataset.q.split(',').map(Number); // one for every r[0] days, at most r[1]
      var n = Math.min(r[1], Math.ceil(state.days / r[0]));
      q.textContent = n > 1 ? '\u00d7' + n : '';
    });
    if (resort) resort.value = state.resort;
    month.value = state.month;
    $('pk-n').textContent = state.days;
    $('pk-less').disabled = state.days <= 1;
    $('pk-more').disabled = state.days >= MAX_DAYS;
    $('pk-for').textContent = (resort ? label(resort) + ', ' : '') + state.days + (state.days === 1 ? ' day' : ' days') + ' in ' + label(month);
    count();
  }

  function showOwn() {
    var ul = $('pk-own');
    ul.textContent = '';
    state.own.forEach(function (item, i) {
      var li = document.createElement('li'), box = document.createElement('input'),
        label = document.createElement('label'), name = document.createElement('span'), del = document.createElement('button');
      box.type = 'checkbox'; box.id = 'own-' + i; box.checked = !!item.done;
      label.htmlFor = box.id; name.className = 'pk-name'; name.textContent = item.name; label.appendChild(name);
      del.type = 'button'; del.textContent = '\u00d7'; del.setAttribute('aria-label', 'Remove ' + item.name);
      del.addEventListener('click', function () {
        state.own.splice(i, 1); forget(); save(); showOwn(); count(); $('pk-new').focus();
      });
      li.append(box, label, del);
      ul.appendChild(li);
    });
  }

  function showTicks() {
    root.querySelectorAll('.pk-group:not(.pk-own) input[type="checkbox"]').forEach(function (b) {
      b.checked = state.ticks.indexOf(b.id) > -1;
    });
  }

  // Clearing can be undone until something else is ticked
  var undo = null;
  function forget() { undo = null; $('pk-clear').textContent = 'Clear ticks'; }

  if (resort) resort.addEventListener('change', function () {
    state.resort = resort.value;
    history.replaceState(null, '', '#' + state.resort);
    showTrip(); save();
  });
  month.addEventListener('change', function () { state.month = month.value; showTrip(); save(); });
  function step(by) { state.days = Math.max(1, Math.min(MAX_DAYS, state.days + by)); showTrip(); save(); }
  $('pk-less').addEventListener('click', function () { step(-1); });
  $('pk-more').addEventListener('click', function () { step(1); });

  root.querySelector('.pk-groups').addEventListener('change', function (e) {
    var b = e.target;
    if (b.type !== 'checkbox') return;
    forget();
    if (b.closest('.pk-own')) state.own[+b.id.slice(4)].done = b.checked;
    else {
      state.ticks = state.ticks.filter(function (id) { return id !== b.id; });
      if (b.checked) state.ticks.push(b.id);
    }
    count(); save();
  });

  $('pk-clear').addEventListener('click', function () {
    if (undo) {
      var back = JSON.parse(undo);
      state.ticks = back.ticks; state.own = back.own;
      forget();
    } else {
      undo = JSON.stringify({ ticks: state.ticks, own: state.own });
      state.ticks = [];
      state.own.forEach(function (o) { o.done = false; });
      this.textContent = 'Undo';
    }
    showTicks(); showOwn(); count(); save();
  });

  $('pk-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('pk-new'), name = input.value.trim();
    input.focus();
    if (!name) return;
    state.own.push({ name: name, done: false });
    input.value = '';
    forget(); showOwn(); count(); save();
  });

  $('pk-print').addEventListener('click', function () { window.print(); });
  addEventListener('hashchange', function () {
    if (fromHash()) { showTrip(); save(); }
  });

  fromHash();
  showTicks(); showOwn(); showTrip();
})();
