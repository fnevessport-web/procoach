import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Check, Copy, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import { logAudit } from '../../lib/audit'

// Visão do perfil genérico "Professor Substituto" no Financeiro (pedido de 08/12/2026).
// Cada aula guarda quem deu (aulas.substituto_nome) e o valor combinado (aulas.substituto_valor).
// Aqui o gestor preenche/corrige esses dois campos aula a aula, vê alunos e presença de cada
// aula, e o painel soma quanto cada substituto tem a receber no mês, com o PIX/CPF do cadastro
// dele quando o nome bate com alguém em Cadastros > Professores.

const toastStyle = {
  background: 'var(--color-surface-dark-raised)', color: 'var(--color-text-dark-primary)',
  border: '1px solid rgba(165,76,46,0.3)', borderRadius: '10px', fontSize: '13px',
}

const inputStyle = {
  padding: '7px 10px', borderRadius: '8px',
  backgroundColor: 'var(--color-surface-dark-overlay)', border: '1px solid var(--color-border-dark)',
  color: 'var(--color-text-dark-primary)', fontSize: '12px', outline: 'none', boxSizing: 'border-box',
}

function fmtBRL(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function parseValor(txt) {
  const t = String(txt ?? '').trim()
  return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t)
}

function norm(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function fmtCPF(c) {
  const d = String(c || '').replace(/\D/g, '')
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : c
}

// Acha o cadastro pelo nome digitado na aula: nome completo, apelido ou primeiro nome.
// Quando o primeiro nome bate com mais de um, prefere quem está marcado como substituto;
// se ainda assim ficar ambíguo, não chuta.
function acharCadastro(nome, professores) {
  const n = norm(nome)
  if (!n) return null
  const exato = professores.find(p => norm(p.nome) === n || norm(p.apelido) === n)
  if (exato) return exato
  const porPrimeiro = professores.filter(p => norm(p.nome).split(' ')[0] === n)
  if (porPrimeiro.length === 1) return porPrimeiro[0]
  const subs = porPrimeiro.filter(p => p.eh_substituto)
  return subs.length === 1 ? subs[0] : null
}

function contarPresenca(aula) {
  const ps = aula.presencas || []
  return { alunos: ps.length, presentes: ps.filter(p => p.status_presenca === 'presente' || p.presente === true).length }
}

function LinhaAula({ aula, professores, podeEditar, onSalvo }) {
  const [nome, setNome] = useState(aula.substituto_nome || '')
  const [valor, setValor] = useState(aula.substituto_valor != null ? String(aula.substituto_valor).replace('.', ',') : '')
  const [salvando, setSalvando] = useState(false)
  const valorNum = parseValor(valor)
  const mudou = nome.trim() !== (aula.substituto_nome || '') || (valor.trim() === '' ? aula.substituto_valor != null : valorNum !== Number(aula.substituto_valor))
  const { alunos, presentes } = contarPresenca(aula)
  const cancelada = aula.status_aula === 'cancelada'

  async function salvar() {
    if (valor.trim() !== '' && (!Number.isFinite(valorNum) || valorNum < 0)) return toast.error('Valor inválido', { style: toastStyle })
    setSalvando(true)
    try {
      const novo = { substituto_nome: nome.trim() || null, substituto_valor: valor.trim() === '' ? null : valorNum }
      // Nome bate com alguém do cadastro: a aula sai do perfil genérico e vai pro professor de
      // verdade (é ele quem recebe na folha), mantendo o valor combinado em substituto_valor.
      const cad = acharCadastro(novo.substituto_nome, professores)
      if (cad) {
        if (novo.substituto_valor == null) return toast.error('Informe o valor combinado antes de passar a aula', { style: toastStyle })
        novo.professor_executou_id = cad.id
        novo.substituto_nome = cad.nome
      }
      const { error } = await supabase.from('aulas').update(novo).eq('id', aula.id)
      if (error) throw error
      await logAudit('aulas', aula.id, 'UPDATE',
        { substituto_nome: aula.substituto_nome || null, substituto_valor: aula.substituto_valor ?? null, data: aula.data_aula },
        novo)
      onSalvo()
      toast.success(cad ? `Aula passada para ${cad.nome}` : 'Aula atualizada', { style: toastStyle })
    } catch (err) {
      toast.error('Erro: ' + err.message, { style: toastStyle })
    } finally {
      setSalvando(false)
    }
  }

  const corPresenca = alunos === 0 ? 'var(--color-text-dark-muted)'
    : presentes === 0 ? 'var(--color-state-danger)'
    : presentes < alunos ? 'var(--color-state-warning)' : 'var(--color-state-success)'

  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px',
      padding: '10px 12px', borderRadius: '10px',
      backgroundColor: 'var(--color-surface-dark-raised)', border: `1px solid ${!aula.substituto_nome ? 'rgba(201,138,60,0.35)' : 'rgba(255,255,255,0.04)'}`,
    }}>
      <div style={{ flex: '1 1 220px', minWidth: 0 }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-dark-primary)', textTransform: 'capitalize' }}>
          {format(parseISO(aula.data_aula + 'T12:00:00'), 'dd/MM · EEE', { locale: ptBR })} · {(aula.turmas?.horario_inicio || '').slice(0, 5)}
          {cancelada && <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 700, color: 'var(--color-state-danger)', textTransform: 'none' }}>cancelada{aula.motivo_cancelamento ? ` (${aula.motivo_cancelamento})` : ''}</span>}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-text-dark-secondary)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {aula.turmas?.quadras?.nome || ''}{aula.turmas?.niveis?.nome ? ` · ${aula.turmas.niveis.nome}` : aula.turmas?.nome ? ` · ${aula.turmas.nome.split('·').pop().trim()}` : ''}
        </div>
      </div>

      <div title="Presentes / alunos na lista" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700, color: corPresenca, minWidth: '92px' }}>
        <Users size={13} /> {presentes}/{alunos} {alunos === 1 ? 'aluno' : 'alunos'}
      </div>

      <input list="lista-substitutos" value={nome} onChange={e => setNome(e.target.value)} disabled={!podeEditar}
        placeholder="Quem deu a aula" style={{ ...inputStyle, flex: '2 1 170px', minWidth: 0 }} />
      <input value={valor} onChange={e => setValor(e.target.value)} disabled={!podeEditar} inputMode="decimal"
        placeholder="R$" onKeyDown={e => { if (e.key === 'Enter' && mudou) salvar() }}
        style={{ ...inputStyle, width: '84px', textAlign: 'right' }} />
      {podeEditar && mudou ? (
        <button onClick={salvar} disabled={salvando} style={{
          padding: '7px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer',
          backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)',
          fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', opacity: salvando ? 0.6 : 1,
        }}>
          <Check size={12} /> {salvando ? '...' : 'Salvar'}
        </button>
      ) : (
        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-action-primary)', minWidth: '74px', textAlign: 'right' }}>
          {fmtBRL(aula.valor)}
        </span>
      )}
    </div>
  )
}

export function AulasSubstitutoFinanceiro({ aulas, podeEditar, mostrarDadosPagamento }) {
  const qc = useQueryClient()
  const { data: professores = [] } = useQuery({
    queryKey: ['professores_para_substituto'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('professores')
        .select('id, nome, apelido, eh_substituto, ativo, tipo_pagamento, chave_pix, nome_titular, cpf_titular, cpf, funcao')
        .eq('ativo', true)
        .order('nome')
      if (error) throw error
      return (data || []).filter(p => p.id !== 'a5e177c8-57a6-4df2-a67e-e6c078be770a')
    },
    staleTime: 5 * 60 * 1000,
  })

  // Substitutos cadastrados primeiro, depois o resto da equipe de professores.
  const sugestoes = [
    ...professores.filter(p => p.eh_substituto).map(p => p.nome),
    ...professores.filter(p => !p.eh_substituto && (p.funcao || 'professor') === 'professor').map(p => p.nome),
  ]

  // Agrupa por pessoa (cadastro encontrado ou, sem cadastro, o nome como foi digitado).
  const grupos = {}
  aulas.forEach(a => {
    const cad = acharCadastro(a.substituto_nome, professores)
    const chave = cad ? cad.id : a.substituto_nome ? `txt:${norm(a.substituto_nome)}` : 'sem'
    if (!grupos[chave]) grupos[chave] = { chave, cad, nome: cad?.nome || a.substituto_nome || 'Sem nome informado', aulas: 0, valor: 0, alunos: 0, presentes: 0 }
    const g = grupos[chave]
    const { alunos, presentes } = contarPresenca(a)
    g.aulas++
    g.valor += Number(a.valor || 0)
    g.alunos += alunos
    g.presentes += presentes
  })
  const listaGrupos = Object.values(grupos).sort((a, b) => (a.chave === 'sem') - (b.chave === 'sem') || b.valor - a.valor)
  const ordenadas = [...aulas].sort((a, b) => a.data_aula.localeCompare(b.data_aula) || (a.turmas?.horario_inicio || '').localeCompare(b.turmas?.horario_inicio || ''))

  function onSalvo() {
    qc.invalidateQueries({ queryKey: ['fin_aulas_prof'] })
    qc.invalidateQueries({ queryKey: ['fin_custos_prof'] })
    qc.invalidateQueries({ queryKey: ['aulas'] })
  }

  return (
    <>
      <datalist id="lista-substitutos">
        {sugestoes.map(s => <option key={s} value={s} />)}
      </datalist>
      {/* Resumo por substituto */}
      <div style={{
        backgroundColor: 'var(--color-surface-dark-raised)', borderRadius: '12px',
        border: '1px solid rgba(61,107,122,0.25)', padding: '14px', marginBottom: '14px',
      }}>
        <div style={{ fontSize: '10px', color: 'var(--color-state-info)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
          Por substituto · não soma na folha até passar a aula pro cadastro dele
        </div>
        {listaGrupos.length === 0 && (
          <div style={{ fontSize: '12px', color: 'var(--color-text-dark-secondary)' }}>Nenhuma aula de substituto no período</div>
        )}
        {listaGrupos.map(g => {
          const pix = g.cad?.chave_pix
          const cpf = g.cad?.cpf_titular || g.cad?.cpf
          return (
            <div key={g.chave} style={{ padding: '9px 0', borderTop: '1px solid var(--color-border-dark-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ flex: 1, fontSize: '13px', fontWeight: 600, color: g.chave === 'sem' ? 'var(--color-state-warning)' : 'var(--color-text-dark-primary)' }}>
                  {g.nome}
                  {g.chave.startsWith('txt:') && <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 600, color: 'var(--color-state-warning)' }}>sem cadastro</span>}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--color-text-dark-secondary)' }}>
                  {g.aulas} aula{g.aulas !== 1 ? 's' : ''} · {g.presentes}/{g.alunos} presentes
                </span>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-action-primary)', minWidth: '90px', textAlign: 'right' }}>{fmtBRL(g.valor)}</span>
              </div>
              {g.cad && mostrarDadosPagamento && (pix || cpf) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '11px', color: 'var(--color-text-dark-muted)' }}>
                  {pix ? (
                    <button onClick={() => { navigator.clipboard.writeText(pix); toast.success('PIX copiado!', { style: toastStyle }) }}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--color-state-warning)', fontSize: '11px' }}>
                      <Copy size={11} /> PIX {pix}
                    </button>
                  ) : <span>sem chave PIX no cadastro</span>}
                  {cpf && <span>· CPF {fmtCPF(cpf)}</span>}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div style={{ fontSize: '11px', color: 'var(--color-text-dark-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        Aulas no período · quem deu e valor combinado
      </div>
      {ordenadas.length === 0 ? (
        <div style={{ fontSize: '13px', color: 'var(--color-text-dark-secondary)', textAlign: 'center', padding: '24px' }}>Nenhuma aula encontrada</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {ordenadas.map(a => (
            <LinhaAula key={`${a.id}-${a.substituto_nome}-${a.substituto_valor}`} aula={a} professores={professores} podeEditar={podeEditar} onSalvo={onSalvo} />
          ))}
        </div>
      )}
    </>
  )
}
