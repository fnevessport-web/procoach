-- =============================================================================================
-- Recesso de fim de ano: link de reposição não agenda nada entre 20/12/2026 e 03/01/2027
-- ---------------------------------------------------------------------------------------------
-- Última aula do ano: sábado 19/12/2026. Volta: segunda 04/01/2027.
-- A tela do link já esconde as aulas desse período. Esta trava fecha o banco também: qualquer
-- reposição ou aula avulsa criada pelo link (criado_por_nome 'Link de reposição...') numa aula
-- dentro do recesso é recusada com o mesmo erro de "esgotado" (repo_agendar e
-- repo_agendar_avulsa já tratam: o link avisa e pede outro horário).
-- Lançamentos feitos pela coordenação no sistema (não pelo link) não são afetados.
--
-- Idempotente: pode rodar de novo sem problema. Para mudar as datas, só editar a tabela.
-- =============================================================================================

create table if not exists repo_bloqueio_periodo (
  inicio date not null,
  fim date not null,
  motivo text not null,
  primary key (inicio, fim)
);
alter table repo_bloqueio_periodo enable row level security;
drop policy if exists repo_bloqueio_periodo_leitura on repo_bloqueio_periodo;
create policy repo_bloqueio_periodo_leitura on repo_bloqueio_periodo for select to authenticated using (true);

insert into repo_bloqueio_periodo (inicio, fim, motivo)
values ('2026-12-20', '2027-01-03', 'Recesso de fim de ano (última aula 19/12, volta 04/01)')
on conflict (inicio, fim) do update set motivo = excluded.motivo;

create or replace function repo_trava_recesso() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_data date;
begin
  if coalesce(new.criado_por_nome, '') not like 'Link de reposição%' then
    return new;
  end if;
  select data_aula into v_data from aulas where id = new.aula_id;
  if exists (select 1 from repo_bloqueio_periodo b where v_data between b.inicio and b.fim) then
    raise exception using errcode = 'P0001', message = 'repo_esgotado:' || new.aula_id::text;
  end if;
  return new;
end $$;

drop trigger if exists trg_repo_trava_recesso on presencas;
create trigger trg_repo_trava_recesso before insert on presencas
for each row execute function repo_trava_recesso();

-- Conferência: deve mostrar 2026-12-20 | 2027-01-03 | Recesso de fim de ano...
select * from repo_bloqueio_periodo;
