-- Ejecuta TODO este archivo en Supabase > SQL Editor.
-- Es seguro ejecutarlo varias veces (crea o reemplaza tablas, bucket y políticas).
-- El correo administrador configurado es p.rozas.omar@gmail.com.
-- Debe coincidir EXACTAMENTE con el correo del usuario creado en Authentication > Users.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  link text,
  image_path text,
  image_url text,
  created_at timestamptz not null default now()
);

-- Varias imágenes por proyecto: arreglo JSON [{ "path": "...", "url": "..." }]
alter table public.projects add column if not exists images jsonb not null default '[]'::jsonb;

-- Migra proyectos antiguos que tenían una sola imagen (image_path / image_url) al arreglo images.
update public.projects
set images = jsonb_build_array(jsonb_build_object('path', image_path, 'url', image_url))
where image_path is not null
  and image_url is not null
  and (images is null or jsonb_array_length(images) = 0);

alter table public.projects enable row level security;

-- Permisos para los roles de la API (sin esto la API responde "permission denied for table projects").
-- Las políticas RLS de abajo siguen limitando qué filas puede ver o modificar cada rol.
grant usage on schema public to anon, authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

-- Cualquiera puede ver los proyectos
drop policy if exists "lectura publica" on public.projects;
create policy "lectura publica" on public.projects
  for select using (true);

-- Solo el correo administrador puede crear, editar o borrar
drop policy if exists "admin escribe" on public.projects;
create policy "admin escribe" on public.projects
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'p.rozas.omar@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'p.rozas.omar@gmail.com');

-- Bucket público para las fotos
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "admin sube fotos" on storage.objects;
create policy "admin sube fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'p.rozas.omar@gmail.com');

drop policy if exists "admin edita fotos" on storage.objects;
create policy "admin edita fotos" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'p.rozas.omar@gmail.com');

drop policy if exists "admin borra fotos" on storage.objects;
create policy "admin borra fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'p.rozas.omar@gmail.com');
