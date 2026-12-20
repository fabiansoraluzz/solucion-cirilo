/* Solución Cirilo — página de presentación (index.html) */
(() => {
'use strict';
const { $, $$, el, cats, fams, famIcon, reduce } = window.SC;
const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)', IO = 'cubic-bezier(0.77, 0, 0.175, 1)';

/* Portada: prensa — la barra baja, estampa un producto, sacude el titular y salta chispas */
(() => {
  const words = ['ARANDELAS', 'CERROJOS', 'BISAGRAS', 'ALDABAS', 'ABRAZADERAS', 'GANCHOS', 'TARUGOS', 'ÁNGULOS'];
  const hero = $('#inicio'), word = $('#word'), ram = $('#ram'), shake = $('#shake');
  const fx = Sparks($('#fx'));
  let i = 0, on = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hero);
  function hit() {
    if (!on || document.hidden) return;
    i = (i + 1) % words.length;
    if (fx.reduce) { // reducir movimiento: solo un fundido entre palabras
      word.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 500 });
      setTimeout(() => { word.textContent = words[i]; }, 250);
      return;
    }
    const down = ram.animate([{ transform: 'translateY(-260%)', opacity: 1 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 150, easing: IO, fill: 'forwards' });
    down.onfinish = () => {
      word.textContent = words[i];
      word.animate([{ transform: 'scale(1.12,.72)' }, { transform: 'scale(.97,1.05)', offset: .45 }, { transform: 'none' }], { duration: 320, easing: OUT });
      shake.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-9px,6px)' }, { transform: 'translate(7px,-4px)' }, { transform: 'translate(-4px,2px)' }, { transform: 'none' }], { duration: 240, easing: 'linear' });
      const r = word.getBoundingClientRect(), p = hero.getBoundingClientRect(), y = r.top - p.top + 4;
      fx.emit(r.left - p.left, y, 70, Math.PI * 1.02, Math.PI * 1.35, 380, 1100);
      fx.emit(r.right - p.left, y, 70, Math.PI * 1.65, Math.PI * 1.98, 380, 1100);
      fx.emit((r.left + r.right) / 2 - p.left, y, 30, Math.PI * 1.1, Math.PI * 1.9, 200, 650);
      setTimeout(() => ram.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-260%)', opacity: 0 }], { duration: 420, easing: OUT, fill: 'forwards' }), 90);
    };
  }
  setTimeout(hit, 700); setInterval(hit, 2400);
})();

/* "Lo que fabricamos": una tarjeta por familia, enlazada a su sección del catálogo */
(() => {
  const host = $('#lineas');
  if (!host) return;
  // img/lineas/<familia>.webp: productos con fondo blanco; arandelas es una foto real a sangre
  const PHOTO = { arandelas: true };
  fams.forEach(([fid, fname], k) => {
    const list = cats.filter(c => c.fam === fid);
    if (!list.length) return;
    const n = list.reduce((s, c) => s + c.p.length, 0);
    const photo = PHOTO[fid];
    host.append(el('a', { class: 'line-card' + (k === 0 ? ' is-big' : '') + (photo ? ' is-photo' : ''), href: `catalogo.html#f-${fid}`, 'data-reveal': '', style: `--d:${k * 60}ms` },
      el('span', { class: 'line-img' }, el('img', { src: `img/lineas/${fid}.webp`, alt: '', width: photo ? 1200 : 280, height: photo ? 953 : 280, loading: 'lazy', decoding: 'async' })),
      el('span', { class: 'line-body' },
        el('span', { class: 'line-name' }, famIcon(fid), fname),
        el('span', { class: 'line-list' }, list.length > 1 ? `${list.length} líneas` : `${n} ${n === 1 ? 'presentación' : 'presentaciones'}`))));
  });
  host.append(el('a', { class: 'line-card is-cta', href: 'catalogo.html', 'data-reveal': '', style: `--d:${fams.length * 60}ms` },
    el('span', { class: 'line-name' }, 'Ver todo el catálogo'),
    el('span', { class: 'line-list' }, `${window.SC.total} productos`)));
})();

/* Titulares: cada palabra sube desde detrás de una línea, en cascada.
   Se parte el texto en spans; el lector de pantalla sigue leyendo la frase completa. */
$$('[data-split]').forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  h.setAttribute('aria-label', words.join(' '));
  h.textContent = '';
  words.forEach((w, i) => {
    if (i) h.append(' ');
    h.append(el('span', { class: 'w', 'aria-hidden': 'true' }, el('span', { style: `--wi:${i}` }, w)));
  });
});

/* Aparición al hacer scroll: una sola vez por elemento */
(() => {
  const items = $$('[data-reveal]');
  if (!('IntersectionObserver' in window)) { items.forEach(n => n.classList.add('is-in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
  items.forEach(n => io.observe(n));
})();

/* Videos: sin sonido y en bucle solo mientras se ven; el botón deja pausarlos.
   Con "reducir movimiento" empiezan en pausa y se muestran con su póster. */
$$('.shot-video').forEach(fig => {
  const v = fig.querySelector('video'), btn = fig.querySelector('.vid-toggle');
  let userPaused = reduce(), visible = false;
  const sync = () => {
    const paused = userPaused || !visible;
    if (paused) v.pause(); else v.play().catch(() => {});
    btn.classList.toggle('is-paused', userPaused);
    btn.setAttribute('aria-label', userPaused ? 'Reproducir video' : 'Pausar video');
  };
  btn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(fig);
  sync();
});

/* Contadores (16 años, 18 líneas): suben desde 0 la primera vez que se ven */
$$('[data-count]').forEach(n => {
  if (reduce()) return;
  const to = +n.dataset.count || +n.textContent;
  if (!to) return;
  n.textContent = '0';
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const t0 = performance.now(), dur = 1100;
    const ease = t => 1 - Math.pow(1 - t, 4);
    const step = t => {
      const k = Math.min((t - t0) / dur, 1);
      n.textContent = Math.round(ease(k) * to);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.6 });
  io.observe(n);
});
})();
