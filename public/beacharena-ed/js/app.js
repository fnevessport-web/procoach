/* ==========================================================================
   Beach Arena · Apresentação institucional: motor
   - Palco 1920×1080 escalado para qualquer tela
   - Abertura: logo fixo com fotos cortando por trás (P&B + gradiente azul)
   - Quadra de areia 3D persistente, com as medidas reais de cada modalidade
   - Navegação: setas, espaço, PageUp/PageDown (passador), roda do mouse, toque
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BASE = '/beacharena-ed/';
  const IMG = n => `${BASE}img/${n}.webp`;
  const STATIC = /[?&]static/.test(location.search);
  const LITE = document.documentElement.classList.contains('lite');
  if (STATIC) document.documentElement.classList.add('static');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fmt = (n, dec = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  /* ======================================================================
     PALCO
     ====================================================================== */
  const stage = $('#stage');
  let SC = 1;
  function fit() {
    // o palco ocupa a janela inteira; as telas ficam num quadro 1920×1080 centralizado
    // e os fundos (fotos, quadra, abertura) se estendem até as bordas, sem faixa preta
    const vw = document.documentElement.clientWidth || innerWidth, vh = document.documentElement.clientHeight || innerHeight;
    SC = Math.min(vw / 1920, vh / 1080);
    stage.style.width = vw / SC + 'px';
    stage.style.height = vh / SC + 'px';
    // no celular usa zoom (desenha já no tamanho da tela); transform num palco grande estoura a memória do Safari
    if (LITE) { stage.style.zoom = SC; stage.style.transform = 'none'; }
    else stage.style.transform = `scale(${SC})`;
  }
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 300));
  fit();

  /* ======================================================================
     DADOS
     ====================================================================== */
  const TIMELINE = [
    { y: '2014', t: 'Academia Competition', d: 'O começo de tudo', img: 'tl-2014' },
    { y: '2016', t: 'Jockey Club', d: 'Primeiro clube parceiro', img: 'tl-2016' },
    { y: '2018', t: 'Unidade Alphaville', d: 'Unidade própria', img: 'tl-2018' },
    { y: '2019', t: 'Riviera de São Lourenço', d: 'Areia de verdade, no litoral', img: 'tl-2019' },
    { y: '2021', t: 'Círculo Militar', d: 'Clube parceiro', img: 'tl-2021' },
    { y: '2022', t: 'Unidade Real Parque', d: 'Nossa sede', img: 'tl-2022' },
    { y: '2026', t: 'Beyond The Club', d: '1º parceiro de beach sports', img: 'beyond-alto', last: true },
  ];

  // dados por unidade (apresentação original), Paulistano substituído pelo Beyond
  const UNIDADES = [
    { id: 'rp', nome: 'Real Parque', tipo: 'Unidade própria', bg: 'realparque2', badge: 'nossa sede',
      stats: [
        { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' },
        { k: 'Alunos e locatários', v: '+1 mil', s: '80/dia seg a sex · 65/dia sáb e dom' },
        { k: 'Público', v: 'AA e A', s: '35+' },
        { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
        { k: 'Professores', v: 11, n: 1 },
        { k: 'Turmas', v: 179, n: 1 },
        { k: 'Alunos', v: 300, n: 1 },
        { k: 'Gênero', g: 60 } ] },
    { id: 'alpha', nome: 'Alphaville', tipo: 'Unidade própria', bg: 'alphaville',
      stats: [
        { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' },
        { k: 'Alunos e locatários', v: '+350', s: '60/dia seg a sex · 25/dia sáb e dom' },
        { k: 'Público', v: 'AA e A', s: '21+ e 35+' },
        { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
        { k: 'Professores', v: 6, n: 1 },
        { k: 'Turmas', v: 100, n: 1 },
        { k: 'Alunos', v: 200, n: 1 },
        { k: 'Gênero', g: 40 } ] },
    { id: 'moema', nome: 'Moema', tipo: 'Unidade própria', bg: 'moema',
      stats: [
        { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' },
        { k: 'Alunos e locatários', v: '+350', s: '60/dia seg a sex · 25/dia sáb e dom' },
        { k: 'Público', v: 'AA e A', s: '21+ e 35+' },
        { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
        { k: 'Professores', v: 6, n: 1 },
        { k: 'Turmas', v: 100, n: 1 },
        { k: 'Alunos', v: 300, n: 1 },
        { k: 'Gênero', g: 60 } ] },
    { id: 'jockey', nome: 'Jockey Club', tipo: 'Clube parceiro', bg: 'jockey', logo: 'jockey',
      stats: [
        { k: 'Pessoas impactadas', v: '+5 mil', s: 'por mês', c: 'hl' },
        { k: 'Alunos e locatários', v: '+150', s: '60/dia seg a sex · 25/dia sáb e dom' },
        { k: 'Público', v: 'AA e A', s: '21+ e 35+' },
        { k: 'Ticket médio', v: 'R$ 500', s: 'por mês', c: 'or' },
        { k: 'Professores', v: 3, n: 1 },
        { k: 'Turmas', v: 20, n: 1 },
        { k: 'Alunos', v: 100, n: 1 },
        { k: 'Gênero', g: 60 } ] },
    { id: 'circulo', nome: 'Círculo Militar', tipo: 'Clube parceiro', bg: 'circulo', logo: 'circulo',
      stats: [
        { k: 'Pessoas impactadas', v: '+10 mil', s: 'por mês', c: 'hl' },
        { k: 'Alunos por dia', v: '+100', s: 'de segunda a sexta' },
        { k: 'Público', v: 'AA e A', s: 'todas as idades' },
        { k: 'Ticket médio', v: 'R$ 320', s: 'por mês', c: 'or' },
        { k: 'Professores', v: 7, n: 1 },
        { k: 'Turmas', v: 67, n: 1 },
        { k: 'Alunos', v: 270, n: 1 },
        { k: 'Gênero', g: 80 } ] },
    { id: 'beyond', nome: 'Beyond The Club', tipo: 'Clube inaugurado em junho de 2026', bg: 'beyond-aerea', logo: 'beyond', novo: true, nova: true,
      stats: [
        { k: 'À disposição', v: 8, n: 1, s: 'quadras de beach sports', c: 'hl big8' },
        { k: 'Inauguração oficial', v: 'Jun 2026', s: 'um clube novo em São Paulo' },
        { k: 'Pioneirismo', v: '1<small class="ord">º</small>', s: 'parceiro de beach sports do clube', c: 'or' } ] },
  ];

  const AGES = [['13-17', 2], ['18-24', 17.1], ['25-34', 66.2], ['35-44', 100], ['45-54', 54.5], ['55-64', 12.3], ['65+', 2.8]];

  /* ======================================================================
     LOGOS (SVG vetorial, cor pelo CSS)
     ====================================================================== */
  const LOGOS = { horizontal: 'ba-horizontal', vertical: 'ba-vertical', simbolo: 'ba-simbolo' };
  async function loadLogos() {
    const txt = {};
    await Promise.all(Object.entries(LOGOS).map(async ([k, f]) => {
      txt[k] = await (await fetch(`${BASE}logo/${f}.svg`)).text();
    }));
    $$('[data-logo]').forEach(el => {
      el.innerHTML = txt[el.dataset.logo];
      $$('path', el).forEach(p => p.setAttribute('pathLength', '1'));
    });
  }

  /* ======================================================================
     PRÉ-CARREGAMENTO
     ====================================================================== */
  const PRE = ['salto', 'dupla', 'comemoracao', 'futevolei1', 'futevolei2', 'futevolei3', 'celebracao', 'laplage-jogo', 'terraco',
    'realparque', 'realparque2', 'moema', 'moema2', 'alphaville', 'rp-aerea', 'jockey', 'circulo', 'beyond-aerea', 'beyond-alto',
    'beyond-piscina', 'tl-galera', 'trofeus'];
  function preload(list, onProg) {
    let n = 0;
    return Promise.all(list.map(src => new Promise(res => {
      const im = new Image();
      im.onload = im.onerror = () => { n++; onProg(n / list.length); res(); };
      im.src = src;
    })));
  }

  /* ======================================================================
     FUNDO (camadas que trocam com fade)
     ====================================================================== */
  const bg = $('#bg');
  const bgLayers = {};
  let bgCur = null;
  function setBg(name, mode) {
    const key = name ? name + (mode || '') : null;
    if (key === bgCur) return;
    bgCur = key;
    if (key && !bgLayers[key]) {
      const d = document.createElement('div');
      d.className = 'bgl' + (mode ? ' ' + mode : '');
      // foto vertical: escolhe o trecho que aparece (ex.: placa La Plage na foto de Moema)
      const POS = { moema: '50% 36%', moema2: '50% 40%', alphaville: '50% 45%', comemoracao: '50% 6%' };
      d.innerHTML = `<img src="${IMG(name)}" alt="" style="object-position:${POS[name] || '50% 50%'};transform-origin:${POS[name] ? '70% 40%' : '50% 50%'}">`;
      bg.appendChild(d);
      bgLayers[key] = d;
      void d.offsetWidth;
    }
    Object.entries(bgLayers).forEach(([k, l]) => l.classList.toggle('on', k === key));
    // tira da página as fotos de fundo que já saíram (economia de memória)
    setTimeout(() => Object.entries(bgLayers).forEach(([k, l]) => {
      if (k !== bgCur) { l.remove(); delete bgLayers[k]; }
    }), 1700);
  }

  /* ======================================================================
     QUADRA 3D
     plano de 20 × 32 m (K = 50 px/m); o comprimento das quadras corre no eixo Y
     ====================================================================== */
  const K = 50, PW = 20, PL = 32, CX = 10, CY = 16;
  const COURTS = {
    bt: { w: 8, l: 16, net: 1.80, cor: 'var(--neon)', label: '1,80 m' },
    vp: { w: 8, l: 16, net: 2.43, cor: 'var(--orange)', label: '2,43 m' },
    fv: { w: 9, l: 18, net: 2.20, cor: 'var(--sky)', label: '2,20 m' },
  };
  const court = $('#court'), net = $('#net'), person = $('#person'), lines = $('#lines');

  function sandTexture() {
    const c = $('#sand'), g = c.getContext('2d');
    const W = c.width, H = c.height;
    // se existir uma foto de areia (img/areia-quadra.webp), ela substitui a textura gerada
    const foto = new Image();
    foto.onload = () => {
      const k = Math.max(W / foto.width, H / foto.height), w = foto.width * k, h = foto.height * k;
      g.drawImage(foto, (W - w) / 2, (H - h) / 2, w, h);
    };
    foto.src = IMG('areia-quadra');
    const lg = g.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, '#e3c995'); lg.addColorStop(.5, '#d8bb85'); lg.addColorStop(1, '#c9a872');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    // ondulações da areia
    g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const y0 = Math.random() * H, x0 = Math.random() * W, len = 60 + Math.random() * 180, amp = 3 + Math.random() * 6;
      g.strokeStyle = Math.random() < .5 ? 'rgba(120,85,40,.10)' : 'rgba(255,245,220,.16)';
      g.lineWidth = 1 + Math.random() * 2.5;
      g.beginPath();
      for (let x = 0; x <= len; x += 6) g.lineTo(x0 + x, y0 + Math.sin(x / 18 + i) * amp);
      g.stroke();
    }
    // pegadas e marcas
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * W, y = Math.random() * H, r = 3 + Math.random() * 7;
      g.fillStyle = `rgba(110,75,35,${.05 + Math.random() * .08})`;
      g.beginPath(); g.ellipse(x, y, r, r * (1.3 + Math.random()), Math.random() * 3, 0, Math.PI * 2); g.fill();
    }
    // grão
    const img = g.getImageData(0, 0, W, H), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - .5) * 34;
      d[i] += n; d[i + 1] += n * .95; d[i + 2] += n * .85;
    }
    g.putImageData(img, 0, 0);
    // moldura de madeira
    const b = .35 * K;
    g.strokeStyle = '#5a3a1e'; g.lineWidth = b * 2; g.strokeRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,220,170,.25)'; g.lineWidth = 2; g.strokeRect(b, b, W - 2 * b, H - 2 * b);
    // luz
    const rg = g.createRadialGradient(W * .5, H * .45, 80, W * .5, H * .5, H * .75);
    rg.addColorStop(0, 'rgba(255,250,235,.18)'); rg.addColorStop(1, 'rgba(20,30,50,.35)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }

  function buildLines() {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent && parent.appendChild(e); return e; };
    const courtG = (key, cls) => {
      const c = COURTS[key], x = CX - c.w / 2, y = CY - c.l / 2;
      const g = el('g', { class: `ct ${cls || key}`, 'data-ct': cls || key }, lines);
      el('rect', { x, y, width: c.w, height: c.l, pathLength: 1 }, g);
      el('line', { x1: x - .5, y1: CY, x2: x + c.w + .5, y2: CY, pathLength: 1 }, g);
      return g;
    };
    const dims = key => {
      const c = COURTS[key], x = CX - c.w / 2, y = CY - c.l / 2;
      const g = el('g', { class: 'dim', 'data-dim': key }, lines);
      const col = { bt: '#c8ff2e', vp: '#ff6a1a', fv: '#5cc8ff' }[key];
      g.setAttribute('stroke', col);
      // comprimento (lado esquerdo)
      const lx = x - 1.3;
      el('line', { x1: lx, y1: y, x2: lx, y2: y + c.l }, g);
      el('line', { x1: lx - .3, y1: y, x2: lx + .3, y2: y }, g);
      el('line', { x1: lx - .3, y1: y + c.l, x2: lx + .3, y2: y + c.l }, g);
      const t1 = el('text', { x: lx - .45, y: CY + 4.5, transform: `rotate(-90 ${lx - .45} ${CY + 4.5})` }, g); t1.textContent = `${c.l} m`;
      // largura (fundo)
      const ly = y + c.l + 1.3;
      el('line', { x1: x, y1: ly, x2: x + c.w, y2: ly }, g);
      el('line', { x1: x, y1: ly - .3, x2: x, y2: ly + .3 }, g);
      el('line', { x1: x + c.w, y1: ly - .3, x2: x + c.w, y2: ly + .3 }, g);
      const t2 = el('text', { x: CX - .7, y: ly + 1.05 }, g); t2.textContent = `${c.w} m`;
    };
    const ghost = (g, cor) => {
      g.setAttribute('class', 'ghost');
      g.setAttribute('stroke', cor);
      [...g.children].forEach(c => c.removeAttribute('pathLength'));
    };
    ghost(courtG('fv', 'fvbase'), 'rgba(255,255,255,.9)');
    courtG('fv'); courtG('vp'); courtG('bt');
    ghost(courtG('vp', 'vp2'), '#ff6a1a');
    dims('bt'); dims('vp'); dims('fv');
  }

  function setNet(key) {
    if (!key) { net.classList.remove('on'); person.classList.remove('on'); return; }
    const c = COURTS[key], nw = c.w + 1, h = c.net * K;
    Object.assign(net.style, { left: (CX - nw / 2) * K + 'px', width: nw * K + 'px', height: h + 'px', top: (CY * K - h) + 'px' });
    net.style.setProperty('--c', c.cor);
    $('.mesh', net).style.height = K + 'px';
    $('#netH').textContent = c.label;
    net.classList.add('on');
    const px = CX + c.w / 2 + 1.8, py = CY + 4.5;
    Object.assign(person.style, { left: (px * K - 14) + 'px', top: (py * K - 1.8 * K) + 'px', width: '28px', height: 1.8 * K + 'px' });
    person.classList.add('on');
  }

  function setCourt(p, instant) {
    if (instant) court.style.transition = 'none';
    court.style.setProperty('--rx', p.rx + 'deg');
    court.style.setProperty('--rz', p.rz + 'deg');
    court.style.setProperty('--s', p.s);
    court.style.setProperty('--tx', p.tx + 'px');
    court.style.setProperty('--ty', p.ty + 'px');
    if (instant) { void court.offsetWidth; court.style.transition = ''; }
    const on = new Set(p.on || []);
    $$('[data-ct]', lines).forEach(g => g.classList.toggle('on', on.has(g.dataset.ct)));
    $$('[data-dim]', lines).forEach(g => g.classList.toggle('on', g.dataset.dim === p.dim));
    setNet(p.net);
  }
  const FLAT = { rx: 0, rz: 90, s: .5, tx: 1300, ty: 560, on: [] };
  const COURT_STEPS = [
    { rx: 56, rz: -26, s: .86, tx: 1300, ty: 560, on: ['fvbase'] },
    { rx: 60, rz: -16, s: .98, tx: 1290, ty: 600, on: ['bt'], dim: 'bt', net: 'bt' },
    { rx: 60, rz: 16, s: .98, tx: 1290, ty: 600, on: ['vp'], dim: 'vp', net: 'vp' },
    { rx: 62, rz: -6, s: .94, tx: 1290, ty: 600, on: ['fv'], dim: 'fv', net: 'fv' },
    { rx: 0, rz: 90, s: .62, tx: 1330, ty: 560, on: ['bt', 'vp2', 'fv'] },
  ];

  /* ======================================================================
     MONTAGEM DAS TELAS DINÂMICAS
     ====================================================================== */
  function buildTimeline() {
    $('#tlItems').innerHTML = TIMELINE.map(it => `
      <div class="tl${it.last ? ' last' : ''}" data-a>
        <div class="yr">${it.y}</div><i class="dot"></i>
        <div class="im"><img src="${IMG(it.img)}" alt=""></div>
        <h4>${it.t}</h4><p>${it.d}</p>
      </div>`).join('');
  }

  function statHTML(s) {
    if (s.g != null) {
      return `<div class="stat" data-u><p class="mono">${s.k}</p>
        <div class="gender"><i style="--f:${s.g}%"></i></div>
        <p class="gl"><em>${s.g}% mulheres</em><strong>${100 - s.g}% homens</strong></p></div>`;
    }
    const v = s.n ? `<b data-count="${s.v}">${s.v}</b>` : `<b>${s.v}</b>`;
    return `<div class="stat ${s.c || ''}" data-u><p class="mono">${s.k}</p>${v}${s.s ? `<span>${s.s}</span>` : ''}</div>`;
  }
  function buildUnidades() {
    $('#unTabs').innerHTML = UNIDADES.map((u, i) => `<button data-ustep="${i}">${u.nome}</button>`).join('');
    $('#unStage').innerHTML = UNIDADES.map(u => `
      <div class="un" data-un="${u.id}">
        ${u.logo ? `<img class="clube${u.logo === 'beyond' ? ' wide' : ''}" data-u src="${BASE}logo/${u.logo}.webp" alt="">` : ''}
        <div class="un-name" data-u>
          ${u.novo ? '<span class="un-new big">NOVO PARCEIRO</span>' : ''}
                    <p class="mono">${u.tipo}</p>
          <h2 class="display">${u.nome}</h2>
        </div>
        ${u.badge ? `<div class="un-badge" data-u><p class="serif">${u.badge}</p><p class="mono">Beach Arena</p></div>` : ''}
        <div class="un-grid${u.nova ? ' by' : ''}">${u.stats.map(statHTML).join('')}</div>
      </div>`).join('');
  }
  function buildAges() {
    $('#ages').innerHTML = AGES.map(([l, v]) => `<div class="age${v === 100 ? ' top' : ''}"><em>${fmt(v, v % 1 ? 1 : 0)}%</em><i style="--h:${Math.max(v, 3) * .82}%"></i><span>${l}</span></div>`).join('');
  }

  /* ---------- telas do sistema de gestão (dados fictícios) ---------- */
  function buildSistema() {
    if (!$('#agenda')) return; // versão sem a tela do sistema
    const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'], HRS = ['07h', '08h', '09h', '18h', '19h', '20h'];
    const MOD = { bt: ['Beach Tennis', 'var(--neon)'], fv: ['Futevôlei', 'var(--sky)'], vp: ['Vôlei de Praia', 'var(--orange)'] };
    const AULAS = {
      '0-0': ['bt', 'Iniciante', 'Prof. Lucas', '4/4'], '0-1': ['bt', 'Intermediário', 'Prof. Bia', '3/4'], '0-3': ['fv', 'Misto', 'Prof. Rafa', '4/4'],
      '0-4': ['bt', 'Avançado', 'Prof. Lucas', '4/4'], '0-5': ['vp', 'Adulto', 'Prof. Duda', '6/8'],
      '1-0': ['vp', 'Iniciante', 'Prof. Duda', '5/8'], '1-2': ['bt', 'Kids', 'Prof. Bia', '4/4'], '1-3': ['bt', 'Iniciante', 'Prof. Lucas', '2/4'],
      '1-4': ['fv', 'Intermediário', 'Prof. Rafa', '4/4'], '2-0': ['bt', 'Intermediário', 'Prof. Bia', '4/4'], '2-1': ['fv', 'Misto', 'Prof. Rafa', '3/4'],
      '2-3': ['bt', 'Avançado', 'Prof. Lucas', '4/4'], '2-4': ['bt', 'Iniciante', 'Prof. Bia', '4/4'], '2-5': ['fv', 'Avançado', 'Prof. Rafa', '4/4'],
      '3-1': ['bt', 'Iniciante', 'Prof. Lucas', '3/4'], '3-3': ['vp', 'Adulto', 'Prof. Duda', '8/8'], '3-4': ['bt', 'Intermediário', 'Prof. Bia', '4/4'],
      '4-0': ['fv', 'Iniciante', 'Prof. Rafa', '4/4'], '4-2': ['bt', 'Kids', 'Prof. Bia', '3/4'], '4-3': ['bt', 'Intermediário', 'Prof. Lucas', '4/4'],
      '4-4': ['vp', 'Avançado', 'Prof. Duda', '7/8'], '4-5': ['bt', 'Avançado', 'Prof. Lucas', '4/4'],
      '5-0': ['bt', 'Iniciante', 'Prof. Bia', '4/4'], '5-1': ['fv', 'Misto', 'Prof. Rafa', '4/4'], '5-2': ['bt', 'Competitivo', 'Prof. Lucas', '4/4'],
    };
    let h = '<div></div>' + DIAS.map(d => `<div class="hd">${d}</div>`).join(''), n = 0;
    HRS.forEach((hr, r) => {
      h += `<div class="hr">${hr}</div>`;
      DIAS.forEach((_, d) => {
        const a = AULAS[`${d}-${r}`];
        h += a ? `<div class="cl" style="--c:${MOD[a[0]][1]};transition-delay:${200 + (n++) * 25}ms"><b>${MOD[a[0]][0]}</b><span>${a[1]} · ${a[2]}</span><em>${a[3]} alunos</em></div>` : '<div class="cell"></div>';
      });
    });
    $('#agenda').innerHTML = h;

    const SK = [['Saque', 78], ['Voleio', 84], ['Smash', 70], ['Lob', 66], ['Posicionamento', 88], ['Leitura de jogo', 74]];
    const R = 120, pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / SK.length; return [Math.cos(a) * R * v, Math.sin(a) * R * v]; };
    let svg = '';
    [.25, .5, .75, 1].forEach(f => { svg += `<polygon class="web" points="${SK.map((_, i) => pt(i, f).join(',')).join(' ')}"/>`; });
    SK.forEach((_, i) => { const [x, y] = pt(i, 1); svg += `<line class="web" x1="0" y1="0" x2="${x}" y2="${y}"/>`; });
    svg += `<polygon class="shape" points="${SK.map(([, v], i) => pt(i, v / 100).join(',')).join(' ')}"/>`;
    SK.forEach(([l], i) => { const [x, y] = pt(i, 1.22); svg += `<text x="${x}" y="${y + 4}">${l.toUpperCase()}</text>`; });
    $('#radar').innerHTML = svg;
    $('#avalBars').innerHTML = SK.map(([l, v]) => `<div class="ab"><span>${l}</span><div><i style="--v:${v}%"></i></div><em>${v}</em></div>`).join('');

    const RK = [['Marina Alves', 'Intermediário', 842, '+2'], ['Pedro Lima', 'Avançado', 815, '+1'], ['Carla Souza', 'Intermediário', 790, '-1'],
      ['Bruno Rocha', 'Avançado', 764, '+3'], ['Júlia Mendes', 'Iniciante', 741, '+1'], ['Thiago Nunes', 'Intermediário', 722, '-2'], ['Ana Prado', 'Kids', 705, '+4']];
    $('#rank').innerHTML = RK.map(([nm, nv, p, t], i) => `<div class="rk p${i + 1}" style="transition-delay:${150 + i * 70}ms">
      <span class="pos">${i + 1}<small class="ord">º</small></span><span class="av">${nm.split(' ').map(x => x[0]).join('')}</span>
      <span class="nm">${nm}<span>${nv}</span></span><span class="pts">${p} pts</span><span class="tr${t[0] === '-' ? ' dn' : ''}">${t[0] === '-' ? '▼' : '▲'} ${t.slice(1)}</span></div>`).join('');
  }

  /* contadores */
  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      const to = +el.dataset.count, dec = +(el.dataset.dec || 0);
      if (STATIC) { el.textContent = fmt(to, dec); return; }
      const t0 = performance.now(), dur = 1600;
      el.textContent = fmt(0, dec);
      const tick = now => {
        const q = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - q, 4);
        el.textContent = fmt(to * e, dec);
        if (q < 1) requestAnimationFrame(tick);
      };
      setTimeout(() => requestAnimationFrame(tick), 500);
    });
  }

  /* ======================================================================
     ABERTURA
     ====================================================================== */
  const CUTS = [
    { t: 'full', i: ['rp-aerea'] },
    { t: 'split', i: ['salto', 'futevolei3'] },
    { t: 'paper' },
    { t: 'collage', i: ['dupla', 'futevolei1', 'terraco', 'comemoracao'] },
    { t: 'full', i: ['realparque'] },
    { t: 'navy', grid: 1 },
    { t: 'split3', i: ['celebracao', 'futevolei2', 'laplage-jogo'] },
    { t: 'full', i: ['beyond-piscina'] },
    { t: 'collage', i: ['moema', 'salto', 'alphaville', 'dupla'] },
    { t: 'paper' },
    { t: 'full', i: ['futevolei1'] },
    { t: 'split', i: ['terraco', 'moema2'] },
    { t: 'navy', grid: 1 },
  ];
  function cutHTML(c) {
    const p = (img, st) => `<div class="p" style="${st}"><img src="${IMG(img)}" alt=""></div>`;
    if (c.t === 'full') return p(c.i[0], 'inset:0');
    if (c.t === 'split') return p(c.i[0], 'left:0;top:0;bottom:0;width:50%') + p(c.i[1], 'right:0;top:0;bottom:0;width:50%');
    if (c.t === 'split3') return c.i.map((im, k) => p(im, `top:0;bottom:0;left:${k * 33.333}%;width:33.34%`)).join('');
    if (c.t === 'collage') return p(c.i[0], 'left:7.8%;top:0;width:31.25%;height:51.9%') + p(c.i[1], 'left:39.6%;top:6.5%;width:24.5%;height:39.8%')
      + p(c.i[2], 'left:64.6%;top:14.8%;width:27.1%;height:51.9%') + p(c.i[3], 'left:21.9%;top:53.7%;width:36.5%;height:46.3%');
    return '';
  }
  let introRun = 0, introPhase = 'gate';
  // 1) entrada: coqueiro neon + botão Entrar
  function showGate() {
    const s = $('.s-intro');
    introRun++; introPhase = 'gate';
    s.className = 'slide s-intro on meta draw end';
    $('#cuts').innerHTML = '';
    const fly = $('#flySymbol'); fly.className = 'fly-symbol'; fly.style.transform = '';
  }
  // 2) vídeo de abertura: logo fixo, fotos cortando por trás
  async function playIntro() {
    const s = $('.s-intro'), run = ++introRun, cuts = $('#cuts');
    const alive = () => run === introRun && slides[cur] === s;
    introPhase = 'playing';
    s.className = 'slide s-intro on meta';
    const CU = LITE ? CUTS.slice(0, 9) : CUTS;
    cuts.innerHTML = CU.map(c => `<div class="cut ${c.t === 'paper' ? 'paper' : c.t === 'navy' ? 'navy' : ''}">${cutHTML(c)}</div>`).join('');
    const els = $$('.cut', cuts);
    await wait(250); if (!alive()) return;
    s.classList.add('logo');
    await wait(600);
    for (let k = 0; k < CU.length; k++) {
      if (!alive()) return;
      els.forEach((e, j) => e.classList.toggle('on', j === k));
      s.classList.toggle('ink', CUTS[k].t === 'paper');
      s.classList.toggle('grid', !!CUTS[k].grid || CUTS[k].t === 'collage');
      await wait(k < 3 ? 520 : k > CU.length - 4 ? 420 : 300);
    }
    if (!alive()) return;
    landing(run);
  }
  // 3) o coqueiro fica branco no centro e voa até o logo do canto superior
  async function landing(run) {
    const s = $('.s-intro'), fly = $('#flySymbol');
    introPhase = 'landing';
    $$('.cut', s).forEach(e => e.classList.remove('on'));
    s.classList.remove('ink', 'grid', 'logo');
    s.classList.add('solo');
    const W = stage.offsetWidth, H = stage.offsetHeight, w = 300, h = w * 562 / 426;
    Object.assign(fly.style, { width: w + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px', transition: 'none', transform: 'scale(.86)' });
    void fly.offsetWidth;
    fly.style.transition = '';
    fly.classList.add('on'); fly.style.transform = 'scale(1)';
    await wait(1000); if (run !== introRun) return;
    // destino: o coqueiro do logo do cabeçalho (medido na tela e convertido para o palco)
    // posição em coordenadas do palco (independe de escala/zoom): offsets do logo + caixa do coqueiro no SVG
    const span = $('.brand > span'), svg = $('svg', span), g = $('.sym', svg) || svg;
    let ox = 0, oy = 0;
    for (let el = span; el && el !== stage; el = el.offsetParent) { ox += el.offsetLeft; oy += el.offsetTop; }
    const vb = svg.viewBox.baseVal, u = span.offsetWidth / vb.width, bb = g.getBBox();
    const th = bb.height * u, tx = ox + (bb.x - vb.x + bb.width / 2) * u, ty = oy + (bb.y - vb.y) * u;
    const k = th / h, x0 = (W - w) / 2, y0 = (H - h) / 2;
    fly.style.transform = `translate(${tx - (w * k) / 2 - x0}px, ${ty - y0}px) scale(${k})`;
    s.classList.add('fade');
    await wait(1150); if (run !== introRun) return;
    introPhase = 'done';
    document.body.classList.add('landing');
    go(ids.indexOf('capa'), 0, 1, true);
    await wait(900);
    fly.classList.add('out');
    document.body.classList.remove('landing');
  }

  /* ======================================================================
     TELAS E NAVEGAÇÃO
     ====================================================================== */
  const slides = $$('.slide');
  const ids = slides.map(s => s.dataset.id);
  const N = slides.length;
  const CHAPTERS = [['inicio', 'Início', 'capa'], ['quem', 'Quem somos', 'quem'], ['quadra', 'A quadra', 'quadra'],
    ['historia', 'História', 'historia'], ['unidades', 'Unidades', 'unidades'], ['digital', 'Digital', 'digital'], ['proposta', 'Contato', 'diferenciais']];
  const SCENE_BG = {
    capa: ['realparque2', 'center'], quem: ['rp-aerea'], estrutura: ['moema'], nossa: ['rp-aerea', 'center'],
    historia: ['tl-galera'], presenca: ['realparque2'], digital: ['celebracao'], areia: ['futevolei3'], momentos: ['trofeus'],
    diferenciais: ['futevolei2'], proposta: ['dupla'], investimento: ['laplage-jogo'], fim: ['comemoracao'],
  };
  let cur = -1, step = 0, busy = false;
  const stepsOf = i => +(slides[i].dataset.steps || 1);

  function reveal(slide, st, entering) {
    const els = $$('[data-a]', slide);
    let n = 0;
    els.forEach(el => {
      const from = +(el.dataset.step || 0);
      const until = el.dataset.until != null ? +el.dataset.until : Infinity;
      const show = st >= from && st <= until;
      const shown = el.classList.contains('shown');
      if (show && !shown) {
        el.style.transitionDelay = STATIC ? '0ms' : (entering ? 450 : 120) + n++ * 90 + 'ms';
        el.classList.add('shown');
      } else if (!show && shown) {
        el.style.transitionDelay = '0ms';
        el.classList.remove('shown');
      }
    });
  }
  function resetSlide(slide) {
    $$('[data-a]', slide).forEach(el => { el.classList.remove('shown'); el.style.transitionDelay = ''; });
    $$('.un', slide).forEach(u => u.classList.remove('shown'));
    $$('.tl-line', slide).forEach(l => l.classList.remove('go'));
  }

  function applyStep(id, st, entering) {
    const slide = slides[cur];
    // fundo
    if (id === 'unidades') setBg(UNIDADES[st].bg);
    else if (SCENE_BG[id]) setBg(...SCENE_BG[id]);
    else setBg(null);
    // quadra
    const cw = $('#court-wrap');
    if (id === 'quadra') {
      cw.classList.add('on');
      if (entering && st === 0 && !STATIC) {
        setCourt(FLAT, true);
        setTimeout(() => { if (ids[cur] === 'quadra' && step === 0) setCourt(COURT_STEPS[0]); }, 250);
      } else setCourt(COURT_STEPS[st], STATIC);
      $$('.q-dots i', slide).forEach((d, k) => d.classList.toggle('on', k === st));
    } else cw.classList.remove('on');
    // unidades
    if (id === 'unidades') {
      $$('.un', slide).forEach((u, k) => {
        const on = k === st;
        u.style.visibility = on ? 'visible' : 'hidden';
        if (on && !u.classList.contains('shown')) { void u.offsetWidth; u.classList.add('shown'); countUp(u); }
        if (!on) u.classList.remove('shown');
      });
      $$('#unTabs button').forEach((b, k) => b.classList.toggle('on', k === st));
    }
    if (id === 'sistema') {
      $$('.scr', slide).forEach(sc => { const k = +sc.dataset.scr; sc.classList.toggle('on', k === st); sc.classList.toggle('gone', k < st); });
      $$('.sis-list li[data-s]', slide).forEach(li => li.classList.toggle('cur', +li.dataset.s === st));
      $('#devUrl').textContent = ['gestão / agenda', 'gestão / avaliação técnica', 'gestão / ranking'][st];
    }
    $$('video').forEach(v => { if (slide.contains(v)) { v.currentTime = entering ? 0 : v.currentTime; v.play().catch(() => {}); } else v.pause(); });
    reveal(slide, st, entering);
    if (entering) {
      countUp(slide);
      $$('.tl-line', slide).forEach(l => l.classList.add('go'));
    }
    updateChrome();
  }

  function updateChrome() {
    const id = ids[cur];
    document.body.classList.toggle('intro', id === 'intro');
    $('#cNow').textContent = String(cur).padStart(2, '0');
    $('#cTot').textContent = String(N - 1).padStart(2, '0');
    const total = slides.reduce((a, _, i) => a + stepsOf(i), 0);
    const done = slides.slice(0, cur).reduce((a, _, i) => a + stepsOf(i), 0) + step + 1;
    $('#progress i').style.width = (done / total * 100) + '%';
    const ch = slides[cur].dataset.ch;
    $$('#pills button').forEach(b => b.classList.toggle('on', b.dataset.ch === ch));
    try { history.replaceState(null, '', '#' + id + (step ? '-' + step : '')); } catch (_) { /* sem histórico */ }
  }

  async function go(i, st = 0, dir = 1, force) {
    if (i < 0 || i >= N || (busy && !force)) return;
    const prev = cur;
    const chapterChange = prev >= 0 && slides[prev].dataset.ch !== slides[i].dataset.ch && !STATIC && ids[prev] !== 'intro';
    busy = true;
    if (chapterChange) {
      const c = $('#curtain');
      c.classList.remove('run'); void c.offsetWidth; c.classList.add('run');
      await wait(540);
    }
    if (prev >= 0) { slides[prev].classList.remove('on'); resetSlide(slides[prev]); }
    cur = i; step = st;
    slides[i].classList.add('on');
    if (ids[i] === 'intro') showGate(); else if (introPhase !== 'done' || ids[prev] === 'intro') { introRun++; introPhase = 'done'; }
    applyStep(ids[i], st, true);
    setTimeout(() => { busy = false; }, chapterChange ? 500 : 350);
    if (chapterChange) setTimeout(() => $('#curtain').classList.remove('run'), 700);
  }
  function next() {
    if (busy) return;
    if (ids[cur] === 'intro') {
      if (introPhase === 'gate') playIntro();
      else if (introPhase === 'playing') landing(introRun);
      return;
    }
    if (step < stepsOf(cur) - 1) { step++; applyStep(ids[cur], step, false); updateChrome(); return; }
    go(cur + 1, 0, 1);
  }
  function prev() {
    if (busy) return;
    if (step > 0) { step--; applyStep(ids[cur], step, false); updateChrome(); return; }
    if (ids[cur] === 'intro') return;
    if (cur > 0) go(cur - 1, stepsOf(cur - 1) - 1, -1);
  }
  const goId = (id, st = 0) => { const i = ids.indexOf(id); if (i >= 0) go(i, st); };

  /* ======================================================================
     EVENTOS
     ====================================================================== */
  function bind() {
    $('#pills').innerHTML = CHAPTERS.map(([ch, label]) => `<button data-ch="${ch}">${label}</button>`).join('');
    $$('#pills button').forEach((b, k) => b.addEventListener('click', () => goId(CHAPTERS[k][2])));
    $$('[data-next]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); next(); }));
    $$('[data-go]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); goId(b.dataset.go); }));
    $('#unTabs').addEventListener('click', e => {
      const b = e.target.closest('[data-ustep]'); if (!b) return;
      step = +b.dataset.ustep; applyStep('unidades', step, false); updateChrome();
    });
    // vídeos com som: o botão do alto-falante liga/desliga o áudio (só um com som por vez)
    $$('.som').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const v = b.parentElement.querySelector('video'), ligar = v.muted;
      $$('.som').forEach(o => { o.parentElement.querySelector('video').muted = true; o.classList.toggle('on', false); });
      if (ligar) { v.muted = false; v.play().catch(() => {}); b.classList.toggle('on', true); }
    }));
    $('#nextBtn').addEventListener('click', next);
    $('#enterBtn').addEventListener('click', e => { e.stopPropagation(); if (introPhase === 'gate') playIntro(); });
    $('#prevBtn').addEventListener('click', prev);
    $('#fsBtn').addEventListener('click', toggleFs);
    $('#fsGate').addEventListener('click', e => { e.stopPropagation(); toggleFs(); });
    document.addEventListener('fullscreenchange', () => document.body.classList.toggle('fs', !!document.fullscreenElement));
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
      else if (e.key === 'Home') goId('capa');
      else if (e.key === 'End') go(N - 1);
      else if (e.key === 'f' || e.key === 'F') toggleFs();
    });
    let wheelLock = 0;
    addEventListener('wheel', e => {
      const now = Date.now();
      if (now < wheelLock || Math.abs(e.deltaY) < 30) return;
      wheelLock = now + 1100;
      e.deltaY > 0 ? next() : prev();
    }, { passive: true });
    let tx = null, ty = null;
    addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    addEventListener('touchend', e => {
      if (tx == null) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && !e.target.closest('button, a')) {
        // toque simples no celular: lado direito avança, lado esquerdo volta
        const x = e.changedTouches[0].clientX / innerWidth;
        if (x > .6) next(); else if (x < .4) prev();
      }
      tx = null;
    }, { passive: true });
  }
  function toggleFs() {
    const d = document;
    if (!d.fullscreenElement) (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => {})).call(d.documentElement);
    else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  }

  /* ======================================================================
     INÍCIO
     ====================================================================== */
  async function start() {
    buildTimeline(); buildUnidades(); buildAges(); buildSistema();
    if (LITE) $$('video').forEach(v => { v.preload = 'none'; });
    sandTexture(); buildLines();
    bind();
    const bar = $('#loadBar');
    await loadLogos().catch(() => {});
    await Promise.race([
      Promise.all([preload((LITE ? PRE.slice(0, 8) : PRE).map(IMG), p => { bar.style.width = (p * 100) + '%'; }), document.fonts ? document.fonts.ready : 0]),
      wait(9000),
    ]);
    $('#loader').classList.add('done');
    const h = location.hash.slice(1).match(/^([a-z]+)(?:-(\d+))?$/);
    const i = h ? ids.indexOf(h[1]) : -1;
    if (i >= 0) go(i, Math.min(+(h[2] || 0), stepsOf(i) - 1)); else go(0);
  }
  start();
})();
