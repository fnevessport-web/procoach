import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Plus, Minus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'

// Receita extra / desconto do professor lançado direto no Financeiro (pedido de 08/12/2026: antes
// era preciso sair daqui e ir no card do professor em Cadastros). Grava em pagamentos_extras, na
// mesma tabela e no mesmo formato do Cadastro: desconto = valor negativo, e o lançamento fica no
// mês e na empresa que estão sendo vistos agora, então já soma no Total a pagar do mês.

const toastStyle = {
  background: 'var(--color-surface-dark-raised)', color: 'var(--color-text-dark-primary)',
  border: '1px solid rgba(165,76,46,0.3)', borderRadius: '10px', fontSize: '13px',
}

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: '9px',
  backgroundColor: 'var(--color-surface-dark-overlay)', border: '1px solid var(--color-border-dark)',
  color: 'var(--color-text-dark-primary)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
}

function fmtBRL(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function parseValor(txt) {
  const t = String(txt || '').trim()
  return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t)
}

// Data padrão do lançamento: hoje, se hoje cai no mês visto; senão o dia 1 do mês visto.
function dataPadrao(mes, ano) {
  const hoje = new Date()
  if (hoje.getMonth() + 1 === mes && hoje.getFullYear() === ano) {
    return `${ano}-${String(mes).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
  }
  return `${ano}-${String(mes).padStart(2, '0')}-01`
}

export function ExtrasProfessorFinanceiro({ professor, empresaId, mes, ano, extras, podeEditar }) {
  const qc = useQueryClient()
  const [form, setForm] = useState(null) // null = fechado; { desconto, descricao, valor }
  const [salvando, setSalvando] = useState(false)

  function invalidar() {
    qc.invalidateQueries({ queryKey: ['pagamentos_extras_fin'] })
    qc.invalidateQueries({ queryKey: ['pagamentos_extras_todos_fin', mes, ano] })
    qc.invalidateQueries({ queryKey: ['pagamentos_extras', professor.id] })
  }

  async function salvar() {
    const valor = Math.abs(parseValor(form.valor))
    if (!form.descricao.trim()) return toast.error('Informe a descrição', { style: toastStyle })
    if (!Number.isFinite(valor) || valor <= 0) return toast.error('Informe um valor maior que zero', { style: toastStyle })
    setSalvando(true)
    try {
      const { error } = await supabase.from('pagamentos_extras').insert({
        professor_id: professor.id,
        data_pagamento: dataPadrao(mes, ano),
        descricao: form.descricao.trim(),
        valor: form.desconto ? -valor : valor,
        mes, ano, empresa: empresaId,
      })
      if (error) throw error
      invalidar()
      toast.success(form.desconto ? 'Desconto lançado' : 'Receita extra lançada', { style: toastStyle })
      setForm(null)
    } catch (err) {
      toast.error('Erro: ' + err.message, { style: toastStyle })
    } finally {
      setSalvando(false)
    }
  }

  async function remover(extra) {
    if (!window.confirm(`Remover "${extra.descricao}" (${fmtBRL(extra.valor)})?`)) return
    const { error } = await supabase.from('pagamentos_extras').delete().eq('id', extra.id)
    if (error) return toast.error('Erro: ' + error.message, { style: toastStyle })
    invalidar()
    toast.success('Lançamento removido', { style: toastStyle })
  }

  const botao = (desconto) => (
    <button onClick={() => setForm({ desconto, descricao: '', valor: '' })} style={{
      display: 'flex', alignItems: 'center', gap: '5px',
      padding: '7px 11px', borderRadius: '9px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
      border: `1px solid color-mix(in srgb, ${desconto ? 'var(--color-state-danger)' : 'var(--color-state-success)'} 45%, transparent)`,
      backgroundColor: `color-mix(in srgb, ${desconto ? 'var(--color-state-danger)' : 'var(--color-state-success)'} 10%, transparent)`,
      color: desconto ? 'var(--color-state-danger)' : 'var(--color-state-success)',
    }}>
      {desconto ? <Minus size={13} /> : <Plus size={13} />} {desconto ? 'Desconto' : 'Receita extra'}
    </button>
  )

  return (
    <div style={{
      backgroundColor: 'var(--color-surface-dark-raised)', borderRadius: '12px',
      border: '1px solid rgba(61,107,122,0.25)', padding: '14px', marginBottom: '14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: extras.length || form ? '10px' : 0 }}>
        <div style={{ flex: 1, fontSize: '10px', color: 'var(--color-state-info)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          Extras e descontos do mês
        </div>
        {podeEditar && !form && <>{botao(false)}{botao(true)}</>}
      </div>

      {extras.map(e => {
        const negativo = Number(e.valor) < 0
        return (
          <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 0', borderTop: '1px solid var(--color-border-dark-subtle)' }}>
            <span style={{ flex: 1, fontSize: '13px', color: 'var(--color-text-dark-primary)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {e.descricao || (negativo ? 'Desconto' : 'Extra')}
            </span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: negativo ? 'var(--color-state-danger)' : 'var(--color-state-success)' }}>
              {negativo ? '− ' : '+ '}{fmtBRL(Math.abs(Number(e.valor)))}
            </span>
            {podeEditar && (
              <button onClick={() => remover(e)} title="Remover" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-dark-muted)', padding: '4px', display: 'flex' }}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )
      })}

      {form && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', paddingTop: extras.length ? '10px' : 0 }}>
          <input autoFocus style={{ ...inputStyle, flex: '2 1 200px', width: 'auto' }}
            placeholder={form.desconto ? 'Ex: Adiantamento, ajuste...' : 'Ex: Evento, Diária, Bônus...'}
            value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} />
          <input style={{ ...inputStyle, flex: '1 1 110px', width: 'auto' }} inputMode="decimal" placeholder="Valor (R$)"
            value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
            onKeyDown={e => { if (e.key === 'Enter') salvar() }} />
          <button onClick={salvar} disabled={salvando} style={{
            padding: '9px 14px', borderRadius: '9px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
            backgroundColor: form.desconto ? 'var(--color-state-danger)' : 'var(--color-action-primary)', color: 'var(--color-action-on-primary)',
            opacity: salvando ? 0.6 : 1,
          }}>
            {salvando ? 'Salvando...' : form.desconto ? 'Lançar desconto' : 'Lançar extra'}
          </button>
          <button onClick={() => setForm(null)} style={{ padding: '9px 12px', borderRadius: '9px', border: '1px solid var(--color-border-dark)', background: 'none', color: 'var(--color-text-dark-secondary)', cursor: 'pointer', fontSize: '12px' }}>
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}
