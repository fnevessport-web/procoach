(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const movel = matchMedia('(max-width:760px)');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- dados ---------- */
const ZAP = '5521989191801';
const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
const ESC = ['vasco','cruzeiro','saocaetano','nautico','fluminense','atletico','coritiba','flamengo','criciuma','goias','santos','avai','csa','nanjing.svg','joinville','sport'];
const NOME = { vasco:'Vasco', cruzeiro:'Cruzeiro', saocaetano:'São Caetano', nautico:'Náutico', fluminense:'Fluminense', atletico:'Atlético Mineiro', coritiba:'Coritiba', flamengo:'Flamengo', criciuma:'Criciúma', goias:'Goiás', santos:'Santos', avai:'Avaí', csa:'CSA', 'nanjing.svg':'Nanjing', joinville:'Joinville', sport:'Sport' };
const src = e => `esc/${e.includes('.') ? e : e + '.webp'}`;

const FASES = [
  ['No campo', [
    ['2000 a 2004', ['vasco'], 'Vasco da Gama', 'Superintendente de Esportes Olímpicos e gerente do CT Vasco Barra'],
    ['2005 a 2006', ['cruzeiro'], 'Cruzeiro e Botafogo', 'Auxiliar técnico no futebol profissional'],
    ['2006 a 2007', ['fluminense','nautico','saocaetano'], 'Fluminense, Náutico e São Caetano', 'Auxiliar técnico no futebol profissional. Voltou ao Fluminense como gestor esportivo'] ]],
  ['Na direção', [
    ['2007 a 2008', ['atletico'], 'Atlético Mineiro', 'Gerente executivo do futebol de formação e profissional'],
    ['2009 a 2013', ['coritiba'], 'Coritiba', 'Superintendente de Futebol'],
    ['2014', ['flamengo'], 'Flamengo', 'Gestor esportivo'],
    ['2015', ['criciuma'], 'Criciúma', 'Gestor executivo de futebol'],
    ['2016', ['goias'], 'Goiás', 'Gestor esportivo'],
    ['2020 a 2021', ['santos'], 'Santos', 'Superintendente de Esportes'],
    ['2021', ['avai'], 'Avaí', 'Gestor esportivo'],
    ['2022', ['csa'], 'CSA', 'Gestor esportivo'] ]],
  ['No comando', [
    ['2023', ['nanjing.svg'], 'Nanjing FC, China', 'Consultor internacional em gestão'],
    ['2024 a 2025', ['joinville'], 'Joinville', 'CEO, administração integral do clube'],
    ['2025 a 2026', ['sport'], 'Sport Club do Recife', 'CEO. Futebol, clube social e 15 modalidades esportivas'] ]]
];
const PASSOS = [
  ['Diagnóstico institucional', 'Raio-X da operação: pessoas, contratos, patrimônio e processos, antes de qualquer corte.', 'a21','b25'],
  ['Modelo de gestão e governança', 'Centros de custos independentes, alçadas definidas e ordenadores de despesa.', 'a15','b16'],
  ['Organograma e responsabilidades', 'Quem decide, quem executa e quem responde por cada área.', 'a17','b18'],
  ['Dashboard executivo e KPIs', 'Indicadores por departamento e rotina de acompanhamento de desempenho.', 'a26','b27'],
  ['Gestão de riscos', 'Riscos financeiros, operacionais, jurídicos e institucionais mapeados e monitorados.', 'a64','b33'],
  ['Plano de 90, 180 e 365 dias', 'Prioridades com prazo, entregas por área e prestação de contas à diretoria.', 'a67','b68']
];
const PAL = [
  ['Quem está no comando do jogo?', 'Estamos tomando as melhores decisões ou aquelas que produzirão a melhor repercussão?', 'Como as redes sociais deslocam o poder de decisão. Autoridade, governança e responsabilidade em crises de reputação.', 'Para empresas, clubes, conselhos e instituições.', 'ec'],
  ['Grandes times não acontecem por acaso.', 'Como transformar um grupo de pessoas em uma equipe?', 'Competências complementares, clareza de funções, gestão de conflitos e responsabilidade coletiva.', 'Para empresas, convenções, RH e organizações esportivas.', 'ecg'],
  ['O próximo jogo começa empatado.', 'O que fazemos no dia seguinte à vitória? E no dia seguinte à derrota?', 'Como manter a regularidade, aprender com os erros e evitar a acomodação depois de bater a meta.', 'Para convenções comerciais, equipes de vendas e líderes.', 'e'],
  ['O certo é certo. Mesmo dando errado.', 'Um bom resultado é suficiente para justificar uma má decisão?', 'Princípios sob pressão, coragem para decidir e a diferença entre processo e resultado.', 'Para lideranças, programas de integridade, conselhos, universidades e órgãos públicos.', 'eug'],
  ['O que faz alguém vestir a camisa?', 'Como criar vínculos que vão além do contrato?', 'Identidade, cultura, confiança nas lideranças e significado do trabalho.', 'Para RH, empresas, cooperativas, clubes e organizações em transformação.', 'ec'],
  ['Mais intimidade com a câmera do que com a bola.', 'Estamos preparando jovens para a vida ou para a visibilidade?', 'Formação sob exposição permanente, expectativas da família e autonomia dos educadores.', 'Para escolas, universidades, famílias, categorias de base e secretarias de Educação e Esportes.', 'cug'],
  ['O jogo vai muito além das quatro linhas.', 'Como o esporte gera oportunidades para organizações e comunidades?', 'SAFs e governança, empreendedorismo, desenvolvimento regional e pertencimento.', 'Para prefeituras, governos, associações empresariais, clubes, federações e investidores.', 'cg']
];
const PIMG = ['t1','t2','t3','retrato','t5','t6','t7'];
/* sigla, nome curto, posição, área, texto */
const AREAS = [
  ['GO','Governança','Goleiro','Governança','A última linha. Alçadas, ordenadores de despesa e prestação de contas protegem o clube quando a pressão aumenta.'],
  ['LD','Regulação','Lateral direito','Regulação e SAF','Adequação à ANRESF e às novas regras do futebol brasileiro, com leitura da transição societária.'],
  ['ZD','Finanças','Zagueiro','Finanças','Centros de custos independentes, cada um com seu orçamento e seu responsável.'],
  ['ZE','Compras','Zagueiro','Compras e contratos','Política de compras revista, com regra clara de quem pede, quem aprova e quem paga.'],
  ['LE','Pessoas','Lateral esquerdo','Pessoas e cultura','Reorganização administrativa, open office e equipes multidisciplinares sem apagar a identidade do clube.'],
  ['VO','Indicadores','Volante','Indicadores','O termômetro do time. Dashboards e rotinas de acompanhamento mostram cedo onde ajustar.'],
  ['MD','Futebol','Meia','Futebol profissional','Quem já foi auxiliar técnico conversa com a comissão na língua do campo e com a diretoria na língua do orçamento.'],
  ['ME','Base','Meia','Formação','Da gerência da base no Atlético Mineiro ao grupo de trabalho nacional: formar é estratégia, não custo.'],
  ['PD','Captação','Ponta direita','Captação de recursos','Recursos no mercado e projetos incentivados, da concepção à prestação de contas.'],
  ['CA','Ativos','Centroavante','Venda de ativos','A finalização. Negociar no momento certo para sustentar o projeto esportivo.'],
  ['PE','Relações','Ponta esquerda','Relações institucionais','Representação do clube junto à CBF, à FFU e à federação estadual.']
];
/* x = 0 a 100 do próprio gol ao gol adversário, y = 0 a 100 da esquerda à direita do ataque */
const FORM = {
  433:[[9.5,50],[29,86],[23,63],[23,37],[29,14],[43,50],[58,70],[58,30],[80,84],[87,50],[80,16]],
  442:[[9.5,50],[27,86],[22,63],[22,37],[27,14],[46,38],[46,62],[60,14],[60,86],[84,61],[84,39]],
  352:[[9.5,50],[50,89],[23,74],[21,50],[23,26],[43,50],[59,66],[59,34],[84,63],[84,37],[50,11]]
};

/* ---------- conteúdo repetido ---------- */
$$('[data-wa]').forEach(a => { a.href = zap(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$('.faixa-trilho').innerHTML = [0,1].map(k => ESC.map(e => `<img src="${src(e)}" alt="${k ? '' : NOME[e]}">`).join('')).join('');
$('.ab-escudos').innerHTML = ESC.map(e => `<div><img src="${src(e)}" alt=""></div>`).join('');
$('.carreira-trilho').innerHTML = FASES.map(([n, ps]) => `<div class="fase"><p class="fase-nome">${n}</p>${ps.map(([a, es, c, t]) =>
  `<article class="posto${es.length > 1 ? ' multi' : ''}"><div class="posto-esc">${es.map(e => `<img src="${src(e)}" alt="">`).join('')}</div><p class="posto-ano">${a}</p><h3>${c}</h3><p>${t}</p></article>`).join('')}</div>`).join('');
$('.passos').innerHTML = PASSOS.map(([a, b]) => `<li><b>${a}</b><span><i>${b}</i></span></li>`).join('');
$('.pares').innerHTML = `<div class="par"><img src="rel/a29.webp" alt=""><img src="rel/capa.webp" alt=""></div>` + PASSOS.map(p => `<div class="par"><img src="rel/${p[3]}.webp" alt="" loading="lazy"><img src="rel/${p[2]}.webp" alt="" loading="lazy"></div>`).join('');
const MU = [['b27','a15','b18','b68'],['a21','b16','a26','b13'],['b25','a64','b28','a17'],['a67','b33','a29','b16']];
$('.mural-plano').innerHTML = MU.map(c => `<div class="mural-col">${c.concat(c).map(i => `<img src="rel/${i}.webp" alt="" loading="lazy">`).join('')}</div>`).join('');
$('.pal-lista').innerHTML = PAL.map(([t, q, d, p, g], i) => `<article class="pal${i ? '' : ' aberta'}" data-g="${g}"><button type="button" aria-expanded="${!i}">${t}</button><div class="pal-dentro"><div><img src="img/${PIMG[i]}.webp" alt="" loading="lazy"><p class="pal-perg">${q}</p><p>${d}</p><p>${p}</p><a class="bt bt-cheio" target="_blank" rel="noopener" href="${zap(`Olá, Felipe! Quero uma proposta para a palestra "${t}"`)}">Pedir proposta desta palestra</a></div></div></article>`).join('');
$('.pal-imagem').innerHTML = PIMG.map((n, i) => `<img src="img/${n}.webp" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');

/* ---------- palestras ---------- */
const pals = $$('.pal'), pimgs = $$('.pal-imagem img');
const abre = (i, fecha) => { pals.forEach((p, k) => { const on = k === i && !(fecha && p.classList.contains('aberta')); p.classList.toggle('aberta', on); $('button', p).setAttribute('aria-expanded', on); }); mostra(i); setTimeout(() => ScrollTrigger.refresh(), 500); };
const mostra = i => pimgs.forEach((m, k) => m.classList.toggle('on', k === i));
pals.forEach((p, i) => { $('button', p).onclick = () => abre(i, true); p.onmouseenter = () => mostra(i); });
$('.pal-lista').onmouseleave = () => { const i = pals.findIndex(p => p.classList.contains('aberta')); if (i >= 0) mostra(i); };
$$('.pal-filtro button').forEach(b => b.onclick = () => {
  $$('.pal-filtro button').forEach(x => x.setAttribute('aria-pressed', x === b));
  pals.forEach(p => p.classList.toggle('fora', !!b.dataset.p && !p.dataset.g.includes(b.dataset.p)));
  abre(pals.findIndex(p => !p.classList.contains('fora')));
});

/* ---------- prancheta ---------- */
const svg = $('#campo'), NS = 'http://www.w3.org/2000/svg';
let deitado, W, H, pos = FORM[433].map(p => [...p]), sel = 5, bola = { x: 0, y: 0 }, pinos = [], linhas, elBola, conhecido = false;
const cv = ([x, y]) => deitado ? [x / 100 * W, y / 100 * H] : [y / 100 * W, H - x / 100 * H];
const dv = (px, py) => deitado ? [px / W * 100, py / H * 100] : [(H - py) / H * 100, px / W * 100];
function desenha() {
  deitado = !movel.matches; W = deitado ? 1050 : 680; H = deitado ? 680 : 1000;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const L = 1050, A = 680, r = deitado ? '' : `transform="translate(0 ${H}) rotate(-90) scale(${H / L} 1)"`;
  let g = `<g ${r}>`;
  for (let i = 0; i < 10; i++) g += `<rect x="${i * 105}" width="105.5" height="680" fill="${i % 2 ? '#1c7a45' : '#1f8049'}"/>`;
  g += `<g fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="3"><rect x="22" y="22" width="${L - 44}" height="${A - 44}"/><path d="M525 22V658"/><circle cx="525" cy="340" r="91"/>
  <path d="M22 138H187V542H22M22 248H77V432H22M1028 138H863V542H1028M1028 248H973V432H1028M187 268A91 91 0 0 1 187 412M863 268A91 91 0 0 0 863 412M22 32A10 10 0 0 0 32 22M1018 22A10 10 0 0 0 1028 32M22 648A10 10 0 0 1 32 658M1018 658A10 10 0 0 1 1028 648"/></g>
  <g fill="#fff" fill-opacity=".7"><circle cx="525" cy="340" r="5"/><circle cx="132" cy="340" r="4"/><circle cx="918" cy="340" r="4"/></g></g><g id="linhas" stroke="#e0ea45" stroke-width="4" stroke-dasharray="10 10" fill="none"></g>`;
  svg.innerHTML = g; linhas = $('#linhas', svg); pinos = [];
  const R = deitado ? 25 : 32, fs = deitado ? 22 : 27;
  AREAS.forEach((a, i) => {
    const e = document.createElementNS(NS, 'g'); e.setAttribute('class', 'pino'); e.setAttribute('tabindex', 0); e.setAttribute('role', 'button'); e.setAttribute('aria-label', `${a[2]}: ${a[3]}`);
    e.innerHTML = `<circle class="h" r="${R + 14}" style="fill:transparent"/><circle cy="4" r="${R}" style="fill:rgba(0,0,0,.3)"/><circle class="c" r="${R}"/><text class="s" y="${R * .3}" font-size="${R * .86}">${a[0]}</text><text class="n" y="${R + fs + 3}" font-size="${fs}">${a[1]}</text>`;
    svg.append(e); pinos.push(e); arrasta(e, i);
    e.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); conhecido = true; escolhe(i); } };
  });
  elBola = document.createElementNS(NS, 'g'); elBola.setAttribute('pointer-events', 'none');
  elBola.innerHTML = '<circle r="13" fill="#fff" stroke="#0c0c1a" stroke-width="2.5"/><path d="M0-6 6-1 3.5 5.5H-3.5L-6-1Z" fill="#0c0c1a"/>'; svg.append(elBola);
  poe(); escolhe(sel, true);
}
const aoLado = i => { const [x, y] = cv(pos[i]); return [x + 26, y - 26]; };
function poe() {
  pinos.forEach((e, i) => { const [x, y] = cv(pos[i]); e.setAttribute('transform', `translate(${x} ${y})`); });
  const viz = pos.map((p, i) => [i, Math.hypot(...cv(p).map((v, k) => v - cv(pos[sel])[k]))]).filter(v => v[0] !== sel).sort((a, b) => a[1] - b[1]).slice(0, 3);
  const [x, y] = cv(pos[sel]);
  linhas.innerHTML = viz.map(([i]) => { const [a, b] = cv(pos[i]); return `<path d="M${x} ${y}L${a} ${b}"/>`; }).join('');
}
const poeBola = () => elBola.setAttribute('transform', `translate(${bola.x} ${bola.y})`);
function escolhe(i, ja) {
  sel = i; pinos.forEach((p, k) => { p.classList.toggle('on', k === i); }); poe();
  const [x, y] = aoLado(i); gsap.killTweensOf(bola);
  if (ja || calmo) { bola.x = x; bola.y = y; poeBola(); } else gsap.to(bola, { x, y, duration: .55, ease: 'power2.out', onUpdate: poeBola });
  $('.area-pos').textContent = AREAS[i][2]; $('.area-nome').textContent = AREAS[i][3]; $('.area-texto').textContent = AREAS[i][4];
  if (!ja && !calmo) gsap.fromTo('.area-nome,.area-texto', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .05, overwrite: true });
}
function arrasta(e, i) {
  let ini = null;
  const pt = v => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(v.clientX, v.clientY).matrixTransform(m); };
  e.addEventListener('pointerdown', v => { e.setPointerCapture(v.pointerId); ini = [v.clientX, v.clientY, false]; conhecido = true; });
  e.addEventListener('pointermove', v => {
    if (!ini) return; if (!ini[2] && Math.hypot(v.clientX - ini[0], v.clientY - ini[1]) < 6) return;
    ini[2] = true; const p = pt(v), q = dv(Math.min(W - 40, Math.max(40, p.x)), Math.min(H - 62, Math.max(40, p.y)));
    pos[i] = q; if (sel !== i) escolhe(i); gsap.killTweensOf(bola); poe(); [bola.x, bola.y] = aoLado(i); poeBola();
    $$('.formacoes button').forEach(b => b.classList.remove('on'));
  });
  const fim = () => { if (ini && !ini[2]) escolhe(i); ini = null; };
  e.addEventListener('pointerup', fim); e.addEventListener('pointercancel', () => ini = null);
}
function forma(f) {
  $$('.formacoes button').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  const de = pos.map(p => [...p]), pa = FORM[f], o = { t: 0 };
  gsap.to(o, { t: 1, duration: calmo ? .01 : .8, ease: 'power3.inOut', onUpdate() { pos = de.map((d, i) => [d[0] + (pa[i][0] - d[0]) * o.t, d[1] + (pa[i][1] - d[1]) * o.t]); poe(); [bola.x, bola.y] = aoLado(sel); poeBola(); } });
}
$$('.formacoes button').forEach(b => b.onclick = () => { conhecido = true; forma(b.dataset.f); });
$('.formacoes button').classList.add('on');
/* a jogada sai do goleiro e termina no centroavante */
const JOGADA = [0,2,5,4,7,10,6,3,1,8,9];
const passa = () => escolhe(JOGADA[(JOGADA.indexOf(sel) + 1) % 11]);
$('#passar').onclick = () => { conhecido = true; passa(); };
desenha(); movel.addEventListener('change', desenha);
if (!calmo) { let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting, { threshold: .5 }).observe(svg); setInterval(() => { if (vis && !conhecido && !document.hidden) passa(); }, 3200); }

/* ---------- vídeos sem som ---------- */
if (!calmo) { const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())); $$('video').forEach(v => o.observe(v)); }
else $$('video').forEach(v => v.controls = true);

/* ---------- topo ---------- */
const topo = $('#topo'); const rola = () => topo.classList.toggle('cheio', scrollY > 60); addEventListener('scroll', rola, { passive: true }); rola();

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
    gsap.from($('.feito-escudo', f), { rotate: -40, scale: .5, ease: 'none', scrollTrigger: { trigger: f, start: 'top 80%', end: 'top top', scrub: true } });
  });
  gsap.fromTo('.pal-capa img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pal-capa', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.livro-obj img').forEach(l => gsap.fromTo(l, { rotateY: -38, rotateZ: -7, y: 90 }, { rotateY: 14, rotateZ: 2, y: -30, ease: 'none', scrollTrigger: { trigger: l, start: 'top bottom', end: 'bottom top', scrub: 1 } }));
  const n = $('[data-conta]'), o = { v: 0 }; gsap.to(o, { v: 1000, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 80%' }, onUpdate: () => n.textContent = '+' + Math.round(o.v).toLocaleString('pt-BR', { useGrouping: 'always' }) });
}
/* carreira */
const tr = $('.carreira-trilho'), jan = $('.carreira-janela'), barra = $('.carreira-barra i');
const solta = () => { jan.style.overflowX = 'auto'; const f = () => barra.style.transform = `scaleX(${jan.scrollLeft / Math.max(1, jan.scrollWidth - jan.clientWidth)})`; jan.addEventListener('scroll', f, { passive: true }); return () => { jan.style.overflowX = ''; jan.removeEventListener('scroll', f); }; };
if (calmo) solta(); else {
  mm.add('(min-width:761px)', () => {
    const d = () => tr.scrollWidth - innerWidth;
    gsap.to(tr, { x: () => -d(), ease: 'none', scrollTrigger: { trigger: '.carreira', start: 'top top', end: () => '+=' + d(), pin: '.carreira-fixo', scrub: .6, invalidateOnRefresh: true, onUpdate: s => barra.style.transform = `scaleX(${s.progress})` } });
  });
  mm.add('(max-width:760px)', solta);
}

/* ---------- campo de fundo no contato: a bola segue o cursor ---------- */
(() => {
  const c = $('#campo-fundo'), x = c.getContext('2d'), p = { x: .75, y: .35 }, a = { x: .75, y: .35 }, rastro = []; let w, h, vis = false;
  const tam = () => { const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); w = r.width; h = r.height; c.width = w * k; c.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); pinta(); };
  function pinta() {
    x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(12,12,26,.17)'; x.lineWidth = 3; const m = 22;
    x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.beginPath(); x.moveTo(w / 2, m); x.lineTo(w / 2, h - m); x.stroke();
    x.beginPath(); x.arc(w / 2, h / 2, Math.min(w, h) * .17, 0, 7); x.stroke(); const ah = h * .56, aw = Math.min(w * .15, 220);
    x.strokeRect(m, (h - ah) / 2, aw, ah); x.strokeRect(w - m - aw, (h - ah) / 2, aw, ah);
    x.beginPath(); rastro.forEach((q, i) => i ? x.lineTo(q.x * w, q.y * h) : x.moveTo(q.x * w, q.y * h)); x.setLineDash([8, 10]); x.strokeStyle = 'rgba(12,12,26,.4)'; x.stroke(); x.setLineDash([]);
    x.beginPath(); x.arc(p.x * w, p.y * h, 13, 0, 7); x.fillStyle = '#0c0c1a'; x.fill();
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
  tl.set('.ab-olhos', { autoAlpha: 1, clipPath: 'inset(50% 0 50% 0)' }).set('.ab-escudos,.ab-palavras', { visibility: 'hidden' }).set([...es, ...ps], { opacity: 0 }).set('.ab-desde', { opacity: 0 });
  tl.to('.ab-olhos', { clipPath: 'inset(37% 0 37% 0)', duration: .9, ease: 'expo.inOut' }, .2)
    .fromTo('.ab-olhos img', { scale: 1.45 }, { scale: 1.2, duration: 3, ease: 'none' }, .2)
    .to('.ab-desde', { opacity: 1, duration: .5 }, 1)
    .to('.ab-olhos', { clipPath: 'inset(0% 0 0% 0)', duration: .35, ease: 'power4.in' }, 2.6)
    .set('.ab-desde', { opacity: 0 }, 2.75).set('.ab-olhos', { autoAlpha: 0 }, 3).set('.ab-escudos', { visibility: 'visible' }, 3);
  es.forEach((e, i) => { const t = 3 + i * .125; tl.set(e, { opacity: 1 }, t).fromTo(e.firstChild, { scale: 1.12 }, { scale: 1, duration: .125, ease: 'none' }, t).set(e, { opacity: 0 }, t + .125); });
  tl.set('.ab-escudos', { visibility: 'hidden' }, 5).set('.ab-palavras', { visibility: 'visible' }, 5);
  ps.forEach((s, i) => { const t = 5 + i * .42; tl.set(s, { opacity: 1 }, t).fromTo(s, { scale: 1.25 }, { scale: 1, duration: .3, ease: 'expo.out' }, t); if (i < 3) tl.set(s, { opacity: 0 }, t + .42); });
  tl.to(ab, { yPercent: -100, duration: .7, ease: 'expo.inOut' }, 6.95);
  if (!movel.matches) tl.from('.capa-nome span:first-child', { x: '-45vw', duration: 1.1, ease: 'expo.out' }, 7.2).from('.capa-nome span:last-child', { x: '45vw', duration: 1.1, ease: 'expo.out' }, 7.2);
  else tl.from('.capa-nome span', { y: 90, opacity: 0, stagger: .1, duration: .8, ease: 'expo.out' }, 7.2);
  tl.from('.capa-texto>*', { y: 40, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out' }, 7.5);
  ab._cenas = tl;
}
function fim() { ab.classList.remove('ativa'); document.documentElement.style.overflow = ''; try { sessionStorage.fxAbertura = 1; } catch {} }
$('.ab-pular').onclick = () => { ab._cenas.progress(1); };
addEventListener('keydown', e => { if (e.key === 'Escape' && ab.classList.contains('ativa')) ab._cenas.progress(1); });
$('.rever').onclick = abertura;
let vista; try { vista = sessionStorage.fxAbertura; } catch {}
if (!calmo && !vista && !location.hash) abertura();
document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
})();
