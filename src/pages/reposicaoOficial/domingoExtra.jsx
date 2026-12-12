import { CalendarCheck, CloudRain, Sparkles, User, X } from 'lucide-react'
import { Botao } from '../reposicao/ui'
import { corNivel } from './regras'
import { DOMINGO_EXTRA, reais } from './domingoExtraDados'

// Grade extra de domingo (reposição concentrada num domingo, 2 quadras, 1 professor por quadra).
// Este arquivo é a vitrine do link: popup de aviso na entrada, faixa fixa pra reabrir e a grade
// completa com foto do professor. As vagas de verdade continuam vindo do banco (turmas com
// eh_turma_reposicao = "Aula extra"); aqui é só a apresentação. Depois do domingo, o popup some
// sozinho (comparação com DOMINGO_EXTRA.data).

export function FotoProf({ url, size = 40, borda }) {
  const base = { width: size, height: size, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box', border: borda ? `2px solid ${borda}` : 'none' }
  if (url) return <img src={url} alt="" style={{ ...base, objectFit: 'cover' }} />
  return (
    <span style={{ ...base, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-brand-verde-court)', color: 'var(--color-text-dark-secondary)' }}>
      <User size={size * 0.55} />
    </span>
  )
}

const corDe = aula => corNivel(aula.startsWith('Kids') ? (aula.includes('Competitivo') ? 'Kids Competitivo' : 'Kids') : aula)

// Grade completa do domingo: cabeçalho com a foto e o nome do professor de cada quadra e uma
// linha por horário, cada aula com a faixa lateral na cor do nível (mesma regra da grade).
export function GradeDomingoCompleta() {
  const { quadras, horarios } = DOMINGO_EXTRA
  const colunas = `40px repeat(${quadras.length}, 1fr)`
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: colunas, gap: '6px', marginBottom: '6px' }}>
        <span />
        {quadras.map(q => (
          <div key={q.nome} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', borderRadius: '12px',
            backgroundColor: 'var(--color-brand-verde-court)', color: 'var(--color-text-dark-primary)', minWidth: 0,
          }}>
            <FotoProf url={q.foto} size={34} borda="var(--color-brand-lima)" />
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-brand-lima)' }}>{q.nome}</span>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, lineHeight: 1.2 }}>Prof. {q.professor}</span>
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {horarios.map(([h, ...aulas]) => (
          <div key={h} style={{ display: 'grid', gridTemplateColumns: colunas, gap: '6px', alignItems: 'stretch' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '2px' }}>{h}</span>
            {aulas.map((a, i) => (
              <span key={i} style={{
                position: 'relative', overflow: 'hidden', padding: '8px 8px 8px 13px', borderRadius: '9px', fontSize: '12px', fontWeight: 700, lineHeight: 1.25,
                backgroundColor: `color-mix(in srgb, ${corDe(a)} 12%, var(--color-surface-light-overlay))`, color: 'var(--color-text-light-primary)',
              }}>
                <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', backgroundColor: corDe(a) }} />
                {a}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function AvisoChuvaDomingo({ style }) {
  return (
    <div style={{
      display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '12px 14px', borderRadius: '12px', fontSize: '13px', lineHeight: 1.6,
      backgroundColor: 'color-mix(in srgb, var(--color-state-info) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-state-info) 35%, transparent)',
      color: 'var(--color-text-light-primary)', ...style,
    }}>
      <CloudRain size={17} style={{ color: 'var(--color-state-info)', flexShrink: 0, marginTop: '2px' }} />
      <div><strong>Se chover, as aulas serão canceladas.</strong> A reposição volta automaticamente para o seu saldo, para você agendar em outro dia, e a aula avulsa não é cobrada.</div>
    </div>
  )
}

// Popup da entrada do link. Abre uma vez por sessão; a faixa abaixo reabre.
export function PopupDomingoExtra({ onFechar }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px',
      backgroundColor: 'color-mix(in srgb, var(--color-brand-verde-court) 65%, transparent)' }} onClick={onFechar}>
      {/* No navegador do WhatsApp/Safari do iPhone, 92vh passa da área visível e o botão ficava
          atrás da barra de baixo, com o X sumindo na rolagem. Por isso: altura pela área visível
          (dvh), X fixo no canto do cartão e o botão num rodapé que não rola. */}
      <div onClick={e => e.stopPropagation()} style={{
        position: 'relative', width: '100%', maxWidth: '460px', maxHeight: 'calc(100dvh - 28px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box',
        borderRadius: '20px', backgroundColor: 'var(--color-surface-light-overlay)', animation: 'repoSobe 0.22s ease-out',
        boxShadow: '0 24px 60px color-mix(in srgb, var(--color-brand-verde-court) 45%, transparent)',
      }}>
        <button type="button" onClick={onFechar} aria-label="Fechar" style={{
          position: 'absolute', top: '12px', right: '12px', zIndex: 2, width: '34px', height: '34px', borderRadius: '50%', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-surface-dark-overlay)', color: 'var(--color-text-dark-primary)',
        }}><X size={18} /></button>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ padding: '20px 20px 18px', background: 'linear-gradient(140deg, var(--color-brand-verde-court), var(--color-brand-verde-card))', color: 'var(--color-text-dark-primary)' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase',
            padding: '4px 9px', borderRadius: '6px', backgroundColor: 'var(--color-brand-lima)', color: 'var(--color-brand-verde-court)',
          }}><Sparkles size={12} /> Novidade</span>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '27px', fontWeight: 700, lineHeight: 1.15, marginTop: '10px' }}>
            Temos grade extra de domingo!
          </div>
          <div style={{ fontSize: '14px', color: 'var(--color-text-dark-secondary)', marginTop: '6px' }}>
            <strong style={{ color: 'var(--color-brand-lima)' }}>{DOMINGO_EXTRA.titulo}</strong> · {DOMINGO_EXTRA.faixa}
          </div>
          <div style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--color-text-dark-secondary)', marginTop: '10px' }}>
            Abrimos aulas extras de Tênis, de adulto e Kids. Use a sua reposição ou agende uma <strong style={{ color: 'var(--color-text-dark-primary)' }}>aula avulsa por {reais(DOMINGO_EXTRA.valorAvulsa)}</strong>, cobrada na próxima mensalidade do clube.
          </div>
        </div>

        <div style={{ padding: '16px 14px 18px' }}>
          <GradeDomingoCompleta />
          <div style={{ fontSize: '12px', lineHeight: 1.55, color: 'var(--color-text-light-muted)', margin: '10px 4px 12px' }}>
            Aulas de 1 hora. {DOMINGO_EXTRA.limitePorAluno === 1 ? 'Cada aluno pode agendar 1 aula no domingo.' : `Cada aluno pode agendar até ${DOMINGO_EXTRA.limitePorAluno} aulas no domingo.`} Kids com até 6 alunos por turma. No Kids Competitivo, todos chegam às 13h e os professores dividem
            as crianças por nível entre as duas quadras. Na grade aparecem só as aulas do seu nível.
          </div>
          <AvisoChuvaDomingo />
        </div>
        </div>
        <div style={{ flexShrink: 0, padding: '12px 14px calc(12px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--color-border-light-subtle)', backgroundColor: 'var(--color-surface-light-overlay)' }}>
          <Botao onClick={onFechar}><CalendarCheck size={17} /> Agendar reposição ou aula avulsa</Botao>
        </div>
      </div>
    </div>
  )
}

// Faixa na tela inicial pra reabrir o popup depois de fechado.
export function FaixaDomingoExtra({ onAbrir }) {
  return (
    <button type="button" onClick={onAbrir} style={{
      width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', marginBottom: '16px', borderRadius: '14px', cursor: 'pointer', textAlign: 'left',
      border: 'none', background: 'linear-gradient(140deg, var(--color-brand-verde-court), var(--color-brand-verde-card))', color: 'var(--color-text-dark-primary)',
    }}>
      <span style={{ display: 'flex', flexShrink: 0 }}>
        {DOMINGO_EXTRA.quadras.map((q, i) => (
          <span key={q.nome} style={{ marginLeft: i ? '-10px' : 0 }}><FotoProf url={q.foto} size={36} borda="var(--color-brand-verde-court)" /></span>
        ))}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-brand-lima)' }}>Grade extra de domingo</span>
        <span style={{ display: 'block', fontSize: '14.5px', fontWeight: 700 }}>{DOMINGO_EXTRA.titulo}</span>
        <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-text-dark-secondary)' }}>{DOMINGO_EXTRA.faixa} · reposição ou aula avulsa</span>
      </span>
      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-brand-lima)', whiteSpace: 'nowrap' }}>Ver grade</span>
    </button>
  )
}
