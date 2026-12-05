-- Disgraça The Game · banco em nuvem (Supabase) · login com nome e senha de 4 dígitos
-- Cole tudo no SQL Editor do projeto e clique em Run. Pode rodar de novo sem perder dados.
-- As tabelas ficam fechadas: o jogo só acessa pelas funções dg_*.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.dg_contas (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  chave       text not null unique,
  pin         text not null,
  falhas      int  not null default 0,
  travas      int  not null default 0,
  travado_ate timestamptz,
  sala        text,
  visto       timestamptz,
  save        jsonb,
  versao      int  not null default 0,
  criado      timestamptz not null default now()
);

create table if not exists public.dg_sessoes (
  token  bytea primary key,
  conta  uuid not null references public.dg_contas on delete cascade,
  expira timestamptz not null default now() + interval '90 days'
);

create table if not exists public.dg_amizades (
  de     uuid not null references public.dg_contas on delete cascade,
  para   uuid not null references public.dg_contas on delete cascade,
  aceito boolean not null default false,
  primary key (de, para),
  check (de <> para)
);

create table if not exists public.dg_convites (
  de     uuid not null references public.dg_contas on delete cascade,
  para   uuid not null references public.dg_contas on delete cascade,
  sala   text not null,
  criado timestamptz not null default now(),
  primary key (de, para)
);

alter table public.dg_contas   enable row level security;
alter table public.dg_sessoes  enable row level security;
alter table public.dg_amizades enable row level security;
alter table public.dg_convites enable row level security;
revoke all on public.dg_contas, public.dg_sessoes, public.dg_amizades, public.dg_convites from anon, authenticated;

-- uso interno
create or replace function public.dg_abrir_sessao(p_conta uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  delete from public.dg_sessoes where expira < now();
  insert into public.dg_sessoes (token, conta) values (sha256(convert_to(t, 'UTF8')), p_conta);
  return t;
end $$;

create or replace function public.dg_quem(p_token text) returns uuid
language sql stable security definer set search_path = '' as $$
  select conta from public.dg_sessoes
  where token = sha256(convert_to(coalesce(p_token, ''), 'UTF8')) and expira > now()
$$;

create or replace function public.dg_criar(p_nome text, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n text := trim(coalesce(p_nome, '')); novo uuid;
begin
  if char_length(n) < 3 or char_length(n) > 18 or n !~ '^[[:alnum:] _.-]+$' then return jsonb_build_object('erro', 'nome_invalido'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then return jsonb_build_object('erro', 'pin_invalido'); end if;
  if (select count(*) from public.dg_contas where criado > now() - interval '1 hour') >= 100 then return jsonb_build_object('erro', 'muitas_contas'); end if;
  insert into public.dg_contas (nome, chave, pin)
  values (n, lower(n), extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
  on conflict (chave) do nothing returning id into novo;
  if novo is null then return jsonb_build_object('erro', 'nome_em_uso'); end if;
  return jsonb_build_object('token', public.dg_abrir_sessao(novo), 'nome', n, 'save', null, 'versao', 0);
end $$;

-- 5 senhas erradas travam a conta: 15 min, depois 30, 60... até 24 h
create or replace function public.dg_entrar(p_nome text, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.dg_contas;
begin
  select * into c from public.dg_contas where chave = lower(trim(coalesce(p_nome, ''))) for update;
  if not found then return jsonb_build_object('erro', 'nao_confere'); end if;
  if c.travado_ate > now() then return jsonb_build_object('erro', 'travado', 'espera', ceil(extract(epoch from c.travado_ate - now()))); end if;
  if extensions.crypt(coalesce(p_pin, ''), c.pin) <> c.pin then
    if c.falhas >= 4 then
      update public.dg_contas set falhas = 0, travas = least(travas + 1, 8),
        travado_ate = now() + least(interval '15 minutes' * power(2, c.travas), interval '24 hours') where id = c.id;
    else
      update public.dg_contas set falhas = falhas + 1 where id = c.id;
    end if;
    return jsonb_build_object('erro', 'nao_confere');
  end if;
  update public.dg_contas set falhas = 0, travas = 0, travado_ate = null where id = c.id;
  return jsonb_build_object('token', public.dg_abrir_sessao(c.id), 'nome', c.nome, 'save', c.save, 'versao', c.versao);
end $$;

create or replace function public.dg_carregar(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.dg_contas;
begin
  select * into c from public.dg_contas where id = public.dg_quem(p_token);
  if not found then return jsonb_build_object('erro', 'sessao'); end if;
  return jsonb_build_object('nome', c.nome, 'save', c.save, 'versao', c.versao);
end $$;

-- só grava se o aparelho partiu da última versão; senão devolve a da nuvem para juntar
create or replace function public.dg_salvar(p_token text, p_save jsonb, p_versao int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.dg_contas;
begin
  select * into c from public.dg_contas where id = public.dg_quem(p_token) for update;
  if not found then return jsonb_build_object('erro', 'sessao'); end if;
  if p_save is null or octet_length(p_save::text) > 200000 then return jsonb_build_object('erro', 'grande_demais'); end if;
  if p_versao is distinct from c.versao then return jsonb_build_object('erro', 'conflito', 'save', c.save, 'versao', c.versao); end if;
  update public.dg_contas set save = p_save, versao = versao + 1 where id = c.id;
  return jsonb_build_object('versao', c.versao + 1);
end $$;

create or replace function public.dg_sair(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  update public.dg_contas set visto = null, sala = null where id = public.dg_quem(p_token);
  delete from public.dg_sessoes where token = sha256(convert_to(coalesce(p_token, ''), 'UTF8'));
  return '{}'::jsonb;
end $$;

-- avisa que estou online e devolve amigos, pedidos e chamados
create or replace function public.dg_presenca(p_token text, p_sala text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.dg_quem(p_token);
begin
  if eu is null then return jsonb_build_object('erro', 'sessao'); end if;
  update public.dg_contas set visto = now(), sala = case when p_sala ~ '^[A-Z0-9]{1,8}$' then p_sala end where id = eu;
  delete from public.dg_convites where criado < now() - interval '3 minutes';
  return jsonb_build_object(
    'amigos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'nome', c.nome, 'aceito', a.aceito, 'recebido', a.para = eu,
        'online', a.aceito and coalesce(c.visto > now() - interval '75 seconds', false),
        'sala', case when a.aceito and c.visto > now() - interval '75 seconds' then c.sala end) order by c.chave)
      from public.dg_amizades a
      join public.dg_contas c on c.id = case when a.de = eu then a.para else a.de end
      where eu in (a.de, a.para)), '[]'::jsonb),
    'chamados', coalesce((
      select jsonb_agg(jsonb_build_object('nome', c.nome, 'sala', v.sala))
      from public.dg_convites v join public.dg_contas c on c.id = v.de
      where v.para = eu), '[]'::jsonb));
end $$;

-- ação: pedir, aceitar ou remover (também recusa)
create or replace function public.dg_amigo(p_token text, p_nome text, p_acao text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.dg_quem(p_token); alvo uuid;
begin
  if eu is null then return jsonb_build_object('erro', 'sessao'); end if;
  select id into alvo from public.dg_contas where chave = lower(trim(coalesce(p_nome, '')));
  if alvo is null then return jsonb_build_object('erro', 'nao_achei'); end if;
  if alvo = eu then return jsonb_build_object('erro', 'voce_mesmo'); end if;
  if p_acao = 'remover' then
    delete from public.dg_amizades where (de = eu and para = alvo) or (de = alvo and para = eu);
    delete from public.dg_convites where (de = eu and para = alvo) or (de = alvo and para = eu);
    return jsonb_build_object('feito', 'removido');
  end if;
  update public.dg_amizades set aceito = true where de = alvo and para = eu;
  if found then return jsonb_build_object('feito', 'aceito'); end if;
  if p_acao <> 'pedir' then return jsonb_build_object('erro', 'sem_pedido'); end if;
  if (select count(*) from public.dg_amizades where de = eu) >= 100 then return jsonb_build_object('erro', 'lista_cheia'); end if;
  insert into public.dg_amizades (de, para) values (eu, alvo) on conflict do nothing;
  return jsonb_build_object('feito', 'pedido');
end $$;

-- chamar um amigo para a minha sala; sala nula dispensa um chamado recebido
create or replace function public.dg_chamar(p_token text, p_nome text, p_sala text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.dg_quem(p_token); alvo uuid;
begin
  if eu is null then return jsonb_build_object('erro', 'sessao'); end if;
  select id into alvo from public.dg_contas where chave = lower(trim(coalesce(p_nome, '')));
  if p_sala is null then
    delete from public.dg_convites where de = alvo and para = eu;
    return '{}'::jsonb;
  end if;
  if p_sala !~ '^[A-Z0-9]{1,8}$' or not exists (select 1 from public.dg_amizades a where a.aceito
      and ((a.de = eu and a.para = alvo) or (a.de = alvo and a.para = eu))) then
    return jsonb_build_object('erro', 'nao_pode');
  end if;
  insert into public.dg_convites (de, para, sala) values (eu, alvo, p_sala)
  on conflict (de, para) do update set sala = excluded.sala, criado = now();
  return '{}'::jsonb;
end $$;

revoke execute on function public.dg_abrir_sessao(uuid), public.dg_quem(text) from public, anon, authenticated;
grant execute on function
  public.dg_criar(text, text), public.dg_entrar(text, text), public.dg_carregar(text),
  public.dg_salvar(text, jsonb, int), public.dg_sair(text), public.dg_presenca(text, text),
  public.dg_amigo(text, text, text), public.dg_chamar(text, text, text)
to anon, authenticated;
