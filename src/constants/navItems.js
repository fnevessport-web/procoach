import { Home, CalendarDays, CalendarPlus, Users, DollarSign, FileBarChart, MessageCircle, LayoutDashboard, User, GraduationCap, ClipboardCheck, Trophy, ShieldCheck, LayoutGrid, Medal, Link2 } from 'lucide-react'
import { podeVerAbaLinks } from './linksPessoais'
import { resolverRole, permissoesDoRole } from '../hooks/usePermissions'

// Itens de navegação derivados das flags de usePermissions — uma fonte só de verdade
// pra quem vê o quê (BottomNav mobile e Sidebar desktop consomem isso igual).
export function getNavItems(roleBruto, userId) {
  const role = resolverRole(roleBruto)
  const permissoes = permissoesDoRole(roleBruto)

  if (role === 'auxiliar') {
    return [
      { path: '/aulas', icon: CalendarDays, label: 'Grade' },
    ]
  }

  // Profissional autônomo assinante — Dashboard + Agenda + Cadastro + Financeiro. Branch
  // dedicado pra não cair no genérico abaixo, que empurra Ranking/Mensagens incondicionalmente
  // — coisas de clube que não existem no modo Particular.
  if (role === 'dono_particular') {
    return [
      { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/aulas', icon: CalendarDays, label: 'Agenda' },
      { path: '/cadastros', icon: Users, label: 'Cadastro' },
      { path: '/financeiro', icon: DollarSign, label: 'Financeiro' },
      { path: '/kpis', icon: FileBarChart, label: 'Relatórios' },
    ]
  }

  if (role === 'leitura') {
    return [
      { path: '/', icon: Home, label: 'Início' },
      { path: '/relatorios-leitura', icon: FileBarChart, label: 'Relatórios' },
      { path: '/disponibilidade-turmas', icon: ClipboardCheck, label: 'Disponibilidade' },
    ]
  }

  if (role === 'professor') {
    return [
      { path: '/dashboard-professor', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/aulas', icon: CalendarDays, label: 'Minhas Aulas' },
      { path: '/meus-alunos', icon: GraduationCap, label: 'Meus Alunos' },
      { path: '/ranking', icon: Trophy, label: 'Ranking' },
      { path: '/meu-financeiro', icon: DollarSign, label: 'Financeiro' },
      { path: '/mensagens', icon: MessageCircle, label: 'Mensagens' },
      { path: '/meu-perfil', icon: User, label: 'Meu Perfil' },
    ]
  }

  const items = [
    { path: '/', icon: Home, label: 'Início' },
    { path: '/aulas', icon: CalendarDays, label: 'Aulas' },
  ]
  if (permissoes.podeAcessarCadastros) items.push({ path: '/cadastros', icon: Users, label: 'Cadastros' })
  // labelMobile: a BottomNav já é apertada, então lá o rótulo é curto.
  if (permissoes.podeAcessarCadastros) items.push({ path: '/extra-reposicao', icon: CalendarPlus, label: 'Extra Reposição', labelMobile: 'Extra' })
  // Rascunho de redistribuição dos professores (mostra quem sai da grade) — só gestor/coordenador.
  if (role === 'gestor' || role === 'coordenador') items.push({ path: '/organizar-grade', icon: LayoutGrid, label: 'Organizar Grade', labelMobile: 'Organizar' })
  items.push({ path: '/ranking', icon: Trophy, label: 'Ranking' })
  // Torneios (sorteio ao vivo, chave, placar, link do associado e telão) — gestor/coordenador.
  if (role === 'gestor' || role === 'coordenador') items.push({ path: '/campeonatos', icon: Medal, label: 'Campeonatos', labelMobile: 'Torneios' })
  if (permissoes.podeAcessarFinanceiro) items.push({ path: '/financeiro', icon: DollarSign, label: 'Financeiro' })
  // Fila de aluno incluído por professor aguardando aprovação (não conta no pagamento até
  // aprovar) — mesmo público que já vê salário de todo mundo.
  if (permissoes.podeVerTodosSalarios) items.push({ path: '/aprovar-inclusoes', icon: ShieldCheck, label: 'Aprovar Inclusões', labelMobile: 'Aprovar' })
  if (permissoes.podeAcessarKPIs) items.push({ path: '/kpis', icon: FileBarChart, label: 'Relatório' })
  if (permissoes.podeVerDisponibilidade) items.push({ path: '/disponibilidade-turmas', icon: ClipboardCheck, label: 'Disponibilidade' })
  // Recepção não tem podeAcessarKPIs (fica fora do relatório liberado direto pra
  // gestor/coordenador) — mas usa o mesmo login genérico que outros funcionários do clube
  // (zeladores etc.), então o Relatório Mensal só aparece atrás do PIN combinado com o
  // gerente (RelatoriosLeituraPage, mesma trava do acesso "leitura").
  if (role === 'recepcao') items.push({ path: '/relatorios-leitura', icon: FileBarChart, label: 'Relatórios' })
  items.push({ path: '/mensagens', icon: MessageCircle, label: 'Mensagens' })
  // Aba pessoal de links (apresentações etc.), só para quem está em linksPessoais.js.
  if (podeVerAbaLinks(userId)) items.push({ path: '/links', icon: Link2, label: 'Links' })
  return items
}
