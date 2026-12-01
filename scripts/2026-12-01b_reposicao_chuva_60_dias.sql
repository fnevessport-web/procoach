-- 01/12/2026: PRAZO DA REPOSIÇÃO DE CHUVA PASSA DE 30 PARA 60 DIAS.
--
-- Regra do usuário (por enquanto): aula cancelada por chuva vale 60 dias a partir da aula, igual
-- à falta justificada (que já era 60 dias a partir do dia em que a falta foi marcada).
--
-- Como aplicar: rodar no Supabase -> SQL Editor, DEPOIS de 2026-12-01_reposicao_falta_justificada_no_link.sql.
--   Parte 1 e 2: obrigatórias (rodar o arquivo inteiro faz as duas). É idempotente.
--   Parte 3: OPCIONAL, está comentada. Reabre os créditos de chuva de outubro que venceram em 30/11
--            (fim da exceção de novembro) e que pela regra de 60 dias ainda valeriam.

-- ---------------------------------------------------------------------------------------------
-- 1) Funções do banco que criam/devolvem crédito de chuva: 30 -> 60 dias
-- ---------------------------------------------------------------------------------------------
create or replace function repo_devolver_credito(p_aula_id uuid, p_aluno_id uuid, p_motivo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_aula aulas;
  v_id uuid;
begin
  select * into v_aula from aulas where id = p_aula_id;
  update reposicoes r set
      status = 'pendente',
      aula_reposicao_id = null,
      agendado_via = null,
      agendado_em = null,
      historico = case
        when coalesce(r.historico, '[]'::jsonb) @> jsonb_build_array(jsonb_build_object('aula_id', p_aula_id)) then r.historico
        else coalesce(r.historico, '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
          'aula_id', p_aula_id, 'data_aula', v_aula.data_aula, 'motivo', p_motivo, 'em', now())) end,
      -- chuva renova o prazo (60 dias a partir da aula que choveu); cancelamento do aluno não
      data_limite = case when p_motivo = 'Chuva'
                         then greatest(coalesce(r.data_limite, v_aula.data_aula + 60), v_aula.data_aula + 60)
                         else r.data_limite end
   where r.id = (select id from reposicoes where aula_reposicao_id = p_aula_id and aluno_id = p_aluno_id
                   and status = 'agendada' order by agendado_em desc nulls last limit 1)
  returning r.id into v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------------------------------
-- 1) Chuva: tudo o que acontece quando uma aula é cancelada por Chuva (idempotente)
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
    insert into reposicoes (aluno_id, aula_origem_id, modalidade_id, status, data_limite)
    values (v_p.aluno_id, p_aula_id, v_mod, 'pendente', v_aula.data_aula + 60)
    on conflict (aluno_id, aula_origem_id) do nothing;
    if found then v_novos := v_novos + 1; end if;
  end loop;

  return jsonb_build_object('ok', true, 'justificadas', v_justif, 'creditos_novos', v_novos, 'creditos_devolvidos', v_devolvidos);
end $$;

-- ---------------------------------------------------------------------------------------------
-- 2) Créditos de chuva PENDENTES hoje: prazo vira data da aula + 60 (nunca encurta)
-- ---------------------------------------------------------------------------------------------
update reposicoes r
   set data_limite = a.data_aula + 60
  from aulas a
 where a.id = r.aula_origem_id
   and a.status_aula = 'cancelada' and a.motivo_cancelamento = 'Chuva'
   and r.status = 'pendente'
   and (r.data_limite is null or r.data_limite < a.data_aula + 60);

-- ---------------------------------------------------------------------------------------------
-- 3) OPCIONAL: reabrir créditos de chuva EXPIRADOS que pela regra de 60 dias ainda valem
--    (hoje são 173, todos de aulas de outubro, vencidos em 30/11). Para aplicar, tire os "--"
--    das 8 linhas abaixo e rode só este bloco.
-- ---------------------------------------------------------------------------------------------
-- update reposicoes r
--    set status = 'pendente', data_limite = a.data_aula + 60
--   from aulas a
--  where a.id = r.aula_origem_id
--    and a.status_aula = 'cancelada' and a.motivo_cancelamento = 'Chuva'
--    and r.status = 'expirada'
--    and r.aula_reposicao_id is null
--    and a.data_aula + 60 >= (repo_agora())::date;

-- Conferência: créditos de chuva válidos e o prazo mais curto entre eles.
select origem, count(*) as creditos, min(data_limite) as vence_primeiro from repo_creditos_validos group by origem;
