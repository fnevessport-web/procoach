/* ==========================================================================
   Beach Arena · Paulistano: motor da apresentação
   - Computador/tablet: palco 1920×1080 que preenche a janela, telas com transição
     de bola de beach tennis que "pinta" a próxima tela (vermelho ↔ branco)
   - Celular (html.mob): rolagem vertical, seções reveladas ao aparecer
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MOB = document.documentElement.classList.contains('mob');
  const STATIC = /[?&]static/.test(location.search);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fmt = (n, d = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const RED = '#B5121B', CREAM = '#FBF7F3';

  /* ---------------- dados (do documento da Beach Arena) ---------------- */
  const SERIE = [['2023-01', 102], ['2023-02', 120], ['2023-03', 140], ['2023-04', 180], ['2023-05', 189], ['2023-06', 190], ['2023-07', 190], ['2023-08', 203], ['2023-09', 211], ['2023-10', 220], ['2023-11', 224], ['2023-12', 216],
    ['2024-01', 205], ['2024-02', 210], ['2024-03', 223], ['2024-04', 230], ['2024-05', 246], ['2024-06', 240], ['2024-07', 235], ['2024-08', 248], ['2024-09', 254], ['2024-10', 250], ['2024-11', 252], ['2024-12', 231],
    ['2025-01', 237], ['2025-02', 231], ['2025-03', 240], ['2025-04', 243], ['2025-05', 245], ['2025-06', 240], ['2025-07', 236], ['2025-08', 224], ['2025-09', 232], ['2025-10', 231], ['2025-11', 236],
    ['2026-01', 219], ['2026-02', 215], ['2026-03', 200], ['2026-04', 213], ['2026-05', 216], ['2026-06', 215], ['2026-07', 205], ['2026-08', 217], ['2026-09', 222]];
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const DIAS = [['Seg', 20], ['Ter', 20], ['Qua', 15], ['Qui', 15], ['Sex', 11]];
  const NIVEIS = [['D1', 'Nunca jogou ou está começando'], ['D2', 'Já teve algum contato com o esporte'], ['C1', 'Já joga e está aprimorando a técnica'],
    ['C2', 'Boa movimentação, joga com frequência'], ['B1', 'Domina os golpes, ganhando regularidade'], ['B2', 'Domínio completo e boa regularidade'], ['A', 'Domínio total e alta constância']];
  const EQUIPE = [
    ['Professores', [['Formação própria', 'Mais de 10 professores qualificados e treinados pela própria Beach Arena já formaram a equipe do Paulistano. Parte do time recebeu treinamento direto de um sócio atleta com posição no ranking mundial.'],
      ['Sócio orientador', 'Um sócio da Beach Arena acompanha a condução das turmas, orienta a evolução técnica e didática de cada professor e garante a padronização e a qualidade dos treinos.'],
      ['Metodologia Beach Arena', 'A mesma linguagem de aprendizado e a mesma progressão semanal em todas as unidades, garantindo a evolução independente do professor.'],
      ['Do iniciante ao avançado', 'Todos atendem todos os níveis, e a grade respeita o perfil de cada um: há quem tenha mais didática com iniciantes e quem renda mais em turmas de jogo intenso.']]],
    ['Auxiliares de quadra', [['Material sempre pronto', 'Cuidam de bolas, redes e equipamentos. As bolas são fornecidas pela Beach Arena, sem custo, com reposição mensal.'],
      ['Apoio dentro da aula', 'Recolhem as bolas e ajudam o professor na organização e na dinâmica de cada turma, para o treino render mais.'],
      ['Jogo completo', 'Quando falta um aluno para fechar o jogo, entram em quadra para que a aula aconteça normalmente.'],
      ['Treinados para o clube', 'Trabalham com manual próprio de função e recebem treinamento específico para as rotinas do Paulistano.']]],
    ['Atendimento', [['Coordenação', 'Uma coordenadora de atendimento orienta e treina a equipe e faz a comunicação entre o clube e a Beach Arena.'],
      ['Jornada completa', 'Do primeiro contato à rotina semanal: aula teste, matrícula, horários, reposições, avisos e dúvidas, tudo em um só canal.'],
      ['Manual dedicado', 'Equipe treinada com manual específico do Paulistano, que padroniza cada etapa.'],
      ['Resposta rápida', '19 grupos de WhatsApp atendidos toda semana, com tempo médio de resposta de 10 a 15 minutos.']]],
    ['Gestão', [['Sócios em campo', 'Os sócios da Beach Arena, também professores de beach tennis, visitam o clube toda semana e supervisionam de perto professores, auxiliares e atendimento.'],
      ['Normas e manuais', 'Cada função tem seu manual de trabalho, e o Paulistano tem um manual operacional próprio, atualizado em 2026.'],
      ['Parceria com o clube', 'Comunicação constante com os responsáveis pelo setor e reuniões de alinhamento. Mudanças como a nova política de reposição nascem dessa conversa.'],
      ['Resultados acompanhados', 'Relatórios periódicos de gestão e pesquisas de satisfação mostram o que está funcionando e o que precisa melhorar.']]],
  ];
  const NPS = [['Auxiliares de quadra', 9.9], ['Postura dos professores', 9.8], ['Avaliação do professor', 9.6], ['Cordialidade do atendimento', 9.6], ['Qualidade das aulas', 9.4], ['Atendimento geral', 9.4]];

  /* ---------------- palco ---------------- */
  const stage = $('#stage');
  let SC = 1;
  function fit() {
    if (MOB) return;
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    SC = Math.min(vw / 1920, vh / 1080);
    stage.style.width = vw / SC + 'px'; stage.style.height = vh / SC + 'px';
    stage.style.transform = `scale(${SC})`;
  }
  addEventListener('resize', fit); fit();

  /* ---------------- logos ---------------- */
  async function loadLogos() {
    const txt = {};
    await Promise.all(['ba-horizontal', 'ba-simbolo'].map(async f => { txt[f] = await (await fetch(`/paulistano/logo/${f}.svg`)).text(); }));
    $$('[data-logo]').forEach(el => { el.innerHTML = txt[el.dataset.logo]; });
  }

  /* ---------------- montagem ---------------- */
  function buildEvo() {
    const W = 1240, H = 560, L = 60, B = 50, T = 20, R = 20;
    const max = 300, n = SERIE.length;
    const xi = i => { const [y, m] = SERIE[i][0].split('-').map(Number); const k = (y - 2023) * 12 + (m - 1); return L + k / 45 * (W - L - R); };
    const yv = v => T + (1 - v / max) * (H - T - B);
    let s = `<defs><linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RED}" stop-opacity=".28"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></linearGradient></defs><g class="grid">`;
    for (let v = 0; v <= 300; v += 50) s += `<line x1="${L}" x2="${W - R}" y1="${yv(v)}" y2="${yv(v)}"/><text x="${L - 14}" y="${yv(v) + 5}" text-anchor="end">${v}</text>`;
    s += '</g><g class="xl">';
    [2023, 2024, 2025, 2026].forEach(y => { const x = L + (y - 2023) * 12 / 45 * (W - L - R); s += `<text x="${x}" y="${H - 14}">${y}</text>`; });
    s += '</g>';
    const pts = SERIE.map((d, i) => [xi(i), yv(d[1])]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    s += `<path class="area" d="${line}L${pts[n - 1][0]} ${yv(0)}L${pts[0][0]} ${yv(0)}Z"/><path class="line" pathLength="1" d="${line}"/>`;
    pts.forEach((p, i) => { const v = SERIE[i][1]; const hi = v === 102 && i === 0 || v === 254 || i === n - 1; s += `<circle class="pt${hi ? ' hi' : ''}" cx="${p[0]}" cy="${p[1]}" r="${hi ? 11 : 5}"/>`; });
    s += `<line class="cursor" y1="${T}" y2="${H - B}"/><circle class="cur-dot" r="10"/>`;
    const svg = $('#evoChart'); svg.innerHTML = s;
    const tip = $('#evoTip'), cur = $('.cursor', svg), dot = $('.cur-dot', svg);
    const move = e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
      let best = 0; pts.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(pts[best][0] - x)) best = i; });
      const [px, py] = pts[best], [ym, v] = SERIE[best], [y, m] = ym.split('-');
      cur.setAttribute('x1', px); cur.setAttribute('x2', px); cur.style.opacity = 1;
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.style.opacity = 1;
      $('b', tip).textContent = v; $('span', tip).textContent = `ALUNOS · ${MESES[+m - 1].toUpperCase()}/${y}`;
      tip.style.left = px / W * 100 + '%'; tip.style.top = py / H * 100 + '%'; tip.style.opacity = 1;
    };
    svg.addEventListener('mousemove', move);
    svg.addEventListener('touchmove', e => move(e.touches[0]), { passive: true });
    svg.addEventListener('mouseleave', () => { tip.style.opacity = 0; cur.style.opacity = 0; dot.style.opacity = 0; });
  }
  function buildBars() {
    $('#bars').innerHTML = DIAS.map(([d, v]) => `<div class="bar" style="--h:${v / 22 * 100}%" title="${v} turmas"><i></i><b>${v}</b><em>${d}</em></div>`).join('');
  }
  let nivelCur = 0, nivelTimer = 0;
  function setNivel(i) {
    nivelCur = i;
    $$('.stp').forEach((s, k) => s.classList.toggle('cur', k === i));
    $('#nivelTag').textContent = NIVEIS[i][0]; $('#nivelTxt').textContent = NIVEIS[i][1];
    const c = $('#nivelCard'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'pop .5s var(--ease)';
  }
  function buildStairs() {
    const cores = ['#F6B26B', '#F29A4A', '#EE7F3A', '#E2613A', '#D24433', '#C2272A', '#A50F1A'];
    $('#stairs').innerHTML = NIVEIS.map(([t], i) => `<div class="stp" data-i="${i}" style="--h:${18 + i * 13.5}%"><i style="background:${cores[i]};transition-delay:${i * .09}s"></i><b>${t}</b></div>`).join('');
    $$('.stp').forEach(s => s.addEventListener('mouseenter', () => { clearInterval(nivelTimer); setNivel(+s.dataset.i); }));
    $$('.stp').forEach(s => s.addEventListener('click', () => { clearInterval(nivelTimer); setNivel(+s.dataset.i); }));
  }
  function setEquipe(i) {
    $$('#eqTabs button').forEach((b, k) => b.classList.toggle('on', k === i));
    $('#eqItems').innerHTML = EQUIPE[i][1].map(([h, p]) => `<div class="eq-it"><h4>${h}</h4><p>${p}</p></div>`).join('');
  }
  function buildEquipe() {
    $('#eqTabs').innerHTML = EQUIPE.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('');
    $$('#eqTabs button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (MOB) setEquipe(+b.dataset.i); else { step = +b.dataset.i; applyStep(false); } }));
    setEquipe(0);
  }
  function buildGauges() {
    $('#gauges').innerHTML = NPS.map(([t, v], i) => `<div class="g${i === 0 ? ' top' : ''}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="p" cx="60" cy="60" r="50" pathLength="100" style="transition-delay:${.2 + i * .12}s" data-v="${v}"/></svg><div class="v"><b data-count="${v}" data-dec="1">${fmt(v, 1)}</b></div><p>${t}</p></div>`).join('');
  }

  /* ---------------- efeitos ao entrar na tela ---------------- */
  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      const to = +el.dataset.count, d = +(el.dataset.dec || 0);
      if (STATIC) { el.textContent = fmt(to, d); return; }
      const t0 = performance.now() + 400, dur = 1600;
      el.textContent = fmt(0, d);
      const tick = now => { const q = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - q, 4); el.textContent = fmt(to * e, d); if (q < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }
  let stepsRun = 0;
  async function runSteps(slide) {
    const run = ++stepsRun, path = $('#stepPath'), ball = $('#miniBall'), sts = $$('.st', slide);
    sts.forEach(s => s.classList.remove('hit'));
    if (MOB || !path) return;
    const len = path.getTotalLength(), svg = path.ownerSVGElement, box = svg.getBoundingClientRect(), host = $('.steps', slide).getBoundingClientRect();
    const sx = box.width / 1640, sy = box.height / 200;
    await wait(900);
    const t0 = performance.now(), dur = 3600;
    const tick = now => {
      if (run !== stepsRun) return;
      const q = Math.min(1, (now - t0) / dur), p = path.getPointAtLength(q * len);
      ball.style.transform = `translate(${(box.left - host.left) / SC + p.x * sx / SC}px, ${(box.top - host.top) / SC + p.y * sy / SC}px) rotate(${q * 1080}deg)`;
      const k = Math.min(3, Math.floor(q * 4.05)); sts.forEach((s, i) => s.classList.toggle('hit', i <= k && q > i * .25 + .03));
      if (q < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function enterEffects(slide) {
    countUp(slide);
    $$('.tl-line', slide).forEach(l => { l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); });
    $$('.g circle.p', slide).forEach(c => { c.style.strokeDashoffset = 100; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDashoffset = 100 - c.dataset.v * 10; })); });
    if (slide.dataset.id === 'niveis') { setNivel(0); clearInterval(nivelTimer); nivelTimer = setInterval(() => setNivel((nivelCur + 1) % NIVEIS.length), 2200); }
    if (slide.dataset.id === 'como-comecar') runSteps(slide);
    if (slide.dataset.id === 'fila') {
      const n = $('#filaN'); if (STATIC) return;
      n.textContent = '0'; const t0 = performance.now() + 500;
      const tick = now => { const q = Math.max(0, Math.min(1, (now - t0) / 1300)); n.textContent = Math.round(400 * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }

  /* ---------------- navegação (computador) ---------------- */
  const slides = $$('.slide'), ids = slides.map(s => s.dataset.id), N = slides.length;
  let cur = -1, step = 0, busy = false, queued = 0;
  const stepsOf = i => +(slides[i].dataset.steps || 1);
  const colorOf = i => slides[i].classList.contains('red') ? 'red' : 'white';

  function reveal(slide, on) {
    $$('[data-a]', slide).forEach((el, k) => {
      if (on) { el.style.transitionDelay = STATIC ? '0ms' : 250 + k * 85 + 'ms'; el.classList.add('shown'); }
      else { el.style.transitionDelay = '0ms'; el.classList.remove('shown'); }
    });
  }
  function applyStep(entering) {
    const slide = slides[cur];
    if (slide.dataset.id === 'equipe') setEquipe(step);
    updateChrome();
  }
  function updateChrome() {
    document.body.dataset.bg = colorOf(cur);
    document.body.classList.toggle('gate', ids[cur] === 'entrada');
    $('#cNow').textContent = String(cur).padStart(2, '0'); $('#cTot').textContent = String(N - 1).padStart(2, '0');
    const total = slides.reduce((a, _, i) => a + stepsOf(i), 0), done = slides.slice(0, cur).reduce((a, _, i) => a + stepsOf(i), 0) + step + 1;
    $('#progress i').style.width = done / total * 100 + '%';
    $$('video').forEach(v => { if (slides[cur].contains(v)) v.play().catch(() => {}); else v.pause(); });
    try { history.replaceState(null, '', '#' + ids[cur]); } catch (_) { /* */ }
  }

  // bola entra quicando até um ponto e o círculo da próxima cor cresce a partir dela
  async function ballWipe(toColor, dir) {
    const W = stage.offsetWidth, H = stage.offsetHeight, ball = $('#ball'), wipe = $('#wipe');
    const tx = dir > 0 ? W * .62 : W * .38, ty = H * .55, bs = 130;
    const sx = dir > 0 ? -160 : W + 30, peak = H * .12;
    wipe.style.background = toColor === 'red' ? RED : CREAM;
    wipe.style.transition = 'none'; wipe.style.clipPath = `circle(0px at ${tx}px ${ty}px)`; wipe.style.opacity = 1;
    ball.style.opacity = 1;
    const kf = [];
    for (let i = 0; i <= 20; i++) {
      const q = i / 20, x = sx + (tx - sx) * q;
      const hop = q < .6 ? Math.abs(Math.sin(q / .6 * Math.PI)) : Math.abs(Math.sin((q - .6) / .4 * Math.PI)) * .35;
      const y = ty - (ty - peak) * hop * (q < .6 ? 1 : 1);
      kf.push({ transform: `translate(${x - bs / 2}px, ${y - bs / 2}px) rotate(${dir * q * 540}deg)` });
    }
    // quiques: a bola toca o chão em 60% e 100% do trajeto
    setTimeout(() => SFX.ploc(1), 600 * .6); setTimeout(() => SFX.ploc(.55), 590);
    await ball.animate(kf, { duration: 600, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }).finished;
    ball.animate([{ transform: kf[20].transform }, { transform: kf[20].transform + ' scale(.6)', opacity: 0 }], { duration: 300, fill: 'forwards' });
    wipe.style.transition = 'clip-path .55s cubic-bezier(.7,0,.2,1)';
    void wipe.offsetWidth;
    wipe.style.clipPath = `circle(${Math.hypot(W, H)}px at ${tx}px ${ty}px)`;
    SFX.swish(.8);
    await wait(470);
  }
  async function go(i, st = 0, dir = 1) {
    if (i < 0 || i >= N || busy) return;
    busy = true;
    const prev = cur, colorChange = prev >= 0 && colorOf(prev) !== colorOf(i) && !STATIC;
    if (colorChange) await ballWipe(colorOf(i), dir);
    if (prev >= 0) { slides[prev].classList.remove('on'); reveal(slides[prev], false); }
    cur = i; step = st;
    slides[i].classList.add('on');
    applyStep(true);
    reveal(slides[i], true);
    enterEffects(slides[i]);
    if (colorChange) { const w = $('#wipe'); w.style.transition = 'opacity .35s'; w.style.opacity = 0; await wait(330); w.style.clipPath = 'circle(0px at 50% 50%)'; }
    busy = false;
    if (queued) { const q = queued; queued = 0; q > 0 ? next() : prev(); }
  }
  const next = () => { if (busy) { queued = 1; return; } if (step < stepsOf(cur) - 1) { step++; applyStep(false); return; } go(cur + 1, 0, 1); };
  const prev = () => { if (busy) { queued = -1; return; } if (step > 0) { step--; applyStep(false); return; } if (cur > 0) go(cur - 1, stepsOf(cur - 1) - 1, -1); };
  function toggleFs() {
    const d = document, e = d.documentElement;
    if (!d.fullscreenElement) (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e); else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  }
  function bind() {
    $('#enterBtn').addEventListener('click', e => { e.stopPropagation(); SFX.unlock(); if (MOB) { document.body.classList.add('ready'); slides[1].scrollIntoView({ behavior: 'smooth' }); } else go(1, 0, 1); });
    $('#fsGate').addEventListener('click', e => { e.stopPropagation(); toggleFs(); });
    $('#fsBtn').addEventListener('click', toggleFs);
    if (MOB) return;
    $('#nextBtn').addEventListener('click', next); $('#prevBtn').addEventListener('click', prev);
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
      else if (e.key === 'f' || e.key === 'F') toggleFs();
    });
    let lock = 0;
    addEventListener('wheel', e => { const now = Date.now(); if (now < lock || Math.abs(e.deltaY) < 30) return; lock = now + 1300; e.deltaY > 0 ? next() : prev(); }, { passive: true });
    let tx = null;
    addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) dx < 0 ? next() : prev(); tx = null; }, { passive: true });
  }

  /* ---------------- celular: rolagem ---------------- */
  function mobile() {
    document.body.classList.remove('gate');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const s = e.target; io.unobserve(s);
      reveal(s, true); enterEffects(s);
    }), { threshold: .2 });
    slides.forEach(s => io.observe(s));
    const vio = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .3 });
    $$('video').forEach(v => vio.observe(v));
    addEventListener('scroll', () => { if (scrollY > innerHeight * .6) document.body.classList.add('ready'); }, { passive: true });
  }

  /* ---------------- início ---------------- */
  async function start() {
    buildEvo(); buildBars(); buildStairs(); buildEquipe(); buildGauges();
    bind();
    await loadLogos().catch(() => {});
    const imgs = $$('img').map(i => i.src).filter(Boolean).slice(0, 14);
    let n = 0;
    await Promise.race([Promise.all(imgs.map(src => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { $('#loadBar').style.width = (++n / imgs.length * 100) + '%'; r(); }; im.src = src; }))).then(() => document.fonts && document.fonts.ready), wait(8000)]);
    $('#loader').classList.add('done');
    if (MOB) return mobile();
    const h = location.hash.slice(1), i = ids.indexOf(h);
    document.body.classList.add('gate');
    go(i > 0 ? i : 0);
  }
  start();
})();
