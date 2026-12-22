/* Makes the Northern Lights in the Lapland photo drift and shimmer.
   Only the sky moves: a mask keeps the trees, snow and snowmobiles as shot, and
   the stars stay put because the photo itself isn't warped, only the soft glow
   (data-glow, a small star-free copy of the sky) that is added to it.
   Runs only while the photo is on screen, and never with reduced motion on. */
(function () {
  var box = document.querySelector('.aurora');
  var img = box && box.querySelector('img');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!img || still.matches || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  var FPS = 30, MAX_DPR = 2;
  var VERT = 'attribute vec2 p; varying vec2 uv;' +
    'void main(){ uv = vec2(p.x + 1., 1. - p.y) * .5; gl_Position = vec4(p, 0., 1.); }';
  var FRAG = 'precision highp float;' +
    'varying vec2 uv; uniform sampler2D photo, glow, mask; uniform float t, amt;' +
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }' +
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);' +
    '  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y) - .5; }' +
    'void main(){' +
    '  float m = texture2D(mask, uv).r;' +
    '  if (m < .01) { gl_FragColor = vec4(0.); return; }' +
    /* curtains sway sideways, in broad folds with smaller ripples on top */
    '  vec2 d = vec2(noise(vec2(uv.x * 2.5 - t * .10, uv.y * 1.6 + t * .13)) * .11' +
    '             + noise(vec2(uv.x * 7. + t * .22, uv.y * 3. - t * .17)) * .035,' +
    '               noise(vec2(uv.x * 4. + t * .12, t * .15 + 9.)) * .07);' +
    '  vec3 was = texture2D(glow, uv).rgb;' +
    '  vec3 now = texture2D(glow, clamp(uv + d * amt, .004, .996)).rgb;' +
    /* brightness runs along the green parts only, so the dark sky never pulses */
    '  float green = smoothstep(.02, .22, now.g - max(now.r, now.b));' +
    '  float run = noise(vec2(uv.x * 5. - t * .45, uv.y * .8 + t * .1)) + .5 * noise(vec2(uv.x * 16. + t * .6, t * .2));' +
    '  now *= 1. + green * run * .75 * amt;' +
    /* keep the photo's stars and grain, but not the curtains' old edges, which would leave a ghost */
    '  vec3 raw = texture2D(photo, uv).rgb - was, fine = max(raw, -.03);' +
    '  fine.g = min(fine.g, max(fine.r, fine.b) + .03);' +
    '  gl_FragColor = vec4(clamp(now + mix(raw, fine, amt), 0., 1.) * m, m);' +
    '}';

  var canvas = document.createElement('canvas');
  var gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
  if (!gl) return;
  canvas.className = 'aurora-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  var uT, uAmt, ready = false, visible = false, paused = false, dead = false;
  var raf = 0, last = 0, clock = 0;

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  function texture(unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    upload(unit, source);
  }
  function upload(unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  }
  /* shrink the photo to the size shown first, so the canvas is as crisp as the image under it */
  function photoAtSize() {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = canvas.width; c.height = canvas.height;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  function place() {
    var w = img.offsetWidth, h = img.offsetHeight, dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (!w || !h) return;
    canvas.style.cssText = 'left:' + img.offsetLeft + 'px;top:' + img.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px';
    btn.style.left = (img.offsetLeft + 10) + 'px';
    btn.style.top = (img.offsetTop + h - 54) + 'px';
    var cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (cw === canvas.width && ch === canvas.height) return;
    canvas.width = cw; canvas.height = ch;
    gl.viewport(0, 0, cw, ch);
    if (ready) { upload(0, photoAtSize()); draw(); }
  }
  function draw() {
    gl.uniform1f(uT, clock);
    gl.uniform1f(uAmt, Math.min(clock / 3, 1)); /* ease in from the photo as shot */
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / FPS - 4) return;
    clock += Math.min((now - last) / 1000, .1);
    last = now;
    draw();
  }
  function update() {
    var run = ready && visible && !paused && !dead && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'aurora-btn';
  function label() {
    btn.setAttribute('aria-label', paused ? 'Play the moving lights' : 'Pause the moving lights');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (paused ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z') + '"/></svg>';
  }
  btn.addEventListener('click', function () { paused = !paused; label(); update(); });

  var sizes, note;
  function stop() {
    dead = true; update();
    canvas.remove(); btn.remove();
    if (note) note.remove();
    if (sizes) sizes.disconnect();
  }
  canvas.addEventListener('webglcontextlost', stop);
  if (still.addEventListener) still.addEventListener('change', function () { if (still.matches) stop(); });

  function load(src) {
    return new Promise(function (ok, fail) {
      var i = new Image();
      i.onload = function () { ok(i); }; i.onerror = fail; i.src = src;
    });
  }
  function photoLoaded() {
    return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (ok, fail) {
      img.addEventListener('load', ok, { once: true });
      img.addEventListener('error', fail, { once: true });
    });
  }
  function start() {
    Promise.all([load(box.dataset.glow), load(box.dataset.mask), photoLoaded()]).then(function (r) {
      if (dead) return;
      var prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var p = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      ['photo', 'glow', 'mask'].forEach(function (n, i) { gl.uniform1i(gl.getUniformLocation(prog, n), i); });
      uT = gl.getUniformLocation(prog, 't'); uAmt = gl.getUniformLocation(prog, 'amt');
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

      place();
      texture(0, photoAtSize()); texture(1, r[0]); texture(2, r[1]);
      ready = true;
      draw();
      label();
      box.appendChild(canvas); box.appendChild(btn);
      var caption = box.nextElementSibling;
      if (caption && box.dataset.note) {
        note = document.createElement('span');
        note.textContent = ' ' + box.dataset.note;
        caption.appendChild(note);
      }
      sizes = new ResizeObserver(place);
      sizes.observe(img); sizes.observe(box);
      update();
    }).catch(function () { /* the plain photo is still there */ });
  }

  var near = new IntersectionObserver(function (e) {
    if (e[e.length - 1].isIntersecting) { near.disconnect(); start(); }
  }, { rootMargin: '600px 0px' });
  near.observe(box);
  new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; update(); }).observe(box);
  document.addEventListener('visibilitychange', update);
})();
