-- Atualização de cadastro 2027 dos professores (pedido de 29/12/2026).
--
-- Questionário obrigatório logo após o login, para professor ATIVO da Procopio
-- (funcao = professor, trabalha_procopio = true), sem os substitutos (eh_substituto = true):
--   1) uniforme (quantidade, estado e tamanho de camisetas e shorts);
--   2) agenda de janeiro (dias fora e data a partir da qual está disponível);
--   3) dados para o contrato (nome, nascimento, CPF, RG, estado civil, nacionalidade,
--      telefone, e-mail, endereço, CREF, CNPJ).
-- Resposta inteira fica num jsonb em atualizacao_professores (uma linha por professor).
-- O cadastro em professores NÃO é alterado automaticamente.
--
-- Depende de meu_professor_id() e sou_gestao() (scripts/2026-11-05_recados_professores.sql).
-- Como aplicar: rodar este arquivo inteiro no Supabase -> SQL Editor. É idempotente.

create table if not exists atualizacao_professores (
  professor_id  uuid primary key references professores(id) on delete cascade,
  respostas     jsonb not null,
  respondido_em timestamptz not null default now()
);

alter table atualizacao_professores enable row level security;

-- só a gestão lê direto; o professor só grava/lê pelas funções abaixo
drop policy if exists atualizacao_professores_gestao on atualizacao_professores;
create policy atualizacao_professores_gestao on atualizacao_professores for select to authenticated
  using (sou_gestao());

-- O professor logado precisa responder? Se sim, devolve nome, dias da semana com aula e os
-- dados que já temos para vir preenchido.
create or replace function minha_atualizacao_cadastro() returns json
language plpgsql stable security definer set search_path = public as $$
declare
  v_id uuid := meu_professor_id();
  p professores%rowtype;
begin
  if v_id is null then return json_build_object('pendente', false); end if;
  select * into p from professores where id = v_id;
  if not found
     or not coalesce(p.ativo, false)
     or coalesce(p.funcao, 'professor') <> 'professor'
     or not coalesce(p.trabalha_procopio, false)
     or coalesce(p.eh_substituto, false)
     or exists (select 1 from atualizacao_professores a where a.professor_id = v_id)
  then
    return json_build_object('pendente', false);
  end if;

  return json_build_object(
    'pendente', true,
    'nome', p.nome,
    'dias_semana', coalesce((
      select json_agg(distinct t.horario_dia_semana)
      from turmas t
      where t.professor_titular_id = v_id
        and coalesce(t.ativo, true)
        and not coalesce(t.eh_turma_reposicao, false)
        and t.horario_dia_semana is not null
    ), '[]'::json),
    'dados', json_build_object(
      'nome', p.nome, 'nascimento', p.nascimento, 'cpf', p.cpf, 'email', p.email, 'telefone', p.telefone,
      'cep', p.cep, 'endereco', p.endereco, 'numero', p.numero, 'complemento', p.complemento,
      'bairro', p.bairro, 'cidade', p.cidade, 'estado', p.estado,
      'numero_cref', p.numero_cref, 'cnpj', p.cnpj
    )
  );
end $$;

-- Grava (ou substitui) a resposta do professor logado.
create or replace function salvar_minha_atualizacao(p_respostas jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := meu_professor_id();
begin
  if v_id is null then raise exception 'Usuário sem professor vinculado'; end if;
  insert into atualizacao_professores (professor_id, respostas, respondido_em)
  values (v_id, p_respostas, now())
  on conflict (professor_id) do update set respostas = excluded.respostas, respondido_em = now();
end $$;

-- Dispensados do questionário (pedido de 29/12): Edmilson Bispo e Nayara Santos.
-- Uma linha com {"dispensado": true} conta como "já respondido": não abre para eles e some
-- da tela de respostas da gestão.
insert into atualizacao_professores (professor_id, respostas)
values ('91710e23-2848-46f3-a95a-a4cc09a82643', '{"dispensado": true}'),
       ('1cec1ab5-1c1c-4122-817e-00f4c545a57d', '{"dispensado": true}')
on conflict (professor_id) do nothing;

revoke all on function minha_atualizacao_cadastro() from public;
revoke all on function salvar_minha_atualizacao(jsonb) from public;
grant execute on function minha_atualizacao_cadastro() to authenticated;
grant execute on function salvar_minha_atualizacao(jsonb) to authenticated;

notify pgrst, 'reload schema';
