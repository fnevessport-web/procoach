-- =============================================================================================
-- Domingo extra 13/12: Kids Competitivo passa a agendar pelo link (só nas turmas extras)
-- ---------------------------------------------------------------------------------------------
-- Pedido de 09/12: as duas turmas de Kids Competitivo das 13h do domingo extra abrem no link.
-- Na hora os professores juntam os inscritos das duas quadras e separam por nível.
--
-- O que muda:
--   * Capacidade NÃO muda: repo_capacidade já dá 4 para o Competitivo (4 por quadra, 8 no total).
--   * repo_grade_base: turma de Kids Competitivo aparece na grade SE for turma extra de reposição
--     (eh_turma_reposicao). Vê quem é do Competitivo ou tem crédito do Competitivo.
--   * repo_agendar: o crédito do Competitivo (view repo_creditos_competitivo) passa a poder ser usado
--     pelo link. Aula do Competitivo usa crédito do Competitivo primeiro; outras aulas usam os
--     créditos normais primeiro.
--
-- O que NÃO muda: as turmas regulares do Competitivo continuam fora do link e o crédito do
-- Competitivo continua fora de repo_creditos_validos. O painel segue devolvendo à parte, em
-- creditos_competitivo. A tela junta esse crédito ao saldo só até o domingo extra; depois disso
-- volta o aviso de WhatsApp. A trava de 1 aula por domingo (2026-12-09) vale igual.
-- =============================================================================================

create or replace function repo_grade_base(p_aluno_id uuid, p_nivel_declarado text)
returns table (aula_id uuid, data_aula date, horario text, nivel text, formato text, professor text, professor_foto text,
               capacidade int, ocupadas int, vagas int, extra boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_agora timestamp := repo_agora();
  v_niveis text[] := repo_niveis_aluno(p_aluno_id);
  v_tem_ind boolean := exists (select 1 from repo_creditos_validos c where c.aluno_id = p_aluno_id and c.formato = 'individual');
  v_tem_grupo boolean := exists (select 1 from repo_creditos_validos c where c.aluno_id = p_aluno_id and c.formato = 'grupo');
  v_tem_comp boolean := exists (select 1 from repo_creditos_competitivo c where c.aluno_id = p_aluno_id);
  v_decl text := nullif(btrim(coalesce(p_nivel_declarado, '')), '');
begin
  if v_decl is not null and v_tem_ind
     and repo_nivel_cat(v_decl) in ('adulto', 'kids')
     and not repo_eh_competitivo(v_decl)
     and repo_nivel_rank(v_decl) is not null then
    v_niveis := array_append(v_niveis, v_decl);
  end if;

  return query
  with base as (
    select a.id, a.data_aula, t.horario_inicio, btrim(n.nome) as nivel, coalesce(t.eh_turma_reposicao, false) as extra,
           a.professor_executou_id as prof_id,
           (select count(*) from presencas p where p.aula_id = a.id
              and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada'))::int as ocupadas,
           -- turma "real" naquele dia: tem aluno fixo, mesmo que ele tenha avisado falta
           (select count(*) from presencas p where p.aula_id = a.id and p.tipo_participacao = 'mensalista')::int as matriculados
      from aulas a
      join turmas t on t.id = a.turma_id and t.ativo
      join modalidades m on m.id = t.modalidade_id and m.nome = 'Tênis'
      join niveis n on n.id = t.nivel_id
     where a.data_aula between v_agora::date and v_agora::date + 6
       and not repo_eh_feriado(a.data_aula)
       -- Competitivo só nas turmas extras de reposição (domingo 13/12)
       and (not repo_eh_competitivo(n.nome) or coalesce(t.eh_turma_reposicao, false))
       and a.status_aula <> 'cancelada'
       and (a.data_aula + t.horario_inicio) >= v_agora + interval '2 hours'
       -- só aula com professor definido NA AULA (igual à agenda: sem professor = não abre vaga),
       -- mesmo que a turma tenha titular
       and a.professor_executou_id is not null
  ), base2 as (
    select b.*, pf.nome as prof_nome, pf.foto_url as prof_foto, coalesce(pf.libera_vagas_reposicao, false) as libera
      from base b join professores pf on pf.id = b.prof_id
  )
  select b.id, b.data_aula, to_char(b.horario_inicio, 'HH24:MI'), b.nivel,
         case when b.nivel = 'Individual' then 'individual' else 'grupo' end,
         b.prof_nome, b.prof_foto,
         repo_capacidade(b.nivel), b.ocupadas, repo_capacidade(b.nivel) - b.ocupadas, b.extra
    from base2 b
   where b.ocupadas < repo_capacidade(b.nivel)
     and not exists (select 1 from presencas p where p.aula_id = b.id and p.aluno_id = p_aluno_id)
     and not exists (select 1 from presencas p join aulas a2 on a2.id = p.aula_id left join turmas t2 on t2.id = a2.turma_id
                      where p.aluno_id = p_aluno_id and a2.data_aula = b.data_aula and t2.horario_inicio = b.horario_inicio
                        and a2.status_aula <> 'cancelada'
                        and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada'))
     and (
       (b.nivel = 'Individual' and b.ocupadas = 0 and v_tem_ind)
       or
       (b.nivel <> 'Individual' and (b.matriculados > 0 or b.extra or b.libera) and (
          (repo_eh_competitivo(b.nivel) and b.extra and v_tem_comp)
          or exists (
          select 1 from unnest(v_niveis) nv
           where (repo_nivel_cat(nv) = 'adulto' and repo_nivel_cat(b.nivel) = 'adulto'
                  and repo_nivel_rank(b.nivel) between repo_nivel_rank(nv) - 1 and repo_nivel_rank(nv))
              or (repo_nivel_cat(nv) = 'kids' and repo_nivel_cat(b.nivel) = 'kids'
                  and repo_nivel_rank(b.nivel) = repo_nivel_rank(nv))
              or (repo_nivel_cat(nv) = 'especial' and b.nivel = nv))))
     );
end $$;
revoke all on function repo_grade_base(uuid, text) from public, anon;

create or replace function repo_agendar(p_aluno_id uuid, p_telefone text, p_aula_ids uuid[], p_nivel_declarado text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_aluno alunos;
  v_aula_id uuid;
  v_g record;
  v_cred uuid;
  v_cred_formato text;
  v_vaga int;
  v_feitos jsonb := '[]'::jsonb;
  v_esgotadas uuid[] := '{}';
begin
  select * into v_aluno from alunos where id = p_aluno_id and ativo;
  if v_aluno.id is null or not repo_tel_confere(v_aluno, p_telefone) then
    return jsonb_build_object('ok', false, 'codigo', 'nao_autorizado');
  end if;
  if p_aula_ids is null or array_length(p_aula_ids, 1) is null then
    return jsonb_build_object('ok', false, 'codigo', 'dados_invalidos');
  end if;

  perform pg_advisory_xact_lock(hashtext('repo_aluno_' || p_aluno_id::text));
  perform 1 from aulas where id = any(p_aula_ids) order by id for update;

  if (select count(*) from repo_creditos_validos where aluno_id = p_aluno_id)
     + (select count(*) from repo_creditos_competitivo where aluno_id = p_aluno_id) < array_length(p_aula_ids, 1) then
    return jsonb_build_object('ok', false, 'codigo', 'sem_saldo');
  end if;

  foreach v_aula_id in array p_aula_ids loop
    select * into v_g from repo_grade_base(p_aluno_id, p_nivel_declarado) g where g.aula_id = v_aula_id;
    if v_g.aula_id is null then
      v_esgotadas := v_esgotadas || v_aula_id;
      continue;
    end if;

    -- individual usa crédito individual; grupo usa o de grupo e, se não tiver, o individual.
    -- Crédito do Competitivo conta como grupo: vai primeiro para aula do Competitivo e por último
    -- para as outras.
    select c.id, c.formato into v_cred, v_cred_formato from (
      select cv.id, cv.formato, cv.data_limite, cv.data_origem, false as comp
        from repo_creditos_validos cv where cv.aluno_id = p_aluno_id
      union all
      select cc.id, 'grupo', cc.data_limite, cc.data_origem, true
        from repo_creditos_competitivo cc where cc.aluno_id = p_aluno_id
    ) c
     where (c.formato = v_g.formato or (v_g.formato = 'grupo' and c.formato = 'individual'))
     order by (c.comp = repo_eh_competitivo(v_g.nivel)) desc, (c.formato = v_g.formato) desc,
              c.data_limite nulls last, c.data_origem
     limit 1;
    if v_cred is null then
      raise exception using errcode = 'P0001', message = 'repo_sem_saldo';
    end if;

    select coalesce(max(vaga_numero), 0) + 1 into v_vaga from presencas where aula_id = v_aula_id;
    insert into presencas (aula_id, aluno_id, presente, status_presenca, tipo_participacao, vaga_numero, criado_por_nome)
    values (v_aula_id, p_aluno_id, false, 'presente', 'reposicao', v_vaga,
            case when v_g.formato = 'grupo' and v_cred_formato = 'individual'
                 then 'Link de reposição · crédito individual em grupo' else 'Link de reposição' end);

    update reposicoes set status = 'agendada', aula_reposicao_id = v_aula_id, agendado_via = 'link', agendado_em = now()
     where id = v_cred;

    v_feitos := v_feitos || jsonb_build_object('aula_id', v_aula_id, 'data', v_g.data_aula, 'horario', v_g.horario,
                  'nivel', v_g.nivel, 'professor', v_g.professor, 'extra', v_g.extra);
  end loop;

  if array_length(v_esgotadas, 1) is not null then
    raise exception using errcode = 'P0001', message = 'repo_esgotado:' || array_to_string(v_esgotadas, ',');
  end if;

  return jsonb_build_object('ok', true, 'agendadas', v_feitos,
    'saldo', (select count(*) from repo_creditos_validos where aluno_id = p_aluno_id)
           + (select count(*) from repo_creditos_competitivo where aluno_id = p_aluno_id));
exception when sqlstate 'P0001' then
  if sqlerrm like 'repo_esgotado:%' then
    return jsonb_build_object('ok', false, 'codigo', 'esgotado',
      'aula_ids', to_jsonb(string_to_array(substr(sqlerrm, 15), ',')));
  end if;
  if sqlerrm = 'repo_sem_saldo' then
    return jsonb_build_object('ok', false, 'codigo', 'sem_saldo');
  end if;
  raise;
end $$;

-- Conferência: capacidade e quem tem crédito do Competitivo hoje
select repo_capacidade('Kids Competitivo') as cap_competitivo, repo_capacidade('Kids 2 - 7 a 10 anos') as cap_kids,
       repo_capacidade('Avançado') as cap_adulto;
select count(distinct aluno_id) as alunos_com_credito_competitivo from repo_creditos_competitivo;
