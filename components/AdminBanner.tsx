"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { tanya } from "@/lib/dialog";
export default function AdminBanner() {
  const [list, setList] = useState<Record<string, any>[]>([]), [f, setF] = useState({ judul: "", deskripsi: "", link: "#stok", tombol: "" }), [file, setFile] = useState<File | null>(null), [info, setInfo] = useState("");
  const muat = async () => setList((await db.from("banner").select("*").order("urutan")).data ?? []);
  useEffect(() => { muat(); }, []);
  async function tambah() {
    if (!file) return;
    const n = `${crypto.randomUUID()}.${file.name.split(".").pop()}`;
    await db.storage.from("media").upload(n, file);
    const { error } = await db.from("banner").insert({ ...f, gambar: db.storage.from("media").getPublicUrl(n).data.publicUrl, urutan: list.length });
    setInfo(error ? error.message : "Banner ditambahkan."); setF({ judul: "", deskripsi: "", link: "#stok", tombol: "" }); setFile(null); muat();
  }
  return <section className="panel space-y-2"><h2>Banner beranda</h2>
    {info && <p role="status" className="burst">{info}</p>}
    <input placeholder="Judul" value={f.judul} onChange={e => setF({ ...f, judul: e.target.value })} />
    <input placeholder="Deskripsi" value={f.deskripsi} onChange={e => setF({ ...f, deskripsi: e.target.value })} />
    <select className="chip" value={f.link} onChange={e => setF({ ...f, link: e.target.value })}>{["#stok", "#topup", "#saldo", "#bantuan"].map(l => <option key={l}>{l}</option>)}</select>
    <input placeholder="Teks tombol" value={f.tombol} onChange={e => setF({ ...f, tombol: e.target.value })} />
    <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] ?? null)} />
    <button className="btn w-full" disabled={!f.judul || !file} onClick={tambah}>Tambah banner</button>
    {list.map(b => <div key={b.id} className="flex items-center justify-between gap-2 border-t border-white/30 pt-2"><span>{b.judul} {b.aktif ? "" : "(nonaktif)"}</span>
      <span className="flex gap-2"><button className="chip" onClick={async () => { await db.from("banner").update({ aktif: !b.aktif }).eq("id", b.id); muat(); }}>{b.aktif ? "Nonaktifkan" : "Aktifkan"}</button>
      <button className="chip" onClick={async () => { if (await tanya(`Hapus banner ${b.judul}?`)) { await db.from("banner").delete().eq("id", b.id); muat(); } }}>Hapus</button></span></div>)}
  </section>;
}
