/* ==========================================================================
   Beach Arena · versão celular (em pé). Mesmo conteúdo da apresentação,
   em rolagem vertical. Os dados abaixo espelham os de /beacharena/js/app.js.
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BASE = '/beacharena-ed/';
  const IMG = n => `${BASE}img/${n}.webp`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fmt = (n, d = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------------- dados ---------------- */
  const TIMELINE = [
    ['2014', 'Academia Competition', 'O começo de tudo', 'tl-2014'], ['2016', 'Jockey Club', 'Primeiro clube parceiro', 'tl-2016'],
    ['2018', 'Unidade Alphaville', 'Unidade própria', 'tl-2018'], ['2019', 'Riviera de São Lourenço', 'Areia de verdade, no litoral', 'tl-2019'],
    ['2021', 'Círculo Militar', 'Clube parceiro', 'tl-2021'], ['2022', 'Unidade Real Parque', 'Nossa sede', 'tl-2022'],
    ['2026', 'Beyond The Club', '1º parceiro de beach sports', 'beyond-alto'],
  ];
  const g = v => ({ k: 'Gênero', g: v });
  const UNIDADES = [
    { nome: 'Real Parque', tipo: 'Unidade própria · nossa sede', bg: 'realparque2', stats: [
      { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' }, { k: 'Alunos e locatários', v: '+1 mil', s: '80/dia seg a sex' },
      { k: 'Público', v: 'AA e A', s: '35+' }, { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
      { k: 'Professores', v: '11' }, { k: 'Turmas', v: '179' }, { k: 'Alunos', v: '300' }, g(60)] },
    { nome: 'Alphaville', tipo: 'Unidade própria', bg: 'alphaville', stats: [
      { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' }, { k: 'Alunos e locatários', v: '+350', s: '60/dia seg a sex' },
      { k: 'Público', v: 'AA e A', s: '21+ e 35+' }, { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
      { k: 'Professores', v: '6' }, { k: 'Turmas', v: '100' }, { k: 'Alunos', v: '200' }, g(40)] },
    { nome: 'Moema', tipo: 'Unidade própria', bg: 'moema', stats: [
      { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' }, { k: 'Alunos e locatários', v: '+350', s: '60/dia seg a sex' },
      { k: 'Público', v: 'AA e A', s: '21+ e 35+' }, { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
      { k: 'Professores', v: '6' }, { k: 'Turmas', v: '100' }, { k: 'Alunos', v: '300' }, g(60)] },
    { nome: 'Jockey Club', tipo: 'Clube parceiro', bg: 'jockey', logo: 'jockey', stats: [
      { k: 'Pessoas impactadas', v: '+5 mil', s: 'por mês', c: 'hl' }, { k: 'Alunos e locatários', v: '+150', s: '60/dia seg a sex' },
      { k: 'Público', v: 'AA e A', s: '21+ e 35+' }, { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
      { k: 'Professores', v: '3' }, { k: 'Turmas', v: '20' }, { k: 'Alunos', v: '100' }, g(60)] },
    { nome: 'Círculo Militar', tipo: 'Clube parceiro', bg: 'circulo', logo: 'circulo', stats: [
      { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' }, { k: 'Alunos por dia', v: '+100', s: 'de segunda a sexta' },
      { k: 'Público', v: 'AA e A', s: 'todas as idades' }, { k: 'Ticket médio', v: 'R$ 320', s: 'por mês', c: 'or' },
      { k: 'Professores', v: '7' }, { k: 'Turmas', v: '67' }, { k: 'Alunos', v: '270' }, g(80)] },
    { nome: 'Beyond The Club', tipo: 'Clube inaugurado em junho de 2026', bg: 'beyond-aerea', logo: 'beyond', novo: true, stats: [
      { k: 'À disposição', v: '8', s: 'quadras de beach sports', c: 'hl big8 full' },
      { k: 'Inauguração oficial', v: 'Jun 2026', s: 'um clube novo em São Paulo' },
      { k: 'Pioneirismo', v: '1<small class="ord">º</small>', s: 'parceiro de beach sports do clube', c: 'or' }] },
  ];
  const AGES = [['13-17', 2], ['18-24', 17.1], ['25-34', 66.2], ['35-44', 100], ['45-54', 54.5], ['55-64', 12.3], ['65+', 2.8]];

  /* ---------------- logos ---------------- */
  async function loadLogos() {
    const files = { horizontal: 'ba-horizontal', simbolo: 'ba-simbolo' }, txt = {};
    await Promise.all(Object.entries(files).map(async ([k, f]) => { txt[k] = await (await fetch(`${BASE}logo/${f}.svg`)).text(); }));
    $$('[data-logo]').forEach(el => { el.innerHTML = txt[el.dataset.logo]; $$('path', el).forEach(p => p.setAttribute('pathLength', '1')); });
  }

  /* ---------------- abertura ---------------- */
  const CUTS = [
    ['full', ['rp-aerea']], ['full', ['salto']], ['paper', []], ['duo2', ['dupla', 'futevolei3']], ['full', ['realparque']],
    ['navy', []], ['grid4', ['celebracao', 'futevolei2', 'laplage-jogo', 'terraco']], ['full', ['beyond-alto']], ['paper', []],
    ['full', ['futevolei1']], ['duo2', ['moema2', 'alphaville']],
  ];
  let phase = 'gate';
  async function playIntro() {
    if (phase !== 'gate') return;
    phase = 'playing';
    const intro = $('#intro'), cuts = $('#cuts');
    cuts.innerHTML = CUTS.map(([t, ims]) => `<div class="cut ${t}">${ims.map(i => `<img src="${IMG(i)}" alt="">`).join('')}</div>`).join('');
    const els = $$('.cut', cuts);
    intro.classList.add('playing');
    await wait(500);
    for (let k = 0; k < els.length && phase === 'playing'; k++) {
      els.forEach((e, j) => e.classList.toggle('on', j === k));
      intro.classList.toggle('ink', CUTS[k][0] === 'paper');
      await wait(k < 2 ? 520 : 330);
    }
    landing();
  }
  async function landing() {
    if (phase === 'landing' || phase === 'done') return;
    phase = 'landing';
    const intro = $('#intro'), fly = $('#fly');
    $$('.cut', intro).forEach(e => e.classList.remove('on'));
    intro.classList.remove('ink', 'playing');
    $('.i-sym', intro).style.opacity = 0; $('.i-enter', intro).style.display = 'none';
    $('.i-logo', intro).style.opacity = 0;
    const w = Math.min(innerWidth * .42, 220), h = w * 562 / 426, x0 = (innerWidth - w) / 2, y0 = (innerHeight - h) / 2;
    Object.assign(fly.style, { width: w + 'px', left: x0 + 'px', top: y0 + 'px', transition: 'none', transform: 'scale(.85)' });
    void fly.offsetWidth; fly.style.transition = '';
    fly.classList.add('on'); fly.style.transform = 'scale(1)';
    document.body.classList.add('ready');
    await wait(1000);
    const r = ($('.brand .sym') || $('.brand svg')).getBoundingClientRect();
    const k = r.height / h;
    fly.style.transform = `translate(${r.left + r.width / 2 - (w * k) / 2 - x0}px, ${r.top - y0}px) scale(${k})`;
    intro.classList.add('gone');
    document.body.classList.remove('locked');
    await wait(1350);
    fly.style.opacity = 0;
    phase = 'done';
    intro.remove();
  }

  /* ---------------- quadra 3D ---------------- */
  const K = 50, CX = 10, CY = 16;
  const COURTS = { bt: { w: 8, l: 16, net: 1.8, cor: 'var(--neon)', lb: '1,80 m' }, vp: { w: 8, l: 16, net: 2.43, cor: 'var(--orange)', lb: '2,43 m' }, fv: { w: 9, l: 18, net: 2.2, cor: 'var(--sky)', lb: '2,20 m' } };
  function buildCourt() {
    const c = $('#sand'), x = c.getContext('2d');
    const lg = x.createLinearGradient(0, 0, 1000, 1600); lg.addColorStop(0, '#e3c995'); lg.addColorStop(1, '#c9a872');
    x.fillStyle = lg; x.fillRect(0, 0, 1000, 1600);
    const im = new Image(); im.onload = () => x.drawImage(im, 0, 0, 1000, 1600); im.src = IMG('areia-quadra');
    const NS = 'http://www.w3.org/2000/svg', L = $('#lines');
    const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
    const court = (key, id, ghost) => {
      const cc = COURTS[key], X = CX - cc.w / 2, Y = CY - cc.l / 2;
      const gg = el('g', { class: ghost ? 'ghost' : `ct ${key}`, 'data-ct': id }, L);
      if (ghost) gg.setAttribute('stroke', ghost);
      el('rect', Object.assign({ x: X, y: Y, width: cc.w, height: cc.l }, ghost ? {} : { pathLength: 1 }), gg);
      el('line', Object.assign({ x1: X - .5, y1: CY, x2: X + cc.w + .5, y2: CY }, ghost ? {} : { pathLength: 1 }), gg);
    };
    court('fv', 'fvbase', 'rgba(255,255,255,.9)'); court('fv', 'fv'); court('vp', 'vp'); court('bt', 'bt'); court('vp', 'vp2', '#ff6a1a');
  }
  function setNet(key) {
    const net = $('#net'), p = $('#person');
    if (!key) { net.classList.remove('on'); p.classList.remove('on'); return; }
    const c = COURTS[key], nw = c.w + 1, h = c.net * K;
    Object.assign(net.style, { left: (CX - nw / 2) * K + 'px', width: nw * K + 'px', height: h + 'px', top: (CY * K - h) + 'px' });
    net.style.setProperty('--c', c.cor); $('#netH').textContent = c.lb; net.classList.add('on');
    Object.assign(p.style, { left: ((CX + c.w / 2 + 1.8) * K - 16) + 'px', top: ((CY + 4.5) * K - 1.8 * K) + 'px', width: '32px', height: 1.8 * K + 'px' });
    p.classList.add('on');
  }
  let qStep = -1;
  function setQ(st) {
    if (st === qStep) return; qStep = st;
    const wrap = $('#courtWrap'), W = wrap.clientWidth, H = wrap.clientHeight, k = W / 1000;
    const flat = Math.min(W * .86 / 1000, H * .9 / 1600);
    const P = [
      { rx: 52, rz: -24, s: k * .84, on: ['fvbase'] },
      { rx: 55, rz: -14, s: k * .86, on: ['bt'], net: 'bt' },
      { rx: 55, rz: 14, s: k * .86, on: ['vp'], net: 'vp' },
      { rx: 57, rz: -6, s: k * .84, on: ['fv'], net: 'fv' },
      { rx: 0, rz: 0, s: flat, on: ['bt', 'vp2', 'fv'] },
    ][st];
    const c = $('#court');
    c.style.setProperty('--rx', P.rx + 'deg'); c.style.setProperty('--rz', P.rz + 'deg'); c.style.setProperty('--s', P.s);
    const on = new Set(P.on);
    $$('[data-ct]').forEach(gg => gg.classList.toggle('on', on.has(gg.dataset.ct)));
    setNet(P.net);
    $$('#qDots i').forEach((d, i) => d.classList.toggle('on', i === st));
    $$('.q-card').forEach(q => q.classList.toggle('on', +q.dataset.q === st));
  }

  /* ---------------- blocos dinâmicos ---------------- */
  function build() {
    $('#tl').innerHTML = TIMELINE.map(([y, t, d, im], i) => `<div class="tl-it${i === TIMELINE.length - 1 ? ' last' : ''}" data-r>
      <div class="im2"><img src="${IMG(im)}" alt="" loading="lazy"></div><div><p class="yr">${y}</p><h4>${t}</h4><p>${d}</p></div></div>`).join('');
    const st = s => s.g != null
      ? `<div class="st full"><p>${s.k}</p><div class="gd"><i style="--f:${s.g}%"></i></div><p class="gl"><em>${s.g}% mulheres</em><strong>${100 - s.g}% homens</strong></p></div>`
      : `<div class="st ${s.c || ''}"><p>${s.k}</p><b>${s.v}</b>${s.s ? `<span>${s.s}</span>` : ''}</div>`;
    $('#unTrack').innerHTML = UNIDADES.map(u => `<article class="un-card"><img class="bgi" src="${IMG(u.bg)}" alt="" loading="lazy">
      ${u.novo ? '<span class="un-new">NOVO PARCEIRO</span><br>' : ''}
      ${u.logo ? `<img class="logo${u.logo === 'beyond' ? ' wide' : ''}" src="${BASE}logo/${u.logo}.webp" alt="">` : ''}
      <p class="tipo">${u.tipo}</p><h3>${u.nome}</h3><div class="un-grid">${u.stats.map(st).join('')}</div></article>`).join('');
    $('#unDots').innerHTML = UNIDADES.map(() => '<i></i>').join('');
    $('#ages').innerHTML = AGES.map(([l, v]) => `<div class="age${v === 100 ? ' top' : ''}"><em>${fmt(v, v % 1 ? 1 : 0)}%</em><i style="--h:${Math.max(v, 3) * .8}%"></i><span>${l}</span></div>`).join('');

    // sistema (dados fictícios) — esta versão não tem a tela do sistema
    if (!$('#agenda')) return;
    const MOD = { bt: ['Beach Tennis', 'var(--neon)'], fv: ['Futevôlei', 'var(--sky)'], vp: ['Vôlei de Praia', 'var(--orange)'] };
    const HOJE = [['07h', 'bt', 'Iniciante · Prof. Lucas', '4/4'], ['08h', 'bt', 'Intermediário · Prof. Bia', '3/4'], ['09h', 'fv', 'Misto · Prof. Rafa', '4/4'],
      ['18h', 'fv', 'Intermediário · Prof. Rafa', '4/4'], ['19h', 'bt', 'Avançado · Prof. Lucas', '4/4'], ['20h', 'vp', 'Adulto · Prof. Duda', '6/8']];
    $('#agenda').innerHTML = `<p class="mono k">AGENDA · SEGUNDA, 01/12</p><h4>Aulas de hoje</h4>` +
      HOJE.map(([h, m, d, o]) => `<div class="cl" style="--c:${MOD[m][1]}"><span class="hr">${h}</span><div><b>${MOD[m][0]}</b><span>${d}</span></div><em>${o}</em></div>`).join('');
    const SK = [['Saque', 78], ['Voleio', 84], ['Smash', 70], ['Lob', 66], ['Posicionamento', 88], ['Leitura de jogo', 74]];
    const R = 70, pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / SK.length; return [Math.cos(a) * R * v, Math.sin(a) * R * v]; };
    let svg = '';
    [.33, .66, 1].forEach(f => { svg += `<polygon class="web" points="${SK.map((_, i) => pt(i, f).join(',')).join(' ')}"/>`; });
    svg += `<polygon class="shape" points="${SK.map(([, v], i) => pt(i, v / 100).join(',')).join(' ')}"/>`;
    SK.forEach(([l], i) => { const [x, y] = pt(i, 1.3); svg += `<text x="${x}" y="${y + 4}">${l.split(' ')[0].toUpperCase()}</text>`; });
    $('#aval').innerHTML = `<div class="av-top"><div class="av-ph">MA</div><div><b>Marina Alves</b><span>Beach Tennis · Intermediário</span></div></div>
      <div class="av-k"><div><b>842</b><span>pontos</span></div><div><b>96%</b><span>presença</span></div><div><b class="up">+18%</b><span>evolução</span></div></div>
      <svg id="radar" viewBox="-110 -100 220 200">${svg}</svg>` +
      SK.slice(0, 4).map(([l, v]) => `<div class="ab"><span>${l}</span><div><i style="--v:${v}%"></i></div><em>${v}</em></div>`).join('');
    const RK = [['Marina Alves', 'Intermediário', 842], ['Pedro Lima', 'Avançado', 815], ['Carla Souza', 'Intermediário', 790], ['Bruno Rocha', 'Avançado', 764],
      ['Júlia Mendes', 'Iniciante', 741], ['Thiago Nunes', 'Intermediário', 722], ['Ana Prado', 'Kids', 705]];
    $('#rank').innerHTML = `<p class="mono k">RANKING · BEACH TENNIS</p><h4>Temporada 2026</h4>` + RK.map(([n, l, p], i) =>
      `<div class="rk p${i + 1}"><span class="pos">${i + 1}<small class="ord">º</small></span><span class="av">${n.split(' ').map(x => x[0]).join('')}</span><span class="nm">${n}<span>${l}</span></span><span class="pts">${p}</span></div>`).join('');
  }

  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      if (el.dataset.done) return; el.dataset.done = 1;
      const to = +el.dataset.count, d = +(el.dataset.dec || 0), t0 = performance.now();
      const tick = now => { const q = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - q, 4); el.textContent = fmt(to * e, d); if (q < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  /* ---------------- eventos ---------------- */
  function bind() {
    $('#enterBtn').addEventListener('click', e => { e.stopPropagation(); playIntro(); });
    $('#intro').addEventListener('click', () => { if (phase === 'playing') landing(); });
    $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu'));
    $$('#menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu')));
    $$('#tabs button').forEach(b => b.addEventListener('click', () => {
      $$('#tabs button').forEach(x => x.classList.toggle('on', x === b));
      $$('.phone-ui .scr').forEach(s => s.classList.toggle('on', s.dataset.s === b.dataset.t));
    }));
    // vídeos com som: o botão do alto-falante liga/desliga o áudio (só um com som por vez)
    $$('.som').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const v = b.parentElement.querySelector('video'), ligar = v.muted;
      $$('.som').forEach(o => { o.parentElement.querySelector('video').muted = true; o.classList.toggle('on', false); });
      if (ligar) { v.muted = false; v.play().catch(() => {}); b.classList.toggle('on', true); }
    }));
    // revelar ao entrar na tela
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); countUp(e.target); io.unobserve(e.target);
    }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
    $$('[data-r]').forEach(el => io.observe(el));
    // vídeos só tocam quando estão na tela
    const vio = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .3 });
    $$('video').forEach(v => vio.observe(v));
    // unidades: bolinhas acompanham o deslize
    const tr = $('#unTrack');
    const dots = () => { const i = Math.round(tr.scrollLeft / (tr.firstElementChild.offsetWidth + 12)); $$('#unDots i').forEach((d, k) => d.classList.toggle('on', k === i)); };
    tr.addEventListener('scroll', dots, { passive: true }); dots();
    // rolagem: barra de progresso, quadra guiada e linha do tempo
    const quadra = $('#quadra'), tl = $('#tl');
    let raf = 0;
    const onScroll = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      $('#bar').style.width = (scrollY / max * 100) + '%';
      const r = quadra.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      setQ(Math.min(4, Math.floor(p * 5)));
      const t = tl.getBoundingClientRect(), tp = Math.min(1, Math.max(0, (innerHeight * .7 - t.top) / t.height));
      tl.style.setProperty('--p', tp * 100 + '%');
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
    addEventListener('resize', () => { qStep = -1; onScroll(); });
    onScroll();
  }

  async function start() {
    build(); buildCourt();
    await loadLogos().catch(() => {});
    bind(); setQ(0);
    if (location.hash && location.hash !== '#intro') {
      // link direto para uma seção: pula a abertura
      phase = 'done'; $('#intro').remove(); document.body.classList.remove('locked'); document.body.classList.add('ready');
      const el = $(location.hash); if (el) setTimeout(() => el.scrollIntoView(), 50);
    }
  }
  start();
})();
