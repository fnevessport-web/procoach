import { useState } from 'react'

// Dados da grade extra de domingo (ver domingoExtra.jsx para a apresentação).
const FOTO = 'https://xmntwdppiflfwoaccknd.supabase.co/storage/v1/object/public/uploads/professores'

export const DOMINGO_EXTRA = {
  data: '2026-12-13',
  titulo: 'Domingo, 13 de dezembro',
  faixa: 'das 7h às 14h',
  // Aulas por aluno no domingo (reposição + avulsa somadas). O banco tem a mesma trava
  // (repo_limite_dia_extra, scripts/2026-12-09 e 2026-12-11): para mudar, mudar nos dois.
  limitePorAluno: 2,
  // Aula avulsa no domingo (11/12: pouca procura de reposição). Cobrada na próxima mensalidade
  // do clube; o valor que vale é o do banco (repo_limite_dia_extra.valor_avulsa), este é o texto.
  valorAvulsa: 150,
  quadras: [
    { nome: 'Quadra 4', professor: 'Lucas Miguel', foto: `${FOTO}/ac1b0483-2d6a-413e-b909-fe9dec54f9e1/foto_1785276844301.png` },
    { nome: 'Quadra 3', professor: 'Gustavo', foto: `${FOTO}/baa4d7f3-b963-4ca6-8fef-562cf5403f0a/foto_1795783549696.png` },
  ],
  // [horário, aula do Lucas Miguel (Quadra 4), aula do Gustavo (Quadra 3)]
  horarios: [
    ['7h', 'Iniciante 1 e 2', 'Avançado'],
    ['8h', 'Iniciante 1 e 2', 'Intermediário 1 e 2'],
    ['9h', 'Kids 4 a 6 anos', 'Kids 7 a 10 anos'],
    ['10h', 'Kids Iniciante 11 a 13', 'Kids Intermediário 11 a 13'],
    ['11h', 'Iniciante 1 e 2', 'Avançado'],
    ['12h', 'Iniciante 1 e 2', 'Intermediário 1 e 2'],
    ['13h', 'Kids Competitivo', 'Kids Competitivo'],
  ],
}

const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })
export const domingoExtraAtivo = () => hojeSP() <= DOMINGO_EXTRA.data
export const ehDomingoExtra = dataAula => dataAula === DOMINGO_EXTRA.data
export const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Controle do popup: abre sozinho uma vez por sessão do navegador.
export function usePopupDomingo() {
  const chave = `repo-domingo-${DOMINGO_EXTRA.data}`
  const [aberto, setAberto] = useState(() => {
    if (!domingoExtraAtivo()) return false
    try { return !sessionStorage.getItem(chave) } catch { return true }
  })
  const fechar = () => { try { sessionStorage.setItem(chave, '1') } catch { /* sem storage */ } setAberto(false) }
  return { aberto, abrir: () => setAberto(true), fechar }
}

// No domingo, a turma de Iniciante é cadastrada com nível "Iniciante 1" (o link libera o mesmo
// nível ou 1 abaixo, então abre para Iniciante 1 e 2) e a de Intermediário com "Intermediário 1"
// (abre para Intermediário 1 e 2). Na tela, o aluno vê o nome do grupo.
const ROTULO_DOMINGO = { 'Iniciante 1': 'Iniciante 1 e 2', 'Intermediário 1': 'Intermediário 1 e 2' }
export const nivelExibido = (nivel, dataAula) =>
  (ehDomingoExtra(dataAula) && ROTULO_DOMINGO[(nivel || '').trim()]) || nivel
