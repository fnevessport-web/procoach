/* Encerramento 2026 · Procopio × Beyond
   Palco 1920x1080 escalado na janela (computador/tablet) ou rolagem vertical (celular em pé).
   Números conferidos no ProCoach em 03/12/2026, revisados em 08/12/2026. */
(function () {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const html = document.documentElement
  const MOB = html.classList.contains('mob')
  const STATIC = html.classList.contains('static')

  // ---------------- DADOS ----------------
  // Alunos matriculados distintos com aula no mês (Procopio no Beyond, cadastros duplicados unificados).
  const MESES = ['Jul', 'Ago', 'Set', 'Out', 'Nov']
  const TENIS = [171, 266, 272, 279, 285]
  const OUTRAS = [5, 15, 18, 17, 13]
  const CHUVA = [1, 21, 243, 143, 132]

  // Mapa de calor: turmas de tênis com aluno em nov/dez. Linhas = horário (6h a 21h), colunas = Seg a Sáb.
  const HORAS = ['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21']
  const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const PCT = [[100, 100, 100, 100, 33, null], [78, 100, 78, 100, 78, 22], [78, 80, 78, 80, 100, 100], [67, 80, 67, 100, 100, 100], [83, 12, 83, 22, 50, 100], [0, 80, 40, 80, 20, 50], [80, 50, 80, 0, 50, 45], [0, 0, 50, 0, 60, 80], [50, 0, 50, 0, 100, 67], [57, 57, 50, 50, 100, 71], [71, 53, 71, 62, 62, 80], [61, 82, 61, 82, 32, 25], [56, 92, 56, 100, 83, 80], [89, 67, 89, 75, 83, null], [67, 89, 67, 78, 45, null], [67, 56, 62, 100, 8, null]]
  const ALUNOS = [[6, 2, 6, 2, 2, 0], [7, 5, 7, 5, 7, 2], [7, 4, 7, 4, 6, 6], [6, 4, 6, 5, 6, 6], [5, 1, 5, 2, 7, 15], [0, 4, 2, 4, 1, 4], [4, 1, 4, 0, 1, 5], [0, 0, 1, 0, 3, 4], [1, 0, 1, 0, 2, 6], [8, 8, 7, 7, 5, 5], [5, 8, 5, 5, 8, 4], [11, 9, 11, 9, 7, 3], [5, 11, 5, 12, 5, 4], [8, 8, 8, 6, 5, 0], [6, 8, 6, 7, 5, 0], [6, 5, 5, 5, 1, 0]]

  // Avaliação técnica de exemplo (fictícia)
  const AVAL = [['Forehand', 8.2], ['Backhand', 7.1], ['Saque', 6.4], ['Voleio', 7.0], ['Tática', 7.8], ['Físico', 7.9]]

  // ---------------- CONSTRUÇÃO ----------------
  const NS = 'http://www.w3.org/2000/svg'
  const svgEl = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e }

  function montarHeat() {
    const el = $('#heat'); if (!el) return
    let h = ''
    if (!MOB) {
      // colunas = horários, linhas = dias
      h += '<span></span>' + HORAS.map(x => `<span class="hh">${+x}h</span>`).join('')
      DIAS.forEach((d, j) => {
        h += `<span class="hd">${d}</span>`
        HORAS.forEach((_, i) => h += celula(i, j))
      })
    } else {
      h += '<span></span>' + DIAS.map(d => `<span class="hh">${d}</span>`).join('')
      HORAS.forEach((x, i) => {
        h += `<span class="hd">${+x}h</span>`
        DIAS.forEach((_, j) => h += celula(i, j))
      })
    }
    el.innerHTML = h
  }
  function celula(i, j) {
    const p = PCT[i][j], n = ALUNOS[i][j]
    if (p == null) return '<span class="c vz">·<small>sem turma</small></span>'
    const al = `<small>${n} aluno${n === 1 ? '' : 's'}</small>`
    if (p >= 100) return `<span class="c cheio">${p}%${al}</span>`
    if (p >= 80) return `<span class="c forte">${p}%${al}</span>`
    if (p >= 60) return `<span class="c boa">${p}%${al}</span>`
    return `<span class="c">${p}%${al}</span>`
  }

  function montarEvo() {
    const el = $('#evo'); if (!el) return
    const W = MOB ? 360 : 960, H = MOB ? 320 : 740
    const pl = MOB ? 4 : 20, pr = MOB ? 4 : 20, pt = MOB ? 34 : 70, pb = MOB ? 70 : 140
    const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' }, el)
    const max = 320, n = MESES.length, slot = (W - pl - pr) / n, bw = slot * (MOB ? 0.58 : 0.5)
    const base = H - pb
    const y = v => base - (v / max) * (base - pt)
    const defs = svgEl('defs', {}, s)
    const gr = svgEl('linearGradient', { id: 'gT', x1: 0, y1: 0, x2: 0, y2: 1 }, defs)
    svgEl('stop', { offset: '0%', 'stop-color': '#D2714A' }, gr); svgEl('stop', { offset: '55%', 'stop-color': '#B9572F' }, gr); svgEl('stop', { offset: '100%', 'stop-color': '#6E2E18' }, gr)
    ;[100, 200, 300].forEach(v => {
      svgEl('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), stroke: 'rgba(240,234,216,.1)', 'stroke-dasharray': '2 6' }, s)
      if (!MOB) svgEl('text', { x: W - pr, y: y(v) - 8, 'text-anchor': 'end', fill: '#7E8C82', 'font-size': 13 }, s).textContent = v
    })
    svgEl('line', { x1: pl, x2: W - pr, y1: base, y2: base, stroke: 'rgba(240,234,216,.25)' }, s)
    const topos = []
    MESES.forEach((m, i) => {
      const cx = pl + slot * i + slot / 2, x = cx - bw / 2
      const g = svgEl('g', { class: 'barra' }, s)
      const yt = y(TENIS[i]), yo = y(TENIS[i] + OUTRAS[i])
      svgEl('rect', { x, y: yt, width: bw, height: base - yt, fill: 'url(#gT)' }, g)
      svgEl('rect', { x, y: yo, width: bw, height: Math.max(yt - yo, 3), fill: '#C2D461' }, g)
      topos.push([cx, yo])
      const tot = TENIS[i] + OUTRAS[i]
      svgEl('text', { x: cx, y: yo - (MOB ? 10 : 18), 'text-anchor': 'middle', fill: '#F0EAD8', 'font-size': MOB ? 22 : 54, 'font-family': 'Instrument Serif, serif' }, s).textContent = tot
      svgEl('text', { x: cx, y: base + (MOB ? 22 : 38), 'text-anchor': 'middle', fill: '#B4BFB6', 'font-size': MOB ? 11 : 18, 'letter-spacing': 3, 'font-family': 'Lexend Exa, sans-serif' }, s).textContent = m.toUpperCase()
      // chuva do mês: círculo em vinho proporcional ao número de aulas canceladas
      const r = Math.max(3, Math.sqrt(CHUVA[i]) * (MOB ? 0.9 : 1.6))
      const cy = base + (MOB ? 48 : 90), ox = MOB ? 10 : 22
      svgEl('circle', { cx: cx - ox, cy, r, fill: 'rgba(240,234,216,.05)', stroke: '#B4BFB6', 'stroke-width': MOB ? 1.2 : 2, 'stroke-dasharray': '3 3' }, s)
      svgEl('text', { x: cx - ox + r + (MOB ? 4 : 10), y: cy + (MOB ? 4 : 6), fill: '#B4BFB6', 'font-size': MOB ? 11 : 17 }, s).textContent = CHUVA[i] + (MOB ? '' : ' chuva')
    })
  }

  function montarRadar() {
    const s = $('#radar'); if (!s) return
    const cx = 160, cy = 150, R = 110, n = AVAL.length
    const pt = (i, r) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] }
    ;[0.25, 0.5, 0.75, 1].forEach(k => svgEl('polygon', { points: AVAL.map((_, i) => pt(i, R * k).join(',')).join(' '), fill: 'none', stroke: 'rgba(28,21,18,.12)' }, s))
    AVAL.forEach(([nome], i) => {
      const [x, y] = pt(i, R); svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: 'rgba(28,21,18,.1)' }, s)
      const [tx, ty] = pt(i, R + 22); const t = svgEl('text', { x: tx, y: ty + 4, 'text-anchor': 'middle' }, s); t.textContent = nome
    })
    const poly = svgEl('polygon', { points: AVAL.map((_, i) => pt(i, 0).join(',')).join(' '), fill: 'rgba(193,101,47,.22)', stroke: '#C1652F', 'stroke-width': 2.5, 'stroke-linejoin': 'round', id: 'radar-p' }, s)
    poly.dataset.alvo = AVAL.map(([, v], i) => pt(i, R * v / 10).join(',')).join(' ')
    $('#avc-lista').innerHTML = AVAL.map(([n, v]) => `<div class="al"><span>${n}</span><i style="--v:${v * 10}%"></i><b>${String(v).replace('.', ',')}</b></div>`).join('')
  }

  montarHeat(); montarEvo(); montarRadar()

  // ---------------- ANIMAÇÕES DE ENTRADA ----------------
  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0)
    let s = dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('pt-BR')
    return (el.dataset.pre || '') + s + (el.dataset.suf || '')
  }
  function contar(sl) {
    $$('[data-count]', sl).forEach(el => {
      const alvo = +el.dataset.count, o = { v: 0 }
      if (STATIC) { el.textContent = fmt(alvo, el); return }
      gsap.to(o, { v: alvo, duration: 1.8, delay: 0.35, ease: 'power3.out', onUpdate: () => el.textContent = fmt(o.v, el) })
    })
  }
  function especiais(sl) {
    const d = STATIC ? 0 : 1
    const tl = $('.tl-linha i', sl)
    if (tl && !MOB) gsap.fromTo(tl, { scaleX: 0 }, { scaleX: 1, duration: 1.8 * d, delay: 0.3 * d, ease: 'power2.inOut' })
    $$('.barra', sl).forEach((g, i) => gsap.fromTo(g, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.9 * d, delay: (0.3 + i * 0.09) * d, ease: 'power3.out' }))
    const ln = $('.linha', sl); if (ln) gsap.to(ln, { strokeDashoffset: 0, duration: 1.6 * d, delay: 0.9 * d, ease: 'power2.inOut' })
    $$('.pto', sl).forEach((g, i) => gsap.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.4 * d, delay: (1 + i * 0.18) * d }))
    const cells = $$('.heat .c', sl)
    if (cells.length) gsap.fromTo(cells, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5 * d, ease: 'back.out(1.6)', stagger: { each: 0.006 * d, from: 'start' }, delay: 0.3 * d })
    const arco = $('#nps-arco', sl); if (arco) gsap.to(arco, { strokeDashoffset: 252 - 252 * (143 / 200), duration: 1.8 * d, delay: 0.4 * d, ease: 'power3.out' })
    $$('.br i, .al i', sl).forEach((el, i) => setTimeout(() => el.style.setProperty('--s', 1), STATIC ? 0 : 400 + i * 90))
    const rp = $('#radar-p', sl); if (rp) gsap.to(rp, { attr: { points: rp.dataset.alvo }, duration: 1.4 * d, delay: 0.5 * d, ease: 'elastic.out(1, .7)' })
    const pe = $$('.p-sai i', sl); if (pe.length) gsap.fromTo(pe, { opacity: 1 }, { opacity: 0.25, duration: 0.6 * d, stagger: 0.1 * d, delay: 0.8 * d })
    const pn = $$('.p-entra i', sl); if (pn.length) gsap.fromTo(pn, { scale: 0 }, { scale: 1, duration: 0.6 * d, stagger: 0.12 * d, delay: 1.5 * d, ease: 'back.out(2)' })
    const nms = $$('[data-nm]', sl)
    if (nms.length) {
      if (STATIC) gsap.set(nms, { opacity: 1, y: 0 })
      else gsap.fromTo(nms, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.35, delay: 0.6 })
    }
    const cb = $('#cartao-barra', sl); if (cb) setTimeout(() => cb.style.width = '83%', STATIC ? 0 : 500)
  }
  function entrar(sl) {
    const els = $$('[data-a]', sl)
    if (STATIC) gsap.set(els, { opacity: 1, y: 0, filter: 'none' })
    else gsap.fromTo(els, { opacity: 0, y: 36, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.15, clearProps: 'filter' })
    contar(sl); especiais(sl)
    $$('video[data-auto]', sl).forEach(v => { v.preload = 'auto'; v.play().catch(() => {}) })
  }
  function sair(sl) { $$('video', sl).forEach(v => v.pause()) }

  // ---------------- NAVEGAÇÃO ----------------
  const slides = $$('.sl'), N = slides.length
  const pad2 = n => String(n).padStart(2, '0')
  let atual = -1, ocupado = false, fila = 0

  function escalar() { html.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)) }
  addEventListener('resize', escalar); escalar()

  function rotulo(i) {
    $('#ch-cap').textContent = slides[i].dataset.cap || ''
    $('#ch-n').textContent = pad2(i + 1) + ' / ' + pad2(N)
    $('#prog').style.width = ((i + 1) / N * 100) + '%'
    html.classList.toggle('claro', !slides[i].classList.contains('esc'))
  }

  function ir(i, instant) {
    i = Math.max(0, Math.min(N - 1, i))
    if (i === atual) return
    if (ocupado) { fila = i - atual; return }
    const de = slides[atual], para = slides[i], frente = i > atual
    const capitulo = de && (de.dataset.cap || '').slice(0, 2) !== (para.dataset.cap || '').slice(0, 2)
    atual = i; rotulo(i)
    history.replaceState(null, '', '#' + (i + 1))
    if (!de || instant || STATIC) {
      slides.forEach(s => s.classList.remove('ativo', 'saindo'))
      para.classList.add('ativo'); gsap.set(para, { opacity: 1, clipPath: 'none' }); entrar(para); return
    }
    ocupado = true
    const fim = () => { ocupado = false; if (fila) { const f = fila; fila = 0; ir(atual + Math.sign(f)) } }
    sair(de)
    if (capitulo) {
      // troca de capítulo: cortina de saibro com o símbolo
      const w = $('#wipe')
      gsap.timeline({ onComplete: fim })
        .set(w, { clipPath: frente ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' })
        .to(w, { clipPath: 'inset(0 0% 0 0%)', duration: 0.55, ease: 'power3.inOut' })
        .fromTo('#wipe img', { scale: 0.6, rotate: -90, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, '-=0.2')
        .add(() => { de.classList.remove('ativo'); para.classList.add('ativo'); gsap.set(para, { opacity: 1, clipPath: 'none' }); entrar(para) })
        .to(w, { clipPath: frente ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', duration: 0.6, ease: 'power3.inOut' }, '+=0.12')
    } else {
      de.classList.remove('ativo'); de.classList.add('saindo')
      para.classList.add('ativo')
      gsap.timeline({ onComplete: () => { de.classList.remove('saindo'); gsap.set(de, { clearProps: 'all' }); fim() } })
        .fromTo(para, { clipPath: frente ? 'circle(0% at 85% 50%)' : 'circle(0% at 15% 50%)' }, { clipPath: frente ? 'circle(150% at 85% 50%)' : 'circle(150% at 15% 50%)', duration: 0.9, ease: 'power3.inOut' }, 0)
        .to(de, { opacity: 0.4, scale: 0.97, duration: 0.9, ease: 'power3.inOut' }, 0)
        .add(() => entrar(para), 0.25)
    }
  }

  if (MOB) {
    // celular: rolagem; cada tela anima uma vez quando aparece
    const io = new IntersectionObserver(es => es.forEach(e => {
      const sl = e.target
      if (e.isIntersecting) {
        if (!sl.dataset.visto) { sl.dataset.visto = 1; entrar(sl) }
        else $$('video[data-auto]', sl).forEach(v => v.play().catch(() => {}))
        const i = slides.indexOf(sl); rotulo(i)
      } else sair(sl)
    }), { threshold: 0.25 })
    slides.forEach(s => { gsap.set($$('[data-a], [data-nm]', s), { opacity: 0 }); io.observe(s) })
    rotulo(0)
  } else {
    slides.forEach(s => gsap.set($$('[data-a], [data-nm]', s), { opacity: 0 }))
    $('#prox').addEventListener('click', () => ir(atual + 1))
    $('#ant').addEventListener('click', () => ir(atual - 1))
    addEventListener('keydown', e => {
      if ($('#gate') && !STATIC) return
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); ir(atual + 1) }
      if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); ir(atual - 1) }
      if (e.key === 'Home') ir(0)
      if (e.key === 'End') ir(N - 1)
      if (e.key === 'f' || e.key === 'F') telaCheia()
    })
    // toque: deslizar para os lados
    let tx = null, ty = null
    addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true })
    addEventListener('touchend', e => {
      if (tx == null) return
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) ir(atual + (dx < 0 ? 1 : -1))
      tx = null
    })
    // clique na metade direita/esquerda da tela avança/volta
    $('#deck').addEventListener('click', e => {
      if (e.target.closest('video, a, button')) return
      ir(atual + (e.clientX > innerWidth * 0.35 ? 1 : -1))
    })
    const ini = Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1)
    ir(ini, true)
    addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n) ir(n - 1, true) })
  }

  // ---------------- TELA CHEIA E ENTRADA ----------------
  function telaCheia() {
    const d = document, el = d.documentElement
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d)
    else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el)
  }
  $('#cheia').addEventListener('click', telaCheia)
  function abrir(cheia) {
    if (cheia) telaCheia()
    const g = $('#gate'); g.classList.add('sai')
    gsap.to(g, { opacity: 0, duration: 0.8, ease: 'power2.inOut', onComplete: () => g.remove() })
    if (!MOB) { const s = slides[atual]; entrar(s) }
  }
  if (STATIC) $('#gate').remove()
  else {
    $('#entrar').addEventListener('click', () => abrir(false))
    $('#entrar-cheia').addEventListener('click', () => abrir(true))
    if (MOB) $('#entrar-cheia').style.display = 'none'
  }
})()
