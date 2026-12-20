/* Solución Cirilo — código común a todas las páginas:
   datos del catálogo, cotización (lista + WhatsApp), tarjetas de producto, zoom, menú y regla. */
(() => {
'use strict';
const WA = '51983457198';
const { fams, cats } = window.CATALOG;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(k => k !== '' && k != null && n.append(k.nodeType ? k : document.createTextNode(k)));
  return n;
};
const reduce = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const FAM_ICO = {
  arandelas: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  cerrajeria: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  angulos: '<path d="M6 4v14h12M6 9h3M6 14h3"/>',
  ganchos: '<path d="M12 3v10a4 4 0 1 1-4-4"/>',
  puertas: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 8h16M4 12h16M4 16h16"/>',
  fijacion: '<path d="M8 3h8M10 3v4h4V3M12 7v14M9 11l3 1.5M15 15l-3 1.5"/>',
  otros: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'
};
const famIcon = fid => {
  const n = el('span', { class: 'fam-ico', 'aria-hidden': 'true' });
  n.innerHTML = `<svg viewBox="0 0 24 24" focusable="false">${FAM_ICO[fid] || ''}</svg>`;
  return n;
};
const ICON = {
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  zoom: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8v6M8 11h6"/></svg>'
};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)-(\d)/g, '$1/$2');

/* Índices */
const byId = {}, catOf = {};
cats.forEach(c => c.p.forEach(p => { byId[p.id] = p; catOf[p.id] = c; }));
const total = cats.reduce((n, c) => n + c.p.length, 0);
$$('[data-stat="lines"]').forEach(n => { n.textContent = cats.length; });
$$('[data-stat="items"]').forEach(n => { n.textContent = total; });

/* Unidades de venta */
const UNITS = {
  kilo: ['kilo', 'kilos', 'kg'], docena: ['docena', 'docenas', 'doc.'], ciento: ['ciento', 'cientos', 'ciento'],
  millar: ['millar', 'millares', 'millar'], juego: ['juego', 'juegos', 'juego'], unidad: ['unidad', 'unidades', 'unid.'], par: ['par', 'pares', 'par']
};
const unitKey = p => p.u || catOf[p.id].u || 'unidad';
const unit = p => UNITS[unitKey(p)][2];
const unitQty = (p, n) => `${n} ${UNITS[unitKey(p)][n === 1 ? 0 : 1]}`;
const venta = c => {
  if (c.note) return `Se vende por ${c.note}`;
  const us = [...new Set(c.p.map(unitKey))];
  return us.length === 1 ? `Se vende por ${UNITS[us[0]][0]}` : 'Forma de venta según el producto';
};
const ventaCorta = c => {
  const us = [...new Set(c.p.map(unitKey))];
  return us.length === 1 ? `Por ${UNITS[us[0]][0]}` : 'Según producto';
};
/* Rango de medidas para resumir una línea: "1/8 a 1"" */
const range = c => {
  const zs = c.p.map(p => p.z).filter(Boolean);
  if (!zs.length || !zs.every(z => /^[\dM#]/.test(z) && z.length <= 10)) return '';
  return zs[0] === zs[zs.length - 1] ? zs[0] : `${zs[0]} a ${zs[zs.length - 1]}`;
};
const desc = p => {
  const c = catOf[p.id];
  const name = c.id === 'otros-productos' ? p.t : `${c.n} ${p.t}`;
  return `${name}${p.z && p.z !== p.t ? ' ' + p.z : ''}${p.s ? ' (' + p.s + ')' : ''}`;
};
const secondary = p => p.z && p.z !== p.t ? p.z : '';
const alt = p => `${catOf[p.id].n} ${p.t}${p.s ? ', ' + p.s : ''}`;

/* Cotización guardada en el dispositivo */
let quote = {};
try { quote = JSON.parse(localStorage.getItem('sc-quote') || '{}'); } catch { quote = {}; }
Object.keys(quote).forEach(id => { if (!byId[id]) delete quote[id]; });
const save = () => { try { localStorage.setItem('sc-quote', JSON.stringify(quote)); } catch {} };

/* Regla en pulgadas */
$$('.tape-inner').forEach(t => {
  const n = Math.ceil(Math.max(screen.width, 1600) / 96) + 1;
  for (let i = 0; i < n; i++) t.append(el('span', { style: `left:${i * 96}px` }, String(i)));
  t.style.width = n * 96 + 'px';
});

/* Menú del encabezado */
const menuBtn = $('.menu-btn'), nav = $('#mainnav');
const closeMenu = () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
menuBtn.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', nav.classList.toggle('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

/* Tarjeta de producto */
function card(p, i, showCat) {
  const c = catOf[p.id];
  const metaBits = [];
  const sec = secondary(p);
  if (sec) metaBits.push(el('span', {}, sec));
  if (p.f) metaBits.push(el('span', { class: 'tag' }, el('span', { class: 'dot ' + p.f.toLowerCase() }), p.f));
  const rest = p.s.split(' · ').filter(x => x && x !== p.f);
  if (p.u) rest.push('Por ' + UNITS[p.u][0]);
  rest.forEach(x => metaBits.push(el('span', {}, x)));
  const tile = el('button', { class: 'tile', type: 'button', 'aria-label': `Ampliar foto: ${alt(p)}`, onclick: () => openZoom(p) },
    el('img', { src: 'img/p/' + p.i[0], alt: alt(p), width: 280, height: 280, loading: i < 4 ? 'eager' : 'lazy', decoding: 'async' }),
    el('span', { class: 'zoom-ico', 'aria-hidden': 'true' }));
  tile.querySelector('.zoom-ico').innerHTML = ICON.zoom;
  const act = el('div', { class: 'act' });
  const art = el('article', { class: 'card', style: `--i:${Math.min(i, 10)}`, 'data-id': p.id }, tile,
    el('div', { class: 'card-body' },
      showCat ? el('span', { class: 'cat' }, c.n) : '',
      el('h4', {}, p.t),
      el('div', { class: 'meta' }, metaBits),
      act));
  renderAct(act, p);
  return art;
}
function renderAct(host, p) {
  host.replaceChildren();
  host.style.marginTop = 'auto';
  if (quote[p.id]) host.append(stepper(p, () => renderAct(host, p)));
  else {
    const b = el('button', { class: 'add', type: 'button', 'aria-label': `Agregar a mi cotización: ${desc(p)}`, onclick: e => { setQty(p.id, 1); renderAct(host, p); if (e.detail === 0) { const inp = $('input', host); inp && inp.focus({ preventScroll: true }); } } });
    b.innerHTML = ICON.plus + 'Agregar';
    host.append(b);
  }
}
function stepper(p, onChange) {
  const input = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '99999', value: String(quote[p.id]), 'aria-label': `Cantidad de ${desc(p)}` });
  const commit = v => { v = Math.max(0, Math.min(99999, Math.floor(+v) || 0)); setQty(p.id, v); onChange(); };
  input.addEventListener('change', () => commit(input.value));
  const minus = el('button', { type: 'button', 'aria-label': 'Quitar uno', onclick: () => commit((quote[p.id] || 1) - 1) }, '−');
  const plus = el('button', { type: 'button', 'aria-label': 'Agregar uno', onclick: () => commit((quote[p.id] || 0) + 1) }, '+');
  return el('div', { class: 'stepper' }, minus, input, el('span', { class: 'u' }, unit(p)), plus);
}

/* Estado de la cotización */
const countEl = $('#quoteCount');
function setQty(id, n) {
  if (n <= 0) delete quote[id]; else quote[id] = n;
  save(); updateCount();
  if (qDlg.open) renderQuote();
}
function updateCount() {
  const n = Object.keys(quote).length;
  const changed = countEl.textContent !== String(n);
  countEl.textContent = n;
  if (changed && !reduce()) countEl.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
}

/* Zoom de la foto */
const zoom = $('#zoom');
function openZoom(p) {
  $('#zoomImg').src = 'img/p/' + p.i[0];
  $('#zoomImg').alt = alt(p);
  $('#zoomCap').textContent = desc(p);
  zoom.showModal();
}
zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });

/* Panel "Mi cotización" */
const qDlg = $('#quote');
function renderQuote() {
  const body = $('#quoteBody'), foot = $('#quoteFoot');
  const ids = Object.keys(quote);
  body.replaceChildren();
  foot.hidden = !ids.length;
  if (!ids.length) {
    const ico = el('span', { class: 'q-empty-ico', 'aria-hidden': 'true' });
    ico.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M12 11v6M9 14h6"/></svg>';
    const steps = el('ol', { class: 'q-empty-steps' },
      el('li', {}, 'Elige un producto'), el('li', {}, 'Toca «Agregar»'), el('li', {}, 'Envía tu lista por WhatsApp'));
    body.append(el('div', { class: 'q-empty' }, ico,
      el('strong', {}, 'Tu lista está vacía'),
      el('p', {}, 'Agrega productos del catálogo para pedir su precio en un solo mensaje.'),
      steps,
      $('#catalogo')
        ? el('button', { class: 'btn btn-red btn-block', type: 'button', 'data-close-quote': '' }, 'Ver productos')
        : el('a', { class: 'btn btn-red btn-block', href: 'catalogo.html' }, 'Ir al catálogo')));
    return;
  }
  ids.forEach(id => {
    const p = byId[id], c = catOf[id];
    body.append(el('div', { class: 'q-item' },
      el('img', { src: 'img/p/' + p.i[0], alt: '', width: 64, height: 64 }),
      el('div', {}, el('div', { class: 'c' }, c.n), el('div', { class: 't' }, [p.t, secondary(p), p.s].filter(Boolean).join(' · '))),
      el('button', { class: 'rm', type: 'button', 'aria-label': `Quitar ${desc(p)}`, onclick: () => { setQty(id, 0); syncCards(id); } }, 'Quitar'),
      stepper(p, () => { renderQuote(); syncCards(id); })));
  });
  updateSend();
}
function syncCards(id) {
  const host = document.querySelector(`.card[data-id="${CSS.escape(id)}"] .act`);
  if (host) renderAct(host, byId[id]);
}
function message() {
  const name = $('#qName').value.trim();
  const lines = Object.entries(quote).map(([id, n]) => `• ${desc(byId[id])} — ${unitQty(byId[id], n)}`);
  return `Hola Solución Cirilo, quisiera cotizar:\n\n${lines.join('\n')}\n\n${name ? 'Nombre: ' + name + '\n' : ''}Gracias.`;
}
function updateSend() { $('#sendWa').href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`; }
$('#qName').addEventListener('input', updateSend);
const clearBtn = $('#clearQuote');
let clearTimer;
const resetClear = () => { clearBtn.textContent = 'Vaciar lista'; clearBtn.removeAttribute('data-confirm'); };
clearBtn.addEventListener('click', () => {
  if (!clearBtn.hasAttribute('data-confirm')) {
    clearBtn.textContent = 'Confirmar: vaciar toda la lista';
    clearBtn.setAttribute('data-confirm', '');
    clearTimer = setTimeout(resetClear, 4000);
    return;
  }
  clearTimeout(clearTimer); resetClear();
  const ids = Object.keys(quote); quote = {}; save(); updateCount(); renderQuote(); ids.forEach(syncCards);
});
qDlg.addEventListener('close', () => { clearTimeout(clearTimer); resetClear(); });
document.addEventListener('click', e => {
  if (e.target.closest('[data-open-quote]')) { renderQuote(); qDlg.showModal(); }
  if (e.target.closest('[data-close-quote]')) qDlg.close();
});
qDlg.addEventListener('click', e => { if (e.target === qDlg) qDlg.close(); });
$('#sendWa').addEventListener('click', updateSend);
countEl.textContent = Object.keys(quote).length;

window.SC = { WA, fams, cats, total, byId, catOf, $, $$, el, reduce, famIcon, norm, card, venta, ventaCorta, range };
})();
