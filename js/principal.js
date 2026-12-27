import { ALBUM, PARES } from './fotos.js';
import { criarCetim } from './cetim.js';
import { desenharLaco } from './laco.js';
import { desenharLua } from './lua.js';

const $ = s => document.querySelector(s), raiz = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const src = (n, m = '') => `assets/fotos/${String(n).padStart(2, '0')}${m}.webp`;
const seta = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/* ---------- trilha sonora ---------- */
const FAIXAS = [
  ['clair-de-lune', 'Clair de Lune', 'Claude Debussy'],
  ['gymnopedie-n1', 'Gymnopédie nº 1', 'Erik Satie'],
  ['traumerei', 'Träumerei', 'Robert Schumann'],
];
const som = $('#som'), VOLUME = .75; let faixa = -1, rampa;
function volume(alvo, ms, fim) {
  clearInterval(rampa); const de = som.volume, t0 = performance.now();
  rampa = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms); som.volume = de + (alvo - de) * k;
    if (k === 1) { clearInterval(rampa); fim?.() }
  }, 40);
}
function carregar(i) {
  faixa = i % FAIXAS.length; const [arq, nome, autor] = FAIXAS[faixa];
  som.src = `assets/musica/${arq}.mp3`; $('#faixa').textContent = nome; $('#autor').textContent = autor;
}
function tocar() { som.volume = 0; som.play().then(() => volume(VOLUME, 1800)).catch(icone) }
function pausar() { volume(0, 500, () => som.pause()) }
function icone() {
  const p = som.paused; $('#icone').setAttribute('d', p ? 'M7 4.5l12.5 7.5L7 19.5z' : 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z');
  $('#tocar').setAttribute('aria-label', p ? 'Tocar a música' : 'Pausar a música');
}
som.addEventListener('play', icone); som.addEventListener('pause', icone);
som.addEventListener('ended', () => { carregar(faixa + 1); tocar() });
$('#tocar').onclick = () => som.paused ? tocar() : pausar();
$('#proxima').onclick = () => { carregar(faixa + 1); tocar() };
document.querySelectorAll('[data-musica]').forEach(a => a.addEventListener('click', pausar));
carregar(0); icone();

/* ---------- embrulho ---------- */
const embrulho = $('#embrulho'), laco = $('#laco'), traco = $('#desenho-laco');
const pintar = criarCetim($('#cetim')); if (!pintar) raiz.classList.add('sem-gl');
let puxada = 0, abertura = 0, fita = 0, ocupado = false, vivo = false;
const laçar = () => { traco.innerHTML = desenharLaco(puxada) };
function quadro(ms) { if (!vivo) return; pintar?.(calmo ? 4 : ms / 1000, abertura, fita); requestAnimationFrame(quadro) }
function ligar() { if (!vivo) { vivo = true; requestAnimationFrame(quadro) } }
const suave = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const animar = (ms, passo) => new Promise(ok => {
  const t0 = performance.now();
  (function p() { const k = Math.min(1, (performance.now() - t0) / ms); passo(k); k < 1 ? requestAnimationFrame(p) : ok() })();
});

async function abrir() {
  if (ocupado) return; ocupado = true; embrulho.classList.add('puxando'); tocar();
  const de = puxada;
  if (calmo) { await animar(300, k => { embrulho.style.opacity = 1 - k }) }
  else {
    await animar(550 * (1 - de) + 80, k => { puxada = de + (1 - de) * suave(k); laçar() });
    animar(700, k => { laco.style.transform = `translate(-50%, calc(-32.5% + ${k * k * 120}vh)) rotate(${k * 14}deg)` });
    await animar(650, k => { fita = suave(k) });
    raiz.classList.remove('embrulhado'); soltarBorboletas();
    await animar(1900, k => { abertura = suave(k); if (!pintar) embrulho.style.opacity = 1 - k });
  }
  raiz.classList.remove('embrulhado'); embrulho.hidden = true; vivo = false; ocupado = false;
  $('#tocar').focus({ preventScroll: true });
}
async function embrulhar() {
  if (ocupado) return; ocupado = true; arrastou = false; pausar();
  embrulho.hidden = false; embrulho.style.opacity = 1; laco.style.transform = ''; laco.style.opacity = 0; puxada = 1; laçar();
  abertura = 1; fita = 1; ligar();
  if (!calmo) await animar(1500, k => { abertura = 1 - suave(k) });
  abertura = 0; raiz.classList.add('embrulhado'); scrollTo(0, 0); laco.style.opacity = 1;
  await animar(calmo ? 1 : 900, k => { fita = 1 - suave(k); puxada = 1 - suave(k); laçar() });
  embrulho.classList.remove('puxando'); ocupado = false; laco.focus({ preventScroll: true });
}
let origem = null, arrastou = false;
laco.addEventListener('pointerdown', e => { if (ocupado) return; origem = [e.clientX, e.clientY]; arrastou = false; laco.setPointerCapture(e.pointerId) });
laco.addEventListener('pointermove', e => {
  if (!origem || ocupado) return; const d = Math.hypot(e.clientX - origem[0], e.clientY - origem[1]);
  if (d > 6) { arrastou = true; embrulho.classList.add('puxando') }
  if (arrastou) { puxada = Math.min(.95, d / 230); laçar() }
});
function soltar(e) {
  if (!origem) return; origem = null; if (!arrastou || ocupado) return;
  if (puxada > .4 && e.type === 'pointerup') return abrir();
  const de = puxada; embrulho.classList.remove('puxando'); animar(300, k => { if (!ocupado) { puxada = de * (1 - suave(k)); laçar() } });
}
laco.addEventListener('pointerup', soltar); laco.addEventListener('pointercancel', soltar);
laco.addEventListener('click', e => { if (!arrastou || e.detail === 0) abrir(); arrastou = false });
$('#reembrulhar').onclick = embrulhar;
history.scrollRestoration = 'manual'; scrollTo(0, 0); laçar(); ligar();

/* ---------- borboletas do vestido ---------- */
function soltarBorboletas() {
  const cores = [['#8fb4f2', '#4a63b8'], ['#b79bf5', '#5b38b8'], ['#dfe6ff', '#7286c9'], ['#f59cc4', '#b01b62']];
  for (let i = 0; i < 18; i++) {
    const [a, b] = cores[i % 4], asa = `<path fill="${a}" d="M1,0 C8,-24 34,-32 36,-17 C37,-5 18,2 1,2Z"/><path fill="${b}" d="M1,1 C14,2 29,9 24,21 C18,30 5,17 1,3Z"/>`;
    const el = document.createElement('div');
    el.innerHTML = `<svg width="1" height="1"><g class="asa" style="animation-delay:-${Math.random()}s">${asa}</g><g transform="scale(-1,1)"><g class="asa" style="animation-delay:-${Math.random() * .05}s">${asa}</g></g><path d="M0,-9V13" stroke="#1b1440" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    const v = el.firstChild; $('#borboletas').append(v);
    const ang = (i / 18) * Math.PI * 2 + Math.random() * .4, D = Math.hypot(innerWidth, innerHeight) * .62, tam = .6 + Math.random() * .9;
    const p = k => `translate(${Math.cos(ang + k * .7) * D * k}px, ${Math.sin(ang + k * .7) * D * k - 90 * k + Math.sin(k * 14 + i) * 16}px) rotate(${Math.cos(ang) * 40 + Math.sin(k * 9 + i) * 14}deg) scale(${tam * Math.min(1, .2 + k * 2)})`;
    v.animate([0, .15, .3, .45, .6, .8, 1].map(k => ({ transform: p(k) })), { duration: 3200 + Math.random() * 1800, delay: Math.random() * 350, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'both' }).onfinish = () => v.remove();
  }
}

/* ---------- contagem ---------- */
const FUSO = 3 * 36e5, INICIO = new Date(Date.parse('2024-02-17T19:20:00-03:00') - FUSO);
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
function contar() {
  const agora = new Date(Date.now() - FUSO);
  let meses = (agora.getUTCFullYear() - INICIO.getUTCFullYear()) * 12 + agora.getUTCMonth() - INICIO.getUTCMonth();
  const marco = m => { const d = new Date(INICIO); d.setUTCMonth(d.getUTCMonth() + m); return d };
  if (marco(meses) > agora) meses--;
  const seg = Math.floor((agora - marco(meses)) / 1000), a = Math.floor(meses / 12), m = meses % 12, d = Math.floor(seg / 86400);
  const partes = [a && pl(a, 'ano', 'anos'), m && pl(m, 'mês', 'meses'), d && pl(d, 'dia', 'dias')].filter(Boolean).map(t => t.replace(' ', '\u00a0'));
  const grande = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes.at(-1) : partes[0] || 'Hoje';
  if ($('#contagem').textContent !== grande) $('#contagem').textContent = grande;
  $('#relogio').textContent = `${pl(Math.floor(seg / 3600) % 24, 'hora', 'horas')}, ${pl(Math.floor(seg / 60) % 60, 'minuto', 'minutos')} e ${pl(seg % 60, 'segundo', 'segundos')}`;
  const hoje = Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate()); let ano = agora.getUTCFullYear();
  const festa = a => Date.UTC(a, INICIO.getUTCMonth(), INICIO.getUTCDate());
  if (festa(ano) < hoje) ano++;
  const falta = Math.round((festa(ano) - hoje) / 864e5), anos = pl(ano - INICIO.getUTCFullYear(), 'ano', 'anos');
  const txt = falta ? `${falta === 1 ? 'Falta' : 'Faltam'} ${pl(falta, 'dia', 'dias')} para a gente fazer ${anos}.` : `Hoje a gente faz ${anos}!`;
  if ($('#proximo').textContent !== txt) $('#proximo').textContent = txt;
}
contar(); setInterval(contar, 1000); desenharLua($('#lua'));

/* ---------- álbum ---------- */
const todas = ALBUM.flatMap(g => g.fotos); let idx = 0;
for (const { titulo, fotos } of ALBUM) {
  const s = document.createElement('div'); s.className = 'trilho';
  s.innerHTML = `<header><h2>${titulo}</h2><div class="setas"><button aria-label="Voltar">${seta('M15 5l-7 7 7 7')}</button><button aria-label="Avançar">${seta('M9 5l7 7-7 7')}</button></div></header>
    <ul>${fotos.map(([n, w, h, alt]) => `<li><button data-i="${idx++}" aria-label="Ampliar: ${alt}"><img src="${src(n, '-m')}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"></button></li>`).join('')}</ul>`;
  const ul = s.querySelector('ul'), [v, a] = s.querySelectorAll('.setas button');
  const ir = d => ul.scrollBy({ left: d * innerWidth * .7, behavior: calmo ? 'auto' : 'smooth' });
  v.onclick = () => ir(-1); a.onclick = () => ir(1);
  const est = () => { v.disabled = ul.scrollLeft < 8; a.disabled = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 8 };
  ul.addEventListener('scroll', est, { passive: true }); new ResizeObserver(est).observe(ul); $('#album').append(s); est();
}
const visor = $('#visor'), foto = $('#visor-foto'); let atual = 0;
function ver(i) {
  atual = (i + todas.length) % todas.length; const [n, , , alt] = todas[atual]; foto.src = src(n); foto.alt = alt;
  for (const d of [1, -1]) new Image().src = src(todas[(atual + d + todas.length) % todas.length][0]);
}
$('#album').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { ver(+b.dataset.i); visor.showModal() } });
$('.antes').onclick = () => ver(atual - 1); $('.depois').onclick = () => ver(atual + 1); $('.fechar').onclick = () => visor.close();
visor.addEventListener('close', () => document.querySelector(`[data-i="${atual}"]`)?.focus());
visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ver(atual - 1); if (e.key === 'ArrowRight') ver(atual + 1) });
let toque; visor.addEventListener('touchstart', e => { toque = e.touches.length === 1 ? e.touches[0].clientX : null }, { passive: true });
visor.addEventListener('touchend', e => { if (toque == null) return; const d = e.changedTouches[0].clientX - toque; if (Math.abs(d) > 45 && (visualViewport?.scale ?? 1) < 1.05) ver(atual + (d < 0 ? 1 : -1)) });

/* ---------- foto que vira desenho ---------- */
for (const [f, d, pf, pd, nome] of PARES) {
  const el = document.createElement('div'); el.className = 'par';
  el.innerHTML = `<img src="${src(f)}" alt="${nome}, em foto" loading="lazy" style="object-position:${pf}"><img src="${src(d)}" alt="${nome}, em desenho" loading="lazy" style="object-position:${pd}">
    <i>${seta('M9 7l-5 5 5 5M15 7l5 5-5 5')}</i><input type="range" min="0" max="100" value="50" aria-label="${nome}: da foto ao desenho">`;
  el.querySelector('input').addEventListener('input', e => el.style.setProperty('--x', e.target.value + '%'));
  $('#pares').append(el);
}
