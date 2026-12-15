/* LYCHO site-wide background: a slow drifting mesh of points that connect near the cursor. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.id = 'bg'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const cx = cv.getContext('2d');
  let W, H, P = [], mx = -999, my = -999, raf;

  function init() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(Math.round(W * H / 17000), W < 700 ? 34 : 80);
    P = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28
    }));
    draw();
  }

  function draw() {
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      if (!still) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
    }
    cx.lineWidth = 1;
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          cx.strokeStyle = `rgba(239,232,222,${(1 - d / 130) * .1})`;
          cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mx, a.y - my);
      if (dm < 190) {
        cx.strokeStyle = `rgba(231,137,154,${(1 - dm / 190) * .35})`;
        cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(mx, my); cx.stroke();
      }
      cx.fillStyle = dm < 190 ? 'rgba(231,137,154,.8)' : 'rgba(239,232,222,.32)';
      cx.beginPath(); cx.arc(a.x, a.y, dm < 190 ? 1.8 : 1.2, 0, 6.2832); cx.fill();
    }
  }

  function loop() { draw(); raf = requestAnimationFrame(loop); }
  function start() { if (!still && !raf) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(init, 150); });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  if (!still) {
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => { mx = my = -999; });
  }
  init(); start();
})();
