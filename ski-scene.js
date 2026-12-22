/* Mountain scene on ski.html: layers shift with the scroll, light snow falls.
   Runs only while the scene is on screen, and not at all with reduced motion. */
(function () {
  var scene = document.getElementById('ski-scene');
  if (!scene || !window.IntersectionObserver) return;

  var canvas = scene.querySelector('.sc-snow');
  var ctx = canvas.getContext('2d');
  var layers = Array.from(scene.querySelectorAll('.sc-layer[data-speed]')).map(function (el) {
    return { el: el, speed: parseFloat(el.dataset.speed) };
  });
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var flakes = [], w = 0, h = 0, frame = 0, last = 0, onScreen = false, lastY = -1;

  function flake() {
    var depth = Math.random();
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + depth * 1.9,
      fall: 16 + depth * 30,
      sway: 5 + Math.random() * 12,
      phase: Math.random() * 6.28,
      alpha: 0.5 + depth * 0.45
    };
  }

  function resize() {
    var newW = scene.clientWidth, newH = scene.clientHeight;
    if (newW === w && newH === h) return;
    w = newW; h = newH;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fff';
    flakes = Array.from({ length: Math.min(90, Math.round(w * h / 9000)) }, flake);
  }

  function moveLayers() {
    var y = Math.min(Math.max(window.scrollY, 0), h);
    if (y === lastY) return;
    lastY = y;
    layers.forEach(function (l) {
      l.el.style.transform = 'translate3d(0,' + (y * l.speed).toFixed(1) + 'px,0)';
    });
  }

  function drawSnow(now, dt) {
    ctx.clearRect(0, 0, w, h);
    flakes.forEach(function (f) {
      f.y += f.fall * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(now / 1800 + f.phase) * f.sway, f.y, f.r, 0, 6.2832);
      ctx.fill();
    });
  }

  function tick(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    moveLayers();
    drawSnow(now, dt);
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      layers.forEach(function (l) { l.el.style.transform = ''; });
      lastY = -1;
    } else if (onScreen) {
      resize();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  new IntersectionObserver(function (entries) {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(scene);
  window.addEventListener('resize', function () { if (onScreen && !reduced.matches) resize(); });
  if (reduced.addEventListener) reduced.addEventListener('change', update);
})();
