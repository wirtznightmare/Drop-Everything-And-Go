/* Trip cost calculator. All the prices live in the page's HTML, not here:
   - an input or select with data-tc-in="nights" is a number the reader can change
   - <tr data-price="115" data-times="rooms nights"> costs 115 x rooms x nights
   - leave data-price off when a select already holds the price (data-times="card people")
   - "rooms" is people / data-sleeps, rounded up */
(function () {
  function money(n) {
    var whole = Math.round(n) === n;
    return '€' + n.toLocaleString('en-GB', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
  }

  function setUp(box) {
    var inputs = box.querySelectorAll('[data-tc-in]');
    var rows = box.querySelectorAll('tr[data-times]');
    var total = box.querySelector('[data-tc-total]');
    var each = box.querySelector('[data-tc-each]');
    var sleeps = Number(box.dataset.sleeps) || 1;

    function clamp(input) {
      var n = Math.round(Number(input.value));
      if (input.value === '' || isNaN(n)) n = Number(input.defaultValue);
      return Math.min(Number(input.max), Math.max(Number(input.min), n));
    }

    function update() {
      var v = {}, sum = 0;
      inputs.forEach(function (input) {
        if (input.tagName === 'SELECT') { v[input.dataset.tcIn] = Number(input.value); return; }
        var n = v[input.dataset.tcIn] = clamp(input);
        var btns = input.parentNode.querySelectorAll('button');
        btns[0].setAttribute('aria-disabled', n <= Number(input.min));
        btns[1].setAttribute('aria-disabled', n >= Number(input.max));
      });
      v.rooms = Math.ceil(v.people / sleeps);

      rows.forEach(function (row) {
        var cost = row.dataset.times.split(' ').reduce(function (t, key) { return t * v[key]; }, Number(row.dataset.price || 1));
        row.hidden = cost === 0;
        row.lastElementChild.textContent = money(cost);
        sum += cost;
      });
      total.textContent = money(sum);
      each.textContent = v.people > 1 ? money(Math.round(sum / v.people)) + ' each' : 'for one person';
    }

    box.addEventListener('input', update);
    box.addEventListener('change', function (e) {
      if (e.target.type === 'number') e.target.value = clamp(e.target);
      update();
    });
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-step]');
      if (!btn) return;
      var input = btn.parentNode.querySelector('input');
      input.value = clamp(input) + Number(btn.dataset.step);
      input.value = clamp(input);
      update();
    });

    update();
    box.hidden = false;
  }

  document.querySelectorAll('[data-trip-cost]').forEach(setUp);
})();
