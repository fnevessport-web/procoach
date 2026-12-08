import { useState } from 'react'
import { Copy, Check, ExternalLink } from 'lucide-react'
import { GRUPOS_LINKS } from '../../constants/linksPessoais'

// Aba "Links": atalhos organizados por título para os links extras (apresentações, portfólio,
// páginas públicas). Contexto Claro (ferramenta de operação, não dashboard).

function urlCompleta(url) {
  return url.startsWith('/') ? window.location.origin + url : url
}

function LinhaLink({ link }) {
  const [copiado, setCopiado] = useState(false)
  const completa = urlCompleta(link.url)

  function copiar() {
    navigator.clipboard.writeText(completa)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 1500)
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap',
      padding: '14px 16px', borderTop: '1px solid var(--color-border-light-subtle)',
    }}>
      <div style={{ flex: '1 1 260px', minWidth: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-light-primary)' }}>
          {link.titulo}
          {link.data && <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: 500, color: 'var(--color-text-light-muted)' }}>{link.data}</span>}
        </div>
        {link.descricao && <div style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)', marginTop: '2px' }}>{link.descricao}</div>}
        <div style={{ fontSize: '11px', color: 'var(--color-text-light-muted)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{completa}</div>
      </div>
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        <button onClick={copiar} style={{
          display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 12px', borderRadius: '9px', cursor: 'pointer',
          border: '1px solid var(--color-border-light)', backgroundColor: 'var(--color-surface-light-overlay)',
          color: copiado ? 'var(--color-state-success)' : 'var(--color-text-light-secondary)', fontSize: '12px', fontWeight: 600,
        }}>
          {copiado ? <Check size={13} /> : <Copy size={13} />} {copiado ? 'Copiado' : 'Copiar'}
        </button>
        <a href={completa} target="_blank" rel="noreferrer" style={{
          display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 12px', borderRadius: '9px',
          backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)',
          fontSize: '12px', fontWeight: 700, textDecoration: 'none',
        }}>
          <ExternalLink size={13} /> Abrir
        </a>
      </div>
    </div>
  )
}

export function LinksPage() {
  return (
    <div className="fade-in" style={{ maxWidth: '960px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--color-text-light-primary)', margin: '0 0 4px' }}>
        Links
      </h1>
      <p style={{ fontSize: '13px', color: 'var(--color-text-light-secondary)', margin: '0 0 20px' }}>
        Apresentações e páginas extras, organizadas por título. Só você vê esta aba.
      </p>
      {GRUPOS_LINKS.map(grupo => (
        <section key={grupo.titulo} style={{
          backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)',
          borderRadius: '14px', marginBottom: '16px', overflow: 'hidden',
        }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text-light-primary)', margin: 0, padding: '14px 16px' }}>
            {grupo.titulo}
          </h2>
          {grupo.links.map(link => <LinhaLink key={link.url} link={link} />)}
        </section>
      ))}
    </div>
  )
}
