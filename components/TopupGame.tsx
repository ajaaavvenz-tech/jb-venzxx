"use client";
import { useEffect, useState } from "react";
import { db, rp, wa } from "@/lib/db";
const GAME = [["Free Fire", "Diamond", "💎", "#ff8a00"], ["Mobile Legends", "Diamond", "💠", "#00e5ff"], ["PUBG Mobile", "UC", "🪙", "#ffe600"], ["Roblox", "Robux", "💰", "#9dff3c"]];
const STEP: Record<string, string[]> = {
  stok: ["Masuk ke akunmu", "Ketuk foto untuk cek detail", "Pastikan saldo cukup", "Tekan Beli", "Chat admin dari menu Transaksi"],
  topup: ["Pilih game", "Pilih paket", "Isi ID (dan server untuk ML)", "Kirim pesanan ke WhatsApp", "Bayar setelah admin konfirmasi harga"],
  saldo: ["Pilih nominal", "Buat permintaan top up", "Bayar lewat QRIS", "Kirim bukti ke admin", "Saldo masuk setelah diverifikasi"],
};
export function Langkah({ jenis }: { jenis: string }) {
  return <section className="panel muncul space-y-3"><h2>Cara transaksi</h2>
    {STEP[jenis]?.map((s, i) => <div key={s} className="flex items-center gap-3"><b className="chip">{i + 1}</b><span>{s}</span></div>)}</section>;
}
type P = { id: string; game: string; nama: string; harga: number | null; gambar: string | null };
export default function TopupGame() {
  const [g, setG] = useState(0), [id, setId] = useState(""), [server, setServer] = useState(""), [pilih, setPilih] = useState<P | null>(null), [list, setList] = useState<P[]>([]);
  useEffect(() => { db.from("paket").select("*").order("urutan").then(({ data }) => setList(data ?? [])); }, []);
  const [nama, , ikon] = GAME[g], ml = g === 1, siap = pilih && id.trim() && (!ml || server.trim());
  return <div className="space-y-4">
    <h1>GAME TOP UP CENTER</h1>
    <div className="grid grid-cols-4 gap-2">{GAME.map(([n, , e, w], i) => <button key={n} className="tile !px-1 !text-sm" aria-pressed={g === i} style={{ background: w, outline: g === i ? "4px solid white" : "none" }} onClick={() => { setG(i); setPilih(null); }}><div className="melayang text-3xl">{e}</div>{n}</button>)}</div>
    <h2>Pilih paket</h2>
    <div className="grid grid-cols-3 gap-3">{list.filter(p => p.game === nama).map(p => <button key={p.id} className="card panel !p-2 text-center" aria-pressed={pilih?.id === p.id} style={{ outline: pilih?.id === p.id ? "4px solid #9dff3c" : "none" }} onClick={() => setPilih(p)}>
      {p.gambar ? <img src={p.gambar} alt="" loading="lazy" className="mx-auto h-16 w-16 object-contain" /> : <div className="melayang text-4xl">{ikon}</div>}
      <b className="block">{p.nama}</b><small className="text-yellow-300">{p.harga ? rp(p.harga) : "Cek harga"}</small></button>)}</div>
    <div className="panel space-y-2">
      <input placeholder="User ID / username" value={id} onChange={e => setId(e.target.value)} />
      {ml && <input placeholder="Server ID" value={server} onChange={e => setServer(e.target.value)} />}
      {siap ? <a className="btn w-full" href={wa(`Halo Admin JB VENZXXX#, saya mau top up.\nGame: ${nama}\nPaket: ${pilih.nama}\nHarga: ${pilih.harga ? rp(pilih.harga) : "mohon info"}\nID: ${id}${ml ? `\nServer: ${server}` : ""}`)}>Pesan {pilih.nama} lewat WhatsApp</a> : <button className="btn w-full" disabled>Pilih paket dan isi ID</button>}
    </div>
    <Langkah jenis="topup" />
  </div>;
}
