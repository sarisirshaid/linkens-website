// Ulam spiral: integers laid out in a square spiral from the centre, primes lit up.
(function () {
  document.getElementById('year').textContent = new Date().getFullYear();

  var canvas = document.getElementById('primes');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cell = 9, dpr, W, H, cols, rows, total, sieve, coords;
  var n = 1, count = 0, lastPrime = 0, raf = null;

  function buildSieve(max) {
    var s = new Uint8Array(max + 1); s[0] = s[1] = 1;
    for (var i = 2; i * i <= max; i++) if (!s[i]) for (var j = i * i; j <= max; j += i) s[j] = 1;
    return s; // 0 = prime
  }

  function buildSpiral(max) {
    var out = new Int32Array((max + 1) * 2), x = 0, y = 0, dx = 1, dy = 0, len = 1, step = 0, turns = 0;
    for (var k = 1; k <= max; k++) {
      out[k * 2] = x; out[k * 2 + 1] = y;
      x += dx; y += dy;
      if (++step === len) { step = 0; var t = dx; dx = dy; dy = -t; if (++turns % 2 === 0) len++; }
    }
    return out;
  }

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = W < 600 ? 7 : 9;
    cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / cell) + 2;
    var side = Math.max(cols, rows) + 2;
    total = side * side;
    sieve = buildSieve(total);
    coords = buildSpiral(total);
    ctx.fillStyle = '#07080d'; ctx.fillRect(0, 0, W, H);
    n = 1; count = 0; lastPrime = 0;
  }

  function cx() { return W < 900 ? W / 2 : W * 0.68; }

  function plot(k) {
    var x = cx() + coords[k * 2] * cell, y = H / 2 + coords[k * 2 + 1] * cell;
    if (x < -cell || x > W + cell || y < -cell || y > H + cell) return;
    if (!sieve[k]) {
      var hue = 220 + (k % 7) * 6;
      ctx.fillStyle = 'hsla(' + hue + ',95%,65%,0.9)';
      ctx.fillRect(x - cell * 0.32, y - cell * 0.32, cell * 0.64, cell * 0.64);
      count++; lastPrime = k;
    } else {
      ctx.fillStyle = 'rgba(120,135,170,0.08)';
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  function frame() {
    var batch = Math.max(30, Math.floor(n / 25));
    for (var i = 0; i < batch && n <= total; i++, n++) plot(n);
    if (n <= total) raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf) cancelAnimationFrame(raf);
    setup();
    if (reduce) { while (n <= total) plot(n++); }
    else raf = requestAnimationFrame(frame);
  }

  var t;
  window.addEventListener('resize', function () {
    if (Math.abs(canvas.clientWidth - W) < 2 && Math.abs(canvas.clientHeight - H) < 80) return;
    clearTimeout(t); t = setTimeout(start, 200);
  });
  start();
})();

// Email links: still open the mail app, and also copy the address with a small "copied" note,
// because mailto: does nothing on computers with no mail app set up.
(function () {
  var toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var timer;
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var email = a.getAttribute('href').slice(7).split('?')[0];
      var show = function () {
        toast.textContent = email + ' copied to clipboard';
        toast.classList.add('show');
        clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(show, function () {});
    });
  });
})();
