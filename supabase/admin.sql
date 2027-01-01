alter table profil add column if not exists dibekukan boolean not null default false, add column if not exists diblokir boolean not null default false;
alter table topup add column if not exists alasan text;
create table if not exists log_admin(id bigint generated always as identity primary key, admin uuid, target uuid, aksi text, alasan text, waktu timestamptz not null default now());
alter table log_admin enable row level security;
drop policy if exists l_baca on log_admin;
create policy l_baca on log_admin for select using(is_admin());
drop policy if exists t_adm on topup;

create or replace function cek_akun() returns trigger language plpgsql security definer set search_path=public as
$$ begin if exists(select 1 from profil where id=new.user_id and (dibekukan or diblokir)) then raise exception 'Akun atau saldo dibekukan. Hubungi admin.'; end if; return new; end $$;
drop trigger if exists cek_pesanan on pesanan;
create trigger cek_pesanan before insert on pesanan for each row execute function cek_akun();
drop trigger if exists cek_topup on topup;
create trigger cek_topup before insert on topup for each row execute function cek_akun();

create or replace function daftar_user(p_cari text)
returns table(id uuid, email text, nama text, saldo bigint, dibekukan boolean, diblokir boolean)
language sql stable security definer set search_path=public as
$$ select p.id, u.email::text, p.nama, p.saldo, p.dibekukan, p.diblokir from profil p join auth.users u on u.id=p.id
 where is_admin() and (p.nama ilike '%'||p_cari||'%' or u.email ilike '%'||p_cari||'%' or p.id::text ilike p_cari||'%')
 order by u.created_at desc limit 20 $$;

create or replace function aksi_admin(p_target uuid, p_aksi text, p_alasan text) returns void
language plpgsql security definer set search_path=public as
$$ begin
 if not is_admin() then raise exception 'Khusus admin'; end if;
 if coalesce((auth.jwt()->'amr'->0->>'timestamp')::bigint,0) < extract(epoch from now())-900 then raise exception 'LOGIN_ULANG'; end if;
 if p_aksi in ('beku','ban','tolak') and coalesce(trim(p_alasan),'')='' then raise exception 'Alasan wajib diisi'; end if;
 if p_aksi in ('beku','ban','kick') and exists(select 1 from profil where id=p_target and admin) then raise exception 'Tidak bisa untuk akun admin'; end if;
 if p_aksi='tolak' then update topup set status='ditolak', alasan=p_alasan where id=p_target and status='menunggu' and qr is null;
  if not found then raise exception 'Sudah diproses'; end if;
 elsif p_aksi='beku' then update profil set dibekukan=true where id=p_target;
 elsif p_aksi='cairkan' then update profil set dibekukan=false where id=p_target;
 elsif p_aksi='ban' then update profil set diblokir=true where id=p_target;
  update auth.users set banned_until='2999-01-01' where id=p_target;
  delete from auth.sessions where user_id=p_target;
 elsif p_aksi='unban' then update profil set diblokir=false where id=p_target;
  update auth.users set banned_until=null where id=p_target;
 elsif p_aksi='kick' then delete from auth.sessions where user_id=p_target;
 elsif p_aksi='hapus_qris' then delete from setelan where kunci='qris';
 else raise exception 'Aksi tidak dikenal'; end if;
 if p_aksi in ('beku','ban') then update topup set produk_id=null where user_id=p_target and status='menunggu'; end if;
 insert into log_admin(admin,target,aksi,alasan) values(auth.uid(),p_target,p_aksi,p_alasan);
end $$;
revoke execute on function aksi_admin, daftar_user from public, anon;
grant execute on function aksi_admin, daftar_user to authenticated;
