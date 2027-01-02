"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
type T = { id: string; judul: string; deskripsi: string; gambar: string[]; produk_nama: string | null; kategori: string | null; dibuat: string };

export default function Testimoni() {
  const [list, setList] = useState<T[]>([]), [lihat, setLihat] = useState<string | null>(null);
  useEffect(() => { db.from("testimoni").select("*").eq("status", "published").order("urutan").order("dibuat", { ascending: false }).then(({ data }) => setList(data ?? [])); }, []);
  return <div className="space-y-4">
    {!list.length && <p className="panel">Belum ada testimoni yang dipublikasikan.</p>}
    <div className="grid grid-cols-2 gap-4">{list.map(t => <article key={t.id} className="card panel space-y-1 !p-2">
      <button onClick={() => setLihat(t.gambar[0])}><img src={t.gambar[0]} alt={t.judul} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></button>
      <div className="flex gap-1"><span className="chip !bg-green-400">DONE</span>{t.kategori && <span className="chip">{t.kategori}</span>}</div>
      <b>{t.judul}</b><small>{t.produk_nama}</small><p className="text-sm">{t.deskripsi}</p>
    </article>)}</div>
    {lihat && <div className="fixed inset-0 z-30 grid place-items-center bg-black/90 p-4" role="dialog" aria-modal="true" onClick={() => setLihat(null)}>
      <img src={lihat} alt="Bukti transaksi" className="max-h-[80vh] max-w-full rounded-lg" /><button className="menu mt-2">Tutup</button></div>}
  </div>;
}
