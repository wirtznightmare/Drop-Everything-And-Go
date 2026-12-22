/* Resort comparison on ski.html. The facts live in the table in ski.html; this adds
   sorting, one-column-at-a-time tabs on phones, and a side-by-side view of two or three.
   ski.html?compare=les-gets#compare ticks a resort; two or three ids open them side by side. */
(function () {
  'use strict';

  var root = document.getElementById('ski-compare');
  if (!root) return;

  var MAX = 3;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var table = root.querySelector('.rc-table');
  var body = table.tBodies[0];
  var heads = Array.prototype.slice.call(table.tHead.rows[0].cells);
  var rows = Array.prototype.slice.call(body.rows);
  var picked = [];
  var sort = { col: 1, dir: 1 };   /* the table is written in price order */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function button(cls, text, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function nameOf(row) { return row.cells[0].querySelector('a').textContent; }
  function rowOf(id) { return rows.filter(function (r) { return r.dataset.id === id; })[0]; }

  function list(names) {
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  /* ── Sorting ── */
  function sortBy(col, dir) {
    sort = { col: col, dir: dir };
    var from = rows.map(function (r) { return r.getBoundingClientRect().top; });
    var value = function (r) { return r.cells[col].dataset.sort; };
    rows.map(function (r, i) { return { r: r, i: i, v: value(r) }; }).sort(function (a, b) {
      /* No answer always goes last, whichever way round it is. */
      if (a.v === undefined || b.v === undefined) return (a.v === undefined) - (b.v === undefined) || a.i - b.i;
      return (a.v - b.v) * dir || a.i - b.i;
    }).forEach(function (x) { body.appendChild(x.r); });
    heads.forEach(function (h, i) {
      if (i === col) h.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
      else h.removeAttribute('aria-sort');
    });
    if (still.matches || !body.animate) return;
    rows.forEach(function (r, i) {
      var by = from[i] - r.getBoundingClientRect().top;
      if (by) r.animate([{ transform: 'translateY(' + by + 'px)' }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  }

  heads.forEach(function (h, col) {
    if (!h.dataset.key) return;
    var text = h.textContent;
    h.textContent = '';
    h.appendChild(button('rc-sort', text, function () {
      sortBy(col, sort.col === col ? -sort.dir : 1);
      showColumn(col);
    }));
  });

  /* ── Phone tabs: which column shows next to the resort ── */
  var tabs = el('div', 'rc-tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'What to compare');
  var SHORT = { 'Night skiing': 'Night ski' };
  heads.forEach(function (h, col) {
    if (!col) return;
    var text = h.textContent;
    var tab = button('rc-tab', SHORT[text] || text, function () {
      showColumn(col);
      if (h.dataset.key) sortBy(col, 1);
    });
    tab.dataset.col = col;
    tabs.appendChild(tab);
  });

  function showColumn(col) {
    Array.prototype.forEach.call(tabs.children, function (t) { t.setAttribute('aria-pressed', String(+t.dataset.col === col)); });
    rows.forEach(function (r) {
      Array.prototype.forEach.call(r.cells, function (c, i) { c.classList.toggle('is-shown', i === col); });
    });
  }

  /* ── Ticks ── */
  rows.forEach(function (r) {
    var cell = r.cells[0], wrap = el('div', 'rc-name'), label = el('label', 'rc-tick'), box = el('input');
    box.type = 'checkbox';
    box.autocomplete = 'off';
    box.setAttribute('aria-label', 'Compare ' + nameOf(r));
    box.addEventListener('change', function () {
      if (box.checked) picked.push(r.dataset.id);
      else picked.splice(picked.indexOf(r.dataset.id), 1);
      update();
    });
    label.appendChild(box);
    wrap.appendChild(label);
    wrap.appendChild(cell.firstElementChild);
    cell.appendChild(wrap);
  });

  var bar = el('div', 'rc-bar');
  var hint = el('p', 'rc-hint');
  hint.setAttribute('aria-live', 'polite');
  var go = button('rc-btn', 'Compare', function () {
    if (side) showAll(true); else showSide(true);
  });
  bar.appendChild(hint);
  bar.appendChild(go);

  function update() {
    var n = picked.length;
    rows.forEach(function (r) {
      var box = r.querySelector('input'), on = picked.indexOf(r.dataset.id) > -1;
      box.checked = on;
      box.disabled = !on && n >= MAX;
      r.classList.toggle('is-on', on);
    });
    go.hidden = n < 2;
    go.textContent = 'Compare';
    hint.textContent =
      n === 0 ? 'Tick two or three to see them side by side.' :
      n === 1 ? nameOf(rowOf(picked[0])) + ' is ticked. Pick one or two more.' :
      list(picked.map(function (id) { return nameOf(rowOf(id)); }));
  }

  /* ── Side by side ── */
  var side = null;

  function line(label, cells) {
    var tr = el('tr');
    tr.setAttribute('role', 'row');
    var th = el('th', '', label);
    th.scope = 'row';
    th.setAttribute('role', 'rowheader');
    tr.appendChild(th);
    cells.forEach(function (c) { c.setAttribute('role', 'cell'); tr.appendChild(c); });
    return tr;
  }

  function unsure() {
    var td = el('td', 'rc-none');
    var q = el('span', '', '?');
    q.setAttribute('aria-hidden', 'true');
    td.appendChild(q);
    td.appendChild(el('span', 'sr-only', 'Not sure'));
    return td;
  }

  function buildSide() {
    var chosen = picked.map(rowOf);
    /* The phone layout turns off table display, so the roles are set by hand. */
    var t = el('table', 'rc-side');
    t.setAttribute('role', 'table');
    t.setAttribute('aria-label', list(chosen.map(nameOf)) + ' side by side');
    t.style.setProperty('--n', chosen.length);
    t.tabIndex = -1;
    var top = el('tr'), head = el('thead'), tb = el('tbody');
    top.setAttribute('role', 'row');
    head.setAttribute('role', 'rowgroup');
    tb.setAttribute('role', 'rowgroup');
    top.appendChild(el('td'));
    chosen.forEach(function (r) {
      var th = el('th', '', nameOf(r));
      th.scope = 'col';
      th.setAttribute('role', 'columnheader');
      top.appendChild(th);
    });
    head.appendChild(top);
    heads.forEach(function (h, col) {
      /* A row where I don't know any of them is no help, so it's left out. */
      if (!col || chosen.every(function (r) { return r.cells[col].classList.contains('rc-none'); })) return;
      tb.appendChild(line(h.textContent, chosen.map(function (r) {
        var c = r.cells[col];
        return c.classList.contains('rc-none') ? unsure() : el('td', '', c.textContent);
      })));
    });
    tb.appendChild(line('Village height', chosen.map(function (r) { return r.dataset.height ? el('td', '', r.dataset.height) : unsure(); })));
    tb.appendChild(line('Worth knowing', chosen.map(function (r) { return el('td', '', r.dataset.catch); })));
    tb.appendChild(line('My guide', chosen.map(function (r) {
      var td = el('td'), a = el('a', '', 'Read it');
      a.href = r.cells[0].querySelector('a').getAttribute('href');
      a.setAttribute('aria-label', 'Read my ' + nameOf(r) + ' guide');
      td.appendChild(a);
      return td;
    })));
    t.appendChild(head);
    t.appendChild(tb);
    return t;
  }

  /* The address follows the view, so a comparison can be sent to someone. */
  function address(ids) {
    var url = new URL(window.location.href);
    url.searchParams.delete('compare');
    var q = url.searchParams.toString();
    if (ids.length) q += (q ? '&' : '') + 'compare=' + ids.join(',');
    history.replaceState(history.state, '', url.pathname + (q ? '?' + q : '') + (ids.length ? '#compare' : url.hash));
  }

  /* The box changes height, so bring its top back if it ends up above the screen. */
  function keepInView() {
    var top = root.getBoundingClientRect().top;
    if (top < 80) window.scrollTo({ top: top + window.scrollY - 100, behavior: still.matches ? 'auto' : 'smooth' });
  }

  function showSide(byHand) {
    if (side) side.remove();
    side = buildSide();
    table.hidden = tabs.hidden = true;
    root.insertBefore(side, bar);
    hint.textContent = '';
    go.hidden = false;
    go.textContent = 'Back to all resorts';
    if (!byHand) return;
    address(picked);
    side.focus({ preventScroll: true });
    keepInView();
  }

  function showAll(byHand) {
    if (side) side.remove();
    side = null;
    table.hidden = tabs.hidden = false;
    update();
    if (!byHand) return;
    address([]);
    keepInView();
  }

  root.insertBefore(tabs, table);
  root.appendChild(bar);
  root.classList.add('rc-live');
  heads[1].setAttribute('aria-sort', 'ascending');
  showColumn(1);

  /* Ids we know, once each, three at most. */
  function pick(text) {
    return String(text || '').split(',').filter(function (id, i, all) { return rowOf(id) && all.indexOf(id) === i; }).slice(0, MAX);
  }

  picked = pick(new URLSearchParams(window.location.search).get('compare'));
  update();
  if (picked.length > 1) showSide(false);

  /* Links on this page (the quiz result) open the comparison without a reload. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="?compare="]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var ids = pick(new URL(a.href).searchParams.get('compare'));
    if (ids.length < 2) return;
    e.preventDefault();
    picked = ids;
    update();
    showSide(false);
    address(picked);
    side.focus({ preventScroll: true });
    document.getElementById('compare').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  });
})();
