(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const movel = matchMedia('(max-width:760px)');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- dados ---------- */
const ZAP = '5521989191801';
const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
const ESC = ['vasco','cruzeiro','botafogo','saocaetano','nautico','fluminense','atletico','coritiba','flamengo','criciuma','goias','santos','avai','csa','nanjing.svg','joinville','sport'];
const NOME = { vasco:'Vasco', cruzeiro:'Cruzeiro', botafogo:'Botafogo', saocaetano:'São Caetano', nautico:'Náutico', fluminense:'Fluminense', atletico:'Atlético Mineiro', coritiba:'Coritiba', flamengo:'Flamengo', criciuma:'Criciúma', goias:'Goiás', santos:'Santos', avai:'Avaí', csa:'CSA', 'nanjing.svg':'Nanjing', joinville:'Joinville', sport:'Sport' };
const B = '/felipe-ximenes/', D = window.FX, FASES = D.fases, PASSOS = D.passos, PAL = D.pal;
const src = e => `${B}esc/${e.includes('.') ? e : e + '.webp'}`;

/* ---------- conteúdo repetido ---------- */
$$('[data-wa]').forEach(a => { a.href = zap(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$('.faixa-trilho').innerHTML = [0,1].map(k => ESC.map(e => `<img src="${src(e)}" alt="${k ? '' : NOME[e]}">`).join('')).join('');
$('.ab-escudos').innerHTML = ESC.map(e => `<div><img src="${src(e)}" alt=""></div>`).join('');
$('.passos').innerHTML = PASSOS.map(([a, b]) => `<li><b>${a}</b><span><i>${b}</i></span></li>`).join('');
$('.pares').innerHTML = `<div class="par"><img src="${B}rel/a29.webp" alt=""><img src="${B}rel/capa.webp" alt=""></div>` + PASSOS.map(p => `<div class="par"><img src="${B}rel/${p[3]}.webp" alt="" loading="lazy"><img src="${B}rel/${p[2]}.webp" alt="" loading="lazy"></div>`).join('');
const MU = [['b27','a15','b18','b68'],['a21','b16','a26','b13'],['b25','a64','b28','a17'],['a67','b33','a29','b16']];
$('.mural-plano').innerHTML = MU.map(c => `<div class="mural-col">${c.concat(c).map(i => `<img src="${B}rel/${i}.webp" alt="" loading="lazy">`).join('')}</div>`).join('');
$('.areas-faixas').innerHTML = D.areas.map(([f, n, d], i) => `<button type="button" class="fx${i ? '' : ' on'}" aria-expanded="${!i}"><img src="${B}img/a-${f}.webp" alt="" loading="lazy"><span class="fx-rot">${n}</span><span class="fx-txt"><b>${n}</b><span>${d}</span></span></button>`).join('');
$('.pal-lista').innerHTML = PAL.map(([m, g, t, q, d, p], i) => `<article class="pal${i ? '' : ' aberta'}" data-g="${g}"><p class="pal-num">${D.tema} ${i + 1}</p><button type="button" aria-expanded="${!i}"><span>${t}</span><small aria-hidden="true">${D.ver}</small></button><div class="pal-dentro"><div><img src="${B}img/${m}.webp" alt="" loading="lazy"><p class="pal-perg">${q}</p><p>${d}</p><p>${p}</p><a class="bt bt-cheio" target="_blank" rel="noopener" href="${zap(D.wa.replace('%s', t))}">${D.pedir}</a></div></div></article>`).join('');
$('.pal-imagem').innerHTML = PAL.map(([m], i) => `<img src="${B}img/${m}.webp" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');

/* no celular a tira de escudos anda por script: no iPhone a animação do CSS chegava a sumir com as imagens */
if (!calmo) {
  const tr = $('.faixa-trilho'); let x = 0, ve = false; new IntersectionObserver(e => ve = e[0].isIntersecting).observe($('.faixa'));
  gsap.ticker.add((t, dt) => { if (!movel.matches) { if (x) { x = 0; tr.style.transform = ''; } return; } if (!ve) return; x = (x + Math.min(dt, 60) * .045) % (tr.offsetWidth / 2); tr.style.transform = `translateX(${-x}px)`; });
}

/* ---------- palestras ---------- */
const pals = $$('.pal'), pimgs = $$('.pal-imagem img');
const mostra = i => pimgs.forEach((m, k) => m.classList.toggle('on', k === i));
/* a mãozinha toca no primeiro tema fechado e some quando a pessoa abre um */
const mao = document.createElement('i'); mao.className = 'pal-mao'; mao.setAttribute('aria-hidden', 'true');
mao.innerHTML = '<svg viewBox="0 0 24 24" width="44" height="44" fill="#f5f2ec" stroke="#0e0e0f" stroke-width="1.3" stroke-linejoin="round"><path d="M6 14V4a2 2 0 0 1 4 0v5.5V9a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v1a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z"/><path d="M10 9v3M14 10v2M18 11v1.5" fill="none"/></svg>';
let aprendeu = false;
const poeMao = () => { const p = !aprendeu && pals.find(p => !p.hidden && !p.classList.contains('aberta')); if (p) $('button', p).append(mao); else mao.remove(); };
/* ao abrir um tema, o anterior fecha e a lista sobe: traz o escolhido de volta à vista */
const traz = p => setTimeout(() => { const t = p.getBoundingClientRect().top; if (t < 60 || t > innerHeight * .6) scrollTo({ top: scrollY + t - 76, behavior: calmo ? 'auto' : 'smooth' }); }, 520);
const abre = (i, fecha) => { pals.forEach((p, k) => { const on = k === i && !(fecha && p.classList.contains('aberta')); p.classList.toggle('aberta', on); $('button', p).setAttribute('aria-expanded', on); }); mostra(i); poeMao(); setTimeout(() => ScrollTrigger.refresh(), 500); };
const conta = () => $('.pal-conta').textContent = D.conta.replace('%n', pals.filter(p => !p.hidden).length);
pals.forEach((p, i) => { $('button', p).onclick = () => { aprendeu = true; abre(i, true); if (p.classList.contains('aberta')) traz(p); }; p.onmouseenter = () => mostra(i); });
$('.pal-lista').onmouseleave = () => { const i = pals.findIndex(p => p.classList.contains('aberta')); if (i >= 0) mostra(i); };
$$('.pal-filtro button').forEach(b => b.onclick = () => {
  $$('.pal-filtro button').forEach(x => x.setAttribute('aria-pressed', x === b));
  pals.forEach(p => p.hidden = !!b.dataset.p && !p.dataset.g.includes(b.dataset.p));
  conta(); abre(pals.findIndex(p => !p.hidden));
});
conta(); poeMao();

/* ---------- áreas de gestão: faixas que se abrem ---------- */
const fxs = $$('.fx'), caixa = $('.areas-faixas'); let fxA = 0, mexeu = false;
const fxAbre = i => { if (i === fxA) return; fxA = i; fxs.forEach((f, k) => { f.classList.toggle('on', k === i); f.setAttribute('aria-expanded', k === i); }); };
fxs.forEach((f, i) => { f.onclick = () => { if (movel.matches) return; mexeu = true; fxAbre(i); }; f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { mexeu = true; fxAbre(i); } }); });
if (!calmo) {
  let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting, { threshold: .5 }).observe(caixa);
  setInterval(() => { if (vis && !mexeu && !movel.matches && !document.hidden) fxAbre((fxA + 1) % fxs.length); }, 3400);
}

/* no celular as áreas são cartões que passam para o lado */
{
  const [volta, segue] = $$('.areas-nav button'), num = $('.areas-nav b'), largo = () => fxs[1].offsetLeft - fxs[0].offsetLeft;
  const marca = () => { if (!movel.matches) return; const fimC = caixa.scrollLeft > caixa.scrollWidth - caixa.clientWidth - 4, i = fimC ? fxs.length - 1 : Math.round(caixa.scrollLeft / largo()); num.textContent = i + 1; volta.disabled = i === 0; segue.disabled = fimC; };
  const anda = d => caixa.scrollBy({ left: d * largo(), behavior: calmo ? 'auto' : 'smooth' });
  volta.onclick = () => anda(-1); segue.onclick = () => anda(1);
  caixa.addEventListener('scroll', marca, { passive: true }); movel.addEventListener('change', marca); marca();
}

/* ---------- vídeos sem som ---------- */
if (!calmo) { const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())); $$('video').forEach(v => o.observe(v)); }
else $$('video').forEach(v => v.controls = true);

/* ---------- topo ---------- */
const topo = $('#topo'), subir = $('.subir'); const rola = () => { topo.classList.toggle('cheio', scrollY > 60); subir.classList.toggle('ver', scrollY > innerHeight); }; addEventListener('scroll', rola, { passive: true }); rola();

subir.onclick = () => { scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); $('.topo-nome').focus({ preventScroll: true }); };
/* trocar de idioma mantém a seção em que a pessoa está */
$$('.idiomas a').forEach(a => a.addEventListener('click', () => { const s = $$('main [id]').filter(x => x.tagName === 'SECTION' && x.getBoundingClientRect().top < innerHeight / 2).pop(); if (s) a.hash = s.id; }));

/* ---------- cenas de rolagem ---------- */
const mm = gsap.matchMedia();
/* gestão: funciona também sem movimento, só troca as páginas */
const pares = $$('.par'), lis = $$('.passos li'); let passo = -2;
function vai(n) {
  if (n === passo) return; const antes = passo; passo = n;
  lis.forEach((l, i) => l.classList.toggle('on', i === n));
  pares.forEach((p, i) => { const on = i === n + 1;
    if (calmo || antes === -2) return gsap.set(p, { autoAlpha: on ? 1 : 0 });
    if (on) gsap.fromTo(p, { autoAlpha: 0, x: n > antes ? 260 : -260, rotateY: n > antes ? 40 : -40 }, { autoAlpha: 1, x: 0, rotateY: 0, duration: .75, ease: 'power3.out', overwrite: true });
    else gsap.to(p, { autoAlpha: 0, x: n > antes ? -200 : 200, rotateY: n > antes ? -35 : 35, duration: .4, ease: 'power2.in', overwrite: true });
  });
}
vai(-1);
ScrollTrigger.create({ trigger: '.gestao', start: 'top top', end: () => '+=' + innerHeight * 4.2, pin: '.gestao-palco', onUpdate: s => vai(Math.min(5, Math.floor(s.progress * 7) - 1)) });
if (!calmo) {
  $$('.mural-col').forEach((c, i) => gsap.fromTo(c, { y: i % 2 ? -260 : 0 }, { y: i % 2 ? 60 : -420, ease: 'none', scrollTrigger: { trigger: '.gestao', start: 'top bottom', end: () => '+=' + innerHeight * 6, scrub: 1 } }));
  mm.add('(min-width:761px)', () => {
    gsap.to('.capa-nome span:first-child', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.capa-nome span:last-child', { xPercent: 30, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true } });
  });
  $$('.feito').forEach((f, i, a) => {
    gsap.from($('.feito-ano', f), { yPercent: 45, scale: .8, transformOrigin: '0 100%', ease: 'none', scrollTrigger: { trigger: f, start: 'top 90%', end: 'top 5%', scrub: true } });
  });
  gsap.fromTo('.pal-capa img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pal-capa', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.livro-obj img').forEach(l => gsap.fromTo(l, { rotateY: -38, rotateZ: -7, y: 90 }, { rotateY: 14, rotateZ: 2, y: -30, ease: 'none', scrollTrigger: { trigger: l, start: 'top bottom', end: 'bottom top', scrub: 1 } }));
  const n = $('[data-conta]'), o = { v: 0 }; gsap.to(o, { v: 1000, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 80%' }, onUpdate: () => n.textContent = '+' + Math.round(o.v).toLocaleString(D.loc, { useGrouping: 'always' }) });
}
/* carreira: linha que sobe, câmera presa ao clube da vez */
const PARADAS = FASES.flatMap(([f, ps], k) => ps.map(([a, z, es, c, r]) => ({ k, f, a, z, es, c, r }))), N = PARADAS.length;
const cena = $('.linha-cena'), info = $('.linha-info'), regua = $('.linha-regua'); let parada = -1, linhaP = 0;
cena.insertAdjacentHTML('beforeend', PARADAS.map(p => `<div class="no${p.es.length > 1 ? ' multi' : ''}${p.es.length === 2 ? ' dois' : ''}">${p.es.map(e => `<img src="${src(e)}" alt="">`).join('')}</div>`).join(''));
regua.innerHTML = FASES.map(([f, ps], k) => `<div class="rg" style="flex:${ps.length}"><span>${f}</span><div>${ps.map(p => `<button type="button" aria-label="${p[0]}, ${p[3]}">${p[0]}</button>`).join('')}</div></div>`).join('');
const nos = $$('.no', cena), rgs = $$('.rg', regua), tics = $$('button', regua);
const mostraParada = i => {
  if (i === parada) return; const sobe = i > parada, p = PARADAS[i]; const primeira = parada < 0; parada = i;
  $('.li-fase').textContent = p.f; $('.li-ano').textContent = p.z ? p.a + (D.loc === 'en-US' ? '-' : ' a ') + p.z : p.a; $('h3', info).textContent = p.c; $('.li-cargo').textContent = p.r;
  nos.forEach((n, k) => { n.classList.toggle('on', k === i); n.classList.toggle('ja', k <= i); }); rgs.forEach((r, k) => r.classList.toggle('on', k === p.k));
  tics.forEach((t, k) => { t.classList.toggle('ja', k <= i); t.classList.toggle('on', k === i); if (k === i) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
  if (!calmo && !primeira) gsap.fromTo('.li-ano,.linha-info h3,.li-cargo', { y: sobe ? 34 : -34, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .04, ease: 'power3.out', overwrite: true });
};
const camera = v => {
  linhaP = v; const dx = movel.matches ? innerWidth * .44 : Math.min(innerWidth * .245, 460), dy = dx * (movel.matches ? .25 : .5), passo = Math.hypot(dx, dy), ang = -Math.atan2(dy, dx) * 180 / Math.PI;
  nos.forEach((n, k) => { const d = k - v, f = Math.max(0, 1 - Math.abs(d)); n.style.transform = `translate(${d * dx}px,${-d * dy}px) scale(${.42 + .58 * f * f * (3 - 2 * f)})`; n.style.zIndex = f > .5 ? 2 : 1; });
  $('.linha-feita').style.cssText = `width:${v * passo}px;transform:rotate(${ang + 180}deg)`; $('.linha-falta').style.cssText = `width:${(N - 1 - v) * passo}px;transform:rotate(${ang}deg)`;
  mostraParada(Math.round(v));
};
/* no celular o escudo ocupa só o espaço livre entre o título e o ano */
const encaixa = () => {
  if (!movel.matches) { cena.style.top = ''; cena.style.removeProperty('--no'); return; }
  const t = $('.linha-topo'), de = t.offsetTop + t.offsetHeight, h = $('h3', info), r = $('.li-cargo'), guarda = [h.textContent, r.textContent];
  const ate = Math.min(...PARADAS.map(p => { h.textContent = p.c; r.textContent = p.r; return info.offsetTop; })); [h.textContent, r.textContent] = guarda;
  cena.style.top = (de + ate) / 2 + 'px'; cena.style.setProperty('--no', Math.max(84, Math.min(136, ate - de - 24)) + 'px');
};
camera(0); encaixa(); document.fonts.ready.then(encaixa); addEventListener('resize', () => { encaixa(); camera(linhaP); });
let irPara = camera;
if (!calmo) {
  const suave = { v: 0 }, leva = v => gsap.to(suave, { v, duration: .45, ease: 'power3.out', overwrite: true, onUpdate: () => camera(suave.v) });
  const st = ScrollTrigger.create({ trigger: '.carreira', start: 'top top', end: () => '+=' + innerHeight * (N - 1) * .42, pin: '.linha',
    onUpdate: s => leva(s.progress * (N - 1)), onRefresh: s => leva(s.progress * (N - 1)),
    snap: movel.matches ? undefined : { snapTo: 1 / (N - 1), duration: { min: .15, max: .4 }, delay: .12, ease: 'power2.out' } });
  irPara = i => scrollTo({ top: st.start + (st.end - st.start) * i / (N - 1), behavior: 'smooth' });
}
tics.forEach((t, i) => t.onclick = () => irPara(i)); nos.forEach((n, i) => n.onclick = () => irPara(i));

/* ---------- campo de fundo no contato: a bola segue o cursor ---------- */
(() => {
  const c = $('#campo-fundo'), x = c.getContext('2d'), p = { x: .75, y: .35 }, a = { x: .75, y: .35 }, rastro = []; let w, h, vis = false;
  const tam = () => { const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); w = r.width; h = r.height; c.width = w * k; c.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); pinta(); };
  function pinta() {
    x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(14,14,15,.17)'; x.lineWidth = 3; const m = 22;
    x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.beginPath(); x.moveTo(w / 2, m); x.lineTo(w / 2, h - m); x.stroke();
    x.beginPath(); x.arc(w / 2, h / 2, Math.min(w, h) * .17, 0, 7); x.stroke(); const ah = h * .56, aw = Math.min(w * .15, 220);
    x.strokeRect(m, (h - ah) / 2, aw, ah); x.strokeRect(w - m - aw, (h - ah) / 2, aw, ah);
    x.beginPath(); rastro.forEach((q, i) => i ? x.lineTo(q.x * w, q.y * h) : x.moveTo(q.x * w, q.y * h)); x.setLineDash([8, 10]); x.strokeStyle = 'rgba(14,14,15,.4)'; x.stroke(); x.setLineDash([]);
    x.beginPath(); x.arc(p.x * w, p.y * h, 13, 0, 7); x.fillStyle = '#0e0e0f'; x.fill();
  }
  const anda = () => { if (!vis) return; const dx = a.x - p.x, dy = a.y - p.y; if (Math.abs(dx) + Math.abs(dy) > .0008) { p.x += dx * .07; p.y += dy * .07; rastro.push({ ...p }); if (rastro.length > 46) rastro.shift(); } else if (rastro.length) rastro.shift(); else return; pinta(); };
  const alvo = v => { const r = c.getBoundingClientRect(); a.x = (v.clientX - r.left) / r.width; a.y = (v.clientY - r.top) / r.height; };
  $('.contato').addEventListener('pointermove', alvo, { passive: true }); $('.contato').addEventListener('pointerdown', alvo, { passive: true });
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(c); new ResizeObserver(tam).observe(c); if (!calmo) gsap.ticker.add(anda);
})();

/* ---------- abertura ---------- */
const ab = $('#abertura');
function abertura() {
  ab.classList.add('ativa'); gsap.set(ab, { autoAlpha: 1, yPercent: 0 }); document.documentElement.style.overflow = 'hidden'; scrollTo(0, 0);
  const es = $$('.ab-escudos div'), ps = $$('.ab-palavras span'), tl = gsap.timeline({ onComplete: fim });
  $$('.ab-palavras i').forEach(i => { i.parentNode.style.fontSize = '100px'; i.parentNode.style.fontSize = Math.min(innerHeight * .95, 92 * innerWidth / i.offsetWidth) + 'px'; });
  tl.set('.ab-olhos', { autoAlpha: 1, clipPath: 'inset(50% 0 50% 0)' }).set('.ab-escudos,.ab-palavras', { visibility: 'hidden' }).set([...es, ...ps], { opacity: 0 }).set('.ab-desde', { opacity: 0 });
  tl.to('.ab-olhos', { clipPath: 'inset(37% 0 37% 0)', duration: .9, ease: 'expo.inOut' }, .2)
    .fromTo('.ab-olhos img', { scale: 1.45 }, { scale: 1.2, duration: 3, ease: 'none' }, .2)
    .to('.ab-desde', { opacity: 1, duration: .5 }, 1)
    .to('.ab-olhos', { clipPath: 'inset(0% 0 0% 0)', duration: .35, ease: 'power4.in' }, 2.6)
    .set('.ab-desde', { opacity: 0 }, 2.75).set('.ab-olhos', { autoAlpha: 0 }, 3).set('.ab-escudos', { visibility: 'visible' }, 3);
  es.forEach((e, i) => { const q = 2 / es.length, t = 3 + i * q; tl.set(e, { opacity: 1 }, t).fromTo(e.firstChild, { scale: 1.12 }, { scale: 1, duration: q, ease: 'none' }, t).set(e, { opacity: 0 }, t + q); });
  tl.set('.ab-escudos', { visibility: 'hidden' }, 5).set('.ab-palavras', { visibility: 'visible' }, 5);
  ps.forEach((s, i) => { const t = 5 + i * .42; tl.set(s, { opacity: 1 }, t).fromTo(s, { scale: 1.25 }, { scale: 1, duration: .3, ease: 'expo.out' }, t); if (i < 3) tl.set(s, { opacity: 0 }, t + .42); });
  tl.to(ab, { yPercent: -100, duration: .7, ease: 'expo.inOut' }, 6.95);
  if (!movel.matches) tl.from('.capa-nome span:first-child', { x: '-45vw', duration: 1.1, ease: 'expo.out' }, 7.2).from('.capa-nome span:last-child', { x: '45vw', duration: 1.1, ease: 'expo.out' }, 7.2);
  else tl.from('.capa-nome span', { y: 90, opacity: 0, stagger: .1, duration: .8, ease: 'expo.out' }, 7.2);
  tl.from('.capa-texto>*', { y: 40, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out' }, 7.5);
  ab._cenas = tl;
}
function fim() { document.activeElement?.blur(); ab.classList.remove('ativa'); document.documentElement.style.overflow = ''; try { sessionStorage.fxAbertura = 1; } catch {} }
$('.ab-pular').onclick = () => ab._cenas?.progress(1);
addEventListener('keydown', e => { if (e.key === 'Escape' && ab.classList.contains('ativa')) ab._cenas?.progress(1); });
$('.rever').onclick = abertura;
let vista; try { vista = sessionStorage.fxAbertura; } catch {}
/* espera a letra carregar para medir as palavras, sem mostrar a capa antes da hora */
if (!calmo && !vista && !location.hash) { ab.classList.add('ativa'); document.documentElement.style.overflow = 'hidden'; Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(abertura); }
document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
})();
