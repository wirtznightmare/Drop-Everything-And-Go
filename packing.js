/* Packing lists (packing/*.html): resort or season choice, amounts for the number of
   nights, ticks and own items. Everything is kept in this browser's local storage. */
(function () {
  var root = document.getElementById('pk');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'deag-pack-' + root.dataset.list;
  var MAX_NIGHTS = 21;
  var select = $('pk-select');
  var radios = [].slice.call(root.querySelectorAll('input[name="pk-when"]'));
  var choices = select ? [].map.call(select.options, function (o) { return o.value; }) : radios.map(function (r) { return r.value; });

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var state = {
    choice: choices.indexOf(saved.choice) > -1 ? saved.choice : choices[0],
    nights: saved.nights >= 1 && saved.nights <= MAX_NIGHTS ? saved.nights : +root.dataset.nights,
    ticks: Array.isArray(saved.ticks) ? saved.ticks : [],
    own: Array.isArray(saved.own) ? saved.own : []
  };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // A guide links straight to its own list, e.g. packing/ski.html#chamonix
  function fromHash() {
    var h = location.hash.slice(1);
    if (choices.indexOf(h) < 0) return false;
    state.choice = h;
    return true;
  }

  function boxes() {
    return [].filter.call(root.querySelectorAll('.pk-group input[type="checkbox"]'), function (b) {
      var hidden = b.closest('[data-v]:not(.on)');
      return !hidden;
    });
  }

  function count() {
    var all = boxes(), done = all.filter(function (b) { return b.checked; }).length;
    $('pk-count').textContent = !done ? 'Tick things off as you pack'
      : done === all.length ? 'All packed. Off you go!'
      : done + ' of ' + all.length + ' packed';
    $('pk-fill').style.transform = 'scaleX(' + (all.length ? done / all.length : 0) + ')';
    $('pk-clear').hidden = !undo && !done;
  }

  function showChoice() {
    root.querySelectorAll('[data-v]').forEach(function (el) {
      el.classList.toggle('on', el.dataset.v.split(' ').indexOf(state.choice) > -1);
    });
    if (select) select.value = state.choice;
    radios.forEach(function (r) { r.checked = r.value === state.choice; });
  }

  function showNights() {
    $('pk-n').textContent = state.nights;
    $('pk-less').disabled = state.nights <= 1;
    $('pk-more').disabled = state.nights >= MAX_NIGHTS;
    root.querySelectorAll('.pk-q').forEach(function (q) {
      var r = q.dataset.q.split(',').map(Number); // one per r[0] nights, plus r[1], at most r[2]
      q.textContent = '\u00d7' + Math.max(1, Math.min(r[2], Math.ceil(state.nights / r[0]) + r[1]));
    });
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

  function choose(v) {
    state.choice = v;
    history.replaceState(null, '', '#' + v);
    showChoice(); count(); save();
  }
  if (select) select.addEventListener('change', function () { choose(select.value); });
  radios.forEach(function (r) { r.addEventListener('change', function () { choose(r.value); }); });

  function step(by) { state.nights = Math.max(1, Math.min(MAX_NIGHTS, state.nights + by)); showNights(); save(); }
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
    if (fromHash()) { showChoice(); count(); save(); }
  });

  fromHash();
  showChoice(); showNights(); showTicks(); showOwn(); count();
})();
