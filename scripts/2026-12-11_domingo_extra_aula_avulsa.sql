-- =============================================================================================
-- Domingo extra 13/12: aula AVULSA pelo link + até 2 aulas por aluno (pedido de 11/12/2026)
-- ---------------------------------------------------------------------------------------------
-- Pouca procura de reposição, então o domingo extra abre também para AULA AVULSA:
--   * qualquer aluno identificado no link (com ou sem crédito) pode agendar aula avulsa
--     no domingo extra, no nível dele (mesma regra da reposição: adulto no nível ou 1 abaixo,
--     Kids só a mesma faixa; Kids Competitivo só para quem é do Competitivo);
--   * valor R$ 150,00 por aula, cobrado na próxima mensalidade do clube. O aceite do aluno
--     fica gravado em repo_avulsas_link (data e hora), que é a lista para mandar ao clube;
--   * limite do dia passa de 1 para 2 aulas por aluno, somando reposição + avulsa;
--   * se chover: aula cancelada, a avulsa NÃO é cobrada (a lista de cobrança ignora aula
--     cancelada) e NÃO vira crédito de reposição (ela não era uma aula do pacote do aluno);
--   * o aluno cancela a avulsa pelo link até 2h antes (cancelado_em preenchido, sem cobrança).
--
-- Idempotente: pode rodar de novo sem problema.
-- =============================================================================================

-- ---------------------------------------------------------------------------------------------
-- 1) Registro das avulsas do link (cobrança + aceite)
-- ---------------------------------------------------------------------------------------------
create table if not exists repo_avulsas_link (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references alunos(id),
  aula_id uuid not null references aulas(id),
  presenca_id uuid,
  valor numeric(10,2) not null,
  aceite_em timestamptz not null default now(),
  aceite_texto text not null,
  cancelado_em timestamptz,
  criado_em timestamptz not null default now()
);
create unique index if not exists repo_avulsas_link_ativa on repo_avulsas_link (aluno_id, aula_id) where cancelado_em is null;
alter table repo_avulsas_link enable row level security;
drop policy if exists repo_avulsas_link_gestao on repo_avulsas_link;
create policy repo_avulsas_link_gestao on repo_avulsas_link for select to authenticated using (true);

-- Valor por dia de domingo extra (deixa trocar sem mexer em função)
alter table repo_limite_dia_extra add column if not exists valor_avulsa numeric(10,2);
insert into repo_limite_dia_extra (data, limite, valor_avulsa) values ('2026-12-13', 2, 150.00)
on conflict (data) do update set limite = excluded.limite, valor_avulsa = excluded.valor_avulsa;

-- ---------------------------------------------------------------------------------------------
-- 2) Limite do dia conta reposição + avulsa feitas pelo link
-- ---------------------------------------------------------------------------------------------
create or replace function repo_trava_limite_dia_extra() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_data date;
  v_extra boolean;
  v_limite int;
  v_ja int;
begin
  if new.tipo_participacao not in ('reposicao', 'avulso') or coalesce(new.criado_por_nome, '') not like 'Link de reposição%' then
    return new;
  end if;

  select a.data_aula, coalesce(t.eh_turma_reposicao, false) into v_data, v_extra
    from aulas a join turmas t on t.id = a.turma_id where a.id = new.aula_id;
  if not v_extra then return new; end if;

  select limite into v_limite from repo_limite_dia_extra where data = v_data;
  if v_limite is null then return new; end if;

  select count(*) into v_ja
    from presencas p
    join aulas a on a.id = p.aula_id
    join turmas t on t.id = a.turma_id
   where p.aluno_id = new.aluno_id
     and a.data_aula = v_data
     and coalesce(t.eh_turma_reposicao, false)
     and p.tipo_participacao in ('reposicao', 'avulso')
     and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada');

  if v_ja >= v_limite then
    raise exception using errcode = 'P0001', message = 'repo_esgotado:' || new.aula_id::text;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------------------------------
-- 3) Grade da avulsa: só aulas do domingo extra, no nível do aluno, com vaga
-- ---------------------------------------------------------------------------------------------
create or replace function repo_grade_avulsa_base(p_aluno_id uuid)
returns table (aula_id uuid, data_aula date, horario text, nivel text, formato text, professor text, professor_foto text,
               capacidade int, ocupadas int, vagas int, extra boolean, valor numeric)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_agora timestamp := repo_agora();
  v_niveis text[] := repo_niveis_aluno(p_aluno_id);
begin
  return query
  with base as (
    select a.id, a.data_aula, t.horario_inicio, btrim(n.nome) as nivel, a.professor_executou_id as prof_id, l.valor_avulsa,
           (select count(*) from presencas p where p.aula_id = a.id
              and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada'))::int as ocupadas
      from aulas a
      join repo_limite_dia_extra l on l.data = a.data_aula and l.valor_avulsa is not null
      join turmas t on t.id = a.turma_id and t.ativo and coalesce(t.eh_turma_reposicao, false)
      join modalidades m on m.id = t.modalidade_id and m.nome = 'Tênis'
      join niveis n on n.id = t.nivel_id
     where a.status_aula <> 'cancelada'
       and (a.data_aula + t.horario_inicio) >= v_agora + interval '2 hours'
       and a.professor_executou_id is not null
       and btrim(n.nome) <> 'Individual'
  )
  select b.id, b.data_aula, to_char(b.horario_inicio, 'HH24:MI'), b.nivel, 'grupo'::text,
         pf.nome, pf.foto_url, repo_capacidade(b.nivel), b.ocupadas, repo_capacidade(b.nivel) - b.ocupadas, true, b.valor_avulsa
    from base b join professores pf on pf.id = b.prof_id
   where b.ocupadas < repo_capacidade(b.nivel)
     and not exists (select 1 from presencas p where p.aula_id = b.id and p.aluno_id = p_aluno_id)
     and not exists (select 1 from presencas p join aulas a2 on a2.id = p.aula_id left join turmas t2 on t2.id = a2.turma_id
                      where p.aluno_id = p_aluno_id and a2.data_aula = b.data_aula and t2.horario_inicio = b.horario_inicio
                        and a2.status_aula <> 'cancelada'
                        and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada'))
     and exists (
       select 1 from unnest(v_niveis) nv
        where (repo_eh_competitivo(b.nivel) and repo_eh_competitivo(nv))
           or (not repo_eh_competitivo(b.nivel) and (
                 (repo_nivel_cat(nv) = 'adulto' and repo_nivel_cat(b.nivel) = 'adulto'
                  and repo_nivel_rank(b.nivel) between repo_nivel_rank(nv) - 1 and repo_nivel_rank(nv))
              or (repo_nivel_cat(nv) = 'kids' and repo_nivel_cat(b.nivel) = 'kids'
                  and repo_nivel_rank(b.nivel) = repo_nivel_rank(nv)))));
end $$;
revoke all on function repo_grade_avulsa_base(uuid) from public, anon;

create or replace function repo_grade_avulsa(p_aluno_id uuid, p_telefone text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_aluno alunos;
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;
  return jsonb_build_object('ok', true, 'aulas', coalesce((
    select jsonb_agg(to_jsonb(g) order by g.data_aula, g.horario, g.nivel)
      from repo_grade_avulsa_base(p_aluno_id) g), '[]'::jsonb));
end $$;
grant execute on function repo_grade_avulsa(uuid, text) to anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- 4) Agendar avulsa (exige o aceite da cobrança)
-- ---------------------------------------------------------------------------------------------
create or replace function repo_agendar_avulsa(p_aluno_id uuid, p_telefone text, p_aula_ids uuid[], p_aceite boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_aluno alunos;
  v_aula_id uuid;
  v_g record;
  v_vaga int;
  v_pres uuid;
  v_feitos jsonb := '[]'::jsonb;
  v_esgotadas uuid[] := '{}';
  v_total numeric := 0;
  v_texto text;
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;
  if p_aula_ids is null or array_length(p_aula_ids, 1) is null then
    return jsonb_build_object('ok', false, 'codigo', 'dados_invalidos');
  end if;
  if not coalesce(p_aceite, false) then
    return jsonb_build_object('ok', false, 'codigo', 'sem_aceite');
  end if;

  perform pg_advisory_xact_lock(hashtext('repo_aluno_' || p_aluno_id::text));
  perform 1 from aulas where id = any(p_aula_ids) order by id for update;

  foreach v_aula_id in array p_aula_ids loop
    select * into v_g from repo_grade_avulsa_base(p_aluno_id) g where g.aula_id = v_aula_id;
    if v_g.aula_id is null then
      v_esgotadas := v_esgotadas || v_aula_id;
      continue;
    end if;

    v_texto := format('Aula avulsa no domingo extra %s às %s: R$ %s, cobrada na próxima mensalidade do clube. Aceite no link de reposição.',
                      to_char(v_g.data_aula, 'DD/MM'), v_g.horario, to_char(v_g.valor, 'FM999G990D00'));

    select coalesce(max(vaga_numero), 0) + 1 into v_vaga from presencas where aula_id = v_aula_id;
    insert into presencas (aula_id, aluno_id, presente, status_presenca, tipo_participacao, vaga_numero, criado_por_nome, motivo_inclusao)
    values (v_aula_id, p_aluno_id, false, 'presente', 'avulso', v_vaga, 'Link de reposição · aula avulsa', v_texto)
    returning id into v_pres;

    insert into repo_avulsas_link (aluno_id, aula_id, presenca_id, valor, aceite_texto)
    values (p_aluno_id, v_aula_id, v_pres, v_g.valor, v_texto);

    v_total := v_total + v_g.valor;
    v_feitos := v_feitos || jsonb_build_object('aula_id', v_aula_id, 'data', v_g.data_aula, 'horario', v_g.horario,
                  'nivel', v_g.nivel, 'professor', v_g.professor, 'extra', true, 'valor', v_g.valor);
  end loop;

  if array_length(v_esgotadas, 1) is not null then
    raise exception using errcode = 'P0001', message = 'repo_esgotado:' || array_to_string(v_esgotadas, ',');
  end if;

  return jsonb_build_object('ok', true, 'agendadas', v_feitos, 'total', v_total);
exception when sqlstate 'P0001' then
  if sqlerrm like 'repo_esgotado:%' then
    return jsonb_build_object('ok', false, 'codigo', 'esgotado',
      'aula_ids', to_jsonb(string_to_array(substr(sqlerrm, 15), ',')));
  end if;
  raise;
end $$;
grant execute on function repo_agendar_avulsa(uuid, text, uuid[], boolean) to anon, authenticated;

-- A trava do dia continua respondendo como 'repo_esgotado:' (igual ao script de 09/12), então
-- repo_agendar e repo_agendar_avulsa tratam do mesmo jeito: o link avisa e pede outro horário.
-- A tela já impede passar do limite antes de enviar.

-- ---------------------------------------------------------------------------------------------
-- 5) Avulsas futuras do aluno (painel) e cancelamento até 2h antes
-- ---------------------------------------------------------------------------------------------
create or replace function repo_minhas_avulsas(p_aluno_id uuid, p_telefone text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_aluno alunos; v_agora timestamp := repo_agora();
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;
  return jsonb_build_object('ok', true, 'avulsas', coalesce((
    select jsonb_agg(jsonb_build_object('aula_id', a.id, 'data', a.data_aula, 'horario', to_char(t.horario_inicio, 'HH24:MI'),
             'nivel', btrim(n.nome), 'professor', p.nome, 'valor', r.valor,
             'pode_cancelar', (a.data_aula + t.horario_inicio) >= v_agora + interval '2 hours')
             order by a.data_aula, t.horario_inicio)
      from repo_avulsas_link r
      join aulas a on a.id = r.aula_id and a.data_aula >= v_agora::date and a.status_aula <> 'cancelada'
      join turmas t on t.id = a.turma_id
      left join niveis n on n.id = t.nivel_id
      left join professores p on p.id = coalesce(a.professor_executou_id, t.professor_titular_id)
     where r.aluno_id = v_aluno.id and r.cancelado_em is null), '[]'::jsonb));
end $$;
grant execute on function repo_minhas_avulsas(uuid, text) to anon, authenticated;

create or replace function repo_cancelar_avulsa(p_aluno_id uuid, p_telefone text, p_aula_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_aluno alunos; v_r repo_avulsas_link; v_inicio timestamp;
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;
  select * into v_r from repo_avulsas_link where aluno_id = p_aluno_id and aula_id = p_aula_id and cancelado_em is null;
  if v_r.id is null then return jsonb_build_object('ok', false, 'codigo', 'nao_encontrado'); end if;
  select a.data_aula + t.horario_inicio into v_inicio from aulas a join turmas t on t.id = a.turma_id where a.id = p_aula_id;
  if v_inicio < repo_agora() + interval '2 hours' then
    return jsonb_build_object('ok', false, 'codigo', 'fora_do_prazo');
  end if;
  delete from presencas where id = v_r.presenca_id;
  update repo_avulsas_link set cancelado_em = now() where id = v_r.id;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function repo_cancelar_avulsa(uuid, text, uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- 6) Chuva: avulsa do link não vira crédito de reposição (cópia do 2026-12-01b + 1 condição)
-- ---------------------------------------------------------------------------------------------
create or replace function repo_aplicar_cancelamento_chuva(p_aula_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_aula aulas;
  v_mod uuid;
  v_p record;
  v_r record;
  v_devolvidos int := 0;
  v_novos int := 0;
  v_justif int := 0;
begin
  select * into v_aula from aulas where id = p_aula_id;
  if v_aula.id is null or v_aula.status_aula <> 'cancelada' or coalesce(v_aula.motivo_cancelamento, '') <> 'Chuva' then
    return jsonb_build_object('ok', false, 'codigo', 'nao_e_chuva');
  end if;
  select t.modalidade_id into v_mod from turmas t where t.id = v_aula.turma_id;

  update presencas set status_presenca = 'falta_justificada', presente = false
   where aula_id = p_aula_id and (status_presenca is distinct from 'falta_justificada' or presente);
  get diagnostics v_justif = row_count;

  -- quem estava repondo aqui (mesmo que já tenha saído da lista): o crédito volta
  for v_r in select distinct aluno_id from reposicoes where aula_reposicao_id = p_aula_id and status = 'agendada' loop
    if repo_devolver_credito(p_aula_id, v_r.aluno_id, 'Chuva') is not null then
      v_devolvidos := v_devolvidos + 1;
    end if;
  end loop;

  for v_p in select aluno_id, tipo_participacao from presencas where aula_id = p_aula_id loop
    -- já recebeu de volta o crédito que usou aqui: não ganha outro
    if exists (select 1 from reposicoes r where r.aluno_id = v_p.aluno_id
                 and r.historico @> jsonb_build_array(jsonb_build_object('aula_id', p_aula_id))) then
      continue;
    end if;
    -- avulsa do link (domingo extra): chuva só cancela a cobrança, não gera crédito
    if exists (select 1 from repo_avulsas_link av where av.aluno_id = v_p.aluno_id and av.aula_id = p_aula_id and av.cancelado_em is null) then
      continue;
    end if;
    insert into reposicoes (aluno_id, aula_origem_id, modalidade_id, status, data_limite)
    values (v_p.aluno_id, p_aula_id, v_mod, 'pendente', v_aula.data_aula + 60)
    on conflict (aluno_id, aula_origem_id) do nothing;
    if found then v_novos := v_novos + 1; end if;
  end loop;

  return jsonb_build_object('ok', true, 'justificadas', v_justif, 'creditos_novos', v_novos, 'creditos_devolvidos', v_devolvidos);
end $$;

-- ---------------------------------------------------------------------------------------------
-- 7) Lista para cobrança no clube (só aula que aconteceu: ignora cancelada e desmarcada)
-- ---------------------------------------------------------------------------------------------
create or replace view repo_avulsas_cobranca as
select r.id, al.nome as aluno, a.data_aula, to_char(t.horario_inicio, 'HH24:MI') as horario, btrim(n.nome) as nivel,
       r.valor, r.aceite_em, a.status_aula
  from repo_avulsas_link r
  join alunos al on al.id = r.aluno_id
  join aulas a on a.id = r.aula_id
  join turmas t on t.id = a.turma_id
  left join niveis n on n.id = t.nivel_id
 where r.cancelado_em is null and a.status_aula <> 'cancelada';
revoke all on repo_avulsas_cobranca from anon;

-- Conferência: deve mostrar 2026-12-13 | 2 | 150.00
select * from repo_limite_dia_extra;
