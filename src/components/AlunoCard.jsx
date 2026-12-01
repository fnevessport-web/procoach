import { useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Camera, MessageCircle, ChevronRight, ClipboardList, Plus, Trophy, UserX, Phone, UserPlus } from 'lucide-react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import {
  useAlunoCompleto, useHistoricoNivel,
  useDimensoesModalidade, useAvaliacoesModalidade, useHistoricoPresencaModalidade,
} from '../hooks/useAlunos'
import { useReposicoesDoAluno } from '../hooks/useAulas'
import { useProfessoresDoAlunoNaModalidade } from '../hooks/useProfessoresDoAluno'
import { useAbrirConversaDoAluno } from '../hooks/useMensagens'
import { calcStatusPorPrazo } from '../constants/reposicao'
import { ICONES_MODALIDADES } from '../constants/modalidades'
import { getFeriado } from '../constants/feriados'
import { supabase } from '../lib/supabase'
import { abrirWhatsApp } from '../lib/telefone'
import useAppStore from '../store/useAppStore'
import { Modal } from './ui/Modal'
import { Loading, EmptyState } from './ui/Loading'
import { PainelReposicoesAluno } from './PainelReposicoesAluno'
import { ResumoReposicaoAluno } from './ResumoReposicaoAluno'
import { GradeSemanalReposicao } from './GradeSemanalReposicao'
import { EvolucaoTecnicaTenis } from './EvolucaoTecnicaTenis'
import { BlocoPontuacaoBeyond } from './BlocoPontuacaoBeyond'
import { ConquistasCard } from './ConquistasCard'
import { SeletorFaixaEtariaManual } from './SeletorFaixaEtariaManual'
import toast from 'react-hot-toast'

const toastStyle = {
  background: 'var(--color-surface-light-raised)', color: 'var(--color-text-light-primary)',
  border: '1px solid rgba(165,76,46,0.3)',
  borderRadius: '10px', fontSize: '13px',
}

const TIPO_VINCULO_LABEL = {
  conjuge: 'Cônjuge',
  filho: 'Filho(a)',
  responsavel: 'Responsável',
}

// Falta justificada em azul (info): é a falta que gera crédito de reposição, diferente da falta comum.
const STATUS_PRESENCA_LABEL = {
  presente: { label: 'Presente', cor: 'var(--color-state-success)' },
  falta: { label: 'Falta', cor: 'var(--color-state-danger)' },
  falta_justificada: { label: 'Falta just. · gera reposição', cor: 'var(--color-state-info)' },
}

// Topo da ficha: total de reposições pra usar (qualquer origem: chuva, falta avisada...) e
// quantos dias faltam pra vencer a mais próxima. Pedido de 24/11/2026: acesso rápido a isso.
function DestaqueReposicoes({ alunoId }) {
  const { data: repos } = useReposicoesDoAluno(alunoId)
  if (!repos) return null
  const hoje = format(new Date(), 'yyyy-MM-dd')
  const pendentes = repos.filter(r => r.status === 'pendente' && (!r.data_limite || r.data_limite >= hoje))
  const agendadas = repos.filter(r => r.status === 'agendada' && (r.aula_reposicao?.data_aula || '') >= hoje)
  const comPrazo = pendentes.filter(r => r.data_limite).sort((a, b) => a.data_limite.localeCompare(b.data_limite))
  const proxima = comPrazo[0]
  const prazo = proxima ? calcStatusPorPrazo(proxima.data_limite) : null
  const qtdNoDia = proxima ? comPrazo.filter(r => r.data_limite === proxima.data_limite).length : 0
  const fmtData = d => format(new Date(d + 'T12:00'), 'dd/MM')

  const caixa = {
    flex: '1 1 120px', minWidth: 0, padding: '12px 14px', borderRadius: '14px', boxSizing: 'border-box',
    backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)',
  }
  const numero = cor => ({ fontFamily: 'var(--font-display)', fontSize: '38px', fontWeight: 700, lineHeight: 1, color: cor })
  const legenda = { fontSize: '11.5px', color: 'var(--color-text-light-secondary)', marginTop: '6px', lineHeight: 1.35 }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
      <div style={caixa}>
        <div style={numero(pendentes.length ? 'var(--color-state-info)' : 'var(--color-text-light-muted)')}>{pendentes.length}</div>
        <div style={legenda}>
          <strong style={{ color: 'var(--color-text-light-primary)' }}>{pendentes.length === 1 ? 'reposição para usar' : 'reposições para usar'}</strong>
          {agendadas.length > 0 && <><br />+ {agendadas.length} já agendada{agendadas.length > 1 ? 's' : ''}</>}
        </div>
      </div>
      <div style={caixa}>
        {prazo ? (
          <>
            <div style={numero(prazo.cor)}>{Math.max(prazo.diasRestantes, 0)}<span style={{ fontSize: '16px', marginLeft: '3px' }}>{prazo.diasRestantes === 1 ? 'dia' : 'dias'}</span></div>
            <div style={legenda}>
              <strong style={{ color: 'var(--color-text-light-primary)' }}>
                {prazo.diasRestantes <= 0 ? 'vence hoje' : 'para vencer'}
              </strong>{' '}
              {qtdNoDia > 1 ? `${qtdNoDia} reposições` : '1 reposição'} em {fmtData(proxima.data_limite)}
              {comPrazo.length > qtdNoDia && <><br />{comPrazo.length - qtdNoDia} vence{comPrazo.length - qtdNoDia > 1 ? 'm' : ''} depois</>}
            </div>
          </>
        ) : (
          <>
            <div style={numero('var(--color-text-light-muted)')}>-</div>
            <div style={legenda}>{pendentes.length ? 'sem data de vencimento' : 'nenhuma reposição pendente'}</div>
          </>
        )}
      </div>
    </div>
  )
}

const DIA_SEMANA_LABEL = { domingo: 'DOM', segunda: 'SEG', terca: 'TER', quarta: 'QUA', quinta: 'QUI', sexta: 'SEX', sabado: 'SAB' }
const DIAS_SEMANA_POR_INDICE = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']

// Aula em dia de feriado não aconteceu, mas fica com o status padrão ("presente") no banco e para
// o aluno parecia presença. Nunca entra na contagem de presença/falta e aparece como "Feriado".
const ehAulaDeFeriado = p => !!getFeriado(p.aulas?.data_aula)

function diaSemanaLabel(dataStr) {
  const [ano, mes, dia] = dataStr.split('-').map(Number)
  return DIA_SEMANA_LABEL[DIAS_SEMANA_POR_INDICE[new Date(ano, mes - 1, dia).getDay()]]
}

// Agrupa presenças por mês/ano (mais recente primeiro) — cada grupo já vem ordenado por data
// decrescente por dentro, pronto pra virar um acordeão em vez de uma lista única enorme.
function agruparPresencasPorMes(presencas) {
  const grupos = {}
  presencas.forEach(p => {
    const dataAula = p.aulas?.data_aula
    if (!dataAula) return
    const chave = dataAula.slice(0, 7)
    if (!grupos[chave]) grupos[chave] = []
    grupos[chave].push(p)
  })
  return Object.entries(grupos)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([chave, itens]) => ({
      chave,
      label: format(new Date(chave + '-01T12:00'), 'MMM/yy', { locale: ptBR }).toUpperCase().replace('.', ''),
      itens: [...itens].sort((a, b) => (b.aulas.data_aula || '').localeCompare(a.aulas.data_aula || '')),
    }))
}

// Silhueta padrão quando o aluno não tem foto — mesmo círculo com anel gradiente
// usado no card do professor, só que com um ícone de pessoa no lugar das iniciais.
function SilhuetaAluno({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="var(--color-surface-light-overlay)">
      <circle cx="12" cy="8" r="4.2" />
      <path d="M12 13.5c-5.2 0-8.8 2.9-8.8 6.4V21h17.6v-1.1c0-3.5-3.6-6.4-8.8-6.4z" />
    </svg>
  )
}

function fmtData(d) {
  return d ? format(new Date(d + 'T12:00'), 'dd/MM/yyyy', { locale: ptBR }) : '—'
}

// `onAbrirAluno` (opcional): quem embute o card num pop-up (ex: agenda) troca o aluno exibido
// ali mesmo em vez de navegar pra outra página ao clicar num familiar.
export function AlunoCard({ alunoId, onAbrirAluno }) {
  const navigate = useNavigate()
  const abrirAluno = id => (onAbrirAluno ? onAbrirAluno(id) : navigate(`/cadastros/alunos/${id}`))
  const [cadastrandoVinculo, setCadastrandoVinculo] = useState(false)
  const qc = useQueryClient()
  const { data: aluno, isLoading } = useAlunoCompleto(alunoId)
  const [uploadandoFoto, setUploadandoFoto] = useState(false)
  const location = useLocation()
  const [modalidadeSel, setModalidadeSel] = useState(null)
  // Volta da agenda (botão "Voltar para o aluno" da aula aberta pela lista de presenças do mês):
  // reabre a mesma modalidade e o mesmo mês que estavam abertos antes de ir pra agenda.
  const retorno = location.state?.retornoAluno
  const [retornoAplicado, setRetornoAplicado] = useState(false)
  if (retorno && !retornoAplicado && aluno?.modalidadesDetalhe) {
    setRetornoAplicado(true)
    const m = aluno.modalidadesDetalhe.find(x => x.id === retorno.modalidadeId)
    if (m) setModalidadeSel(m)
  }
  const [adicionandoModalidade, setAdicionandoModalidade] = useState(false)
  const fotoInputRef = useRef(null)

  async function handleUploadFoto(e) {
    const file = e.target.files?.[0]
    if (!file || !alunoId) return
    setUploadandoFoto(true)
    e.target.value = ''
    try {
      const ext = file.name.split('.').pop().toLowerCase()
      const path = `alunos/${alunoId}/foto_${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage.from('uploads').upload(path, file)
      if (upErr) throw upErr
      const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(path)
      const { error } = await supabase.from('alunos').update({ foto_url: publicUrl }).eq('id', alunoId)
      if (error) throw error
      qc.invalidateQueries({ queryKey: ['aluno_completo', alunoId] })
      qc.invalidateQueries({ queryKey: ['alunos'] })
      toast.success('Foto atualizada!', { style: toastStyle })
    } catch (err) {
      toast.error('Erro ao subir foto: ' + err.message, { style: toastStyle })
    } finally {
      setUploadandoFoto(false)
    }
  }

  if (isLoading) return <Loading />
  if (!aluno) return <EmptyState icon={<UserX size={40} />} title="Aluno não encontrado" />

  return (
    <div className="fade-in">
      {/* Foto + dados básicos */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '18px' }}>
        {/* Coluna esquerda: foto e, logo abaixo dela (mesma largura), o ranking */}
        <div style={{ flexShrink: 0 }}>
          <div style={{ position: 'relative', width: 84, height: 84 }}>
            <input ref={fotoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUploadFoto} />
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--color-action-primary)', padding: '2px', boxSizing: 'border-box' }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--color-surface-light-raised)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {aluno.foto_url
                  ? <img src={aluno.foto_url} alt={aluno.nome} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <SilhuetaAluno size={40} />
                }
              </div>
            </div>
            <button onClick={() => fotoInputRef.current?.click()} style={{
              position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: '50%',
              border: 'none', backgroundColor: 'var(--color-action-primary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {uploadandoFoto ? '...' : <Camera size={13} color="var(--color-surface-light-overlay)" />}
            </button>
          </div>

          {/* Ranking — placeholder até o módulo entrar em produção (só "-" por enquanto,
              campo já deixado pronto pra receber a posição real depois). Mesma largura da
              foto (2 quadrados de 40px + 4px de gap = 84px), bem abaixo dela. */}
          <div style={{ display: 'flex', gap: '4px', marginTop: '10px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '10px', backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '800', color: 'var(--color-text-light-primary)',
              }}>
                -
              </div>
              <div style={{ fontSize: '8px', color: 'var(--ficha-cabecalho-texto-sec, var(--color-text-light-secondary))', marginTop: '3px' }}>Categoria</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '10px', backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '800', color: 'var(--color-text-light-primary)',
              }}>
                -
              </div>
              <div style={{ fontSize: '8px', color: 'var(--ficha-cabecalho-texto-sec, var(--color-text-light-secondary))', marginTop: '3px' }}>Geral</div>
            </div>
          </div>
        </div>

        {/* Coluna direita: nome, conquistas e metas */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--ficha-cabecalho-texto, var(--color-text-light-primary))', lineHeight: 1.25 }}>
            {aluno.nome}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '4px' }}>
            {aluno.menor_idade && (
              <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '5px', backgroundColor: 'rgba(165,76,46,0.15)', color: 'var(--color-action-primary)', fontWeight: '600' }}>
                menor de idade
              </span>
            )}
          </div>

          {/* Conquistas — dentro da coluna do nome (não embaixo da foto inteira), pra ficar
              logo abaixo do nome mesmo, sem o espaço vazio que sobrava quando a foto (mais alta
              que o texto) empurrava esse bloco pra baixo. */}
          <div style={{ marginTop: '6px' }}>
            <ConquistasCard alunoId={aluno.id} />
          </div>

          {aluno.telefone && (
            <div style={{ marginTop: '8px' }}>
              <BotoesContato telefone={aluno.telefone} />
            </div>
          )}
        </div>
      </div>

      {/* Reposições em destaque: saldo e quantos dias faltam pra vencer a próxima */}
      <DestaqueReposicoes alunoId={aluno.id} />

      {/* Dados pessoais */}
      <div style={{ backgroundColor: 'var(--color-surface-light-raised)', borderRadius: '14px', border: '1px solid var(--color-border-light)', padding: '14px 16px', marginBottom: '20px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', fontWeight: '700' }}>
          Dados pessoais
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <DadoLinha label="CPF" valor={aluno.cpf} />
          <DadoLinha label="Data de nascimento" valor={fmtData(aluno.data_nascimento)} placeholder="—" mostrarSempre={!!aluno.data_nascimento} />
          <DadoLinha label="E-mail" valor={aluno.email} />
          {aluno.menor_idade && !aluno.nome_responsavel && !aluno.telefone_responsavel && (
            <DadoLinha label="Responsável" valor={null} />
          )}
        </div>

        {(aluno.nome_responsavel || aluno.telefone_responsavel || aluno.nome_responsavel_2 || aluno.telefone_responsavel_2) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border-light)' }}>
            {[[aluno.nome_responsavel, aluno.telefone_responsavel], [aluno.nome_responsavel_2, aluno.telefone_responsavel_2]]
              .filter(([nome, tel]) => nome || tel)
              .map(([nome, tel], i) => (
                <div key={i}>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)', marginBottom: '4px' }}>
                    Responsável {i + 1}{nome && <span style={{ color: 'var(--color-text-light-primary)', fontWeight: '600' }}> · {nome}</span>}
                  </div>
                  {tel
                    ? <BotoesContato telefone={tel} />
                    : <span style={{ fontSize: '12px', color: 'var(--color-text-light-muted)' }}>Sem telefone</span>}
                </div>
              ))}
          </div>
        )}

        {!aluno.data_nascimento && (
          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border-light)' }}>
            <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', marginBottom: '8px' }}>
              Faixa etária (pra avaliação técnica, enquanto não tem data de nascimento) — só
              professor/gestor veem isso
            </div>
            <SeletorFaixaEtariaManual alunoId={aluno.id} valorAtual={aluno.faixa_etaria_manual} />
          </div>
        )}
      </div>

      {/* Família */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>
            Família
          </div>
          <button onClick={() => setCadastrandoVinculo(true)} style={{
            display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '7px', border: 'none',
            backgroundColor: 'rgba(165,76,46,0.12)', color: 'var(--color-action-primary)', cursor: 'pointer', fontSize: '11px', fontWeight: '600',
          }}>
            <UserPlus size={12} /> {aluno.menor_idade ? 'Cadastrar Pai/Mãe' : 'Cadastrar Filhos'}
          </button>
        </div>
        {aluno.familia.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--color-text-light-muted)' }}>Nenhum vínculo cadastrado</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {aluno.familia.map(v => {
              const clicavel = !!v.vinculo_aluno_id
              const conteudo = (
                <>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: '13px', color: 'var(--color-text-light-primary)', fontWeight: '600' }}>{v.nome_vinculo}</span>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)', marginLeft: '8px' }}>{TIPO_VINCULO_LABEL[v.tipo_vinculo] || v.tipo_vinculo}</span>
                  </div>
                  {clicavel && <ChevronRight size={16} color="var(--color-text-light-secondary)" />}
                </>
              )
              return clicavel ? (
                <button key={v.id} onClick={() => abrirAluno(v.vinculo_aluno_id)} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)', borderRadius: '10px',
                  padding: '10px 12px', cursor: 'pointer', textAlign: 'left', width: '100%',
                }}>
                  {conteudo}
                </button>
              ) : (
                <div key={v.id} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '10px 12px',
                }}>
                  {conteudo}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modalidades */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>
            Modalidades
          </div>
          <button
            onClick={() => setAdicionandoModalidade(true)}
            title="Adicionar modalidade"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', width: 22, height: 22,
              borderRadius: '7px', border: 'none', backgroundColor: 'rgba(165,76,46,0.12)', color: 'var(--color-action-primary)', cursor: 'pointer',
            }}
          >
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </div>
        {aluno.modalidadesDetalhe.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--color-text-light-muted)' }}>Nenhuma modalidade matriculada</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {aluno.modalidadesDetalhe.map(m => {
              const cor = m.cor_hex || 'var(--color-action-primary)'
              const icone = ICONES_MODALIDADES[m.nome]
              return (
                <button key={m.id} onClick={() => setModalidadeSel(m)} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  backgroundColor: 'var(--color-surface-light-raised)', border: `1px solid ${cor}33`, borderRadius: '12px',
                  padding: '12px 14px', cursor: 'pointer', textAlign: 'left', width: '100%',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '10px', flexShrink: 0,
                    backgroundColor: `${cor}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                  }}>
                    {icone
                      ? <img src={icone} alt={m.nome} style={{ width: 22, height: 22, objectFit: 'contain' }} />
                      : <Trophy size={17} color={cor} />
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: cor, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      {m.nome}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-text-light-primary)', fontWeight: '600', marginTop: '2px' }}>
                      {m.nivelAtual || 'Nível não definido'}
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--color-text-light-secondary)" />
                </button>
              )
            })}
          </div>
        )}
      </div>

      {cadastrandoVinculo && (
        <ModalCadastrarVinculo
          aluno={aluno}
          idsJaVinculados={aluno.familia.map(v => v.vinculo_aluno_id).filter(Boolean)}
          onClose={() => setCadastrandoVinculo(false)}
        />
      )}

      {adicionandoModalidade && (
        <ModalAdicionarModalidade
          alunoId={aluno.id}
          modalidadesJaVinculadas={aluno.modalidadesDetalhe.map(m => m.id)}
          onClose={() => setAdicionandoModalidade(false)}
        />
      )}

      {/* Frequência + saldo de reposição de chuva (mesma leitura do link /reposicao) */}
      <div style={{ marginTop: '20px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', fontWeight: '700' }}>
          Frequência e reposições de chuva
        </div>
        <ResumoReposicaoAluno alunoId={alunoId} />
      </div>

      {/* Minhas Reposições */}
      <div style={{ marginTop: '20px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', fontWeight: '700' }}>
          Minhas Reposições
        </div>
        <PainelReposicoesAluno alunoId={alunoId} alunoNome={aluno.nome} />
      </div>

      {modalidadeSel && (
        <ModalDetalheModalidade
          aluno={aluno}
          modalidade={modalidadeSel}
          mesInicial={retorno?.modalidadeId === modalidadeSel.id ? retorno.mes : null}
          onClose={() => setModalidadeSel(null)}
        />
      )}
    </div>
  )
}

function DadoLinha({ label, valor, placeholder = 'Não informado', mostrarSempre }) {
  const temValor = mostrarSempre || (valor && valor !== '—')
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
      <span style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '13px', color: temValor ? 'var(--color-text-light-primary)' : 'var(--color-text-light-muted)', textAlign: 'right' }}>
        {temValor ? valor : placeholder}
      </span>
    </div>
  )
}

// WhatsApp + ligação direta pro mesmo número — contato rápido a partir da ficha (inclusive
// aberta como pop-up na agenda, no meio da aula).
function BotoesContato({ telefone }) {
  const digitos = telefone.replace(/\D/g, '')
  const comDdi = digitos.length > 11 ? digitos : `55${digitos}`
  const estiloBotao = {
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '8px',
    fontSize: '12px', textDecoration: 'none', fontWeight: '600',
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      <button onClick={() => abrirWhatsApp(telefone)} style={{ ...estiloBotao, border: 'none', cursor: 'pointer', backgroundColor: 'rgba(37,211,102,0.12)', color: '#25D166' }}>
        <MessageCircle size={13} /> {telefone}
      </button>
      <a href={`tel:+${comDdi}`} style={{ ...estiloBotao, backgroundColor: 'var(--color-surface-light-overlay)', color: 'var(--color-text-light-primary)', border: '1px solid var(--color-border-light)' }}>
        <Phone size={13} /> Ligar
      </a>
    </div>
  )
}

// "Cadastrar Pai/Mãe" (ficha de menor) / "Cadastrar Filhos" (ficha de adulto). Vínculo com outro
// aluno grava os dois lados em aluno_familia (o pai passa a ver o filho e vice-versa); quem não
// é aluno entra só pelo nome, sem link.
function ModalCadastrarVinculo({ aluno, idsJaVinculados, onClose }) {
  const qc = useQueryClient()
  const ehMenor = !!aluno.menor_idade
  const [busca, setBusca] = useState('')
  const [salvando, setSalvando] = useState(false)
  const termo = busca.trim()

  const { data: resultados, isFetching } = useQuery({
    queryKey: ['busca_vinculo_aluno', termo],
    queryFn: async () => {
      const { data, error } = await supabase.from('alunos').select('id, nome, data_nascimento, menor_idade')
        .ilike('nome', `%${termo}%`).eq('ativo', true).order('nome').limit(8)
      if (error) throw error
      return data || []
    },
    enabled: termo.length >= 2,
  })
  const candidatos = (resultados || []).filter(a => a.id !== aluno.id && !idsJaVinculados.includes(a.id))

  function atualizar(ids) {
    ids.forEach(id => {
      qc.invalidateQueries({ queryKey: ['aluno_completo', id] })
      qc.invalidateQueries({ queryKey: ['aluno_familia', id] })
    })
  }

  async function vincularAluno(outro) {
    setSalvando(true)
    try {
      const [responsavel, filho] = ehMenor ? [outro, aluno] : [aluno, outro]
      const { error } = await supabase.from('aluno_familia').insert([
        { aluno_id: responsavel.id, vinculo_aluno_id: filho.id, nome_vinculo: filho.nome, tipo_vinculo: 'filho' },
        { aluno_id: filho.id, vinculo_aluno_id: responsavel.id, nome_vinculo: responsavel.nome, tipo_vinculo: 'responsavel' },
      ])
      if (error) throw error
      atualizar([aluno.id, outro.id])
      toast.success(`${outro.nome} vinculado(a)!`, { style: toastStyle })
      onClose()
    } catch (err) {
      toast.error('Erro ao vincular: ' + err.message, { style: toastStyle })
    } finally {
      setSalvando(false)
    }
  }

  async function salvarSoNome() {
    if (!termo) return
    setSalvando(true)
    try {
      const { error } = await supabase.from('aluno_familia').insert({
        aluno_id: aluno.id, vinculo_aluno_id: null, nome_vinculo: termo, tipo_vinculo: ehMenor ? 'responsavel' : 'filho',
      })
      if (error) throw error
      atualizar([aluno.id])
      toast.success('Vínculo cadastrado!', { style: toastStyle })
      onClose()
    } catch (err) {
      toast.error('Erro ao salvar: ' + err.message, { style: toastStyle })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={ehMenor ? 'Cadastrar Pai/Mãe' : 'Cadastrar Filhos'} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          autoFocus
          value={busca}
          onChange={e => setBusca(e.target.value)}
          placeholder={ehMenor ? 'Nome do pai ou da mãe' : 'Nome do filho ou da filha'}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: '10px', boxSizing: 'border-box', outline: 'none',
            border: '1px solid var(--color-border-light)', backgroundColor: 'var(--color-surface-light-raised)',
            color: 'var(--color-text-light-primary)', fontSize: '13px',
          }}
        />
        {termo.length >= 2 && (
          <>
            <div style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)' }}>
              {isFetching ? 'Buscando...' : candidatos.length ? 'Alunos cadastrados — toque pra vincular:' : 'Nenhum aluno encontrado com esse nome.'}
            </div>
            {candidatos.map(a => (
              <button key={a.id} disabled={salvando} onClick={() => vincularAluno(a)} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%', textAlign: 'left',
                padding: '10px 12px', borderRadius: '10px', cursor: 'pointer',
                backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-light-primary)', fontWeight: '600' }}>{a.nome}</span>
                <span style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)' }}>{a.data_nascimento ? fmtData(a.data_nascimento) : ''}</span>
              </button>
            ))}
            <button disabled={salvando} onClick={salvarSoNome} style={{
              padding: '9px', borderRadius: '10px', border: '1px dashed var(--color-border-light)', background: 'none',
              color: 'var(--color-text-light-secondary)', fontSize: '12px', cursor: 'pointer',
            }}>
              Não é aluno: salvar só o nome "{termo}"
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

// Adiciona uma modalidade nova ao aluno sem mexer nas que ele já tem — diferente do fluxo de
// edição completa em AlunosPage.jsx (que apaga e reinsere todo mundo), aqui é só um insert
// simples pro botão "+" da ficha do aluno.
function ModalAdicionarModalidade({ alunoId, modalidadesJaVinculadas, onClose }) {
  const qc = useQueryClient()
  const [adicionando, setAdicionando] = useState(null)
  const { data: todasModalidades, isLoading } = useQuery({
    queryKey: ['modalidades_clube'],
    queryFn: async () => {
      const { data, error } = await supabase.from('modalidades').select('id, nome, cor_hex').order('nome')
      if (error) throw error
      return data || []
    },
  })

  const disponiveis = (todasModalidades || []).filter(m => !modalidadesJaVinculadas.includes(m.id))

  async function handleAdicionar(modalidadeId) {
    setAdicionando(modalidadeId)
    try {
      const { error } = await supabase.from('alunos_modalidades').insert({ aluno_id: alunoId, modalidade_id: modalidadeId })
      if (error) throw error
      qc.invalidateQueries({ queryKey: ['aluno_completo', alunoId] })
      toast.success('Modalidade adicionada!', { style: toastStyle })
      onClose()
    } catch (err) {
      toast.error('Erro ao adicionar modalidade: ' + err.message, { style: toastStyle })
    } finally {
      setAdicionando(null)
    }
  }

  return (
    <Modal open onClose={onClose} title="Adicionar modalidade" size="sm">
      {isLoading ? (
        <Loading />
      ) : disponiveis.length === 0 ? (
        <div style={{ fontSize: '12px', color: 'var(--color-text-light-muted)', textAlign: 'center', padding: '12px' }}>
          O aluno já está matriculado em todas as modalidades do clube.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {disponiveis.map(m => {
            const cor = m.cor_hex || 'var(--color-action-primary)'
            const icone = ICONES_MODALIDADES[m.nome]
            return (
              <button
                key={m.id}
                onClick={() => handleAdicionar(m.id)}
                disabled={!!adicionando}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  backgroundColor: 'var(--color-surface-light-overlay)', border: `1px solid ${cor}33`, borderRadius: '12px',
                  padding: '12px 14px', cursor: adicionando ? 'default' : 'pointer', textAlign: 'left', width: '100%',
                  opacity: adicionando && adicionando !== m.id ? 0.5 : 1,
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: '9px', flexShrink: 0,
                  backgroundColor: `${cor}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                }}>
                  {icone
                    ? <img src={icone} alt={m.nome} style={{ width: 20, height: 20, objectFit: 'contain' }} />
                    : <Trophy size={15} color={cor} />
                  }
                </div>
                <span style={{ fontSize: '13px', color: 'var(--color-text-light-primary)', fontWeight: '600' }}>
                  {adicionando === m.id ? 'Adicionando...' : m.nome}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </Modal>
  )
}

function SecaoTitulo({ children }) {
  return (
    <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
      {children}
    </div>
  )
}

function CardVazio({ texto }) {
  return (
    <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'var(--color-surface-light-overlay)', border: '1px dashed var(--color-border-light)', textAlign: 'center', fontSize: '12px', color: 'var(--color-text-light-secondary)' }}>
      {texto}
    </div>
  )
}

// Lista os professores atualmente titulares de alguma turma do aluno nessa modalidade, com
// atalho de mensagem direta por professor — pra combinar avaliações quando o aluno tem mais
// de um professor (fase 2 do módulo de evolução técnica). Some da tela se não achar nenhum
// (ex.: aluno avulso, sem turma fixa nessa modalidade).
function SecaoProfessoresModalidade({ aluno, modalidadeId, onClose }) {
  const navigate = useNavigate()
  const { user } = useAppStore()
  const { data: professores, isLoading } = useProfessoresDoAlunoNaModalidade(aluno.id, modalidadeId)
  const abrirConversa = useAbrirConversaDoAluno()

  if (isLoading || !professores?.length) return null

  async function handleMensagem(outroUserId) {
    try {
      const conversaId = await abrirConversa.mutateAsync({ alunoId: aluno.id, outroUserId })
      onClose()
      navigate('/mensagens', { state: { conversaId } })
    } catch {
      toast.error('Não foi possível abrir a conversa.', { style: toastStyle })
    }
  }

  return (
    <div>
      <SecaoTitulo>Professores desta modalidade</SecaoTitulo>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {professores.map(p => {
          const souEu = p.userId === user?.id
          return (
            <div key={p.professorId} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 12px', borderRadius: '9px', backgroundColor: 'var(--color-surface-light-overlay)', border: '1px solid var(--color-border-light)',
            }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-light-primary)' }}>{p.nome}{souEu ? ' (você)' : ''}</span>
              {!souEu && p.userId && (
                <button
                  onClick={() => handleMensagem(p.userId)}
                  disabled={abrirConversa.isPending}
                  title={`Mensagem para ${p.nome}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '5px 9px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                    backgroundColor: 'rgba(30,43,36,0.06)', color: 'var(--color-text-light-secondary)', fontSize: '11px', fontWeight: '600',
                  }}
                >
                  <MessageCircle size={12} /> Mensagem
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ModalDetalheModalidade({ aluno, modalidade, mesInicial = null, onClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const cor = modalidade.cor_hex || 'var(--color-action-primary)'

  const { data: historicoNivel, isLoading: loadingNivel } = useHistoricoNivel(aluno.id, modalidade.id)
  const { data: dimensoes } = useDimensoesModalidade(modalidade.id)
  const { data: avaliacoes, isLoading: loadingAvaliacoes } = useAvaliacoesModalidade(aluno.id, modalidade.id)
  const { data: presencas, isLoading: loadingPresencas } = useHistoricoPresencaModalidade(aluno.id, modalidade.id, modalidade.nome)
  const { data: reposicoesTodas } = useReposicoesDoAluno(aluno.id)
  const [mesSelecionado, setMesSelecionado] = useState(mesInicial)
  const [agendando, setAgendando] = useState(null)

  const ultimaAvaliacao = avaliacoes?.length ? avaliacoes[avaliacoes.length - 1] : null
  const reposicoesModalidade = (reposicoesTodas || []).filter(r => r.modalidades?.id === modalidade.id)
  const presencasPorMes = useMemo(() => agruparPresencasPorMes(presencas || []), [presencas])
  const grupoSelecionado = presencasPorMes.find(g => g.chave === mesSelecionado) || null

  // FIFO: sempre agenda a falta pendente mais antiga desta modalidade, não importa qual item
  // da lista foi clicado — mesma regra já usada em PainelReposicoesAluno.jsx.
  function iniciarAgendamentoReposicao() {
    const pendentes = reposicoesModalidade
      .filter(r => r.status === 'pendente')
      .sort((a, b) => (a.aula_origem?.data_aula || '').localeCompare(b.aula_origem?.data_aula || ''))
    const maisAntiga = pendentes[0]
    setAgendando({
      proximaFalta: maisAntiga?.aula_origem?.data_aula ? { dataAula: maisAntiga.aula_origem.data_aula } : null,
    })
  }

  function abrirAula(dataStr, aulaId) {
    if (!dataStr || !aulaId) return
    onClose()
    // Abre a aula direto na agenda (abrirAoDestacar) e leva o caminho de volta pra ficha do aluno,
    // com a modalidade e o mês que estavam abertos (botão "Voltar para o aluno" na aula e no topo).
    navigate('/aulas', {
      state: {
        data: dataStr, highlightAulaId: aulaId, abrirAoDestacar: true,
        voltarAluno: { path: location.pathname, nome: aluno.nome, modalidadeId: modalidade.id, mes: mesSelecionado },
      },
    })
  }

  const radarData = (dimensoes || []).map(d => ({
    dimensao: d.nome_dimensao,
    valor: ultimaAvaliacao?.dimensoes?.[d.nome_dimensao] ?? 0,
  }))

  const evolucaoData = (avaliacoes || []).map(a => ({
    data: format(new Date(a.data_avaliacao + 'T12:00'), 'dd/MM', { locale: ptBR }),
    nota: a.nota_geral,
  }))

  return (
    <Modal open onClose={onClose} title={modalidade.nome} size="md">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

        {/* Nível atual em destaque */}
        <div style={{
          textAlign: 'center', padding: '20px', borderRadius: '14px',
          backgroundColor: `${cor}12`, border: `1px solid ${cor}33`,
        }}>
          <div style={{ fontSize: '10px', color: cor, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700', marginBottom: '6px' }}>
            Nível atual
          </div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: 'var(--color-text-light-primary)' }}>
            {modalidade.nivelAtual || 'Não definido'}
          </div>
          {!modalidade.nivelRegistrado && modalidade.nivelAtual && (
            <div style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)', marginTop: '6px' }}>
              (estimado a partir do nível geral do aluno — ainda sem histórico próprio desta modalidade)
            </div>
          )}
        </div>

        <DadoLinha label="Data de entrada na modalidade" valor={fmtData(modalidade.dataEntrada?.slice(0, 10))} mostrarSempre={!!modalidade.dataEntrada} />

        <SecaoProfessoresModalidade aluno={aluno} modalidadeId={modalidade.id} onClose={onClose} />

        <button
          onClick={() => navigate('/avaliar-aluno', { state: { alunoId: aluno.id, alunoNome: aluno.nome, modalidadeId: modalidade.id } })}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '11px', borderRadius: '10px', border: 'none',
            background: 'var(--color-action-primary)', color: 'white',
            fontSize: '13px', fontWeight: '600', cursor: 'pointer',
          }}
        >
          <ClipboardList size={15} /> Avaliar aluno
        </button>

        {/* Evolução técnica — Tênis usa o módulo novo (PC Score); demais modalidades
            mantêm o perfil técnico genérico (nota_geral 1-5) até ganharem sua própria
            configuração de pesos em pcScore.js. */}
        {modalidade.nome === 'Tênis' ? (
          loadingAvaliacoes ? <Loading /> : (
            <>
              <EvolucaoTecnicaTenis aluno={aluno} modalidadeId={modalidade.id} modalidadeNome={modalidade.nome} avaliacoes={avaliacoes} presencas={presencas} definicoesDimensoes={dimensoes} />
              <BlocoPontuacaoBeyond aluno={aluno} modalidadeId={modalidade.id} />
            </>
          )
        ) : (
          <>
            <div>
              <SecaoTitulo>Perfil técnico</SecaoTitulo>
              {loadingAvaliacoes ? <Loading /> : !ultimaAvaliacao ? (
                <CardVazio texto="Nenhuma avaliação técnica ainda nesta modalidade" />
              ) : (
                <div style={{ backgroundColor: 'var(--color-surface-light-overlay)', borderRadius: '12px', border: '1px solid var(--color-border-light)', padding: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px 10px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)' }}>{fmtData(ultimaAvaliacao.data_avaliacao)}</span>
                    <span style={{ fontSize: '20px', fontWeight: '800', color: cor }}>
                      {ultimaAvaliacao.nota_geral != null ? Number(ultimaAvaliacao.nota_geral).toFixed(1) : '—'}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 220 }}>
                    <ResponsiveContainer>
                      <RadarChart data={radarData} outerRadius="70%">
                        <PolarGrid stroke="var(--color-border-light)" />
                        <PolarAngleAxis dataKey="dimensao" tick={{ fill: 'var(--color-text-light-secondary)', fontSize: 11 }} />
                        <PolarRadiusAxis domain={[0, 5]} tick={{ fill: 'var(--color-text-light-muted)', fontSize: 9 }} axisLine={false} />
                        <Radar dataKey="valor" stroke={cor} fill={cor} fillOpacity={0.35} strokeWidth={2} />
                        <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)', borderRadius: '8px', fontSize: '12px' }} labelStyle={{ color: 'var(--color-text-light-primary)' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  {ultimaAvaliacao.comentario && (
                    <div style={{ marginTop: '4px', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--color-surface-light-raised)', fontSize: '12px', color: 'var(--color-text-light-secondary)', fontStyle: 'italic' }}>
                      "{ultimaAvaliacao.comentario}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {evolucaoData.length > 1 && (
              <div>
                <SecaoTitulo>Evolução da nota geral</SecaoTitulo>
                <div style={{ backgroundColor: 'var(--color-surface-light-overlay)', borderRadius: '12px', border: '1px solid var(--color-border-light)', padding: '10px', width: '100%', height: 160 }}>
                  <ResponsiveContainer>
                    <LineChart data={evolucaoData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke="var(--color-border-light)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="data" tick={{ fill: 'var(--color-text-light-secondary)', fontSize: 10 }} axisLine={{ stroke: 'var(--color-border-light)' }} tickLine={false} />
                      <YAxis domain={[0, 5]} tick={{ fill: 'var(--color-text-light-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface-light-raised)', border: '1px solid var(--color-border-light)', borderRadius: '8px', fontSize: '12px' }} labelStyle={{ color: 'var(--color-text-light-primary)' }} />
                      <Line type="monotone" dataKey="nota" stroke={cor} strokeWidth={2} dot={{ r: 4, fill: cor }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </>
        )}

        {/* Histórico de nível */}
        <div>
          <SecaoTitulo>Histórico de nível</SecaoTitulo>
          {loadingNivel ? <Loading /> : !historicoNivel?.length ? (
            <CardVazio texto="Nenhum registro de nível ainda nesta modalidade" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {historicoNivel.map((h, i) => (
                <div key={h.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', borderRadius: '10px',
                  backgroundColor: 'var(--color-surface-light-overlay)', border: i === 0 && h.ativo ? `1px solid ${cor}44` : '1px solid var(--color-border-light)',
                }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-light-primary)', fontWeight: '600' }}>{h.nivel}</span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-light-secondary)' }}>desde {fmtData(h.data_inicio)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Histórico de presença — um quadrado por mês, scroll horizontal, clique abre o detalhe */}
        <div>
          <SecaoTitulo>Histórico de presença</SecaoTitulo>
          {loadingPresencas ? <Loading /> : presencasPorMes.length === 0 ? (
            <CardVazio texto="Nenhuma presença registrada ainda nesta modalidade" />
          ) : (
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {presencasPorMes.map(grupo => {
                const presentes = grupo.itens.filter(p => p.status_presenca === 'presente' && !ehAulaDeFeriado(p)).length
                const faltas = grupo.itens.filter(p => p.status_presenca === 'falta' && !ehAulaDeFeriado(p)).length
                const justificadas = grupo.itens.filter(p => p.status_presenca === 'falta_justificada' && !ehAulaDeFeriado(p)).length
                return (
                  <button
                    key={grupo.chave}
                    onClick={() => setMesSelecionado(grupo.chave)}
                    style={{
                      flexShrink: 0, width: 64, padding: '10px 6px', borderRadius: '10px',
                      backgroundColor: 'var(--color-surface-light-overlay)', border: '1px solid var(--color-border-light)', cursor: 'pointer', textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--color-text-light-secondary)', letterSpacing: '0.4px' }}>{grupo.label}</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--color-state-success)' }}>{presentes}</span>
                      <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--color-state-danger)' }}>{faltas}</span>
                      {justificadas > 0 && (
                        <span title="Faltas justificadas (geram reposição)" style={{ fontSize: '13px', fontWeight: '800', color: 'var(--color-state-info)' }}>{justificadas}</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
          {presencasPorMes.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: '6px', fontSize: '10.5px', color: 'var(--color-text-light-secondary)' }}>
              <span><b style={{ color: 'var(--color-state-success)' }}>●</b> presença</span>
              <span><b style={{ color: 'var(--color-state-danger)' }}>●</b> falta</span>
              <span><b style={{ color: 'var(--color-state-info)' }}>●</b> falta justificada (gera reposição)</span>
            </div>
          )}
        </div>

        {/* Reposições da modalidade — clicável, mostra falta → reposição, com atalho pra agendar */}
        <div>
          <SecaoTitulo>Reposições</SecaoTitulo>
          {reposicoesModalidade.length === 0 ? (
            <CardVazio texto="Nenhuma reposição registrada nesta modalidade" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {reposicoesModalidade.map(r => {
                const status = calcStatusPorPrazo(r.data_limite)
                const corStatus = r.status === 'expirada' ? 'var(--color-text-light-secondary)' : r.status === 'agendada' ? 'var(--color-state-success)' : status.cor
                const temDestino = r.status !== 'pendente' && r.aula_reposicao?.data_aula
                const clicavel = temDestino ? r.aula_reposicao_id : r.aula_origem_id
                const dataClicavel = temDestino ? r.aula_reposicao.data_aula : r.aula_origem?.data_aula
                return (
                  <div key={r.id} style={{ borderRadius: '10px', backgroundColor: 'var(--color-surface-light-overlay)', border: '1px solid var(--color-border-light)', overflow: 'hidden' }}>
                    <button
                      onClick={() => abrirAula(dataClicavel, clicavel)}
                      style={{
                        padding: '10px 12px', border: 'none', backgroundColor: 'transparent',
                        cursor: clicavel ? 'pointer' : 'default', textAlign: 'left', width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
                        <span style={{ fontSize: '10px', fontWeight: '700', color: corStatus, textTransform: 'uppercase' }}>
                          {r.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '9px', color: 'var(--color-text-light-secondary)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>Faltou</div>
                          <div style={{ color: 'var(--color-text-light-primary)', fontWeight: '600', marginTop: '2px' }}>{fmtData(r.aula_origem?.data_aula)}</div>
                        </div>
                        <span style={{ color: temDestino ? 'var(--color-state-success)' : 'var(--color-state-info)', fontSize: '16px', flexShrink: 0 }}>→</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '9px', color: temDestino ? 'var(--color-state-success)' : 'var(--color-state-info)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                            {r.status === 'pendente' ? 'Ainda por repor' : r.agendado_via === 'grade_extra' ? 'Agendou na grade extra' : 'Repôs em'}
                          </div>
                          <div style={{ color: 'var(--color-text-light-primary)', fontWeight: '600', marginTop: '2px' }}>
                            {/* 'agendada' sem aula de destino = grade extra da chuva (set/out 2026); agendado_em guarda dia e hora da aula extra */}
                            {temDestino ? fmtData(r.aula_reposicao.data_aula) : r.status === 'agendada' ? (r.agendado_via === 'grade_extra' && r.agendado_em ? new Date(r.agendado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às') : 'Grade extra') : '—'}
                          </div>
                        </div>
                      </div>
                    </button>
                    {r.status === 'pendente' && (
                      <button
                        onClick={iniciarAgendamentoReposicao}
                        style={{
                          width: '100%', padding: '8px', border: 'none', borderTop: '1px solid var(--color-border-light)',
                          background: 'rgba(165,76,46,0.08)', color: 'var(--color-action-primary)', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                        }}
                      >
                        Agendar reposição
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {mesSelecionado && grupoSelecionado && (
        <ModalDetalheMes grupo={grupoSelecionado} cor={cor} onClose={() => setMesSelecionado(null)} onAbrirAula={abrirAula} />
      )}

      {agendando && (
        <GradeSemanalReposicao
          aluno={{ id: aluno.id, nome: aluno.nome }}
          modalidadeId={modalidade.id}
          proximaFalta={agendando.proximaFalta}
          onVoltar={() => setAgendando(null)}
          onFecharTudo={() => setAgendando(null)}
        />
      )}
    </Modal>
  )
}

// Resumo de dias de um mês (presença/falta), aberto ao clicar num quadrado do histórico —
// mesma lista de itens que existia antes dentro do acordeão, só que num modal dedicado.
function ModalDetalheMes({ grupo, cor, onClose, onAbrirAula }) {
  return (
    <Modal open onClose={onClose} title={grupo.label} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {grupo.itens.map(p => {
          const feriado = getFeriado(p.aulas?.data_aula)
          const info = feriado
            ? { label: `Feriado · ${feriado}`, cor: 'var(--color-state-warning)' }
            : STATUS_PRESENCA_LABEL[p.status_presenca] || { label: p.status_presenca || '—', cor: 'var(--color-text-light-secondary)' }
          return (
            <button
              key={p.id}
              onClick={() => onAbrirAula(p.aulas?.data_aula, p.aulas?.id)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '9px 10px', borderRadius: '8px', backgroundColor: 'var(--color-surface-light-overlay)', border: '1px solid var(--color-border-light)',
                cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '9px', fontWeight: '700', color: cor || 'var(--color-text-light-secondary)', width: '22px', flexShrink: 0 }}>
                  {diaSemanaLabel(p.aulas.data_aula)}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-light-secondary)' }}>{p.aulas?.data_aula ? format(new Date(p.aulas.data_aula + 'T12:00'), 'dd/MM/yyyy', { locale: ptBR }) : '—'}</span>
                {p.tipo_participacao === 'reposicao' && (
                  <span style={{ fontSize: '9px', padding: '1px 6px', borderRadius: '4px', backgroundColor: 'rgba(61,107,122,0.15)', color: 'var(--color-state-info)', fontWeight: '600' }}>
                    reposição
                  </span>
                )}
              </span>
              <span style={{ fontSize: '10px', fontWeight: '700', color: info.cor }}>{info.label}</span>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
