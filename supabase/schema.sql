create table profil(id uuid primary key references auth.users on delete cascade, nama text not null,
 saldo bigint not null default 0 check(saldo>=0), admin boolean not null default false);
create table produk(id uuid primary key default gen_random_uuid(), nama text not null, deskripsi text not null default '',
 kategori text not null, harga bigint not null check(harga>0), harga_diskon bigint check(harga_diskon>0),
 stok int not null default 0 check(stok>=0), gambar text, aktif boolean not null default true);
create table pesanan(id uuid primary key default gen_random_uuid(), nomor bigint generated always as identity,
 user_id uuid not null references profil, produk_id uuid not null references produk, nama_produk text not null,
 harga bigint not null, status text not null default 'diproses', req uuid not null unique, dibuat timestamptz default now());
create table topup(id uuid primary key default gen_random_uuid(), user_id uuid not null references profil,
 nominal bigint not null check(nominal between 10000 and 10000000), status text not null default 'menunggu', dibuat timestamptz default now());
create table mutasi(id bigint generated always as identity primary key, user_id uuid not null references profil,
 jumlah bigint not null, ket text not null, oleh uuid, dibuat timestamptz default now());

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select coalesce((select admin from profil where id=auth.uid()),false) $$;
create function user_baru() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profil(id,nama) values(new.id,split_part(new.email,'@',1)); return new; end $$;
create trigger t_user after insert on auth.users for each row execute function user_baru();

alter table profil enable row level security; alter table produk enable row level security;
alter table pesanan enable row level security; alter table topup enable row level security; alter table mutasi enable row level security;
create policy a on profil for select using(id=auth.uid() or is_admin());
create policy b on produk for select using(aktif or is_admin());
create policy c on produk for all using(is_admin()) with check(is_admin());
create policy d on pesanan for select using(user_id=auth.uid() or is_admin());
create policy e on topup for select using(user_id=auth.uid() or is_admin());
create policy f on topup for insert with check(user_id=auth.uid() and status='menunggu');
create policy g on mutasi for select using(user_id=auth.uid() or is_admin());

create function beli(p_produk uuid, p_req uuid) returns bigint language plpgsql security definer set search_path=public as
$$ declare p produk; h bigint; n bigint; begin
 if auth.uid() is null then raise exception 'Silakan masuk dulu'; end if;
 select * into p from produk where id=p_produk and aktif for update;
 if p.id is null or p.stok<1 then raise exception 'Stok habis'; end if;
 h:=coalesce(p.harga_diskon,p.harga);
 update profil set saldo=saldo-h where id=auth.uid() and saldo>=h;
 if not found then raise exception 'Saldo tidak cukup'; end if;
 update produk set stok=stok-1 where id=p.id;
 insert into pesanan(user_id,produk_id,nama_produk,harga,req) values(auth.uid(),p.id,p.nama,h,p_req) returning nomor into n;
 insert into mutasi(user_id,jumlah,ket) values(auth.uid(),-h,'Pesanan #'||n);
 return n; end $$;
create function setujui_topup(p_id uuid) returns void language plpgsql security definer set search_path=public as
$$ declare t topup; begin
 if not is_admin() then raise exception 'Khusus admin'; end if;
 update topup set status='selesai' where id=p_id and status='menunggu' returning * into t;
 if t.id is null then raise exception 'Sudah diproses'; end if;
 update profil set saldo=saldo+t.nominal where id=t.user_id;
 insert into mutasi(user_id,jumlah,ket,oleh) values(t.user_id,t.nominal,'Top up',auth.uid());
end $$;
revoke execute on function beli, setujui_topup from public, anon;
grant execute on function beli, setujui_topup to authenticated;
