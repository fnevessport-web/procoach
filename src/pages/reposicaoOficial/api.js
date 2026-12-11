import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { ehFeriado } from '../../constants/feriados'
import { demo, modoDemo } from './demo'
import { ehCompetitivo } from './regras'
import { ehDomingoExtra } from './domingoExtraDados'

// Link oficial de reposição (/reposicao): tudo passa pelas funções repo_* do banco
// (scripts/2026-10-29_reposicao_link_oficial.sql e 2026-10-29b), que revalidam aluno + chave de
// sessão (devolvida pelo repo_identificar; vai no parâmetro p_telefone) a cada chamada
// e conferem todas as regras (saldo, nível, vaga, 7 dias, 2h de antecedência) do lado do servidor.

async function chamar(nomeFuncao, args) {
  const { data, error } = await supabase.rpc(nomeFuncao, args)
  if (error) throw new Error('Não foi possível concluir agora. Tente novamente em instantes.')
  return data
}

export const identificar = ({ nome, telefone }) => modoDemo() ? demo.identificar({ telefone }) :
  chamar('repo_identificar', { p_nome: nome, p_telefone: telefone })

// nivelDeclarado: aluno só de aula individual que escolheu repor em grupo informa o nível
// (script 2026-11-23_reposicao_individual_em_grupo.sql); null = regra normal.
export const agendar = ({ alunoId, telefone, aulaIds, nivelDeclarado = null }) => modoDemo() ? demo.agendar({ aulaIds }) :
  chamar('repo_agendar', { p_aluno_id: alunoId, p_telefone: telefone, p_aula_ids: aulaIds, p_nivel_declarado: nivelDeclarado })

// Aluno desmarca uma reposição já agendada (até 2h antes): sai da aula e o crédito volta
// (script 2026-11-23b_chuva_falta_futura_cancelar_reposicao.sql).
export const cancelarAgendamento = ({ alunoId, telefone, aulaId }) => modoDemo() ? demo.cancelar({ aulaId }) :
  chamar('repo_cancelar_agendamento', { p_aluno_id: alunoId, p_telefone: telefone, p_aula_id: aulaId })

export const entrarListaEspera = ({ alunoId, telefone, dias, faixas, observacao }) => modoDemo() ? demo.ok() :
  chamar('repo_lista_espera', { p_aluno_id: alunoId, p_telefone: telefone, p_dias: dias, p_faixas: faixas, p_observacao: observacao })

export function usePainel(alunoId, telefone) {
  return useQuery({
    queryKey: ['repo-painel', alunoId],
    enabled: !!alunoId,
    staleTime: 10000,
    queryFn: () => modoDemo() ? demo.painel() : chamar('repo_painel', { p_aluno_id: alunoId, p_telefone: telefone }),
  })
}

// Vagas "quase em tempo real" (mesmo raciocínio do link antigo): a decisão final é do servidor,
// então uma tela até 20s defasada só gera o aviso de "acabou de lotar".
export function useGrade(alunoId, telefone, nivelDeclarado = null) {
  return useQuery({
    queryKey: ['repo-grade', alunoId, nivelDeclarado],
    enabled: !!alunoId,
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    staleTime: 5000,
    queryFn: async () => {
      const r = await (modoDemo() ? demo.grade() : chamar('repo_grade', { p_aluno_id: alunoId, p_telefone: telefone, p_nivel_declarado: nivelDeclarado }))
      // Feriado não tem aula e Kids Competitivo é só pelo WhatsApp: o servidor já tira
      // (scripts 2026-10-30 e 2026-10-30b), aqui é a segunda trava. Exceção: as turmas de
      // Competitivo do domingo extra abrem no link (script 2026-12-09b).
      if (r?.ok && Array.isArray(r.aulas)) return { ...r, aulas: r.aulas.filter(a => !ehFeriado(a.data_aula) && (!ehCompetitivo(a.nivel) || ehDomingoExtra(a.data_aula))) }
      return r
    },
  })
}

// Aluno entrou pelo nome e o telefone digitado não bate com o cadastro: o número novo vai pra
// fila da equipe aplicar (repo_telefone_atualizacoes), não sobrescreve o cadastro direto.
export const atualizarTelefone = ({ alunoId, chave, telefoneNovo }) => modoDemo() ? demo.ok() :
  chamar('repo_atualizar_telefone', { p_aluno_id: alunoId, p_telefone: chave, p_telefone_novo: telefoneNovo })

// ---- Aula avulsa no domingo extra (script 2026-12-11_domingo_extra_aula_avulsa.sql) ---------
// Qualquer aluno identificado agenda, com ou sem crédito; o valor é cobrado na próxima
// mensalidade do clube e o aceite fica gravado no banco (repo_avulsas_link).

const demoAvulsas = []

export function useGradeAvulsa(alunoId, telefone) {
  return useQuery({
    queryKey: ['repo-grade-avulsa', alunoId],
    enabled: !!alunoId,
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    staleTime: 5000,
    queryFn: async () => {
      if (modoDemo()) {
        const r = await demo.grade()
        return { ok: true, aulas: r.aulas.filter(a => ehDomingoExtra(a.data_aula) && a.formato === 'grupo' && !demoAvulsas.some(x => x.aula_id === a.aula_id)).map(a => ({ ...a, valor: 150 })) }
      }
      return chamar('repo_grade_avulsa', { p_aluno_id: alunoId, p_telefone: telefone })
    },
  })
}

export function useMinhasAvulsas(alunoId, telefone) {
  return useQuery({
    queryKey: ['repo-avulsas', alunoId],
    enabled: !!alunoId,
    staleTime: 10000,
    queryFn: async () => {
      if (modoDemo()) return { ok: true, avulsas: [...demoAvulsas] }
      // Se o script do banco ainda não rodou, a função não existe: segue sem a lista.
      try { return await chamar('repo_minhas_avulsas', { p_aluno_id: alunoId, p_telefone: telefone }) } catch { return { ok: true, avulsas: [] } }
    },
  })
}

export async function agendarAvulsa({ alunoId, telefone, aulas }) {
  if (modoDemo()) {
    const feitos = aulas.map(a => ({ aula_id: a.aula_id, data: a.data_aula, horario: a.horario, nivel: a.nivel, professor: a.professor, extra: true, valor: 150, pode_cancelar: true }))
    demoAvulsas.push(...feitos)
    return { ok: true, agendadas: feitos, total: 150 * feitos.length }
  }
  return chamar('repo_agendar_avulsa', { p_aluno_id: alunoId, p_telefone: telefone, p_aula_ids: aulas.map(a => a.aula_id), p_aceite: true })
}

export async function cancelarAvulsa({ alunoId, telefone, aulaId }) {
  if (modoDemo()) {
    const i = demoAvulsas.findIndex(x => x.aula_id === aulaId)
    if (i >= 0) demoAvulsas.splice(i, 1)
    return { ok: true }
  }
  return chamar('repo_cancelar_avulsa', { p_aluno_id: alunoId, p_telefone: telefone, p_aula_id: aulaId })
}
