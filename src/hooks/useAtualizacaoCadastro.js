import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// Atualização de cadastro 2027 (uniforme, agenda de janeiro, dados do contrato), obrigatória
// logo após o login para professor ativo da Procopio que ainda não respondeu (substituto não).
// Quem decide se está pendente é a RPC minha_atualizacao_cadastro
// (scripts/2026-12-29_atualizacao_professores.sql). Se a RPC falhar (ex: script ainda não
// rodado), nunca trava o login: segue como "não pendente".
export function useAtualizacaoPendente(userId, ativo) {
  return useQuery({
    queryKey: ['atualizacao-cadastro', userId],
    enabled: !!userId && ativo,
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('minha_atualizacao_cadastro')
      if (error || !data) return { pendente: false }
      return data
    },
  })
}

export function useConcluirAtualizacao(userId) {
  const qc = useQueryClient()
  return () => qc.setQueryData(['atualizacao-cadastro', userId], { pendente: false })
}

// Lista para a gestão: professores que precisam responder + respostas já enviadas.
export function useRespostasAtualizacao() {
  return useQuery({
    queryKey: ['atualizacao-cadastro-respostas'],
    queryFn: async () => {
      const [{ data: profs, error: e1 }, { data: resp, error: e2 }, { data: perfis }] = await Promise.all([
        supabase.from('professores').select('id, nome, apelido, funcao, trabalha_procopio, eh_substituto, ativo').eq('ativo', true).order('nome'),
        supabase.from('atualizacao_professores').select('professor_id, respostas, respondido_em'),
        supabase.from('perfis_usuario').select('professor_id').not('professor_id', 'is', null),
      ])
      if (e1) throw e1
      if (e2) throw e2
      const porProf = Object.fromEntries((resp || []).map(r => [r.professor_id, r]))
      // sem perfil vinculado = sem login no ProCoach, nunca vai ver o questionário
      const comLogin = perfis?.length ? new Set(perfis.map(x => x.professor_id)) : null
      return (profs || [])
        .filter(p => ['professor', 'auxiliar_quadra'].includes(p.funcao || 'professor') && p.trabalha_procopio && !p.eh_substituto)
        .filter(p => !/^professor substituto|\(teste\)/i.test(p.nome))
        .filter(p => !porProf[p.id]?.respostas?.dispensado)
        .map(p => ({ ...p, resposta: porProf[p.id] || null, sem_login: comLogin ? !comLogin.has(p.id) : false }))
    },
  })
}
