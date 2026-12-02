/* Portfólio Fernando Neves: animações de rolagem, campo ao fundo, demo do relatório e gráfico do benchmark */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fmt = n => n.toLocaleString('pt-BR');

  /* ---------- dados ---------- */
  const DOCS = ['Relatório do Mês', 'Ficha Digital do Atleta', 'Programação de Viagem', 'Previsão de Competições', 'Ficha de Avaliação do Atleta',
    'Avaliação de Colaboradores', 'Relação de Atletas', 'Dados Gerais dos Atletas', 'Diário Clínico', 'Controle de Minutagem', 'Apresentações',
    'Avaliação Semanal', 'Cartilha de Conduta', 'Controle de Uniformes', 'Controle de Ativos', 'Campograma', 'Ficha de Treino · Microciclo',
    'Recado', 'Plano de Ação', 'Liberação de Atleta', 'Previsão Orçamentária', 'Implantação de Processos', 'Descrição de Cargos'];
  // Football Academy Benchmark Brasil 2026 (unidades e taxa de licenciamento por rede)
  const BM = [['Flamengo', 304, 26, 'R$ 40 mil'], ['Athletico PR', 129, 9, 'não informada'], ['América MG', 106, 9, 'não informada'], ['Atlético MG', 93, 10, 'R$ 45 mil'],
    ['Corinthians', 78, 7, 'R$ 37,5 mil'], ['Grêmio', 71, null, 'R$ 7 mil'], ['Inter de Milão', 64, 24, 'R$ 18 mil'], ['PSG', 56, 17, 'R$ 100 mil'], ['Santos', 55, 9, 'R$ 20 mil'],
    ['Boca Juniors', 54, null, 'R$ 25 mil'], ['Cruzeiro', 47, 7, 'R$ 1 mil'], ['Palmeiras', 43, 11, 'R$ 22 mil'], ['Fluminense', 38, 8, 'não informada'],
    ['Internacional', 38, 3, 'R$ 10 mil'], ['Botafogo', 35, 12, 'R$ 40 mil'], ['Juventus', 32, 10, 'R$ 35 mil'], ['São Paulo', 18, 3, 'não informada']];

  /* ---------- montagem ---------- */
  $('#docs').innerHTML = DOCS.map((t, i) => `<figure class="doc" data-src="/portfolio/docs/d${String(i + 11).padStart(2, '0')}.webp" data-t="${t}">
    <img src="/portfolio/docs/d${String(i + 11).padStart(2, '0')}.webp" alt="${t}" loading="lazy"><p><i>${String(i + 1).padStart(2, '0')}</i>${t}</p></figure>`).join('');
  const max = BM[0][1];
  $('#bmBars').innerHTML = BM.map(([n, u], i) => `<div class="bmr${i === 0 ? ' top' : ''}" data-i="${i}"><span>${n}</span><i style="--w:${u / max * 100}%;transition-delay:${i * 45}ms"></i><em>${u}</em></div>`).join('');
  function bmSel(i) {
    $$('.bmr').forEach((r, k) => r.classList.toggle('sel', k === i));
    const [n, u, e, t] = BM[i];
    $('#bmTip b').textContent = `${n}: ${u} unidades`;
    $('#bmTip span').textContent = (e ? `Presente em ${e} estados · ` : '') + `taxa de licenciamento ${t}`;
  }
  $$('.bmr').forEach(r => r.addEventListener('click', () => bmSel(+r.dataset.i)));
  bmSel(0);

  /* ---------- revelar ao rolar + contadores ---------- */
  function count(el) {
    const to = +el.dataset.n, t0 = performance.now() + 200;
    const tick = now => { const q = Math.max(0, Math.min(1, (now - t0) / 1400)), e = 1 - Math.pow(1 - q, 4); el.textContent = fmt(Math.round(to * e)); if (q < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-n]', e.target).forEach(count);
    if (e.target.dataset.n) count(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  $$('.r').forEach(el => io.observe(el));
  const vio = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .3 });
  $$('video').forEach(v => vio.observe(v));

  /* ---------- campo: linhas desenham e a bola percorre conforme a rolagem ---------- */
  const lines = $$('#pitch .lines > *'), ball = $('#ballDot');
  lines.forEach(l => { const L = l.getTotalLength ? l.getTotalLength() : 1000; l.style.strokeDasharray = L; l.style.strokeDashoffset = L; l.dataset.l = L; });
  const path = [[340, 980], [200, 820], [470, 690], [340, 525], [180, 380], [500, 260], [340, 130], [340, 60]];
  let raf = 0;
  function onScroll() {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    document.body.classList.toggle('scrolled', scrollY > innerHeight * .5);
    $('#bar').style.width = p * 100 + '%';
    lines.forEach((l, i) => { const k = Math.max(0, Math.min(1, p * 2.2 - i * .08)); l.style.strokeDashoffset = l.dataset.l * (1 - k); });
    const t = p * (path.length - 1), i = Math.min(path.length - 2, Math.floor(t)), f = t - i;
    ball.setAttribute('cx', path[i][0] + (path[i + 1][0] - path[i][0]) * f);
    ball.setAttribute('cy', path[i][1] + (path[i + 1][1] - path[i][1]) * f);
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();

  /* ---------- demo do relatório: toque em Tênis, mês passado, gerar PDF ---------- */
  const phone = $('#phone'), tap = $('#tap'), app = $('#appMock'), pdf = $('#pages'), strip = $('#strip');
  let demoOn = false;
  async function tapOn(el) {
    const pr = phone.getBoundingClientRect(), r = el.getBoundingClientRect();
    tap.style.left = (r.left - pr.left + r.width / 2) + 'px'; tap.style.top = (r.top - pr.top + r.height / 2) + 'px';
    tap.classList.add('on'); await wait(650); tap.classList.add('click'); await wait(180); tap.classList.remove('click');
  }
  const stepCur = n => $$('.steps li').forEach(li => li.classList.toggle('cur', +li.dataset.s === n));
  async function demo() {
    if (demoOn) return; demoOn = true;
    while (true) {
      app.style.opacity = 1; pdf.classList.remove('on'); strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
      $$('.chip[data-t]', app).forEach(c => c.classList.remove('on')); $('.app-load', app).classList.remove('on'); $('.app-load', app).style.setProperty('--p', '0%');
      stepCur(0); await wait(900);
      stepCur(1); await tapOn($('.chip[data-t="1"]', app)); $('.chip[data-t="1"]', app).classList.add('on'); await wait(600);
      stepCur(2); await tapOn($('.chip[data-t="2"]', app)); $('.chip[data-t="2"]', app).classList.add('on'); await wait(600);
      stepCur(3); const b = $('.app-btn', app); await tapOn(b); b.classList.add('press'); await wait(200); b.classList.remove('press');
      tap.classList.remove('on'); const ld = $('.app-load', app); ld.classList.add('on'); await wait(50); ld.style.setProperty('--p', '100%'); await wait(1300);
      app.style.opacity = 0;
      pdf.classList.add('on'); await wait(1600);
      const dist = strip.scrollHeight - pdf.clientHeight + 40;
      strip.style.transition = 'transform 6s cubic-bezier(.45,0,.4,1)'; strip.style.transform = `translateY(${-Math.max(0, dist)}px)`;
      await wait(7600);
    }
  }
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) demo(); }), { threshold: .4 }).observe(phone);

  /* ---------- visualizador de páginas ---------- */
  const viewer = $('#viewer');
  function open(src, t) { $('img', viewer).src = src; $('p', viewer).textContent = t || ''; viewer.classList.add('on'); }
  document.addEventListener('click', e => {
    const d = e.target.closest('.doc'); if (d) return open(d.dataset.src, d.dataset.t);
    const img = e.target.closest('.desk .p:not(.bg), .bm-pages img'); if (img) return open(img.src, img.alt);
    if (e.target.closest('#viewer')) viewer.classList.remove('on');
  });
})();
