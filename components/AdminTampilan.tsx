"use client";
import { tanya } from "@/lib/dialog";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
type R = Record<string, any>;
async function unggah(f: File) {
  const n = `${crypto.randomUUID()}.${f.name.split(".").pop()}`;
  const { error } = await db.storage.from("media").upload(n, f);
  if (error) throw error;
  return db.storage.from("media").getPublicUrl(n).data.publicUrl;
}
export default function AdminTampilan() {
  const [list, setList] = useState<R[]>([]), [info, setInfo] = useState("");
  const [b, setB] = useState({ game: "Free Fire", nama: "", harga: "" });
  const muat = async () => setList((await db.from("paket").select("*").order("game").order("urutan")).data ?? []);
  useEffect(() => { muat(); }, []);
  async function jalan(kerja: () => PromiseLike<{ error: { message: string } | null }>) {
    setInfo("Memproses...");
    try { const { error } = await kerja(); setInfo(error ? error.message : "Tersimpan."); } catch (e) { setInfo((e as Error).message); }
    muat();
  }
  const set = (kunci: string, nilai: string) => jalan(() => db.from("setelan").upsert({ kunci, nilai }));
  const file = (label: string, pakai: (f: File) => void) => <label className="block">{label}<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) pakai(f); e.target.value = ""; }} /></label>;
  return <>
    <section className="panel space-y-2"><h2>Banner dan tema</h2>
      {info && <p role="status" className="burst">{info}</p>}
      {file("Ganti banner", f => jalan(async () => db.from("setelan").upsert({ kunci: "banner", nilai: await unggah(f) })))}
      <button className="chip" onClick={() => set("banner", "/banner.jpg")}>Banner awal</button>
      <div className="flex flex-wrap gap-2">{["neon", "ramadan", "merdeka", "tahunbaru"].map(t => <button key={t} className="btn" onClick={() => { document.documentElement.dataset.tema = t; set("tema", t); }}>{t}</button>)}</div>
    </section>
    <section className="panel space-y-2"><h2>Paket top up</h2>
      <div className="flex flex-wrap gap-2">{["Free Fire", "Mobile Legends", "PUBG Mobile", "Roblox"].map(g => <button key={g} className="chip" aria-pressed={b.game === g} onClick={() => setB({ ...b, game: g })}>{g}</button>)}</div>
      <input placeholder="Nama paket, mis. 140 Diamond" value={b.nama} onChange={e => setB({ ...b, nama: e.target.value })} />
      <input type="number" placeholder="Harga" value={b.harga} onChange={e => setB({ ...b, harga: e.target.value })} />
      <button className="btn w-full" disabled={!b.nama} onClick={() => jalan(() => db.from("paket").insert({ game: b.game, nama: b.nama, harga: Number(b.harga) || null, urutan: list.length + 100 }))}>Tambah paket</button>
      {list.filter(p => p.game === b.game).map(p => <div key={p.id} className="space-y-1 border-t border-white/30 pt-2"><b>{p.nama}</b>
        <input type="number" placeholder="Harga (ketik lalu pindah kolom)" defaultValue={p.harga ?? ""} onBlur={e => jalan(() => db.from("paket").update({ harga: Number(e.target.value) || null }).eq("id", p.id))} />
        {file("Gambar paket", f => jalan(async () => db.from("paket").update({ gambar: await unggah(f) }).eq("id", p.id)))}
        <button className="chip" onClick={async () => await tanya(`Hapus ${p.nama}?`) && jalan(() => db.from("paket").delete().eq("id", p.id))}>Hapus</button></div>)}
    </section>
  </>;
}
