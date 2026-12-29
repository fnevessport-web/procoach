// Aba "Links" (pedido de 08/12/2026): lugar único com os links extras que vão sendo criados
// (apresentações, portfólio, páginas públicas), cada um com título. Só aparece para os usuários
// listados aqui (user_id do login, tabela perfis_usuario). Link novo: acrescentar no grupo certo.

export const USUARIOS_COM_ABA_LINKS = new Set([
  'a44110f0-cb53-4555-a6b2-2dfe13f03192', // Fernando Neves
])

export function podeVerAbaLinks(userId) {
  return !!userId && USUARIOS_COM_ABA_LINKS.has(userId)
}

// url começando com "/" = rota deste mesmo site (procoachsport.com.br); senão, endereço completo.
export const GRUPOS_LINKS = [
  {
    titulo: 'Apresentações',
    links: [
      { titulo: 'Encerramento da temporada 2026 (Procopio no Beyond)', descricao: '22 telas para a diretoria do Beyond: números da temporada e plano 2027', url: '/beyond2026', data: '03/12/2026' },
      { titulo: 'Beach Arena institucional', descricao: 'Apresentação para a Sociedade Harmonia de Tênis', url: '/apresentacaoinstitucional-beacharena', data: '01/12/2026' },
      { titulo: 'Beach Arena institucional (versão Ed)', descricao: 'Contato do Ed Bispo, sem sistema, torneios e proposta; com fotos e vídeos da areia', url: '/conheca-beacharena', data: '29/12/2026' },
      { titulo: 'Beach Arena no Paulistano', descricao: 'Apresentação Beach Arena x Paulistano', url: '/beacharena-paulistano' },
      { titulo: 'Campeonatos no ProCoach', descricao: 'Apresentação da aba de campeonatos (sorteio, chave, placar, telão)', url: '/apresentacao-campeonatos' },
      { titulo: 'Reunião de equipe 2026', descricao: 'Página da reunião com a equipe', url: '/reuniao-equipe-2026' },
    ],
  },
  {
    titulo: 'Equipe',
    links: [
      { titulo: 'Respostas da atualização de cadastro 2027', descricao: 'Uniforme, agenda de janeiro e dados para contrato dos professores e auxiliares; exporta planilha', url: '/atualizacao-cadastro', data: '29/12/2026' },
      { titulo: 'Atualização de cadastro 2027 (teste)', descricao: 'Questionário com professor fictício, nada é gravado', url: '/atualizacao/teste', data: '29/12/2026' },
    ],
  },
  {
    titulo: 'Pessoal',
    links: [
      { titulo: 'Portfólio Fernando Neves', descricao: 'Portfólio para diretores de futebol (feito para celular)', url: '/portfolio-fernando-neves' },
      { titulo: 'Site Procopio (prévia privada)', descricao: 'Site institucional em construção; pede o código de acesso', url: 'https://estudio-q7m2.vercel.app' },
    ],
  },
  {
    titulo: 'Links para alunos e público',
    links: [
      { titulo: 'Reposição de aulas', descricao: 'Link oficial de reposição (chuva e falta justificada)', url: '/reposicao' },
      { titulo: 'Mixed Doubles 2026', descricao: 'Página do associado do torneio de duplas mistas', url: '/campeonato/mixed-doubles-2026' },
      { titulo: 'Mixed Doubles 2026 (telão)', descricao: 'Placar para a TV', url: '/campeonato/mixed-doubles-2026/tv' },
      { titulo: 'Regras do ranking', descricao: 'Como funciona o Ranking', url: '/regras-ranking' },
      { titulo: 'Pontuação Beyond', descricao: 'Como funciona a pontuação', url: '/pontuacao' },
    ],
  },
]
