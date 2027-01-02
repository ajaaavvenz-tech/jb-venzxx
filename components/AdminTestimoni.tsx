"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { tanya } from "@/lib/dialog";
type R = Record<string, any>;
export default function AdminTestimoni() {
  const [list, setList] = useState<R[]>([]), [pesanan, setPesanan] = useState<R[]>([]), [info, setInfo] = useState("");
  const [f, setF] = useState({ pesanan_id: "", judul: "", deskripsi: "", kategori: "" }), [foto, setFoto] = useState<File[]>([]);
  async function muat() {
    setList((await db.from("testimoni").select("*").order("urutan")).data ?? []);
    setPesanan((await db.from("pesanan").select("id,nomor,nama_produk").eq("status", "selesai").order("nomor", { ascending: false }).limit(30)).data ?? []);
  }
  useEffect(() => { muat(); }, []);
  async function simpan() {
    setInfo("Mengunggah...");
    const urls: string[] = [];
    for (const f2 of foto) { const n = `${crypto.randomUUID()}.${f2.name.split(".").pop()}`; await db.storage.from("media").upload(n, f2); urls.push(db.storage.from("media").getPublicUrl(n).data.publicUrl); }
    const p = pesanan.find(x => x.id === f.pesanan_id);
    const { error } = await db.from("testimoni").insert({ pesanan_id: f.pesanan_id || null, produk_nama: p?.nama_produk ?? null, judul: f.judul, deskripsi: f.deskripsi, kategori: f.kategori || null, gambar: urls, status: "draft" });
    setInfo(error ? error.message : "Tersimpan sebagai draft."); setF({ pesanan_id: "", judul: "", deskripsi: "", kategori: "" }); setFoto([]); muat();
  }
  async function ubah(id: string, status: string) { const { error } = await db.from("testimoni").update({ status }).eq("id", id); setInfo(error?.message ?? "Diperbarui."); muat(); }
  return <section className="panel space-y-2"><h2>Kelola testimoni</h2>
    {info && <p role="status" className="burst">{info}</p>}
    <select className="chip" value={f.pesanan_id} onChange={e => setF({ ...f, pesanan_id: e.target.value })}><option value="">Pesanan DONE terkait (boleh kosong)</option>
      {pesanan.map(p => <option key={p.id} value={p.id}>#{p.nomor} {p.nama_produk}</option>)}</select>
    <input placeholder="Judul" value={f.judul} onChange={e => setF({ ...f, judul: e.target.value })} />
    <input placeholder="Deskripsi" value={f.deskripsi} onChange={e => setF({ ...f, deskripsi: e.target.value })} />
    <input placeholder="Kategori" value={f.kategori} onChange={e => setF({ ...f, kategori: e.target.value })} />
    <input type="file" accept="image/*" multiple onChange={e => setFoto(Array.from(e.target.files ?? []))} />
    <button className="btn w-full" disabled={!f.judul || !foto.length} onClick={simpan}>Upload sebagai draft</button>
    {list.map(t => <div key={t.id} className="border-t border-white/30 pt-2"><b>{t.judul}</b> · {t.status}
      <div className="mt-1 flex gap-2">
        {t.status !== "published" && <button className="chip" onClick={() => ubah(t.id, "published")}>Publish</button>}
        {t.status === "published" && <button className="chip" onClick={() => ubah(t.id, "draft")}>Unpublish</button>}
        <button className="chip" onClick={async () => { if (await tanya(`Hapus testimoni ${t.judul}?`)) { await db.from("testimoni").delete().eq("id", t.id); muat(); } }}>Hapus</button></div></div>)}
  </section>;
}
