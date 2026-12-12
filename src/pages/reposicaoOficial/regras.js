import { format, parse } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { domingoExtraAtivo } from './domingoExtraDados'

export const PRAZO_DIAS = 60

// Recesso de fim de ano: última aula sáb 19/12/2026, volta seg 04/01/2027. Nenhuma aula nesse
// intervalo aparece para agendar (reposição ou avulsa); o banco também barra (script 2026-12-12).
export const RECESSO = { inicio: '2026-12-20', fim: '2027-01-03', ultimaAula: 'sábado, 19/12', volta: 'segunda, 04/01' }
export const emRecesso = dataAula => !!dataAula && dataAula >= RECESSO.inicio && dataAula <= RECESSO.fim
export const WHATSAPP_EXIBIDO = '(11) 96913-0246'
const WHATSAPP_NUMERO = '5511969130246'

// Toda saída "fale com a equipe" já leva a mensagem pronta, pra quem atende entender o caso
// de cara sem precisar perguntar de novo.
export const linkWhats = texto => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`

export const DIAS_SEMANA = [
  { key: 'seg', label: 'SEG' }, { key: 'ter', label: 'TER' }, { key: 'qua', label: 'QUA' },
  { key: 'qui', label: 'QUI' }, { key: 'sex', label: 'SEX' }, { key: 'sab', label: 'SÁB' },
]
export const FAIXAS_HORARIO = [
  { key: '06-09', label: '6h às 9h' }, { key: '09-12', label: '9h às 12h' }, { key: '12-15', label: '12h às 15h' },
  { key: '15-18', label: '15h às 18h' }, { key: '18-22', label: '18h às 22h' },
]

const NOME_DIA = { segunda: 'Seg', terca: 'Ter', quarta: 'Qua', quinta: 'Qui', sexta: 'Sex', sabado: 'Sáb', domingo: 'Dom' }
const ORDEM_DIA = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo']
export const nomeDiaSemana = d => NOME_DIA[d] || d
export const ordenarTurmas = turmas =>
  [...turmas].sort((a, b) => ORDEM_DIA.indexOf(a.dia) - ORDEM_DIA.indexOf(b.dia) || (a.horario || '').localeCompare(b.horario || ''))

const data = s => parse(s, 'yyyy-MM-dd', new Date())
export const dataCurta = s => format(data(s), 'dd/MM')
export const diaCurto = s => format(data(s), 'EEE dd/MM', { locale: ptBR }).replace('.', '')
export function diaLongo(s) {
  const t = format(data(s), "EEEE, dd 'de' MMMM", { locale: ptBR })
  return t.charAt(0).toUpperCase() + t.slice(1)
}
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

// Cor de cada nível na grade, no mesmo espírito da grade do clube (iniciante verde, intermediário
// âmbar, avançado saibro, individual azul, Kids lima), sempre com os tokens do tema.
export function corNivel(nivel) {
  const n = (nivel || '').trim()
  if (n === 'Individual') return 'var(--color-state-info)'
  if (n.includes('Competitivo')) return 'var(--color-state-danger)'
  if (n.startsWith('Kids')) return 'var(--color-brand-lima)'
  if (n.startsWith('Iniciante')) return 'var(--color-state-success)'
  if (n.startsWith('Intermedi')) return 'var(--color-state-warning)'
  if (n.startsWith('Avan')) return 'var(--color-action-primary)'
  return 'var(--color-text-light-muted)'
}

// "Kids 2 - 7 a 10 anos" → { titulo: 'Kids 2', sub: '7 a 10 anos' }
export function partesNivel(nivel) {
  const n = (nivel || '').trim()
  const i = n.indexOf(' - ')
  return i > 0 ? { titulo: n.slice(0, i), sub: n.slice(i + 3) } : { titulo: n, sub: '' }
}

export const primeiroNome = nome => (nome || '').trim().split(/\s+/)[0] || ''

// Kids Competitivo: as turmas misturam nivelamentos técnicos e idades, então a reposição é
// sempre combinada com a equipe pelo WhatsApp. Nem crédito de lá conta no saldo do link,
// nem turma de lá aparece na grade (servidor: script 2026-10-30b; aqui é a segunda trava).
export const ehCompetitivo = nivel => /^Kids.*Competitivo/i.test((nivel || '').trim())

// Exceção: até o domingo extra (13/12) o crédito do Competitivo entra no saldo normal, porque as
// duas turmas de Competitivo das 13h abrem no link (script 2026-12-09b). Depois volta o WhatsApp.
export function separarCompetitivo(painel) {
  const creditos = painel.creditos || []
  if (domingoExtraAtivo()) {
    return {
      ...painel,
      creditos: [...creditos, ...(painel.creditos_competitivo || []).map(c => ({ ...c, formato: 'grupo' }))],
      creditos_competitivo: [],
    }
  }
  return {
    ...painel,
    creditos: creditos.filter(c => !ehCompetitivo(c.nivel_origem)),
    creditos_competitivo: [...(painel.creditos_competitivo || []), ...creditos.filter(c => ehCompetitivo(c.nivel_origem))],
  }
}

export function resumoCreditos(creditos) {
  const grupo = creditos.filter(c => c.formato === 'grupo').length
  const individual = creditos.filter(c => c.formato === 'individual').length
  return { grupo, individual, total: grupo + individual }
}
