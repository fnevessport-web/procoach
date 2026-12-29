import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Download, Shirt, CalendarDays, FileText, CheckCircle2, Clock } from 'lucide-react'
import { useRespostasAtualizacao } from '../../hooks/useAtualizacaoCadastro'
import { Loading } from '../../components/ui/Loading'

// Gestão: respostas da atualização de cadastro 2027 dos professores da Procopio (uniforme,
// agenda de janeiro e dados para o contrato). Rota /atualizacao-cadastro, fora do menu.
// Contexto CLARO (cadastros) — usa os aliases genéricos por estar dentro do AppLayout.

const TAMANHOS = ['P', 'M', 'G', 'GG']
const cartao = { backgroundColor: 'var(--surface-raised)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', boxSizing: 'border-box' }
const tituloSecao = { display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }

const pad = n => String(n).padStart(2, '0')
const dataBR = iso => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}` }
const diaMes = iso => { const [, m, d] = String(iso).split('-'); return `${d}/${m}` }
const fmtCPF = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : v || '' }
const fmtCNPJ = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 14 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : v || '' }
const fmtTel = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : v || '' }
const enderecoCompleto = d => [
  [d.endereco, d.numero].filter(Boolean).join(', '), d.complemento, d.bairro, [d.cidade, d.estado].filter(Boolean).join('/'),
  d.cep ? 'CEP ' + String(d.cep).replace(/(\d{5})(\d{3})/, '$1-$2') : '',
].filter(Boolean).join(' · ')

function linhasContrato(d) {
  return [
    ['Nome completo', d.nome], ['Nascimento', dataBR(d.nascimento)], ['CPF', fmtCPF(d.cpf)], ['RG', d.rg],
    ['Estado civil', d.estado_civil], ['Nacionalidade', d.nacionalidade], ['Telefone', fmtTel(d.telefone)], ['E-mail', d.email],
    ['Endereço', enderecoCompleto(d)], ['CREF', d.sem_cref ? 'Não tem' : d.numero_cref], ['CNPJ', d.sem_cnpj ? 'Não tem (precisa abrir)' : fmtCNPJ(d.cnpj)],
  ]
}

function exportarCSV(lista) {
  const cab = ['Professor', 'Respondido em', 'Camisetas', 'Estado camisetas', 'Shorts', 'Estado shorts', 'Tam. camiseta', 'Tam. shorts',
    'Obs. uniforme', 'Dias fora em janeiro', 'Disponível a partir de', 'Disponibilidade extra em janeiro', 'Nome completo', 'Nascimento', 'CPF', 'RG', 'Estado civil', 'Nacionalidade', 'Telefone', 'E-mail', 'Endereço', 'CREF', 'CNPJ']
  const linhas = lista.map(p => {
    const r = p.resposta?.respostas || {}
    const u = r.uniforme || {}, j = r.janeiro || {}, d = r.dados || {}
    return [p.nome, p.resposta ? new Date(p.resposta.respondido_em).toLocaleString('pt-BR') : 'Pendente',
      u.camisetas, u.estado_camisetas, u.shorts, u.estado_shorts, u.tam_camiseta, u.tam_shorts, u.observacao,
      (j.dias_fora || []).map(diaMes).join(' '), j.disponivel_a_partir ? dataBR(j.disponivel_a_partir) : '', j.observacao,
      ...linhasContrato(d).map(([, v]) => v)]
  })
  const csv = [cab, ...linhas].map(l => l.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const h = new Date()
  a.download = `Atualizacao_Cadastro_Professores_${pad(h.getDate())}-${pad(h.getMonth() + 1)}-${h.getFullYear()}.csv`
  a.click()
}

function Professor({ p }) {
  const [aberto, setAberto] = useState(false)
  const r = p.resposta?.respostas
  return (
    <div style={{ borderBottom: '1px solid var(--border-subtle)' }}>
      <button type="button" disabled={!r} onClick={() => setAberto(a => !a)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 4px', background: 'none', border: 'none',
        cursor: r ? 'pointer' : 'default', textAlign: 'left', color: 'var(--text-primary)', fontFamily: 'inherit',
      }}>
        {r ? <CheckCircle2 size={17} color="var(--color-state-success)" /> : <Clock size={17} color="var(--color-state-warning)" />}
        <span style={{ flex: 1, fontSize: '14.5px', fontWeight: 600 }}>{p.nome}{p.funcao === 'auxiliar_quadra' && <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}> · auxiliar de quadra</span>}</span>
        <span style={{ fontSize: '12.5px', color: r ? 'var(--text-secondary)' : 'var(--color-state-warning)' }}>
          {r ? `Respondeu ${new Date(p.resposta.respondido_em).toLocaleDateString('pt-BR')}` : p.sem_login ? 'Pendente · sem login no ProCoach' : 'Pendente'}
        </span>
        {r && (aberto ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />)}
      </button>
      {aberto && r && (
        <div style={{ padding: '0 4px 14px 31px', display: 'grid', gap: '4px', fontSize: '13.5px' }}>
          {linhasContrato(r.dados || {}).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: 'var(--text-muted)', minWidth: '110px' }}>{k}</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{v || '—'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function RespostasAtualizacaoPage() {
  const { data: lista = [], isLoading, error } = useRespostasAtualizacao()

  const respondidos = lista.filter(p => p.resposta)
  const uniforme = useMemo(() => {
    const cont = { camiseta: {}, shorts: {} }
    const trocar = []
    for (const p of respondidos) {
      const u = p.resposta.respostas?.uniforme || {}
      if (u.tam_camiseta) cont.camiseta[u.tam_camiseta] = (cont.camiseta[u.tam_camiseta] || 0) + 1
      if (u.tam_shorts) cont.shorts[u.tam_shorts] = (cont.shorts[u.tam_shorts] || 0) + 1
      trocar.push({ nome: p.nome, ...u })
    }
    return { cont, trocar }
  }, [respondidos])
  const janeiro = useMemo(() => respondidos
    .map(p => ({ nome: p.nome, ...(p.resposta.respostas?.janeiro || {}) }))
    .sort((a, b) => String(a.disponivel_a_partir || '').localeCompare(String(b.disponivel_a_partir || '')) || a.nome.localeCompare(b.nome)), [respondidos])

  if (isLoading) return <Loading />
  if (error) return (
    <div style={{ padding: '24px', color: 'var(--color-state-danger)' }}>
      Não foi possível carregar as respostas ({error.message}). Confira se o script scripts/2026-12-29_atualizacao_professores.sql já foi rodado.
    </div>
  )

  return (
    <div style={{ padding: '20px 16px 40px', maxWidth: '980px', margin: '0 auto', display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)' }}>Atualização de cadastro 2027</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <b style={{ color: 'var(--text-primary)' }}>{respondidos.length} de {lista.length}</b> professores e auxiliares de quadra da Procopio responderam. O questionário aparece para cada um ao entrar no ProCoach.
          </div>
        </div>
        <button type="button" onClick={() => exportarCSV(lista)} style={{
          display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', borderRadius: '10px', border: 'none',
          background: 'var(--color-action-primary)', color: 'var(--color-action-on-primary)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer',
        }}><Download size={15} /> Exportar planilha</button>
      </div>

      <div style={cartao}>
        <div style={tituloSecao}><Shirt size={18} color="var(--color-action-primary)" /> Uniforme</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
          {[['Camisetas', 'camiseta'], ['Shorts', 'shorts']].map(([rot, k]) => (
            <div key={k} style={{ background: 'var(--surface)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-muted)', marginBottom: '8px' }}>{rot} por tamanho</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {TAMANHOS.map(t => (
                  <div key={t} style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{uniforme.cont[k][t] || 0}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{t}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {uniforme.trocar.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', color: 'var(--text-primary)' }}>
              <thead><tr style={{ color: 'var(--text-muted)', textAlign: 'left' }}>
                {['Professor', 'Camisetas', 'Estado', 'Shorts', 'Estado', 'Tam. camiseta', 'Tam. shorts', 'Observação'].map((h, i) => <th key={i} style={{ padding: '6px 8px', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {uniforme.trocar.map(u => (
                  <tr key={u.nome}>
                    {[u.nome, u.camisetas, u.estado_camisetas, u.shorts, u.estado_shorts, u.tam_camiseta, u.tam_shorts, u.observacao].map((v, i) => (
                      <td key={i} style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-subtle)', color: v === 'Ruim' ? 'var(--color-state-danger)' : undefined, fontWeight: v === 'Ruim' ? 700 : undefined }}>{v || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={cartao}>
        <div style={tituloSecao}><CalendarDays size={18} color="var(--color-action-primary)" /> Janeiro</div>
        {janeiro.length === 0 ? <div style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>Ninguém respondeu ainda.</div> : (
          <div style={{ display: 'grid', gap: '6px' }}>
            {janeiro.map(j => (
              <div key={j.nome} style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: '13.5px', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', minWidth: '200px' }}>{j.nome}</span>
                <span style={{ color: 'var(--text-secondary)' }}>Disponível a partir de <b style={{ color: 'var(--text-primary)' }}>{j.disponivel_a_partir ? dataBR(j.disponivel_a_partir) : '—'}</b></span>
                <span style={{ color: 'var(--text-muted)' }}>{(j.dias_fora || []).length ? 'Fora: ' + j.dias_fora.map(diaMes).join(', ') : 'Nenhum dia fora'}</span>
                {j.observacao && <span style={{ flexBasis: '100%', color: 'var(--text-primary)', background: 'var(--surface)', borderRadius: '8px', padding: '6px 10px' }}>Disponibilidade extra: {j.observacao}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={cartao}>
        <div style={tituloSecao}><FileText size={18} color="var(--color-action-primary)" /> Professores e dados para o contrato</div>
        {lista.map(p => <Professor key={p.id} p={p} />)}
      </div>
    </div>
  )
}
