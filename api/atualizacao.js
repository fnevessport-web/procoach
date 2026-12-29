// Questionário de atualização dos professores (/atualizacao/:token) com prévia própria de link
// (Open Graph). Mesmo esquema do api/apresentacao.js: WhatsApp não roda JavaScript, lê só o HTML
// inicial; devolve o index.html do app trocando título, descrição e imagem. Rota no vercel.json.
const TITULO = 'Atualização de cadastro 2027 · Procopio'
const DESCRICAO = 'Professores: pedido de uniforme, agenda de janeiro e dados para o contrato. Leva poucos minutos.'

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const base = `https://${host}`
  const resp = await fetch(`${base}/index.html`)
  let html = await resp.text()

  // tira as etiquetas de prévia genéricas do app e põe as do questionário
  html = html
    .replace(/<meta\s+(property|name)="(og|twitter):[^"]*"[^>]*>\s*/g, '')
    .replace(/<meta\s+name="description"[^>]*>/, `<meta name="description" content="${DESCRICAO}" />`)
    .replace(/<title>[^<]*<\/title>/, `<title>${TITULO}</title>`)
  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Procopio'],
    ['property', 'og:title', TITULO],
    ['property', 'og:description', DESCRICAO],
    ['property', 'og:image', `${base}/images/macro.jpg`],
    ['property', 'og:locale', 'pt_BR'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', TITULO],
    ['name', 'twitter:description', DESCRICAO],
    ['name', 'twitter:image', `${base}/images/macro.jpg`],
  ].map(([a, k, v]) => `    <meta ${a}="${k}" content="${v}" />`).join('\n')
  html = html.replace('</head>', `${tags}\n  </head>`)

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600')
  res.status(200).send(html)
}
