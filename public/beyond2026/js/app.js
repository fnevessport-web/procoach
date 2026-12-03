/* Encerramento 2026 · Procopio × Beyond
   Palco 1920x1080 escalado na janela (computador/tablet) ou rolagem vertical (celular em pé).
   Números conferidos no ProCoach em 03/12/2026. */
(function () {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const html = document.documentElement
  const MOB = html.classList.contains('mob')
  const STATIC = html.classList.contains('static')

  // ---------------- DADOS ----------------
  // Alunos com aula no mês (tênis e demais modalidades Procopio) e inscrições = vagas semanais ocupadas.
  const MESES = ['Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez*']
  const TENIS = [187, 224, 278, 281, 289, 292, 284]
  const OUTRAS = [0, 7, 21, 27, 32, 29, 27]
  const INSCR = [300, 443, 499, 473, 509, 505, 485]

  // Mapa de calor: turmas de tênis com aluno em nov/dez. Linhas = horário (6h a 21h), colunas = Seg a Sáb.
  const HORAS = ['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21']
  const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const PCT = [[100, 100, 100, 100, 100, null], [78, 100, 78, 100, 78, 40], [85, 80, 78, 80, 100, 100], [67, 80, 67, 100, 100, 100], [100, 25, 100, 40, 50, 100], [null, 100, 100, 100, 100, 50], [100, 100, 100, null, 100, 100], [null, null, 100, null, 60, 80], [100, null, 100, null, 100, 67], [57, 57, 50, 50, 100, 71], [71, 53, 71, 71, 62, 80], [61, 82, 61, 82, 50, 50], [56, 92, 56, 100, 83, 80], [89, 67, 89, 75, 100, null], [67, 85, 67, 78, 50, null], [75, 100, 62, 100, 12, null]]
  const ALUNOS = [[6, 2, 6, 2, 2, 0], [7, 5, 7, 5, 7, 2], [11, 4, 7, 4, 6, 6], [6, 4, 6, 5, 6, 6], [5, 1, 5, 2, 7, 15], [0, 4, 2, 4, 1, 4], [4, 1, 4, 0, 1, 5], [0, 0, 1, 0, 3, 4], [1, 0, 1, 0, 2, 6], [8, 8, 7, 7, 5, 5], [5, 8, 5, 5, 8, 4], [11, 9, 11, 9, 7, 3], [5, 11, 5, 12, 5, 4], [8, 8, 8, 6, 5, 0], [6, 11, 6, 7, 5, 0], [6, 5, 5, 5, 1, 0]]

  // Avaliação técnica de exemplo (fictícia)
  const AVAL = [['Forehand', 8.2], ['Backhand', 7.1], ['Saque', 6.4], ['Voleio', 7.0], ['Tática', 7.8], ['Físico', 7.9]]

  // ---------------- CONSTRUÇÃO ----------------
  const NS = 'http://www.w3.org/2000/svg'
  const svgEl = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e }

  function corCalor(p) {
    // escuro → saibro → saibro claro → amarelo da bola
    const stops = [[0, [43, 33, 27]], [35, [106, 53, 32]], [65, [185, 87, 47]], [85, [227, 155, 114]], [100, [220, 224, 106]]]
    let a = stops[0], b = stops[stops.length - 1]
    for (let i = 0; i < stops.length - 1; i++) if (p >= stops[i][0] && p <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break }
    const t = (p - a[0]) / ((b[0] - a[0]) || 1)
    return `rgb(${a[1].map((v, i) => Math.round(v + (b[1][i] - v) * t)).join(',')})`
  }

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
    if (p == null) return '<span class="c vz"></span>'
    const esc = p >= 80 ? ' esc' : ''
    return `<span class="c${esc}" style="background:${corCalor(p)}">${p}%<small>${n} aluno${n === 1 ? '' : 's'}</small></span>`
  }

  function montarEvo() {
    const el = $('#evo'); if (!el) return
    const W = MOB ? 360 : 1660, H = MOB ? 300 : 560, pl = MOB ? 6 : 10, pb = 40, pt = 40
    const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' }, el)
    const max = 560, n = MESES.length, slot = (W - pl * 2) / n, bw = slot * (MOB ? 0.56 : 0.42)
    const y = v => H - pb - (v / max) * (H - pb - pt)
    // grade
    ;[100, 200, 300, 400, 500].forEach(v => {
      svgEl('line', { x1: 0, x2: W, y1: y(v), y2: y(v), stroke: 'rgba(243,236,224,.07)', 'stroke-width': 1 }, s)
      if (!MOB) svgEl('text', { x: W, y: y(v) - 6, 'text-anchor': 'end', fill: '#8D8074', 'font-size': 13 }, s).textContent = v
    })
    const pad = svgEl('pattern', { id: 'hach', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, svgEl('defs', {}, s))
    svgEl('rect', { width: 8, height: 8, fill: '#B9572F' }, pad); svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: 'rgba(21,16,13,.5)', 'stroke-width': 4 }, pad)
    const pts = []
    MESES.forEach((m, i) => {
      const cx = pl + slot * i + slot / 2, x = cx - bw / 2
      const g = svgEl('g', { class: 'barra' }, s)
      const yt = y(TENIS[i]), yo = y(TENIS[i] + OUTRAS[i])
      svgEl('rect', { x, y: yt, width: bw, height: H - pb - yt, rx: 4, fill: i === n - 1 ? 'url(#hach)' : '#B9572F' }, g)
      if (OUTRAS[i]) svgEl('rect', { x, y: yo, width: bw, height: yt - yo, rx: 3, fill: '#E39B72' }, g)
      const tot = TENIS[i] + OUTRAS[i]
      svgEl('text', { x: cx, y: yo - 12, 'text-anchor': 'middle', fill: '#F3ECE0', 'font-size': MOB ? 13 : 26, 'font-weight': 500 }, g).textContent = tot
      svgEl('text', { x: cx, y: H - pb + (MOB ? 20 : 30), 'text-anchor': 'middle', fill: i === n - 1 ? '#DCE06A' : '#C2B5A6', 'font-size': MOB ? 12 : 19, 'letter-spacing': 1 }, s).textContent = m
      pts.push([cx, y(INSCR[i])])
    })
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ')
    const linha = svgEl('path', { d, fill: 'none', stroke: '#DCE06A', 'stroke-width': MOB ? 2 : 3, 'stroke-linejoin': 'round', class: 'linha' }, s)
    pts.forEach((p, i) => {
      const g = svgEl('g', { class: 'pto' }, s)
      svgEl('circle', { cx: p[0], cy: p[1], r: MOB ? 3.5 : 7, fill: '#15100D', stroke: '#DCE06A', 'stroke-width': MOB ? 2 : 3 }, g)
      if (!MOB) svgEl('text', { x: p[0] + 14, y: p[1] - 12, fill: '#DCE06A', 'font-size': 17 }, g).textContent = INSCR[i]
    })
    const L = linha.getTotalLength ? linha.getTotalLength() : 2000
    linha.style.strokeDasharray = L; linha.style.strokeDashoffset = L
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
    const poly = svgEl('polygon', { points: AVAL.map((_, i) => pt(i, 0).join(',')).join(' '), fill: 'rgba(185,87,47,.28)', stroke: '#B9572F', 'stroke-width': 2.5, 'stroke-linejoin': 'round', id: 'radar-p' }, s)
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
    if (sl.classList.contains('sl-nome')) {
      const v = $('#nome-velho'), n = $('#nome-novo')
      if (STATIC) { gsap.set(v, { opacity: 0 }); gsap.set(n, { opacity: 1 }); return }
      gsap.timeline({ delay: 0.5 })
        .fromTo(v, { opacity: 0, y: 30, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9 })
        .to(v, { opacity: 0, letterSpacing: '.2em', filter: 'blur(14px)', duration: 0.9, ease: 'power2.in' }, '+=1.1')
        .fromTo(n, { opacity: 0, scale: 0.9, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power3.out' }, '-=0.2')
    }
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
    slides.forEach(s => { gsap.set($$('[data-a]', s), { opacity: 0 }); io.observe(s) })
    rotulo(0)
  } else {
    slides.forEach(s => gsap.set($$('[data-a]', s), { opacity: 0 }))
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
