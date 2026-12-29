import { useEffect, useMemo, useState } from 'react'
import { Pencil, Check, CheckCircle2, XCircle, ChevronLeft, CalendarDays, Shirt, FileText, Plane } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import { buscarCep } from '../../lib/cep'
import { mascararCPF } from '../../lib/cpf'
import { mascararTelefoneBR } from '../../lib/telefone'
import { CabecalhoRelatorio } from '../pesquisa/PesquisaSatisfacaoPage'

// Atualização de cadastro do professor para 2027: 1) uniforme (quantidade, estado e tamanho),
// 2) agenda de janeiro (dias fora) e 3) dados para o contrato.
// Dois usos:
//  * etapa obrigatória logo após o login (App.jsx), para professor ativo da Procopio que ainda
//    não respondeu — recebe `infoLogado` (RPC minha_atualizacao_cadastro) e grava com
//    salvar_minha_atualizacao (scripts/2026-12-29_atualizacao_professores.sql);
//  * /atualizacao/teste = modo teste público: professor fictício, nada é gravado.
// Contexto CLARO.

const ANO = 2027
const VOLTA = 4 // aulas voltam em 04/01
const NOMES_DIA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
const ROTULO_DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
const SIGLA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const ESTADOS = ['Bom', 'Regular', 'Ruim']
const TAMANHOS = ['P', 'M', 'G', 'GG']
const QTDS = ['0', '1', '2', '3', '4', '5 ou mais']
const ESTADO_CIVIL = ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Viúvo(a)']

const toastStyle = {
  background: 'var(--color-surface-light-raised)', color: 'var(--color-text-light-primary)',
  border: '1px solid var(--color-border-light)', borderRadius: '10px', fontSize: '13px',
}

const TESTE = {
  nome: 'Professor Teste da Silva',
  dias_semana: ['segunda', 'quarta', 'sexta', 'sabado'],
  dados: {
    nome: 'Professor Teste da Silva', nascimento: '1990-05-12', cpf: '12345678909', rg: '',
    email: 'professor.teste@email.com', telefone: '11987654321',
    cep: '04757000', endereco: 'Rua Bento Branco de Andrade Filho', numero: '', complemento: '', bairro: 'Jardim Dom Bosco', cidade: 'São Paulo', estado: 'SP',
    numero_cref: '', tem_cref: false, cnpj: '', razao_social: '',
  },
  ja_respondeu: false,
}

const pad = n => String(n).padStart(2, '0')
const dataJan = d => new Date(ANO, 0, d)
const fmtDia = d => `${pad(d)}/01`
const mascararCNPJ = v => {
  const d = String(v).replace(/\D/g, '').slice(0, 14)
  return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2')
}

// Disponível a partir do dia seguinte ao ÚLTIMO dia marcado como fora (domingo não tem aula:
// cai pra segunda). Sem nenhum dia marcado: o dia da volta, 04/01. Pode cair em fevereiro.
function calcularDisponibilidade(fora) {
  const ultimo = fora.size ? Math.max(...fora) : VOLTA - 1
  const data = new Date(ANO, 0, ultimo + 1)
  if (data.getDay() === 0) data.setDate(data.getDate() + 1)
  return { data }
}
const fmtData = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`
const isoData = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// "05/01, 18 a 22/01 e 30/01": junta os dias seguidos em intervalos
function fmtListaDias(dias) {
  const ord = [...dias].sort((a, b) => a - b)
  const blocos = []
  for (const d of ord) {
    const b = blocos[blocos.length - 1]
    if (b && d === b[1] + 1) b[1] = d; else blocos.push([d, d])
  }
  const txt = blocos.map(([a, b]) => a === b ? fmtDia(a) : b === a + 1 ? `${fmtDia(a)}, ${fmtDia(b)}` : `${pad(a)} a ${fmtDia(b)}`)
  return txt.length > 1 ? txt.slice(0, -1).join(', ') + ' e ' + txt[txt.length - 1] : txt[0]
}

// ---------- peças visuais ----------
function Observacao({ titulo, dica, valor, onChange }) {
  return (
    <Cartao>
      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-light-primary)', marginBottom: '4px' }}>{titulo} <span style={{ fontWeight: '400', color: 'var(--color-text-light-muted)' }}>(opcional)</span></div>
      {dica && <div style={{ fontSize: '12.5px', color: 'var(--color-text-light-secondary)', marginBottom: '8px', lineHeight: 1.45 }}>{dica}</div>}
      <textarea value={valor || ''} onChange={e => onChange(e.target.value)} rows={3} maxLength={600} style={{
        width: '100%', boxSizing: 'border-box', padding: '11px 12px', borderRadius: '10px', fontSize: '15px', resize: 'vertical',
        border: '1px solid var(--color-border-light)', background: 'var(--color-surface-light-raised)',
        color: 'var(--color-text-light-primary)', outline: 'none', fontFamily: 'inherit', lineHeight: 1.45,
      }} />
    </Cartao>
  )
}

function Cartao({ children, estilo }) {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface-light-overlay)', border: '1px solid var(--color-border-light)',
      borderRadius: '14px', padding: '16px', marginBottom: '14px', ...estilo,
    }}>{children}</div>
  )
}
function Pergunta({ titulo, faltando, children }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ fontSize: '14px', fontWeight: '600', color: faltando ? 'var(--color-state-danger)' : 'var(--color-text-light-primary)', marginBottom: '8px' }}>{titulo}</div>
      {children}
    </div>
  )
}
function Opcoes({ opcoes, valor, onChange, colunas }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colunas || opcoes.length}, 1fr)`, gap: '6px' }}>
      {opcoes.map(o => {
        const ativo = valor === o
        return (
          <button key={o} type="button" onClick={() => onChange(o)} style={{
            padding: '11px 4px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer',
            border: ativo ? '1px solid var(--color-action-primary)' : '1px solid var(--color-border-light)',
            background: ativo ? 'var(--color-action-primary)' : 'var(--color-surface-light-raised)',
            color: ativo ? 'var(--color-action-on-primary)' : 'var(--color-text-light-secondary)',
          }}>{o}</button>
        )
      })}
    </div>
  )
}
function BotaoPrincipal({ children, onClick, desabilitado }) {
  return (
    <button type="button" onClick={onClick} disabled={desabilitado} style={{
      width: '100%', padding: '15px', borderRadius: '12px', border: 'none', fontSize: '15px', fontWeight: '700',
      background: desabilitado ? 'var(--color-action-disabled)' : 'var(--color-action-primary)',
      color: 'var(--color-action-on-primary)', cursor: desabilitado ? 'default' : 'pointer', marginTop: '4px',
    }}>{children}</button>
  )
}
function TituloEtapa({ icone: Icone, numero, titulo, texto }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-action-primary)', fontSize: '11px', fontWeight: '700', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '6px' }}>
        <Icone size={14} /> Etapa {numero} de 3
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '700', color: 'var(--color-text-light-primary)', lineHeight: 1.15 }}>{titulo}</div>
      {texto && <div style={{ fontSize: '14px', color: 'var(--color-text-light-secondary)', marginTop: '8px', lineHeight: 1.5 }}>{texto}</div>}
    </div>
  )
}
function Progresso({ etapa }) {
  return (
    <div style={{ display: 'flex', gap: '6px', marginBottom: '18px' }}>
      {[1, 2, 3].map(n => (
        <div key={n} style={{ flex: 1, height: '5px', borderRadius: '3px', background: n <= etapa ? 'var(--color-action-primary)' : 'var(--color-border-light)' }} />
      ))}
    </div>
  )
}

// ---------- etapa 1: uniforme ----------
function EtapaUniforme({ valor, onChange, onContinuar }) {
  const [tentou, setTentou] = useState(false)
  const set = (k, v) => onChange({ ...valor, [k]: v })
  const precisaEstado = q => q && q !== '0'
  const faltas = {
    camisetas: !valor.camisetas, estado_camisetas: precisaEstado(valor.camisetas) && !valor.estado_camisetas,
    shorts: !valor.shorts, estado_shorts: precisaEstado(valor.shorts) && !valor.estado_shorts,
    tam_camiseta: !valor.tam_camiseta, tam_shorts: !valor.tam_shorts,
  }
  const algumaFalta = Object.values(faltas).some(Boolean)
  return (
    <>
      <TituloEtapa icone={Shirt} numero={1} titulo="Pedido de uniforme" texto="Vamos fazer um pedido novo de uniforme. Conte pra gente o que você tem hoje e o seu tamanho." />
      <Cartao>
        <Pergunta titulo="1. Quantas camisetas de treino você tem?" faltando={tentou && faltas.camisetas}>
          <Opcoes opcoes={QTDS} valor={valor.camisetas} onChange={v => set('camisetas', v)} colunas={3} />
        </Pergunta>
        {precisaEstado(valor.camisetas) && (
          <Pergunta titulo="Como está o estado das camisetas?" faltando={tentou && faltas.estado_camisetas}>
            <Opcoes opcoes={ESTADOS} valor={valor.estado_camisetas} onChange={v => set('estado_camisetas', v)} />
          </Pergunta>
        )}
      </Cartao>
      <Cartao>
        <Pergunta titulo="2. Quantos shorts você tem?" faltando={tentou && faltas.shorts}>
          <Opcoes opcoes={QTDS} valor={valor.shorts} onChange={v => set('shorts', v)} colunas={3} />
        </Pergunta>
        {precisaEstado(valor.shorts) && (
          <Pergunta titulo="Como está o estado dos seus shorts?" faltando={tentou && faltas.estado_shorts}>
            <Opcoes opcoes={ESTADOS} valor={valor.estado_shorts} onChange={v => set('estado_shorts', v)} />
          </Pergunta>
        )}
      </Cartao>
      <Cartao>
        <Pergunta titulo="3. Qual tamanho de camiseta você usa?" faltando={tentou && faltas.tam_camiseta}>
          <Opcoes opcoes={TAMANHOS} valor={valor.tam_camiseta} onChange={v => set('tam_camiseta', v)} />
        </Pergunta>
        <Pergunta titulo="4. Qual tamanho de shorts você usa?" faltando={tentou && faltas.tam_shorts}>
          <Opcoes opcoes={TAMANHOS} valor={valor.tam_shorts} onChange={v => set('tam_shorts', v)} />
        </Pergunta>
      </Cartao>
      <Observacao titulo="Observação sobre o uniforme" dica="Se quiser, escreva aqui algo sobre o uniforme." valor={valor.observacao} onChange={v => set('observacao', v)} />
      <BotaoPrincipal onClick={() => {
        if (algumaFalta) { setTentou(true); toast.error('Responda as perguntas destacadas em vermelho.', { style: toastStyle }); return }
        onContinuar()
      }}>Continuar</BotaoPrincipal>
    </>
  )
}

// ---------- etapa 2: janeiro ----------
function EtapaJaneiro({ diasSemana, fora, onToggle, obs, onObs, onVoltar, onConfirmado }) {
  const [confirmar, setConfirmar] = useState(false)
  const temAula = d => diasSemana.includes(NOMES_DIA[dataJan(d).getDay()])
  const primeiroDow = dataJan(1).getDay()
  const celulas = [...Array(primeiroDow).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)]
  const disp = calcularDisponibilidade(fora)
  const listaFora = [...fora].sort((a, b) => a - b)
  return (
    <>
      <TituloEtapa icone={CalendarDays} numero={2} titulo="Sua agenda de janeiro" texto={`Voltamos com as aulas na segunda-feira, ${fmtDia(VOLTA)}. Precisamos saber quem vai estar viajando e quem vai estar disponível.`} />
      <Cartao estilo={{ background: 'var(--color-surface-light-raised)' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '13.5px', color: 'var(--color-text-light-primary)', lineHeight: 1.5 }}>
          <Plane size={18} color="var(--color-action-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span><b>Toque nos dias em que você vai estar fora.</b>{diasSemana.length > 0 && ' Os dias em destaque são os dias em que você tem aula na sua grade.'}</span>
        </div>
      </Cartao>
      <Cartao estilo={{ padding: '14px 10px' }}>
        <div style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '700', color: 'var(--color-text-light-primary)', marginBottom: '10px' }}>Janeiro {ANO}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px' }}>
          {SIGLA.map((s, i) => <div key={i} style={{ textAlign: 'center', fontSize: '11px', fontWeight: '700', color: 'var(--color-text-light-muted)', paddingBottom: '4px' }}>{s}</div>)}
          {celulas.map((d, i) => {
            if (!d) return <div key={i} />
            const recesso = d < VOLTA
            const marcado = fora.has(d)
            const aula = temAula(d)
            let bg = 'var(--color-surface-light-raised)', cor = 'var(--color-text-light-secondary)', borda = '1px solid var(--color-border-light-subtle)'
            if (aula) { bg = 'color-mix(in srgb, var(--color-state-success) 16%, transparent)'; cor = 'var(--color-text-light-primary)'; borda = '1px solid color-mix(in srgb, var(--color-state-success) 35%, transparent)' }
            if (marcado) { bg = 'var(--color-action-primary)'; cor = 'var(--color-action-on-primary)'; borda = '1px solid var(--color-action-primary)' }
            if (recesso) { bg = 'transparent'; cor = 'var(--color-text-light-muted)'; borda = '1px dashed var(--color-border-light)' }
            return (
              <button key={i} type="button" disabled={recesso} onClick={() => onToggle(d)} style={{
                aspectRatio: '1 / 1', borderRadius: '10px', border: borda, background: bg, color: cor,
                fontSize: '15px', fontWeight: aula || marcado ? '700' : '500', cursor: recesso ? 'default' : 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 0,
                opacity: recesso ? 0.55 : 1,
              }}>
                {d}
                {marcado && <span style={{ fontSize: '8.5px', fontWeight: '700', letterSpacing: '0.4px', marginTop: '1px' }}>FORA</span>}
              </button>
            )
          })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '14px', fontSize: '11.5px', color: 'var(--color-text-light-secondary)', justifyContent: 'center' }}>
          {diasSemana.length > 0 && <Legenda cor="color-mix(in srgb, var(--color-state-success) 16%, transparent)" borda="color-mix(in srgb, var(--color-state-success) 35%, transparent)">Dia com aula</Legenda>}
          <Legenda cor="var(--color-action-primary)" borda="var(--color-action-primary)">Vou estar fora</Legenda>
          <Legenda cor="transparent" borda="var(--color-border-light)" tracejado>Recesso</Legenda>
        </div>
      </Cartao>
      <div style={{ fontSize: '13px', color: 'var(--color-text-light-secondary)', marginBottom: '14px', textAlign: 'center' }}>
        {listaFora.length ? <>Dias fora: <b style={{ color: 'var(--color-text-light-primary)' }}>{fmtListaDias(listaFora)}</b></> : 'Nenhum dia marcado: você está disponível desde o primeiro dia.'}
      </div>
      <Observacao titulo="Disponibilidade extra em janeiro" dica={diasSemana.length ? 'Consegue trabalhar em janeiro em dias ou horários além dos que você já tem na grade? Exemplo: dou aula segunda e quinta, mas em janeiro consigo também quarta e sexta de manhã.' : 'Consegue trabalhar em janeiro em outros dias ou horários? Conte aqui.'} valor={obs} onChange={onObs} />
      <BotaoPrincipal onClick={() => setConfirmar(true)}>Finalizar agenda</BotaoPrincipal>
      <button type="button" onClick={onVoltar} style={botaoTexto}><ChevronLeft size={14} /> Voltar ao uniforme</button>

      {confirmar && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(30,43,36,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 50 }}>
          <div style={{ background: 'var(--color-surface-light-overlay)', borderRadius: '18px', padding: '22px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '1px', color: 'var(--color-action-primary)', textTransform: 'uppercase', marginBottom: '8px' }}>Confirmação</div>
            <div style={{ fontSize: '14.5px', color: 'var(--color-text-light-secondary)', lineHeight: 1.5, marginBottom: '8px' }}>
              {listaFora.length ? <>Você marcou os dias <b style={{ color: 'var(--color-text-light-primary)' }}>{fmtListaDias(listaFora)}</b>.</> : 'Você não marcou nenhum dia fora.'}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '23px', fontWeight: '700', color: 'var(--color-text-light-primary)', lineHeight: 1.25 }}>
              Você estará disponível a partir de {ROTULO_DIA[disp.data.getDay()]}, dia {fmtData(disp.data)}. Confirma?
            </div>
            <div style={{ display: 'grid', gap: '8px', marginTop: '18px' }}>
              <BotaoPrincipal onClick={() => { setConfirmar(false); onConfirmado(disp) }}>Sim, confirmo</BotaoPrincipal>
              <button type="button" onClick={() => setConfirmar(false)} style={{ ...botaoSecundario }}>Não, voltar ao calendário</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
function Legenda({ cor, borda, tracejado, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: cor, border: `1px ${tracejado ? 'dashed' : 'solid'} ${borda}` }} />{children}
    </span>
  )
}
const botaoTexto = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', width: '100%', background: 'none', border: 'none', color: 'var(--color-text-light-muted)', fontSize: '13px', padding: '14px', cursor: 'pointer' }
const botaoSecundario = { width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid var(--color-border-light)', background: 'var(--color-surface-light-raised)', color: 'var(--color-text-light-primary)', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }

// ---------- etapa 3: dados para o contrato ----------
const CAMPOS = [
  { id: 'nome', rotulo: 'Nome completo', obrig: true },
  { id: 'nascimento', rotulo: 'Data de nascimento', tipo: 'date', obrig: true },
  { id: 'cpf', rotulo: 'CPF', obrig: true, mascara: mascararCPF, modo: 'numeric', ok: v => String(v).replace(/\D/g, '').length === 11 },
  { id: 'rg', rotulo: 'RG', obrig: true },
  { id: 'estado_civil', rotulo: 'Estado civil', opcoes: ESTADO_CIVIL, obrig: true },
  { id: 'nacionalidade', rotulo: 'Nacionalidade', obrig: true },
  { id: 'telefone', rotulo: 'Telefone (WhatsApp)', obrig: true, mascara: mascararTelefoneBR, modo: 'tel' },
  { id: 'email', rotulo: 'E-mail', obrig: true, modo: 'email' },
  { grupo: 'Endereço residencial' },
  { id: 'cep', rotulo: 'CEP', obrig: true, modo: 'numeric', mascara: v => { const d = String(v).replace(/\D/g, '').slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d } },
  { id: 'endereco', rotulo: 'Rua / avenida', obrig: true },
  { id: 'numero', rotulo: 'Número', obrig: true },
  { id: 'complemento', rotulo: 'Complemento (opcional)' },
  { id: 'bairro', rotulo: 'Bairro', obrig: true },
  { id: 'cidade', rotulo: 'Cidade', obrig: true },
  { id: 'estado', rotulo: 'Estado (UF)', obrig: true, mascara: v => String(v).toUpperCase().slice(0, 2) },
]
function fmtExibir(c, v) {
  if (!v) return ''
  if (c.tipo === 'date') { const [a, m, d] = String(v).split('-'); return d ? `${d}/${m}/${a}` : v }
  return c.mascara ? c.mascara(v) : v
}

function Campo({ c, valor, onChange, faltando, inicialEditando }) {
  const [editando, setEditando] = useState(inicialEditando)
  const inputEstilo = {
    width: '100%', boxSizing: 'border-box', padding: '11px 12px', borderRadius: '10px', fontSize: '15px',
    border: `1px solid ${faltando ? 'var(--color-state-danger)' : 'var(--color-border-light)'}`, background: 'var(--color-surface-light-raised)',
    color: 'var(--color-text-light-primary)', outline: 'none', fontFamily: 'inherit',
  }
  return (
    <div style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border-light-subtle)' }}>
      <div style={{ fontSize: '11.5px', fontWeight: '600', color: faltando ? 'var(--color-state-danger)' : 'var(--color-text-light-muted)', marginBottom: '5px' }}>{c.rotulo}{c.obrig ? '' : ''}</div>
      {editando ? (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {c.opcoes ? (
            <select value={valor || ''} onChange={e => onChange(e.target.value)} style={inputEstilo}>
              <option value="">Selecione</option>
              {c.opcoes.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input type={c.tipo || 'text'} inputMode={c.modo} value={c.mascara ? c.mascara(valor || '') : (valor || '')}
              onChange={e => onChange(c.mascara ? e.target.value : e.target.value)} style={inputEstilo} />
          )}
          {valor && !inicialEditando && (
            <button type="button" onClick={() => setEditando(false)} title="Pronto" style={iconeBotao}><Check size={16} color="var(--color-state-success)" /></button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ flex: 1, fontSize: '15px', fontWeight: '600', color: 'var(--color-text-light-primary)' }}>{fmtExibir(c, valor)}</div>
          <button type="button" onClick={() => setEditando(true)} title="Editar" style={iconeBotao}><Pencil size={15} color="var(--color-action-primary)" /></button>
        </div>
      )}
    </div>
  )
}
const iconeBotao = { width: '36px', height: '36px', flexShrink: 0, borderRadius: '10px', border: '1px solid var(--color-border-light)', background: 'var(--color-surface-light-raised)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }

function EtapaDados({ inicial, valor, onChange, onVoltar, onEnviar, enviando }) {
  const [tentou, setTentou] = useState(false)
  const set = (k, v) => onChange(f => ({ ...f, [k]: v }))
  // campos que já vieram preenchidos abrem como texto com lápis; os vazios já abrem para digitar
  const jaTinha = useMemo(() => Object.fromEntries(Object.entries(inicial).map(([k, v]) => [k, !!v])), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const d = String(valor.cep || '').replace(/\D/g, '')
    if (d.length === 8 && d !== String(inicial.cep || '').replace(/\D/g, '')) buscarCep(d, onChange)
  }, [valor.cep]) // eslint-disable-line react-hooks/exhaustive-deps
  const falta = c => c.obrig && (!String(valor[c.id] || '').trim() || (c.ok && !c.ok(valor[c.id])))
  const faltaCref = !valor.sem_cref && !String(valor.numero_cref || '').trim()
  const [avisoCnpj, setAvisoCnpj] = useState(false)
  const faltaCnpj = !valor.sem_cnpj && String(valor.cnpj || '').replace(/\D/g, '').length !== 14
  const algumaFalta = CAMPOS.some(c => c.id && falta(c)) || faltaCref || faltaCnpj
  return (
    <>
      <TituloEtapa icone={FileText} numero={3} titulo="Dados para o contrato" />
      <Cartao estilo={{ background: 'var(--color-surface-light-raised)' }}>
        <div style={{ fontSize: '14px', color: 'var(--color-text-light-primary)', lineHeight: 1.5 }}>
          <b>Vamos atualizar os seus dados para elaborar o seu contrato.</b> Já deixamos preenchido o que temos aqui. Confira e toque no lápis para corrigir o que precisar.
        </div>
      </Cartao>
      <Cartao>
        {CAMPOS.map((c, i) => c.grupo ? (
          <div key={i} style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-action-primary)', marginTop: '18px' }}>{c.grupo}</div>
        ) : (
          <Campo key={c.id} c={c} valor={valor[c.id]} onChange={v => set(c.id, v)} faltando={tentou && falta(c)} inicialEditando={!jaTinha[c.id]} />
        ))}

        <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-action-primary)', marginTop: '18px', marginBottom: '6px' }}>CREF</div>
        {!valor.sem_cref && (
          <Campo c={{ id: 'numero_cref', rotulo: 'Número do CREF' }} valor={valor.numero_cref} onChange={v => set('numero_cref', v)} faltando={tentou && faltaCref} inicialEditando={!jaTinha.numero_cref} />
        )}
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 0', fontSize: '14px', color: 'var(--color-text-light-primary)', cursor: 'pointer' }}>
          <input type="checkbox" checked={!!valor.sem_cref} onChange={e => set('sem_cref', e.target.checked)} style={{ width: '20px', height: '20px', accentColor: 'var(--color-action-primary)' }} />
          Não tenho CREF
        </label>

        <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-action-primary)', marginTop: '12px', marginBottom: '6px' }}>CNPJ</div>
        {!valor.sem_cnpj && (
          <Campo c={{ id: 'cnpj', rotulo: 'Número do CNPJ', modo: 'numeric', mascara: mascararCNPJ }} valor={valor.cnpj} onChange={v => set('cnpj', v)} faltando={tentou && faltaCnpj} inicialEditando={!jaTinha.cnpj} />
        )}
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 0', fontSize: '14px', color: 'var(--color-text-light-primary)', cursor: 'pointer' }}>
          <input type="checkbox" checked={!!valor.sem_cnpj} onChange={e => set('sem_cnpj', e.target.checked)} style={{ width: '20px', height: '20px', accentColor: 'var(--color-action-primary)' }} />
          Não tenho CNPJ
        </label>
      </Cartao>
      <BotaoPrincipal desabilitado={enviando} onClick={() => {
        if (algumaFalta) { setTentou(true); toast.error('Preencha os campos destacados em vermelho.', { style: toastStyle }); return }
        if (valor.sem_cnpj) { setAvisoCnpj(true); return }
        onEnviar()
      }}>{enviando ? 'Enviando...' : 'Enviar'}</BotaoPrincipal>
      <button type="button" onClick={onVoltar} style={botaoTexto}><ChevronLeft size={14} /> Voltar à agenda</button>

      {avisoCnpj && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(30,43,36,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 50 }}>
          <div style={{ background: 'var(--color-surface-light-overlay)', borderRadius: '18px', padding: '22px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '1px', color: 'var(--color-state-warning)', textTransform: 'uppercase', marginBottom: '8px' }}>Atenção</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: '700', color: 'var(--color-text-light-primary)', lineHeight: 1.25 }}>Você vai precisar abrir um CNPJ</div>
            <div style={{ fontSize: '14px', color: 'var(--color-text-light-secondary)', marginTop: '10px', lineHeight: 1.55 }}>
              Para regularizar a sua situação com a empresa Procopio, você precisará fazer o seu CNPJ o mais breve possível. Assim que tiver o número, avise a coordenação.
            </div>
            <div style={{ display: 'grid', gap: '8px', marginTop: '18px' }}>
              <BotaoPrincipal desabilitado={enviando} onClick={() => { setAvisoCnpj(false); onEnviar() }}>Entendi, enviar</BotaoPrincipal>
              <button type="button" onClick={() => setAvisoCnpj(false)} style={{ ...botaoSecundario }}>Voltar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ---------- página ----------
export function AtualizacaoProfessorPage({ infoLogado, onConcluir }) {
  const logado = !!infoLogado
  const teste = !logado && window.location.pathname.split('/').pop() === 'teste'
  const [info, setInfo] = useState(null)       // null = carregando, false = link inválido
  const [etapa, setEtapa] = useState(0)        // 0 abertura, 1 uniforme, 2 janeiro, 3 dados, 4 fim
  const [uniforme, setUniforme] = useState({})
  const [fora, setFora] = useState(new Set())
  const [disp, setDisp] = useState(null)
  const [obsJaneiro, setObsJaneiro] = useState('')
  const [dados, setDados] = useState({})
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    async function carregar() {
      const d = logado ? infoLogado : teste ? TESTE : null
      if (!d) { setInfo(false); return }
      const base = d.dados || {}
      setDados({ ...base, nacionalidade: base.nacionalidade || 'Brasileira', sem_cref: false, sem_cnpj: false })
      setInfo(d)
    }
    carregar()
  }, [logado, teste]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { window.scrollTo(0, 0); document.querySelector('.atl-rolagem')?.scrollTo(0, 0) }, [etapa])

  function toggle(d) {
    setFora(s => { const n = new Set(s); if (n.has(d)) n.delete(d); else n.add(d); return n })
  }

  async function enviar() {
    setEnviando(true)
    const respostas = {
      uniforme,
      janeiro: { dias_fora: [...fora].sort((a, b) => a - b).map(d => `${ANO}-01-${pad(d)}`), disponivel_a_partir: disp ? isoData(disp.data) : null, observacao: obsJaneiro.trim() },
      dados: { ...dados, cpf: String(dados.cpf || '').replace(/\D/g, ''), telefone: String(dados.telefone || '').replace(/\D/g, ''), cep: String(dados.cep || '').replace(/\D/g, ''), cnpj: dados.sem_cnpj ? '' : String(dados.cnpj || '').replace(/\D/g, '') },
    }
    try {
      if (teste) { await new Promise(r => setTimeout(r, 700)); console.info('[modo teste] respostas que seriam gravadas:', respostas) }
      else {
        const { error } = await supabase.rpc('salvar_minha_atualizacao', { p_respostas: respostas })
        if (error) throw error
      }
      setEtapa(4)
    } catch (e) {
      toast.error('Não foi possível enviar: ' + e.message, { style: toastStyle })
    } finally { setEnviando(false) }
  }

  const primeiroNome = info ? String(info.nome || '').split(' ')[0] : ''

  return (
    <div className="atl-rolagem" style={{ height: '100dvh', overflowY: 'auto', WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain', boxSizing: 'border-box', backgroundColor: 'var(--color-surface-light-base)', fontFamily: 'var(--font-family-sans)' }}>
      <CabecalhoRelatorio titulo="ATUALIZAÇÃO DE CADASTRO 2027" subtitulo="PROCOPIO · PROFESSORES" />
      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '20px 18px 40px', boxSizing: 'border-box' }}>
        {teste && (
          <div style={{ fontSize: '12.5px', color: 'var(--color-state-info)', background: 'color-mix(in srgb, var(--color-state-info) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-state-info) 30%, transparent)', borderRadius: '10px', padding: '10px 12px', marginBottom: '16px' }}>
            <b>Modo teste.</b> Professor fictício, nada é gravado.
          </div>
        )}
        {info === null && <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-light-muted)' }}>Carregando...</div>}
        {info === false && (
          <div style={{ textAlign: 'center', padding: '50px 10px' }}>
            <XCircle size={40} color="var(--color-state-danger)" />
            <div style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-light-primary)', marginTop: '12px' }}>Link inválido</div>
            <div style={{ fontSize: '14px', color: 'var(--color-text-light-secondary)', marginTop: '6px' }}>Confira se você abriu o link que recebeu no WhatsApp.</div>
          </div>
        )}
        {info && etapa === 0 && (
          <div style={{ padding: '10px 0' }}>
            <Cartao estilo={{ padding: '22px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '25px', fontWeight: '700', color: 'var(--color-text-light-primary)', lineHeight: 1.25 }}>Olá, {primeiroNome}!</div>
              <div style={{ fontSize: '15px', color: 'var(--color-text-light-secondary)', marginTop: '10px', lineHeight: 1.55 }}>
                Antes de entrar no ProCoach, precisamos que você atualize algumas informações. São 3 etapas rápidas:
              </div>
              <div style={{ display: 'grid', gap: '10px', margin: '16px 0 4px' }}>
                {[[Shirt, 'Pedido de uniforme'], [CalendarDays, 'Sua agenda de janeiro'], [FileText, 'Dados para o contrato']].map(([Icone, t], i) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14.5px', fontWeight: '600', color: 'var(--color-text-light-primary)' }}>
                    <span style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'color-mix(in srgb, var(--color-action-primary) 12%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icone size={17} color="var(--color-action-primary)" />
                    </span>
                    {i + 1}. {t}
                  </div>
                ))}
              </div>
            </Cartao>
            <BotaoPrincipal onClick={() => setEtapa(1)}>Prosseguir</BotaoPrincipal>
            {logado && <button type="button" onClick={() => supabase.auth.signOut()} style={botaoTexto}>Sair da conta</button>}
          </div>
        )}
        {info && etapa >= 1 && etapa < 4 && (
          <>
            <Progresso etapa={etapa} />
            {etapa === 1 && <EtapaUniforme valor={uniforme} onChange={setUniforme} onContinuar={() => setEtapa(2)} />}
            {etapa === 2 && <EtapaJaneiro diasSemana={info.dias_semana || []} fora={fora} onToggle={toggle} obs={obsJaneiro} onObs={setObsJaneiro} onVoltar={() => setEtapa(1)} onConfirmado={d => { setDisp(d); setEtapa(3) }} />}
            {etapa === 3 && <EtapaDados inicial={info.dados || {}} valor={dados} onChange={setDados} onVoltar={() => setEtapa(2)} onEnviar={enviar} enviando={enviando} />}
          </>
        )}
        {etapa === 4 && (
          <div style={{ textAlign: 'center', padding: '40px 10px' }}>
            <CheckCircle2 size={52} color="var(--color-state-success)" />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '700', color: 'var(--color-text-light-primary)', marginTop: '14px' }}>Tudo certo, {primeiroNome}!</div>
            <div style={{ fontSize: '14.5px', color: 'var(--color-text-light-secondary)', marginTop: '10px', lineHeight: 1.55 }}>
              Recebemos as suas respostas. Muito obrigado!
              <br /><br />Desejamos a você um ótimo Ano Novo e uma excelente virada de ano. Contamos com você em 2027!
            </div>
            {(logado || teste) && (
              <div style={{ marginTop: '24px' }}>
                <BotaoPrincipal onClick={() => logado ? onConcluir?.() : window.location.reload()}>{logado ? 'Entrar no ProCoach' : 'Recomeçar o teste'}</BotaoPrincipal>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
