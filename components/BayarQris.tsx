"use client";
import { useEffect, useState } from "react";
import { db, rp, wa } from "@/lib/db";
import { tanya } from "@/lib/dialog";

type Trx = { id: string; qr: string; nominal: number; sisa: number; produk_id: string | null; batas: number };
async function api(method: string, body?: unknown, id = "") {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return { ok: false, h: { pesan: "" } };
  const res = await fetch(`/api/bayar?id=${id}`, { method, cache: "no-store", headers: { authorization: `Bearer ${session.access_token}` }, body: body ? JSON.stringify(body) : undefined });
  return { ok: res.ok, h: await res.json() };
}
export default function BayarQris({ nominal, produk, selesai }: { nominal?: number; produk?: { id: string; nama: string }; selesai: () => void }) {
  const [trx, setTrx] = useState<Trx | null>(null);
  const [info, setInfo] = useState(""), [sibuk, setSibuk] = useState(true), [detik, setDetik] = useState(0);
  const pasang = (t: Omit<Trx, "batas">) => { setTrx({ ...t, batas: Date.now() + t.sisa * 1000 }); setDetik(t.sisa); };

  async function buat() {
    setSibuk(true); setInfo("Membuat QRIS...");
    try {
      const { ok, h } = await api("POST", { nominal, produk: produk?.id });
      if (ok) { pasang(h.trx); setInfo(""); } else setInfo(h.pesan);
    } catch { setInfo("Gagal terhubung. Coba lagi."); }
    setSibuk(false);
  }
  useEffect(() => { api("GET").then(({ ok, h }) => { if (ok && h.trx) { pasang(h.trx); setSibuk(false); } else if (produk) buat(); else setSibuk(false); }).catch(() => setSibuk(false)); }, []);
  useEffect(() => {
    if (!trx) return;
    let n = 0;
    const t = setInterval(async () => {
      const sisa = Math.max(0, Math.ceil((trx.batas - Date.now()) / 1000)); setDetik(sisa);
      if (++n % 4 && sisa > 0) return;
      const { ok, h } = await api("GET", undefined, trx.id).catch(() => ({ ok: false, h: null }));
      if (!ok) return;
      if (h.hasil?.status === "selesai") {
        clearInterval(t); setTrx(null); selesai();
        if (h.hasil.pesanan_nomor) { setInfo("Pembayaran diterima. Membuka WhatsApp..."); location.href = wa(`Halo Admin, saya sudah bayar.\nPesanan: #${h.hasil.pesanan_nomor}\nNominal: ${rp(trx.nominal)}`); }
        else setInfo("Pembayaran diterima. Dana ada di saldo.");
      } else if (!h.trx) { clearInterval(t); setTrx(null); setInfo("QRIS kedaluwarsa. Buat yang baru."); }
    }, 1000);
    return () => clearInterval(t);
  }, [trx]);
  async function batal() {
    if (!(await tanya("Batalkan transaksi QRIS ini?"))) return;
    await api("DELETE"); setTrx(null); setInfo("Transaksi dibatalkan."); selesai();
  }
  return <div className="space-y-2">
    {!trx && <button className="btn w-full" disabled={sibuk || (!produk && (nominal ?? 0) < 10000)} onClick={buat}>Bayar otomatis dengan QRIS</button>}
    {info && <p role="status" className="burst">{info}</p>}
    {trx && <div className="space-y-2 rounded-xl bg-white p-3 text-center text-black">
      {produk && trx.produk_id !== produk.id && <p className="font-bold">Ini transaksi sebelumnya. Batalkan dulu untuk membeli yang lain.</p>}
      <p><b className="text-xl">{rp(trx.nominal)}</b><br /><small>ID {trx.id.slice(0, 8)}</small></p>
      <p className="text-3xl font-bold">{String(Math.floor(detik / 60)).padStart(2, "0")}:{String(detik % 60).padStart(2, "0")}</p>
      <img src={trx.qr} alt="QRIS pembayaran" className="qris" />
      <a className="chip inline-block" href={trx.qr} target="_blank">Perbesar QR</a>
      <button className="menu" onClick={batal}>Batalkan</button></div>}
  </div>;
}
