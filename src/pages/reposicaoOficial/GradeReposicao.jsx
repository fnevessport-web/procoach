import { useEffect, useMemo, useState } from 'react'
import { Check, Clock, Sparkles, User } from 'lucide-react'
import { corNivel, diaCurto, partesNivel, plural, primeiroNome } from './regras'
import { FotoProf, AvisoChuvaDomingo } from './domingoExtra'
import { DOMINGO_EXTRA, ehDomingoExtra, nivelExibido, reais } from './domingoExtraDados'

function FotoProfessor({ url, size = 22 }) {
  if (url) return <img src={url} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'var(--color-brand-verde-court)', color: 'var(--color-text-dark-secondary)',
    }}><User size={size * 0.6} /></span>
  )
}

// Um horário disponível: faixa lateral na cor do nível, nível em destaque, professor e régua de vagas.
function CardAula({ aula, selecionado, bloqueado, onClick }) {
  const cor = corNivel(aula.nivel)
  const { titulo, sub } = partesNivel(aula.nivel)
  return (
    <button type="button" onClick={() => onClick(aula)} style={{
      position: 'relative', textAlign: 'left', cursor: bloqueado ? 'not-allowed' : 'pointer', width: '100%', boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '14px', overflow: 'hidden', transition: 'all 0.12s',
      padding: '13px 14px 13px 18px', opacity: bloqueado ? 0.45 : 1,
      backgroundColor: selecionado ? 'color-mix(in srgb, var(--color-action-primary) 9%, var(--color-surface-light-overlay))' : 'var(--color-surface-light-overlay)',
      border: selecionado ? '2px solid var(--color-action-primary)' : '1px solid var(--color-border-light)',
      boxShadow: selecionado ? '0 6px 18px color-mix(in srgb, var(--color-action-primary) 18%, transparent)' : 'none',
    }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '6px', backgroundColor: cor }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '17px', fontWeight: 800, color: 'var(--color-text-light-primary)' }}>
          <Clock size={15} style={{ color: 'var(--color-text-light-muted)' }} />{aula.horario}
        </span>
        {selecionado
          ? <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={15} strokeWidth={3} /></span>
          : <span style={{
              fontSize: '12px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', whiteSpace: 'nowrap',
              color: aula.vagas === 1 ? 'var(--color-state-warning)' : 'var(--color-state-success)',
              backgroundColor: `color-mix(in srgb, ${aula.vagas === 1 ? 'var(--color-state-warning)' : 'var(--color-state-success)'} 13%, transparent)`,
            }}>{aula.formato === 'individual' ? 'Livre' : plural(aula.vagas, 'vaga', 'vagas')}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 8px' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text-light-primary)' }}>{titulo}</span>
        {sub && <span style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)' }}>{sub}</span>}
        {aula.extra && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '3px 8px', borderRadius: '6px', backgroundColor: 'var(--color-brand-verde-court)', color: 'var(--color-brand-lima)',
          }}><Sparkles size={11} /> Aula extra</span>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', color: 'var(--color-text-light-secondary)', minWidth: 0 }}>
          <FotoProfessor url={aula.professor_foto} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Prof. {aula.professor}</span>
        </span>
        {aula.formato !== 'individual' && (
          <span style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
            {Array.from({ length: aula.capacidade }, (_, i) => (
              <span key={i} style={{
                width: '14px', height: '5px', borderRadius: '3px',
                backgroundColor: i < aula.ocupadas ? 'var(--color-border-light)' : cor,
              }} />
            ))}
          </span>
        )}
      </div>
    </button>
  )
}

// Domingo extra: card mais largo com a foto e o nome do professor ao lado (e a quadra dele).
function CardAulaDomingo({ aula, selecionado, bloqueado, onClick }) {
  const cor = corNivel(aula.nivel)
  const { titulo, sub } = partesNivel(nivelExibido(aula.nivel, aula.data_aula))
  const quadra = DOMINGO_EXTRA.quadras.find(q => primeiroNome(aula.professor).toLowerCase() === primeiroNome(q.professor).toLowerCase())
  return (
    <button type="button" onClick={() => onClick(aula)} style={{
      position: 'relative', textAlign: 'left', cursor: bloqueado ? 'not-allowed' : 'pointer', width: '100%', boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '14px', overflow: 'hidden', transition: 'all 0.12s',
      padding: '12px 14px 12px 18px', opacity: bloqueado ? 0.45 : 1,
      backgroundColor: selecionado ? 'color-mix(in srgb, var(--color-action-primary) 9%, var(--color-surface-light-overlay))' : 'var(--color-surface-light-overlay)',
      border: selecionado ? '2px solid var(--color-action-primary)' : '1px solid var(--color-border-light)',
      boxShadow: selecionado ? '0 6px 18px color-mix(in srgb, var(--color-action-primary) 18%, transparent)' : 'none',
    }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '6px', backgroundColor: cor }} />
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '62px', flexShrink: 0 }}>
        <FotoProf url={aula.professor_foto || quadra?.foto} size={48} borda={cor} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-light-secondary)', textAlign: 'center', lineHeight: 1.2 }}>Prof. {quadra?.professor || primeiroNome(aula.professor)}</span>
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--color-text-light-primary)', lineHeight: 1.2 }}>{titulo}</span>
        {sub && <span style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)' }}>{sub}</span>}
        <span style={{ fontSize: '12px', color: 'var(--color-text-light-muted)' }}>{quadra ? quadra.nome : 'Aula extra'}</span>
        {aula.formato !== 'individual' && (
          <span style={{ display: 'flex', gap: '3px', marginTop: '3px' }}>
            {Array.from({ length: aula.capacidade }, (_, i) => (
              <span key={i} style={{ width: '14px', height: '5px', borderRadius: '3px', backgroundColor: i < aula.ocupadas ? 'var(--color-border-light)' : cor }} />
            ))}
          </span>
        )}
      </span>
      {selecionado
        ? <span style={{ width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0, backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={16} strokeWidth={3} /></span>
        : <span style={{
            fontSize: '12px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', whiteSpace: 'nowrap', flexShrink: 0,
            color: aula.vagas === 1 ? 'var(--color-state-warning)' : 'var(--color-state-success)',
            backgroundColor: `color-mix(in srgb, ${aula.vagas === 1 ? 'var(--color-state-warning)' : 'var(--color-state-success)'} 13%, transparent)`,
          }}>{aula.formato === 'individual' ? 'Livre' : plural(aula.vagas, 'vaga', 'vagas')}</span>}
    </button>
  )
}

function CabecalhoDomingo({ avulsa }) {
  return (
    <div style={{
      borderRadius: '16px', padding: '16px', marginBottom: '14px', color: 'var(--color-text-dark-primary)',
      background: 'linear-gradient(140deg, var(--color-brand-verde-court), var(--color-brand-verde-card))',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-brand-lima)' }}>
        <Sparkles size={12} /> Grade extra de domingo
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '21px', fontWeight: 700, marginTop: '4px' }}>{DOMINGO_EXTRA.titulo}</div>
      <div style={{ fontSize: '12.5px', color: 'var(--color-text-dark-secondary)', marginTop: '2px' }}>{avulsa ? `Aula avulsa · ${reais(DOMINGO_EXTRA.valorAvulsa)} por aula` : 'Reposição'} · {DOMINGO_EXTRA.faixa}</div>
      <div style={{
        display: 'inline-block', marginTop: '10px', fontSize: '12px', fontWeight: 700, padding: '5px 10px', borderRadius: '8px',
        backgroundColor: 'var(--color-surface-dark-overlay)', color: 'var(--color-brand-lima)',
      }}>{DOMINGO_EXTRA.limitePorAluno === 1 ? '1 aula por aluno no domingo' : `Até ${DOMINGO_EXTRA.limitePorAluno} aulas por aluno no domingo`}</div>
      <div style={{ display: 'flex', gap: '14px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border-dark)', flexWrap: 'wrap' }}>
        {DOMINGO_EXTRA.quadras.map(q => (
          <span key={q.nome} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FotoProf url={q.foto} size={32} borda="var(--color-brand-lima)" />
            <span style={{ lineHeight: 1.2 }}>
              <span style={{ display: 'block', fontSize: '10px', color: 'var(--color-text-dark-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{q.nome}</span>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: 700 }}>Prof. {q.professor}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

// Próximos 7 dias: faixa de dias no topo (com a quantidade de horários de cada um) e, embaixo,
// os horários do dia escolhido. `podeSelecionar(aula)` devolve '' ou o motivo do bloqueio.
export function GradeReposicao({ aulas, selecionadas, onAlternar, motivoBloqueio, avulsa = false }) {
  const dias = useMemo(() => [...new Set(aulas.map(a => a.data_aula))].sort(), [aulas])
  const [dia, setDia] = useState(dias[0])
  useEffect(() => { if (!dias.includes(dia)) setDia(dias[0]) }, [dias, dia])

  const doDia = aulas.filter(a => a.data_aula === dia)
  const selIds = new Set(selecionadas.map(s => s.aula_id))
  const selPorDia = d => selecionadas.filter(s => s.data_aula === d).length

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '9px 2px 6px', marginBottom: '8px', WebkitOverflowScrolling: 'touch' }}>
        {dias.map(d => {
          const ativo = d === dia
          const [semana, dm] = diaCurto(d).split(' ')
          const n = aulas.filter(a => a.data_aula === d).length
          return (
            <button key={d} type="button" onClick={() => setDia(d)} style={{
              position: 'relative', flexShrink: 0, minWidth: '72px', padding: '10px 10px 9px', borderRadius: '14px', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', transition: 'all 0.12s',
              backgroundColor: ativo ? 'var(--color-brand-verde-court)' : 'var(--color-surface-light-overlay)',
              border: `1px solid ${ativo ? 'var(--color-brand-verde-court)' : 'var(--color-border-light)'}`,
              color: ativo ? 'var(--color-text-dark-primary)' : 'var(--color-text-light-primary)',
            }}>
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: ativo ? 'var(--color-brand-lima)' : 'var(--color-text-light-muted)' }}>{semana}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700 }}>{dm}</span>
              <span style={{ fontSize: '10.5px', color: ativo ? 'var(--color-text-dark-secondary)' : 'var(--color-text-light-muted)' }}>{plural(n, 'horário', 'horários')}</span>
              {ehDomingoExtra(d) && (
                <span style={{
                  position: 'absolute', top: '-7px', left: '50%', transform: 'translateX(-50%)', fontSize: '9px', fontWeight: 800, letterSpacing: '0.06em',
                  textTransform: 'uppercase', padding: '2px 6px', borderRadius: '5px', whiteSpace: 'nowrap',
                  backgroundColor: 'var(--color-brand-lima)', color: 'var(--color-brand-verde-court)',
                }}>Extra</span>
              )}
              {selPorDia(d) > 0 && (
                <span style={{
                  position: 'absolute', top: '-6px', right: '-4px', minWidth: '20px', height: '20px', borderRadius: '999px', fontSize: '11px', fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)',
                }}>{selPorDia(d)}</span>
              )}
            </button>
          )
        })}
      </div>

      {ehDomingoExtra(dia) ? (
        <div>
          <CabecalhoDomingo avulsa={avulsa} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[...new Set(doDia.map(a => a.horario))].sort().map(h => (
              <div key={h}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px' }}>
                  <Clock size={15} style={{ color: 'var(--color-text-light-muted)' }} />
                  <span style={{ fontSize: '17px', fontWeight: 800 }}>{h}</span>
                  <span style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border-light)' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' }}>
                  {doDia.filter(a => a.horario === h).map(a => (
                    <CardAulaDomingo key={a.aula_id} aula={a} selecionado={selIds.has(a.aula_id)}
                      bloqueado={!selIds.has(a.aula_id) && !!motivoBloqueio(a)} onClick={onAlternar} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <AvisoChuvaDomingo style={{ marginTop: '14px' }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
          {doDia.map(a => (
            <CardAula key={a.aula_id} aula={a} selecionado={selIds.has(a.aula_id)}
              bloqueado={!selIds.has(a.aula_id) && !!motivoBloqueio(a)} onClick={onAlternar} />
          ))}
        </div>
      )}
    </div>
  )
}
