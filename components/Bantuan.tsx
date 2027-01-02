"use client";
import { useState } from "react";
import { db, wa } from "@/lib/db";
const FAQ: [string, string][] = [
  ["Saya ingin bertanya tentang akun saya", "Buka menu Profil untuk melihat data akun. Untuk perubahan data, hubungi admin."],
  ["Kenapa saldo saya belum masuk?", "Cek menu Saldo atau Transaksi. Kalau masih Menunggu, tunggu verifikasi admin/QRIS. Kalau Ditolak, alasannya akan tampil di situ."],
  ["Kenapa akun saya kena tangguhan atau ban?", "Lihat pemberitahuan yang muncul saat kamu masuk. Alasan dan jangka waktunya tertera di situ."],
  ["Kenapa saldo saya dibekukan?", "Saldo tetap ada tapi tidak bisa dipakai belanja. Hubungi admin untuk penjelasan."],
  ["Cara membeli akun", "Buka Stok, pilih produk, baca spesifikasi, centang persetujuan, lalu Konfirmasi beli."],
  ["Cara melakukan pembayaran", "Top up saldo lewat QRIS otomatis atau transfer manual, lalu beli pakai saldo."],
  ["Cara mengajukan banding", "Kalau akunmu ditangguhkan/diban, tombol Ajukan Banding muncul di pemberitahuan status akun."],
  ["Cara menghubungi admin", "Tekan tombol Hubungi CS di bawah, atau lewat WhatsApp."],
  ["Cara melihat status transaksi", "Buka menu Transaksi untuk riwayat pesanan dan top up."],
  ["Transaksi gagal", "Saldo tidak akan terpotong kalau transaksi gagal. Cek riwayat, lalu hubungi admin kalau masih bingung."],
];
export default function Bantuan() {
  const [buka, setBuka] = useState<string | null>(null);
  return <div className="space-y-3">
    <h1>Pusat Bantuan</h1><p>Ada yang bisa kami bantu?</p>
    {FAQ.map(([q, j]) => <details key={q} className="panel" open={buka === q} onToggle={e => setBuka((e.target as HTMLDetailsElement).open ? q : null)}>
      <summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2">{j}</p>
      <a className="btn mt-2 w-full" href={wa(`Halo Admin, saya butuh bantuan.\nKategori bantuan: ${q}`)}>Hubungi CS</a></details>)}
  </div>;
}
