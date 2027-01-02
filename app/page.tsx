"use client";
import { tanya } from "@/lib/dialog";
import { useCallback, useEffect, useState } from "react";
import { db, rp, wa } from "@/lib/db";
import Beli from "@/components/Beli";
import Keamanan from "@/components/Keamanan";
import { useIngat } from "@/lib/ingat";
import BayarQris from "@/components/BayarQris";
import Beranda, { faq } from "@/components/Beranda";
import Bantuan from "@/components/Bantuan";
import Testimoni from "@/components/Testimoni";
import Banding from "@/components/Banding";
import TopupGame, { Langkah } from "@/components/TopupGame";

type Produk = { id: string; nama: string; deskripsi: string; kategori: string; harga: number; harga_diskon: number | null; stok: number; gambar: string | null; tingkat: string | null };
type Profil = { id: string; nama: string; saldo: number; admin: boolean };
type Pesanan = { id: string; nomor: number; nama_produk: string; harga: number; status: string };
type Mutasi = { id: number; jumlah: number; ket: string; dibuat: string };
type Topup = { id: string; nominal: number; status: string; dibuat: string; alasan?: string };

const TAB = [
  ["home", "Home", "#ffe600", "M3 11l9-8 9 8v10h-6v-6H9v6H3z"],
  ["stok", "Stok", "#ff2e93", "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"],
  ["topup", "Top Up", "#9dff3c", "M13 2L4 14h7l-1 8 10-13h-7z"],
  ["saldo", "Saldo", "#ffd000", "M3 7h16a2 2 0 012 2v10H3zM3 7l13-4v4M16 14h2"],
  ["transaksi", "Transaksi", "#ff8a00", "M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8"],
  ["profil", "Profil", "#00e5ff", "M12 12a5 5 0 100-10 5 5 0 000 10zM3 22c1-10 17-10 18 0"],
  ["bantuan", "Bantuan", "#fffbea", "M12 22a10 10 0 100-20 10 10 0 000 20zM9 9a3 3 0 116 0c0 2-3 2-3 5M12 18h.01"],
] as const;
const WARNA = ["#ff2e93", "#00e5ff", "#9dff3c", "#ff8a00", "#ffe600"];
const BADGE: Record<string, string> = { pelajar: "#3b82f6", reguler: "#9b35ff", premium: "#d4af37" };
const tgl = (d: string) => new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function Home() {
  const [tab, setTab] = useState("home");
  const [produk, setProduk] = useState<Produk[]>([]);
  const [me, setMe] = useState<Profil | null>(null);
  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [mutasi, setMutasi] = useState<Mutasi[]>([]);
  const [topups, setTopups] = useState<Topup[]>([]);
  const [cari, setCari] = useState("");
  const [kat, setKat] = useIngat("kat", "Semua");
  const [murah, setMurah] = useIngat("murah", true);
  const [nominal, setNominal] = useIngat("nominal", 25000);
  const [qrBeli, setQrBeli] = useState<Produk | null>(null);
  const [habis, setHabis] = useState<Produk | null>(null);
  const [detail, setDetail] = useState<Produk | null>(null);
  const [stokTab, setStokTab] = useState<"semua" | "testimoni">("semua");
  const [sibuk, setSibuk] = useState(false);
  const [muatan, setMuatan] = useState(true);
  const [pesan, setPesan] = useState("");

  const muat = useCallback(async () => {
    const p = await db.from("produk").select("*").eq("aktif", true);
    if (p.error) setPesan("Produk gagal dimuat. Coba muat ulang.");
    setProduk(p.data ?? []);
    const { data: { user } } = await db.auth.getUser();
    if (user) {
      const [a, b, c, d] = await Promise.all([
        db.from("profil").select("*").eq("id", user.id).single(),
        db.from("pesanan").select("*").eq("user_id", user.id).order("nomor", { ascending: false }),
        db.from("mutasi").select("*").eq("user_id", user.id).order("id", { ascending: false }),
        db.from("topup").select("*").eq("user_id", user.id).order("dibuat", { ascending: false }),
      ]);
      setMe(a.data); setOrders(b.data ?? []); setMutasi(c.data ?? []); setTopups(d.data ?? []);
    } else { setMe(null); setOrders([]); setMutasi([]); setTopups([]); }
    setMuatan(false);
  }, []);
  useEffect(() => { muat(); }, [muat]);
  useEffect(() => {
    const baca = () => { const h = location.hash.slice(1); setTab(TAB.some(t => t[0] === h) ? h : "home"); window.scrollTo(0, 0); };
    baca(); window.addEventListener("hashchange", baca);
    return () => window.removeEventListener("hashchange", baca);
  }, []);
  const ke = (t: string) => { location.hash = t; };

  const harga = (p: Produk) => p.harga_diskon ?? p.harga;
  async function beli(p: Produk) {
    if (!me) return location.assign("/masuk");
    if (p.stok < 1) return setHabis(p);
    setDetail(null); setQrBeli(p);
  }
  async function topup() {
    if (!me) return location.assign("/masuk");
    setSibuk(true);
    const { error } = await db.from("topup").insert({ user_id: me.id, nominal });
    setPesan(error ? error.message : "Permintaan tercatat. Bayar, lalu kirim bukti ke admin.");
    await muat(); setSibuk(false);
  }

  const tampil = produk
    .filter(p => (kat === "Semua" || p.kategori === kat) && p.nama.toLowerCase().includes(cari.toLowerCase()))
    .sort((a, b) => (harga(a) - harga(b)) * (murah ? 1 : -1));
  const [qris, setQris] = useState("");
  useEffect(() => { db.from("setelan").select("nilai").eq("kunci", "qris").maybeSingle().then(({ data }) => setQris(data?.nilai ?? "")); }, []);
  const aksen = TAB.find(t => t[0] === tab)![2];

  const kartu = (list: Produk[]) => <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
    {list.map((p, i) => <article key={p.id} className="card panel relative flex flex-col gap-1 !p-2" style={{ ["--a" as string]: WARNA[i % 5] }}>
      <button onClick={() => setDetail(p)} aria-label={`Detail ${p.nama}`} className="relative">
        {p.gambar ? <img src={p.gambar} alt={p.nama} loading="lazy" className="aspect-square w-full rounded-lg object-cover" style={p.stok < 1 ? { filter: "grayscale(1) brightness(.6)" } : undefined} />
          : <div className="logo grid aspect-square place-items-center text-xl">{p.kategori}</div>}
        {p.stok < 1 && <b className="absolute inset-0 grid place-items-center rotate-[-8deg] text-3xl text-red-500" style={{ WebkitTextStroke: "2px black" }}>SOLD</b>}
      </button>
      <div className="flex gap-1"><span className="self-start rounded px-2 text-sm font-bold text-black" style={{ background: WARNA[i % 5] }}>{p.kategori}</span>
        {p.tingkat && <span className="self-start rounded px-2 text-sm font-bold text-black" style={{ background: BADGE[p.tingkat] }}>{p.tingkat.toUpperCase()}</span>}</div>
      <b>{p.nama}</b>
      {p.harga_diskon !== null && <s className="text-sm opacity-60">{rp(p.harga)}</s>}
      <b className="mt-auto text-xl text-yellow-300">{rp(harga(p))}</b>
      <small>{p.stok > 0 ? `Stok ${p.stok}` : "SOLD"}</small>
      <button className="btn" disabled={sibuk} onClick={() => p.stok < 1 ? setHabis(p) : beli(p)}>{p.stok > 0 ? "Beli" : "SOLD / SUDAH TERJUAL"}</button>
    </article>)}
  </div>;
  const masukDulu = <div className="panel space-y-3 text-center"><p>Masuk dulu untuk melihat bagian ini.</p><a className="btn" href="/masuk">Masuk / Daftar</a></div>;

  return <div className="mx-auto max-w-4xl space-y-5 p-3" style={{ ["--a" as string]: aksen }}>
    <header className="kepala flex items-center justify-between gap-2">
      <div className="logo text-xl"><small className="block text-yellow-200">🌙 ◆ Ramadan Kareem ◆</small>JB VENZXXX#</div>
      {me ? <button className="chip" onClick={() => ke("profil")}>{rp(me.saldo)}</button> : <a className="chip" href="/masuk">Masuk</a>}
    </header>
    {pesan && <button role="status" className="panel w-full text-left" onClick={() => setPesan("")}>{pesan} (ketuk untuk tutup)</button>}
    {muatan && <p className="burst">Memuat...</p>}

    {tab === "home" && <Beranda />}

    {tab === "stok" && <>
      <h1>Stok akun</h1>
      <div className="flex gap-3">{[["semua", "Semua Stok"], ["testimoni", "Testimoni Transaksi"]].map(([t, n]) => <button key={t} className="chip" aria-pressed={stokTab === t} onClick={() => setStokTab(t as "semua" | "testimoni")}>{n}</button>)}</div>
      {stokTab === "testimoni" ? <Testimoni /> : <>
        <input placeholder="Cari akun..." value={cari} onChange={e => setCari(e.target.value)} />
        <div className="flex gap-3 overflow-x-auto pb-2">
          {["Semua", ...Array.from(new Set(produk.map(p => p.kategori)))].map(k => <button key={k} className="chip" aria-pressed={k === kat} onClick={() => setKat(k)}>{k}</button>)}
          <button className="chip" onClick={() => setMurah(!murah)}>{murah ? "Termurah" : "Termahal"}</button>
        </div>
        {tampil.length ? kartu(tampil) : !muatan && <p className="panel">Belum ada akun yang cocok.</p>}
      </>}
    </>}

    {tab === "topup" && <TopupGame />}

    {tab === "bantuan" && <Bantuan />}

    {tab === "saldo" && <>
      <h1>Saldo</h1>
      <div className="flex justify-around text-4xl">{["💵","💰","🤑","🪙","💸"].map(e => <span key={e} className="melayang">{e}</span>)}</div>
      {!me ? masukDulu : <div className="panel grid grid-cols-3 gap-2 text-center">
        {[["Tersedia", me.saldo], ["Deposit", mutasi.filter(m => m.jumlah > 0).reduce((t, m) => t + m.jumlah, 0)], ["Terpakai", -mutasi.filter(m => m.jumlah < 0).reduce((t, m) => t + m.jumlah, 0)]].map(([n, v]) => <div key={n}><small>{n}</small><br /><b className="text-yellow-300">{rp(Number(v))}</b></div>)}
      </div>}
      <div className="grid grid-cols-3 gap-3">{[10000, 25000, 50000, 100000, 200000, 500000].map((n, i) =>
        <button key={n} className="tile" aria-pressed={n === nominal} style={{ background: WARNA[i % 5], outline: n === nominal ? "4px solid white" : "none" }} onClick={() => setNominal(n)}>{rp(n)}</button>)}</div>
      <div className="panel space-y-3">
        <input type="number" min={10000} aria-label="Nominal lain" value={nominal} onChange={e => setNominal(Number(e.target.value))} />
        {qris ? <img src={qris} alt="QRIS pembayaran" className="qris" /> : <p>QRIS belum dipasang. Minta QRIS ke admin.</p>}
        {me && (me.admin || process.env.NEXT_PUBLIC_GATEWAY === "on") && <BayarQris nominal={nominal} selesai={muat} />}
        <p className="text-sm">Atau bayar manual:</p>
        <button className="btn w-full" disabled={sibuk || nominal < 10000} onClick={topup}>Buat permintaan top up</button>
        <a className="menu" href={wa(`Halo vena, saya ${me?.nama ?? ""} mau top up ${rp(nominal)}`)}>Kirim bukti via WhatsApp</a>
        <p className="text-sm">Saldo masuk setelah admin memverifikasi pembayaran.</p>
      </div>
    </>}

    {tab === "transaksi" && <>
      <h1>Transaksi</h1>
      {!me ? masukDulu : <>
        <h2>Pesanan</h2>
        {!orders.length && <p className="panel">Belum ada pesanan.</p>}
        {orders.map(o => <div key={o.id} className="panel flex items-center justify-between gap-2">
          <span><b>#{o.nomor} {o.nama_produk}</b><br />{rp(o.harga)} · {o.status}</span>
          <a className="btn" href={wa(`Halo vena\nNama: ${me.nama}\nPesanan: #${o.nomor}\nProduk: ${o.nama_produk}\nHarga: ${rp(o.harga)}\nPembayaran: Lunas (saldo)\nStatus: ${o.status}`)}>Chat</a>
        </div>)}
        <h2>Top up</h2>
        {!topups.length && <p className="panel">Belum ada top up.</p>}
        {topups.map(t => <div key={t.id} className="panel"><b>{rp(t.nominal)}</b> · {t.status}{t.alasan && ` (${t.alasan})`}<br /><small>{tgl(t.dibuat)}</small></div>)}
        <h2>Riwayat saldo</h2>
        {!mutasi.length && <p className="panel">Saldo belum pernah berubah.</p>}
        {mutasi.map(m => <div key={m.id} className="panel flex justify-between gap-2">
          <span>{m.ket}<br /><small>{tgl(m.dibuat)}</small></span>
          <b style={{ color: m.jumlah > 0 ? "#9dff3c" : "#ff6b6b" }}>{m.jumlah > 0 ? "+" : "-"}{rp(Math.abs(m.jumlah))}</b>
        </div>)}
      </>}
    </>}

    {tab === "profil" && <>
      <h1>Profil</h1>
      {!me ? masukDulu : <div className="panel space-y-3 text-center">
        <div className="logo mx-auto grid h-20 w-20 place-items-center rounded-full border-4 border-black bg-pink-500 text-4xl">{me.nama.charAt(0).toUpperCase()}</div>
        <p><b className="text-2xl">{me.nama}</b><br />ID #{me.id.slice(0, 8)}</p>
        <p className="burst text-2xl">{rp(me.saldo)}</p>
        {me.admin && <a className="menu" href="/admin">Dashboard admin</a>}
        <button className="btn w-full" onClick={async () => { await db.auth.signOut(); await muat(); }}>Logout</button>
      </div>}
      <Keamanan userId={me.id} />
      <a className="menu" href={wa("Halo vena")}>Hubungi admin</a>
      <a className="menu" href="/privasi">Kebijakan privasi</a>
    </>}

    {(tab === "stok" || tab === "saldo") && <Langkah jenis={tab} />}

    {habis && <div className="fixed inset-0 z-30 grid place-items-center bg-black/80 p-4" role="dialog" aria-modal="true">
      <div className="panel max-w-sm space-y-3 text-center"><p className="burst">MAAF, AKUN YANG ANDA PILIH SUDAH TERJUAL / SOLD. SILAKAN PILIH AKUN LAIN. TERIMA KASIH 😘</p>
        <button className="btn w-full" onClick={() => { setHabis(null); ke("stok"); }}>Pilih Akun Lain</button>
        <button className="menu" onClick={() => setHabis(null)}>Tutup</button></div></div>}

    {qrBeli && me && <Beli key={qrBeli.id} p={qrBeli} saldo={me.saldo} nama={me.nama} tutup={() => setQrBeli(null)} selesai={muat} />}

    {detail && <div className="fixed inset-0 z-30 overflow-y-auto bg-black/80 p-4" role="dialog" aria-modal="true">
      <div className="panel mx-auto max-w-md space-y-3">
        {detail.gambar && <img src={detail.gambar} alt={detail.nama} className="w-full rounded-lg" />}
        <h2>{detail.nama}</h2>
        <p>{detail.deskripsi || "Tanya admin untuk detail akun ini."}</p>
        <b className="text-2xl text-yellow-300">{rp(harga(detail))}</b>
        <button className="btn w-full" disabled={sibuk || detail.stok < 1} onClick={() => beli(detail)}>{detail.stok > 0 ? "Beli sekarang" : "Habis"}</button>
        <button className="menu" onClick={() => setDetail(null)}>Tutup</button>
      </div>
    </div>}

    <nav className="nav">{TAB.map(([id, nama, warna, d]) =>
      <button key={id} aria-current={tab === id ? "page" : undefined} style={{ ["--a" as string]: warna }} onClick={() => ke(id)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d={d} /></svg>{nama}
      </button>)}</nav>
  </div>;
}
