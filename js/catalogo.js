/* Solución Cirilo — página del catálogo (catalogo.html)
   Vistas: todo el catálogo (por familias), una línea (con filtros) o resultados de búsqueda.
   Estado en la URL: ?c=<línea>&f=<acabado>&z=<medida>&q=<búsqueda> */
(() => {
'use strict';
const { WA, fams, cats, $, el, reduce, famIcon, norm, card, venta, ventaCorta, range } = window.SC;
const state = { cat: '', finish: '', size: '', q: '' };
const catNav = $('#catNav'), grid = $('#grid'), title = $('#catTitle'), filters = $('#filters'),
  overview = $('#overview'), more = $('#more'), live = $('#resultsLive'), qInput = $('#q');
const famName = fid => fams.find(f => f[0] === fid)[1];
const mobile = () => matchMedia('(max-width:1023px)').matches;
const pick = $('#catPick'), sheet = $('#catSheet'), sheetBody = $('#catSheetBody');
const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const GRID = '<svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';

/* Tablet y móvil: barra con la línea actual + panel inferior con todas las líneas */
function renderPick() {
  const c = cats.find(x => x.id === state.cat);
  const ico = c && !state.q ? famIcon(c.fam) : el('span', { class: 'fam-ico', 'aria-hidden': 'true' });
  if (!c || state.q) ico.innerHTML = GRID;
  const act = el('span', { class: 'cp-act' }, 'Cambiar');
  act.insertAdjacentHTML('beforeend', CHEV);
  pick.replaceChildren(ico,
    el('span', { class: 'cp-txt' },
      el('span', { class: 'cp-lbl' }, state.q ? 'Búsqueda' : c ? famName(c.fam) : 'Línea de producto'),
      el('span', { class: 'cp-name' }, state.q ? `«${state.q}»` : c ? c.n : 'Todo el catálogo')),
    act);
}
function sheetBtn(label, id, count) {
  return el('button', {
    class: 'sh-btn' + (id ? '' : ' is-all'), type: 'button',
    'aria-current': !state.q && state.cat === id ? 'true' : null,
    onclick: () => { sheet.close(); selectCat(id, true); }
  }, el('span', { class: 'nm' }, label), el('span', { class: 'n' }, String(count)));
}
function renderSheet() {
  sheetBody.replaceChildren(sheetBtn('Todo el catálogo', '', window.SC.total));
  fams.forEach(([fid, fname]) => {
    const list = cats.filter(c => c.fam === fid);
    if (!list.length) return;
    sheetBody.append(el('section', { class: 'sh-fam' },
      el('h3', {}, famIcon(fid), fname),
      el('div', { class: 'sh-grid' }, list.map(c => sheetBtn(c.n, c.id, c.p.length)))));
  });
}
pick.addEventListener('click', () => {
  sheet.showModal();
  const cur = $('.sh-btn[aria-current="true"]', sheet);
  if (cur) cur.scrollIntoView({ block: 'center' });
  else sheetBody.scrollTop = 0;
});
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); // tocar fuera del panel lo cierra

/* Escritorio: navegación lateral */
function navBtn(label, id, count) {
  return el('button', {
    class: 'cat-btn' + (id ? '' : ' is-all'), type: 'button', 'data-cat': id,
    'aria-current': !state.q && state.cat === id ? 'true' : null,
    onclick: () => selectCat(id, true)
  }, el('span', { class: 'nm' }, label), el('span', { class: 'n' }, String(count)));
}
function renderNav() {
  catNav.replaceChildren(navBtn('Todo el catálogo', '', window.SC.total));
  fams.forEach(([fid, fname]) => {
    const list = cats.filter(c => c.fam === fid);
    if (!list.length) return;
    catNav.append(el('div', { class: 'fam' }, el('h3', {}, famIcon(fid), fname), list.map(c => navBtn(c.n, c.id, c.p.length))));
  });
  renderPick();
  renderSheet();
}

/* Llevar la vista al inicio del contenido si quedó arriba */
function toTop() {
  const off = mobile() ? 150 : 120;
  const top = $('#catalogo').getBoundingClientRect().top + scrollY - off + (mobile() ? 0 : 40);
  if (scrollY > top) scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' });
}
function selectCat(id, scroll) {
  state.cat = id; state.finish = ''; state.size = ''; state.q = '';
  qInput.value = '';
  render();
  if (scroll) toTop();
}

/* Filtros: acabado (chips) y medida (regla) */
function chip(label, val, cur, fn, dot) {
  return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(cur === val), onclick: () => fn(val) },
    dot ? el('span', { class: 'dot ' + dot }) : '', label);
}
function renderFilters(c) {
  filters.replaceChildren();
  const finishes = [...new Set(c.p.map(p => p.f).filter(Boolean))];
  if (finishes.length > 1) {
    const set = v => { state.finish = v; state.size = ''; render(); };
    filters.append(el('div', { class: 'chips', role: 'group', 'aria-label': 'Acabado' },
      el('span', { class: 'lbl' }, 'Acabado'),
      chip('Todos', '', state.finish, set),
      finishes.map(f => chip(f, f, state.finish, set, f.toLowerCase()))));
  }
  const pool = c.p.filter(p => !state.finish || p.f === state.finish);
  const sizes = [...new Set(pool.map(p => p.z))];
  if (sizes.length >= 6) {
    filters.append(el('div', { class: 'ruler' },
      el('span', { class: 'lbl' }, 'Medida'),
      el('div', { class: 'ruler-track', role: 'group', 'aria-label': 'Filtrar por medida' },
        sizes.map(z => el('button', { class: 'tick', type: 'button', 'aria-pressed': String(state.size === z), onclick: () => { state.size = state.size === z ? '' : z; render(); } }, z))),
      state.size ? el('button', { class: 'reset', type: 'button', onclick: () => { state.size = ''; render(); } }, 'Ver todas') : ''));
  }
}

/* Vista general: cada familia con sus líneas */
function lineCard(c, i) {
  const r = range(c);
  return el('button', { class: 'ov-card', type: 'button', style: `--i:${Math.min(i, 10)}`, onclick: () => selectCat(c.id, true) },
    el('span', { class: 'ov-img' }, el('img', { src: 'img/p/' + c.p[0].i[0], alt: '', width: 280, height: 280, loading: i < 6 ? 'eager' : 'lazy', decoding: 'async' })),
    el('span', { class: 'ov-body' },
      el('span', { class: 'ov-name' }, c.n),
      el('span', { class: 'ov-meta' },
        el('span', {}, `${c.p.length} ${c.p.length === 1 ? 'presentación' : 'presentaciones'}`),
        r ? el('span', {}, r) : ''),
      el('span', { class: 'ov-unit' }, ventaCorta(c))));
}
function renderOverview() {
  overview.replaceChildren();
  let i = 0;
  fams.forEach(([fid, fname]) => {
    const list = cats.filter(c => c.fam === fid);
    if (!list.length) return;
    overview.append(el('section', { class: 'ov-fam', id: 'f-' + fid, 'aria-labelledby': 'h-' + fid },
      el('h3', { class: 'ov-h', id: 'h-' + fid }, famIcon(fid), fname,
        el('span', { class: 'n' }, `${list.length} ${list.length === 1 ? 'línea' : 'líneas'}`)),
      el('div', { class: 'ov-grid' }, list.map(c => lineCard(c, i++)))));
  });
}

/* Otras líneas de la misma familia */
function renderMore(c) {
  more.replaceChildren();
  const sib = cats.filter(x => x.fam === c.fam && x.id !== c.id);
  const others = sib.length ? sib : [];
  more.append(el('div', { class: 'more-in' },
    el('h3', {}, others.length ? `Más en ${famName(c.fam)}` : 'Sigue viendo'),
    el('div', { class: 'more-list' },
      others.map(x => el('button', { class: 'chip', type: 'button', onclick: () => selectCat(x.id, true) }, x.n)),
      el('button', { class: 'chip chip-all', type: 'button', onclick: () => selectCat('', true) }, 'Todo el catálogo'))));
}

function syncURL() {
  const u = new URL(location.href), q = u.searchParams;
  ['c', 'f', 'z', 'q'].forEach(k => q.delete(k));
  if (state.q) q.set('q', state.q);
  else if (state.cat) {
    q.set('c', state.cat);
    if (state.finish) q.set('f', state.finish);
    if (state.size) q.set('z', state.size);
  }
  history.replaceState(null, '', u.pathname + (q.toString() ? '?' + q : '') + (state.cat || state.q ? '' : u.hash));
}

function render() {
  syncURL();
  renderNav();
  grid.replaceChildren(); filters.replaceChildren(); more.replaceChildren();
  overview.hidden = true; grid.hidden = false;

  if (state.q) {
    const terms = norm(state.q).split(/\s+/).filter(Boolean);
    const hits = cats.flatMap(c => c.p.filter(p => terms.every(t => norm([c.n, p.t, p.z, p.s].join(' ')).includes(t))));
    title.replaceChildren(el('h2', {}, 'Resultados'), el('p', {}, `${hits.length} ${hits.length === 1 ? 'producto' : 'productos'} para «${state.q}»`));
    if (!hits.length) {
      grid.append(el('div', { class: 'empty' }, el('strong', {}, 'No encontramos ese producto'),
        'Prueba con otra palabra o medida, o consúltanos por WhatsApp.', el('br'),
        el('a', { class: 'btn btn-red', href: `https://wa.me/${WA}?text=${encodeURIComponent('Hola Solución Cirilo, estoy buscando: ' + state.q)}`, target: '_blank', rel: 'noopener', style: 'margin-top:14px' }, 'Consultar por WhatsApp')));
    } else hits.forEach((p, i) => grid.append(card(p, i, true)));
    live.textContent = `${hits.length} resultados`;
    return;
  }

  if (!state.cat) {
    title.replaceChildren(el('h2', {}, 'Todo el catálogo'), el('p', {}, 'Elige una línea para ver sus medidas y acabados.'));
    grid.hidden = true; overview.hidden = false;
    renderOverview();
    live.textContent = `${cats.length} líneas de producto`;
    return;
  }

  const c = cats.find(x => x.id === state.cat);
  const list = c.p.filter(p => (!state.finish || p.f === state.finish) && (!state.size || p.z === state.size));
  const metric = c.p.some(p => /^M\d/.test(p.t));
  title.replaceChildren(
    el('div', { class: 'back-row' }, el('button', { class: 'back', type: 'button', onclick: () => selectCat('', true) }, 'Todo el catálogo')),
    el('span', { class: 'fam-tag' }, famIcon(c.fam), famName(c.fam)),
    el('h2', {}, c.n),
    el('p', {}, `${c.p.length} ${c.p.length === 1 ? 'presentación' : 'presentaciones'}${c.id === 'otros-productos' ? '' : metric ? ', medidas en milímetros' : ', medidas en pulgadas'}`),
    el('p', { class: 'venta' }, venta(c)));
  $('.back', title).insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>');
  renderFilters(c);
  list.forEach((p, i) => grid.append(card(p, i, false)));
  renderMore(c);
  live.textContent = `${list.length} productos en ${c.n}`;
}

/* Búsqueda */
let t;
qInput.addEventListener('input', e => {
  clearTimeout(t);
  t = setTimeout(() => { state.q = e.target.value.trim(); state.size = ''; state.finish = ''; render(); }, 160);
});
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(t); state.q = qInput.value.trim(); render(); toTop(); });

/* Accesos por familia en la cabecera */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#f-"]');
  if (!a) return;
  if (state.cat || state.q) { e.preventDefault(); state.cat = ''; state.q = ''; qInput.value = ''; render(); requestAnimationFrame(() => $(a.getAttribute('href')).scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' })); }
});

/* Inicio */
const params = new URLSearchParams(location.search);
if (cats.some(c => c.id === params.get('c'))) state.cat = params.get('c');
if (state.cat) {
  const cc = cats.find(c => c.id === state.cat);
  if (cc.p.some(p => p.f === params.get('f'))) state.finish = params.get('f');
  if (cc.p.some(p => p.z === params.get('z'))) state.size = params.get('z');
}
state.q = (params.get('q') || '').slice(0, 60);
qInput.value = state.q;
render();
if (!state.cat && !state.q && /^#f-/.test(location.hash)) {
  const target = $(location.hash);
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}
})();
