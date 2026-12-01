-- 01/12/2026: FALTA JUSTIFICADA TAMBÉM GERA CRÉDITO USÁVEL NO LINK DE REPOSIÇÃO.
--
-- Antes o link (/reposicao) só aceitava crédito de aula cancelada por chuva. Agora vale também o
-- crédito de qualquer aula em que o aluno ficou com FALTA JUSTIFICADA (ex.: atestado médico, falta
-- avisada). O prazo continua o data_limite gravado no próprio crédito (60 dias na falta justificada).
-- Kids Competitivo segue sem agendar pelo link (só aparece pra equipe encaixar pelo WhatsApp).
--
-- Como aplicar: rodar este arquivo inteiro no Supabase -> SQL Editor. É idempotente.
-- Rodar DEPOIS de todos os scripts de reposição anteriores (último: 2026-11-26).

-- Origem do crédito: 'chuva' (aula cancelada por chuva), 'falta_justificada' (presença do aluno
-- na aula de origem marcada como falta justificada) ou null (outra situação, a equipe avalia).
create or replace function repo_credito_origem(p_aluno_id uuid, p_aula_id uuid) returns text
language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from aulas a where a.id = p_aula_id and a.status_aula = 'cancelada' and a.motivo_cancelamento = 'Chuva')
      then 'chuva'
    when exists (select 1 from presencas p where p.aula_id = p_aula_id and p.aluno_id = p_aluno_id and p.status_presenca = 'falta_justificada')
      then 'falta_justificada'
  end
$$;

-- Mesmas colunas de antes + "origem" no final (create or replace view só aceita coluna nova no fim).
create or replace view repo_creditos_validos as
  select r.id, r.aluno_id, r.data_limite, r.historico, a.data_aula as data_origem,
         coalesce(to_char(t.horario_inicio, 'HH24:MI'), a.horario::text) as horario_origem,
         case when btrim(coalesce(n.nome, '')) = 'Individual' or a.observacoes ilike '%Individual%' then 'individual' else 'grupo' end as formato,
         btrim(n.nome) as nivel_origem,
         repo_credito_origem(r.aluno_id, r.aula_origem_id) as origem
    from reposicoes r
    join aulas a on a.id = r.aula_origem_id
    left join turmas t on t.id = a.turma_id
    left join niveis n on n.id = t.nivel_id
   where r.status = 'pendente'
     and repo_credito_origem(r.aluno_id, r.aula_origem_id) is not null
     and (r.data_limite is null or r.data_limite >= (repo_agora())::date)
     and not repo_eh_competitivo(n.nome);

create or replace view repo_creditos_competitivo as
  select r.id, r.aluno_id, r.data_limite, a.data_aula as data_origem,
         coalesce(to_char(t.horario_inicio, 'HH24:MI'), a.horario::text) as horario_origem,
         btrim(n.nome) as nivel_origem,
         repo_credito_origem(r.aluno_id, r.aula_origem_id) as origem
    from reposicoes r
    join aulas a on a.id = r.aula_origem_id
    left join turmas t on t.id = a.turma_id
    left join niveis n on n.id = t.nivel_id
   where r.status = 'pendente'
     and repo_credito_origem(r.aluno_id, r.aula_origem_id) is not null
     and (r.data_limite is null or r.data_limite >= (repo_agora())::date)
     and repo_eh_competitivo(n.nome);

-- Painel do link: créditos trazem a origem; "outros pendentes" passa a contar só o que não é chuva
-- nem falta justificada.
create or replace function repo_painel(p_aluno_id uuid, p_telefone text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_aluno alunos;
  v_agora timestamp := repo_agora();
  v_hoje date := (repo_agora())::date;
  v_ini date := (date_trunc('month', (repo_agora())::date) - interval '1 month')::date;
  v_fim date := (date_trunc('month', (repo_agora())::date) + interval '1 month' - interval '1 day')::date;
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;

  return jsonb_build_object(
    'ok', true,
    'aluno', jsonb_build_object('id', v_aluno.id, 'nome', btrim(v_aluno.nome), 'menor', coalesce(v_aluno.menor_idade, false),
                                'nivel', repo_nivel_aluno(v_aluno.id)),
    'turmas', coalesce((
      select jsonb_agg(jsonb_build_object('dia', t.horario_dia_semana, 'horario', to_char(t.horario_inicio, 'HH24:MI'),
               'nivel', btrim(n.nome), 'professor', p.nome) order by t.horario_dia_semana, t.horario_inicio)
        from turmas_alunos ta
        join turmas t on t.id = ta.turma_id and t.ativo
        join modalidades m on m.id = t.modalidade_id and m.nome = 'Tênis'
        left join niveis n on n.id = t.nivel_id
        left join professores p on p.id = t.professor_titular_id
       where ta.aluno_id = v_aluno.id and ta.ativo), '[]'::jsonb),
    'creditos', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'data_origem', c.data_origem, 'horario_origem', c.horario_origem,
               'formato', c.formato, 'nivel_origem', c.nivel_origem, 'data_limite', c.data_limite, 'historico', c.historico,
               'origem', c.origem)
               order by c.data_limite nulls last, c.data_origem)
        from repo_creditos_validos c where c.aluno_id = v_aluno.id), '[]'::jsonb),
    'creditos_competitivo', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'data_origem', c.data_origem, 'horario_origem', c.horario_origem,
               'nivel_origem', c.nivel_origem, 'data_limite', c.data_limite)
               order by c.data_limite nulls last, c.data_origem)
        from repo_creditos_competitivo c where c.aluno_id = v_aluno.id), '[]'::jsonb),
    'outros_pendentes', (
      select count(*) from reposicoes r join aulas a on a.id = r.aula_origem_id
       where r.aluno_id = v_aluno.id and r.status = 'pendente'
         and repo_credito_origem(r.aluno_id, r.aula_origem_id) is null),
    'agendadas', coalesce((
      select jsonb_agg(jsonb_build_object('aula_id', a.id, 'data', a.data_aula, 'horario', to_char(t.horario_inicio, 'HH24:MI'),
               'nivel', btrim(n.nome), 'professor', p.nome, 'data_limite', r.data_limite,
               'pode_cancelar', (a.data_aula + t.horario_inicio) >= v_agora + interval '2 hours')
               order by a.data_aula, t.horario_inicio)
        from reposicoes r
        join aulas a on a.id = r.aula_reposicao_id and a.data_aula >= v_hoje and a.status_aula <> 'cancelada'
        join turmas t on t.id = a.turma_id
        left join niveis n on n.id = t.nivel_id
        left join professores p on p.id = coalesce(a.professor_executou_id, t.professor_titular_id)
       where r.aluno_id = v_aluno.id and r.status = 'agendada'), '[]'::jsonb),
    'frequencia', coalesce((
      select jsonb_agg(jsonb_build_object('data', a.data_aula,
               'horario', coalesce(to_char(t.horario_inicio, 'HH24:MI'), a.horario::text),
               'nivel', btrim(n.nome), 'tipo', pr.tipo_participacao, 'professor', pf.nome,
               'motivo', case when a.status_aula = 'cancelada' then a.motivo_cancelamento end,
               'status', case
                 when a.status_aula = 'cancelada' and a.motivo_cancelamento = 'Chuva' then 'chuva'
                 when a.status_aula = 'cancelada' then 'cancelada'
                 when a.data_aula > v_hoje then 'agendada'
                 when pr.status_presenca in ('falta', 'falta_justificada') then pr.status_presenca
                 when a.data_aula = v_hoje and coalesce(pr.status_presenca, '') <> 'presente' then 'agendada'
                 else 'presente' end) order by a.data_aula, t.horario_inicio)
        from presencas pr
        join aulas a on a.id = pr.aula_id and a.data_aula between v_ini and v_fim
        left join turmas t on t.id = a.turma_id
        left join niveis n on n.id = t.nivel_id
        left join modalidades m on m.id = t.modalidade_id
        left join professores pf on pf.id = coalesce(a.professor_executou_id, t.professor_titular_id)
       where pr.aluno_id = v_aluno.id and coalesce(m.nome, 'Tênis') = 'Tênis'), '[]'::jsonb)
  );
end $$;


-- Conferência: créditos pendentes válidos por origem.
select origem, count(*) from repo_creditos_validos group by origem
union all
select 'competitivo: ' || origem, count(*) from repo_creditos_competitivo group by origem;
