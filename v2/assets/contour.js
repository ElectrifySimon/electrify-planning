/* Contour backdrop, ported from the social-cards app (CardBackdrop.tsx, effect 'contour').
   Same geometry: 26 closed rings, radius 40 + k*34, each displaced by
   0.16 * sin(3a + k*0.35 + phase), centred at 72% x, 38% y, x stretched 1.15. */
(function () {
  window.__contour = 'start';
  const cv = document.getElementById('heroContour');
  if (!cv) { window.__contour = 'no-canvas'; return; }
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ACCENT = [0, 115, 167];
  const ac = (a) => `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},${a})`;

  let w = 0, h = 0, dpr = 1, raf = 0, start = 0;

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function glow(x, y, rad, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, ac(alpha));
    g.addColorStop(0.45, ac(alpha * 0.3));
    g.addColorStop(1, ac(0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function frame(t) {
    const ph = t * Math.PI * 2;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (let k = 0; k < 26; k++) {
      const rad = (40 + k * 34) * Math.min(1, w / 900);
      ctx.beginPath();
      for (let a = 0; a <= 360; a += 4) {
        const r = rad * (1 + 0.16 * Math.sin(((a * Math.PI) / 180) * 3 + k * 0.35 + ph));
        const x = w * 0.72 + Math.cos((a * Math.PI) / 180) * r * 1.15;
        const y = h * 0.38 + Math.sin((a * Math.PI) / 180) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = ac(Math.max(0.015, 0.085 - k * 0.0026));
      ctx.stroke();
    }
    glow(w * 0.72, h * 0.38, Math.max(w, h) * 0.45, 0.05);
  }

  function loop(now) {
    if (!start) start = now;
    const t = ((now - start) / 1000 / 22) % 1;
    frame(t);
    raf = requestAnimationFrame(loop);
  }

  function run() {
    cancelAnimationFrame(raf);
    size();
    frame(0.18);              // first paint, independent of frame scheduling
    if (reduce.matches) return;
    raf = requestAnimationFrame(loop);
  }

  run();
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); run(); });
  if (window.ResizeObserver) {
    let last = '';
    const ro = new ResizeObserver(() => {
      const sig = cv.clientWidth + 'x' + cv.clientHeight;
      if (sig === last) return;
      last = sig;
      cancelAnimationFrame(raf);
      run();
    });
    ro.observe(cv);
  }
  reduce.addEventListener('change', run);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf && !reduce.matches) { start = 0; raf = requestAnimationFrame(loop); }
  });
})();
