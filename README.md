# JB VENZXX# (tahap 1)
## Supabase
1. Buat proyek di supabase.com, jalankan `supabase/schema.sql` di SQL Editor.
2. Daftar lewat /masuk, lalu jadikan akunmu admin:
   `update profil set admin=true where id=(select id from auth.users where email='EMAILMU');`
3. Tambah produk lewat Table Editor > produk (sampai dashboard admin tahap 2 jadi).
4. Authentication > URL Configuration: isi alamat situs Netlify.

## Lokal
Salin `.env.example` ke `.env.local`, isi URL + anon key (jangan service role key) dan link gambar QRIS resmi.
`npm install` lalu `npm run dev`.

## Netlify
Push ke GitHub, Import di Netlify, isi 3 environment variable yang sama, Deploy.

## Belum ada (tahap berikutnya)
Dashboard produk/stok/upload gambar/QRIS, ubah status & batalkan pesanan, reset password, profil & avatar, riwayat saldo di UI,
notifikasi realtime, bayar pesanan langsung via QRIS, webhook payment gateway, rate limit, testimoni asli.
