"use client";
import { useCallback, useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { db, rp, wa } from "@/lib/db";

type Produk = { id: string; nama: string; deskripsi: string; kategori: string; harga: number; harga_diskon: number | null; stok: number; gambar: string | null };
type Profil = { id: string; nama: string; saldo: number; admin: boolean };
type Pesanan = { id: string; nomor: number; nama_produk: string; harga: number; status: string };

export default function Home() {
  const [produk, setProduk] = useState<Produk[]>([]);
  const [me, setMe] = useState<Profil | null>(null);
  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [cari, setCari] = useState("");
  const [kat, setKat] = useState("Semua");
  const [murah, setMurah] = useState(true);
  const [nominal, setNominal] = useState(25000);
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState("");

  const muat = useCallback(async () => {
    const p = await db.from("produk").select("*").eq("aktif", true);
    if (p.error) setPesan("Produk gagal dimuat. Periksa pengaturan Supabase.");
    setProduk(p.data ?? []);
    const { data: { user } } = await db.auth.getUser();
    if (!user) return setMe(null);
    setMe((await db.from("profil").select("*").eq("id", user.id).single()).data);
    setOrders((await db.from("pesanan").select("*").eq("user_id", user.id).order("nomor", { ascending: false })).data ?? []);
  }, []);
  useEffect(() => { muat(); }, [muat]);

  const harga = (p: Produk) => p.harga_diskon ?? p.harga;
  async function beli(p: Produk) {
    if (!me) return location.assign("/masuk");
    if (!confirm(`Beli ${p.nama} seharga ${rp(harga(p))} dengan saldo?`)) return;
    setSibuk(true);
    const { data, error } = await db.rpc("beli", { p_produk: p.id, p_req: crypto.randomUUID() });
    setPesan(error ? error.message : `Pesanan #${data} dibuat. Buka Pesanan Saya untuk chat admin.`);
    await muat(); setSibuk(false);
  }
  async function topup() {
    if (!me) return location.assign("/masuk");
    setSibuk(true);
    const { error } = await db.from("topup").insert({ user_id: me.id, nominal });
    setPesan(error ? error.message : "Permintaan top up tercatat. Bayar lewat QRIS, lalu kirim bukti ke admin.");
    setSibuk(false);
  }
  const tampil = produk
    .filter(p => (kat === "Semua" || p.kategori === kat) && p.nama.toLowerCase().includes(cari.toLowerCase()))
    .sort((a, b) => (harga(a) - harga(b)) * (murah ? 1 : -1));
  const qris = process.env.NEXT_PUBLIC_QRIS_URL;

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto grid max-w-7xl gap-5 p-3 lg:grid-cols-[220px_1fr_260px]">
      <aside className="panel space-y-2 self-start lg:sticky lg:top-3">
        <div className="logo text-3xl">JB VENZXX#</div>
        {me ? <div>
          <p>Halo, {me.nama}<br /><small>ID #{me.id.slice(0, 8)} · Online</small></p>
          <p className="text-2xl font-bold text-yellow-300">{rp(me.saldo)}</p>
        </div> : <a className="btn w-full" href="/masuk">Masuk / Daftar</a>}
        <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
          <a className="menu" href="#beranda">Beranda</a>
          <a className="menu" href="#store">Store</a>
          <a className="menu" href="#topup">Top Up Saldo</a>
          {me && <a className="menu" href="#pesanan">Pesanan Saya</a>}
          <a className="menu" href={wa("Halo vena, saya butuh bantuan")}>Bantuan</a>
          {me?.admin && <a className="menu" href="/admin">Admin</a>}
          {me && <button className="menu" onClick={async () => { await db.auth.signOut(); setOrders([]); muat(); }}>Logout</button>}
        </nav>
      </aside>

      <main id="beranda" className="min-w-0 space-y-5">
        <div className="wrap"><div className="panel !p-1"><img src="/banner.jpg" alt="JB VENZXX#, buy, sell, top up" className="w-full" /></div></div>
        {pesan && <p role="status" className="panel !border-yellow-300">{pesan}</p>}
        <section id="store">
          <h2>Produk unggulan</h2>
          <input placeholder="Cari produk" value={cari} onChange={e => setCari(e.target.value)} />
          <div className="my-2 flex flex-wrap gap-2">
            {["Semua", ...new Set(produk.map(p => p.kategori))].map(k =>
              <button key={k} className="menu !w-auto" aria-pressed={k === kat} style={k === kat ? { background: "#a020f0" } : undefined} onClick={() => setKat(k)}>{k}</button>)}
            <button className="menu !w-auto" onClick={() => setMurah(!murah)}>{murah ? "Termurah" : "Termahal"}</button>
          </div>
          {!tampil.length && <p className="panel">Belum ada produk yang cocok.</p>}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {tampil.map(p => <motion.article key={p.id} className="wrap" whileHover={{ y: -6, rotateX: 6, rotateY: -6 }} style={{ transformPerspective: 700 }}>
              <div className="panel flex h-full flex-col gap-1 !p-2">
                {p.gambar ? <img src={p.gambar} alt={p.nama} className="aspect-square w-full object-cover" /> : <div className="logo grid aspect-square place-items-center bg-purple-900 text-center text-2xl">{p.kategori}</div>}
                {p.harga_diskon !== null && <span className="self-start bg-yellow-300 px-2 text-black">Promo <s>{rp(p.harga)}</s></span>}
                <b>{p.nama}</b><small>{p.deskripsi}</small>
                <b className="mt-auto text-xl text-yellow-300">{rp(harga(p))}</b>
                <small>{p.stok > 0 ? `Stok ${p.stok}` : "Habis"}</small>
                <button className="btn" disabled={sibuk || p.stok < 1} onClick={() => beli(p)}>Beli sekarang</button>
              </div></motion.article>)}
          </div>
        </section>
        {me && <section id="pesanan"><h2>Pesanan saya</h2>
          {!orders.length && <p>Belum ada pesanan.</p>}
          {orders.map(o => <div key={o.id} className="panel mb-2 flex items-center justify-between gap-2">
            <span>#{o.nomor} {o.nama_produk}<br />{rp(o.harga)}, {o.status}</span>
            <a className="btn" href={wa(`Halo vena\nNama: ${me.nama}\nPesanan: #${o.nomor}\nProduk: ${o.nama_produk}\nHarga: ${rp(o.harga)}\nPembayaran: Lunas (saldo)\nStatus: ${o.status}`)}>Chat admin</a>
          </div>)}
        </section>}
      </main>

      <aside id="topup" className="panel space-y-2 self-start">
        <h2>Top up saldo</h2>
        <div className="grid grid-cols-4 gap-1">{[10000, 25000, 50000, 100000].map(n =>
          <button key={n} className="menu !px-1 !text-center" style={n === nominal ? { background: "#a020f0" } : undefined} onClick={() => setNominal(n)}>{n / 1000}K</button>)}</div>
        <input type="number" min={10000} aria-label="Nominal custom" value={nominal} onChange={e => setNominal(Number(e.target.value))} />
        <button className="btn w-full" disabled={sibuk || nominal < 10000} onClick={topup}>Buat permintaan top up</button>
        {qris ? <img src={qris} alt="QRIS pembayaran" className="w-full" /> : <p>QRIS belum dipasang. Minta QRIS ke admin.</p>}
        <a className="btn w-full" href={wa(`Halo vena, saya ${me?.nama ?? ""} mau top up ${rp(nominal)}`)}>Chat WhatsApp</a>
      </aside>
    </div>
    </MotionConfig>
  );
}
