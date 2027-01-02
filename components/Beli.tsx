"use client";
import { useRef, useState } from "react";
import { db, rp, wa } from "@/lib/db";
type P = { id: string; nama: string; kategori: string; deskripsi: string; stok: number; harga: number; harga_diskon: number | null };

export default function Beli({ p, saldo, nama, tutup, selesai }: { p: P; saldo: number; nama: string; tutup: () => void; selesai: () => void }) {
  const [setuju, setSetuju] = useState(false), [sibuk, setSibuk] = useState(false), [info, setInfo] = useState("");
  const [hasil, setHasil] = useState<{ nomor: number; sisa: number } | null>(null);
  const req = useRef(""), harga = p.harga_diskon ?? p.harga, kurang = harga - saldo;
  async function beli() {
    setSibuk(true); setInfo("Transaksi sedang diproses. Jangan tekan tombol lagi.");
    req.current ||= crypto.randomUUID();
    const { data, error } = await db.rpc("beli", { p_produk: p.id, p_req: req.current });
    if (error) { db.rpc("catat_keamanan", { p_jenis: "beli_gagal" }); setInfo(error.code === "P0001" ? `${error.message}. Saldo kamu tidak terpotong.` : "Status transaksi belum dapat dipastikan. Periksa riwayat sebelum mencoba lagi."); }
    else { setInfo("Pembelian berhasil. Saldo telah dipotong."); setHasil({ nomor: data, sisa: saldo - harga }); selesai(); }
    setSibuk(false);
  }
  return <div className="fixed inset-0 z-30 overflow-y-auto bg-black/85 p-4" role="dialog" aria-modal="true"><div className="panel mx-auto max-w-md space-y-3">
    <h2>{p.nama}</h2><p>{p.kategori} · Stok {p.stok}<br />{p.deskripsi || "Spesifikasi belum diisi admin."}</p>
    {info && <p role="status" className="burst">{info}</p>}
    {hasil ? <><p>Pesanan #{hasil.nomor}<br />Dibayar {rp(harga)}<br />Sisa saldo {rp(hasil.sisa)}</p>
      <a className="btn w-full" href={wa(`Halo Admin JB VENZXXX#, saya sudah membeli akun melalui saldo web.\n\nNomor pesanan: #${hasil.nomor}\nProduk / POST: ${p.nama}\nHarga: ${rp(harga)}\nStatus pembayaran: Berhasil\nNama buyer: ${nama}\n\nMohon diproses sesuai pesanan. Terima kasih.`)}>Hubungi admin via WhatsApp</a></>
    : <><p>Harga: <b className="text-yellow-300">{rp(harga)}</b><br />Saldo kamu: {rp(saldo)}<br />{kurang > 0 ? `Kurang: ${rp(kurang)}` : `Sisa setelah beli: ${rp(-kurang)}`}</p>
      {kurang > 0 ? <a className="btn w-full" href="#saldo" onClick={tutup}>Saldo tidak cukup. Top up dulu</a> : <>
        <p>Baca spesifikasi dan ketentuan sebelum membeli.</p>
        <label className="flex gap-3"><input type="checkbox" className="!w-6" checked={setuju} onChange={e => setSetuju(e.target.checked)} />Saya sudah membaca spesifikasi, harga, dan ketentuan pembelian. Saya yakin ingin membeli produk ini menggunakan saldo web.</label>
        <button className="btn w-full" style={setuju ? undefined : { background: "#777" }} disabled={!setuju || sibuk} onClick={beli}>Konfirmasi beli</button></>}</>}
    <button className="menu" disabled={sibuk} onClick={tutup}>{hasil ? "Tutup" : "Batal"}</button>
  </div></div>;
}
