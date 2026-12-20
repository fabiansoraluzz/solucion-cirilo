/* Partículas de chispas (canvas). Respeta reduced-motion y pausa fuera de pantalla. */
window.Sparks = function (canvas) {
  const ctx = canvas.getContext('2d'), P = [];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w = 0, h = 0, dpr = 1, raf = 0, visible = true, last = performance.now();
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
  function emit(x, y, n, a0, a1, v0, v1) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = a0 + Math.random() * (a1 - a0), v = v0 + Math.random() * (v1 - v0);
      P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: .7 + Math.random() * 1.1, len: 6 + Math.random() * 14 });
    }
    if (P.length > 900) P.splice(0, P.length - 900);
    if (!raf && visible) raf = requestAnimationFrame(loop);
  }
  function loop(t) {
    const dt = Math.min((t - last) / 1000, .033); last = t;
    ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.vy += 900 * dt; p.vx *= .992; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
      if (p.life <= 0 || p.y > h + 20) { P.splice(i, 1); continue; }
      const sp = Math.hypot(p.vx, p.vy) || 1, k = p.len / sp;
      ctx.strokeStyle = `rgba(255,${Math.round(150 + 105 * p.life)},${Math.round(90 * p.life)},${p.life})`;
      ctx.lineWidth = 1 + p.life * 1.6;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * k, p.y - p.vy * k); ctx.stroke();
    }
    raf = P.length && visible ? requestAnimationFrame(loop) : 0;
  }
  return { emit, get size() { return { w, h }; }, reduce };
};
