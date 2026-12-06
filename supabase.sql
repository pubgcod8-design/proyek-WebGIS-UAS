-- Jalankan di Supabase > SQL Editor
create table lokasi (
  id bigint generated always as identity primary key,
  nama text not null,
  keterangan text,
  lat double precision not null,
  lng double precision not null,
  created_by uuid default auth.uid(),
  created_at timestamptz default now()
);

alter table lokasi enable row level security;

create policy "login boleh baca" on lokasi
  for select to authenticated using (true);

create policy "login boleh tambah" on lokasi
  for insert to authenticated with check (true);
