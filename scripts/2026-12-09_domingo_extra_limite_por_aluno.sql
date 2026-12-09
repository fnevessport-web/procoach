-- Domingo extra de reposição: limite de aulas por aluno no mesmo dia (pedido de 09/12/2026).
--
-- Regra: no domingo extra (turmas com eh_turma_reposicao) cada aluno agenda no máximo N aulas
-- pelo link. Começa com 1; se sobrar vaga (ex.: na sexta), libera 2 com o UPDATE do final.
--
-- Como funciona: trigger antes de inserir presença de reposição criada pelo link. Se o aluno
-- já tem N reposições em aulas extras naquele dia, recusa com o mesmo erro de "vaga esgotada"
-- que o repo_agendar já trata (o link avisa e pede para escolher outro horário).
-- A equipe continua podendo encaixar manualmente pela agenda (criado_por_nome diferente).

create table if not exists repo_limite_dia_extra (
  data date primary key,
  limite int not null check (limite > 0)
);
alter table repo_limite_dia_extra enable row level security;

insert into repo_limite_dia_extra (data, limite) values ('2026-12-13', 1)
on conflict (data) do update set limite = excluded.limite;

create or replace function repo_trava_limite_dia_extra() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_data date;
  v_extra boolean;
  v_limite int;
  v_ja int;
begin
  if new.tipo_participacao is distinct from 'reposicao' or coalesce(new.criado_por_nome, '') not like 'Link de reposição%' then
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
     and p.tipo_participacao = 'reposicao'
     and coalesce(p.status_presenca, 'presente') not in ('falta', 'falta_justificada');

  if v_ja >= v_limite then
    raise exception using errcode = 'P0001', message = 'repo_esgotado:' || new.aula_id::text;
  end if;
  return new;
end $$;

drop trigger if exists trg_repo_limite_dia_extra on presencas;
create trigger trg_repo_limite_dia_extra
  before insert on presencas
  for each row execute function repo_trava_limite_dia_extra();

-- Conferência: deve mostrar 2026-12-13 | 1
select * from repo_limite_dia_extra;

-- PARA LIBERAR 2 AULAS POR ALUNO NO DOMINGO (rodar só quando decidir):
-- update repo_limite_dia_extra set limite = 2 where data = '2026-12-13';
