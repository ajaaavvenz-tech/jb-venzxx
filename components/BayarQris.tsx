"use client";
import { useEffect, useRef, useState } from "react";
import { db, rp, wa } from "@/lib/db";

type Props = { nominal?: number; produk?: { id: string; nama: string }; selesai: () => void };
export default function BayarQris({ nominal, produk, selesai }: Props) {
  const [trx, setTrx] = useState<{ id: string; qr: string; nominal: number } | null>(null);
  const [info, setInfo] = useState(""), [sibuk, setSibuk] = useState(false), [chat, setChat] = useState("");
  const sekali = useRef(false);

  async function buat() {
    setSibuk(true); setInfo("Membuat QRIS..."); setTrx(null); setChat("");
    try {
      const { data: { session } } = await db.auth.getSession();
      const res = await fetch("/api/bayar", { method: "POST", headers: { authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify({ nominal, produk: produk?.id }) });
      const h = await res.json();
      if (res.ok) { setTrx(h); setInfo("Scan QR. Jangan tutup halaman ini."); } else setInfo(h.pesan);
    } catch { setInfo("Gagal terhubung. Coba lagi."); }
    setSibuk(false);
  }
  useEffect(() => { if (produk && !sekali.current) { sekali.current = true; buat(); } }, []);
  useEffect(() => {
    if (!trx) return;
    const t = setInterval(async () => {
      const { data } = await db.from("topup").select("status,pesanan_nomor").eq("id", trx.id).single();
      if (data?.status !== "selesai") return;
      clearInterval(t); setTrx(null); selesai();
      if (data.pesanan_nomor) {
        const link = wa(`Halo Admin, saya sudah bayar.\nPesanan: #${data.pesanan_nomor}\nProduk: ${produk?.nama}\nHarga: ${rp(trx.nominal)}`);
        setChat(link); setInfo("Pembayaran diterima. Membuka WhatsApp..."); location.href = link;
      } else setInfo(produk ? "Dibayar, tapi stok sudah habis atau harga berubah. Uangmu masuk ke saldo." : "Pembayaran diterima. Saldo sudah masuk.");
    }, 4000);
    return () => clearInterval(t);
  }, [trx]);

  return <div className="space-y-2">
    {(!produk || (!trx && !sibuk && !chat)) && <button className="btn w-full" disabled={sibuk || (!produk && (nominal ?? 0) < 10000)} onClick={buat}>{produk ? "Buat QR lagi" : "Bayar otomatis dengan QRIS"}</button>}
    {info && <p role="status" className="burst">{info}</p>}
    {chat && <a className="btn w-full" href={chat}>Chat admin</a>}
    {trx && <div className="space-y-2 rounded-xl bg-white p-3 text-center text-black">
      <b>{rp(trx.nominal)}</b><img src={trx.qr} alt="QRIS pembayaran" className="mx-auto w-full max-w-xs" />
      <a className="chip" href={trx.qr} target="_blank">Buka gambar QR</a></div>}
  </div>;
}
