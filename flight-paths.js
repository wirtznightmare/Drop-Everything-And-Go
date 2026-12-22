/* Homepage map: little planes fly from the UK to each place, leaving a dotted
   line, and the dots pop in as they land. index.html builds the map and dots,
   then calls DEAG_FLIGHTS(map, dots). Without this file the dots just show.

   dots: [{ lat, lng, marker }], in the order the planes should leave.
   Places close together share one flight, so the Alps isn't a knot of lines,
   and show as one numbered dot until you zoom in. */
window.DEAG_FLIGHTS = function (map, dots) {
  'use strict';
  var HOME = L.latLng(51.5, -0.12);
  var SHARE_KM = 160;    // dots this close to a landing join that flight
  var GAP = 420;         // ms between take-offs
  var STEPS = 48;        // points along each curve
  var INK = '#1F1C18', AMBER = '#8A520F', GOLD = '#E09420';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var box = map.getContainer();

  /* ── Routes ── */
  var routes = [];
  dots.forEach(function (d) {
    var at = L.latLng(d.lat, d.lng);
    var near = routes.filter(function (r) { return r.end.distanceTo(at) < SHARE_KM * 1000; })[0];
    if (near) { near.dots.push(d); return; }
    routes.push({ end: at, dots: [d] });
  });
  routes.forEach(function (r, i) {
    // Curve drawn in map space, so it keeps its shape at every zoom
    var a = map.project(HOME, 6), b = map.project(r.end, 6);
    var v = b.subtract(a), bend = v.y > 0 ? -0.12 : 0.12;
    if (v.y > 0 && HOME.distanceTo(r.end) > 1.8e6) bend = -0.3;   // long southern flights swing round the Alps
    var c = L.point((a.x + b.x) / 2 + v.y * bend, (a.y + b.y) / 2 - v.x * bend);
    r.at = function (t) {
      var u = 1 - t;
      return map.unproject(L.point(
        u * u * a.x + 2 * u * t * c.x + t * t * b.x,
        u * u * a.y + 2 * u * t * c.y + t * t * b.y), 6);
    };
    r.angle = function (t) {
      var x = (1 - t) * (c.x - a.x) + t * (b.x - c.x), y = (1 - t) * (c.y - a.y) + t * (b.y - c.y);
      return Math.atan2(y, x) * 180 / Math.PI + 90;
    };
    r.path = [];
    for (var s = 0; s <= STEPS; s++) r.path.push(r.at(s / STEPS));
    r.start = i * GAP;
    r.time = Math.min(3200, 1300 + HOME.distanceTo(r.end) / 1000 * 0.6);
    r.line = L.polyline([], { color: AMBER, weight: 2.5, opacity: 0.9, dashArray: '0.1 6.5', lineCap: 'round', smoothFactor: 0, interactive: false });
    if (r.dots.length > 1) group(r);
  });

  function group(r) {
    var pts = r.dots.map(function (d) { return map.project([d.lat, d.lng], 0); }), gap = Infinity;
    pts.forEach(function (p, i) { pts.slice(i + 1).forEach(function (q) { gap = Math.min(gap, p.distanceTo(q)); }); });
    r.split = Math.ceil(Math.log(17 / gap) / Math.LN2 * 4) / 4;   // zoom where the closest two stop touching
    var label = r.dots.length + ' places here, tap to zoom in';
    r.badge = L.marker(r.end, { icon: L.divIcon({ className: 'fp-group', iconSize: [36, 36], html: '<span>' + r.dots.length + '</span>' }) });
    r.badge.bindTooltip(label, { direction: 'top', offset: [0, -12] });
    r.badge.on('add', function () { r.badge.getElement().setAttribute('aria-label', label); });
    r.badge.on('click', function () {
      // Extra room at the bottom keeps dots clear of the button
      map.flyToBounds(r.dots.map(function (d) { return [d.lat, d.lng]; }), {
        paddingTopLeft: [40, 40], paddingBottomRight: [40, 80], maxZoom: 9, duration: 0.9, animate: !still
      });
    });
  }
  function grouped(r) { return !!r.badge && map.getZoom() < r.split; }

  L.circleMarker(HOME, { radius: 4, color: INK, weight: 2, fillColor: '#FBFAF7', fillOpacity: 1, interactive: false }).addTo(map);

  // Fits every trip, so a dot in South America widens the view by itself
  var trips = L.latLngBounds([HOME]);
  routes.forEach(function (r) { r.dots.forEach(function (d) { trips.extend([d.lat, d.lng]); }); });
  var fit = { padding: [36, 36], maxZoom: 5 };

  /* ── Showing and hiding ── */
  function show(r) {
    var g = grouped(r);
    if (r.badge) { if (g) r.badge.addTo(map); else r.badge.remove(); }
    r.dots.forEach(function (d) {
      d.marker.setRadius(d.size);
      if (g) d.marker.remove(); else d.marker.addTo(map);
    });
  }
  function clearPlane(r) { if (r.plane) { r.plane.remove(); r.plane = null; } }
  function finish() {
    stop();
    routes.forEach(function (r) {
      clearPlane(r);
      r.landed = r.done = true;
      r.line.setLatLngs(r.path).addTo(map).bringToBack();
      show(r);
    });
  }
  dots.forEach(function (d) { d.size = d.marker.getRadius(); });

  map.on('zoomend', function () { routes.forEach(function (r) { if (r.done) show(r); }); });

  if (still || !window.requestAnimationFrame || !('IntersectionObserver' in window)) {
    map.fitBounds(trips, { padding: fit.padding, maxZoom: fit.maxZoom, animate: false });
    finish();
    return;
  }

  /* ── Animation ── */
  var frame = 0, clock = 0, last = 0, zooming = false, pending = 0, seen = true;
  map.on('zoomstart', function () { zooming = true; });
  map.on('zoomend', function () { zooming = false; });

  function reset() {
    stop();
    map.closePopup();
    routes.forEach(function (r) {
      clearPlane(r);
      r.landed = r.done = false;
      if (r.badge) r.badge.remove();
      r.line.remove();
      r.dots.forEach(function (d) { d.marker.remove(); d.popped = false; });
    });
  }
  function stop() {
    cancelAnimationFrame(frame); frame = 0;
    clearTimeout(pending); pending = 0;
  }
  function pop(d, t) {           // t runs 0 to 1, with a small overshoot
    if (!d.popped) { d.popped = true; d.marker.setRadius(0); d.marker.addTo(map); }
    var u = t - 1;
    d.marker.setRadius(t >= 1 ? d.size : Math.max(0, d.size * (1 + 2.7 * u * u * u + 1.7 * u * u)));
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    var dt = Math.min(50, now - last); last = now;   // no jump after a hidden tab
    if (zooming || !seen) return;                    // let Leaflet finish its own zoom
    clock += dt;
    var busy = false;
    routes.forEach(function (r) {
      var t = (clock - r.start) / r.time;
      if (t < 0) { busy = true; return; }
      if (t < 1) {
        busy = true;
        var e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
        var here = r.at(e);
        r.line.setLatLngs(r.path.slice(0, Math.floor(e * STEPS) + 1).concat([here]));
        if (!r.plane) {
          r.line.addTo(map).bringToBack();
          r.plane = L.marker(here, { interactive: false, keyboard: false, icon: L.divIcon({
            className: 'fp-plane', iconSize: [26, 26],
            html: '<svg viewBox="-50 -54 100 104" width="26" height="26" aria-hidden="true"><path d="M0 -50C4 -50 6 -42 6 -34L6 -12L46 14L46 22L6 8L6 30L18 40L18 46L0 41L-18 46L-18 40L-6 30L-6 8L-46 22L-46 14L-6 -12L-6 -34C-6 -42 -4 -50 0 -50Z" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/></svg>' }) }).addTo(map);
        } else r.plane.setLatLng(here);
        r.plane.getElement().firstChild.style.transform = 'rotate(' + r.angle(e) + 'deg)';
        return;
      }
      if (r.done) return;
      if (!r.landed) { r.landed = true; clearPlane(r); r.line.setLatLngs(r.path); }
      if (grouped(r)) { r.done = true; show(r); return; }
      var up = true;
      r.dots.forEach(function (d, i) {
        var p = (clock - r.start - r.time - i * 130) / 320;
        if (p < 1) up = false;
        if (p >= 0) pop(d, Math.min(1, p));
      });
      if (up) r.done = true; else busy = true;
    });
    if (!busy) stop();
  }
  function play(glide) {
    reset();
    map.flyToBounds(trips, { padding: fit.padding, maxZoom: fit.maxZoom, duration: glide });
    pending = setTimeout(function () {
      pending = 0; clock = 0; last = performance.now();
      frame = requestAnimationFrame(tick);
    }, glide * 1000 + 150);
  }

  var again = L.control({ position: 'bottomleft' });
  again.onAdd = function () {
    var b = L.DomUtil.create('button', 'fp-again');
    b.type = 'button';
    b.textContent = 'Fly it again';
    L.DomEvent.disableClickPropagation(b);
    L.DomEvent.on(b, 'click', function () { play(0.8); });
    return b;
  };
  again.addTo(map);

  // Anyone who starts using the map mid-flight gets every dot straight away
  box.addEventListener('click', function (e) {
    if ((frame || pending) && !e.target.closest('.fp-again')) finish();
  }, true);   // capture: Leaflet's own buttons stop clicks bubbling
  box.addEventListener('keydown', function (e) {
    if ((frame || pending) && e.key !== 'Tab' && !e.target.closest('.fp-again')) finish();
  });

  reset();
  var started = false;
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    seen = e.isIntersecting;
    if (!started && e.intersectionRatio >= 0.4) { started = true; play(1.6); }
  }, { threshold: [0, 0.4] }).observe(box);
};
