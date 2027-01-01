"use client";
import { tanya } from "@/lib/dialog";
import { useEffect, useRef, useState } from "react";
import AdminTampilan from "@/components/AdminTampilan";
import { db, rp } from "@/lib/db";
type Row = Record<string, any>;
const kosong = { id: "", nama: "", kategori: "Free Fire", harga: "", harga_diskon: "", stok: "1", deskripsi: "", gambar: "", aktif: true };

async function unggah(bucket: string, f: Blob, ext: string) {
  const nama = `${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from(bucket).upload(nama, f, { contentType: f.type });
  if (error) throw error;
  return db.storage.from(bucket).getPublicUrl(nama).data.publicUrl;
}
const eks = (f: File) => f.name.split(".").pop() || "bin";

export default function Admin() {
  const [boleh, setBoleh] = useState<boolean | null>(null);
  const [top, setTop] = useState<Row[]>([]), [produk, setProduk] = useState<Row[]>([]), [media, setMedia] = useState<Row[]>([]);
  const [f, setF] = useState<Row>(kosong);
  const [foto, setFoto] = useState<File | null>(null);
  const [info, setInfo] = useState(""), [sibuk, setSibuk] = useState(false), [rekam, setRekam] = useState(false);
  const perekam = useRef<MediaRecorder | null>(null);

  async function muat() {
    const { data: { user } } = await db.auth.getUser();
    const me = user ? (await db.from("profil").select("admin").eq("id", user.id).single()).data : null;
    setBoleh(!!me?.admin);
    if (!me?.admin) return;
    setTop((await db.from("topup").select("*").eq("status", "menunggu").is("qr", null)).data ?? []);
    setProduk((await db.from("produk").select("*").eq("dihapus", false).order("nama")).data ?? []);
    setMedia((await db.from("media").select("*").order("urutan").order("dibuat", { ascending: false })).data ?? []);
  }
  useEffect(() => { muat(); }, []);

  async function jalan(kerja: () => Promise<unknown>, ok: string) {
    setSibuk(true); setInfo("Memproses...");
    try {
      const h = (await kerja()) as { error?: { message: string } | null } | undefined;
      if (h?.error) throw h.error;
      setInfo(ok); await muat();
    } catch (e) { setInfo("Gagal: " + (e as { message: string }).message); }
    setSibuk(false);
  }
  const simpan = () => jalan(async () => {
    const { id, ...isi } = f;
    const data = { ...isi, harga: Number(f.harga), stok: Number(f.stok), harga_diskon: f.harga_diskon ? Number(f.harga_diskon) : null,
      gambar: foto ? await unggah("produk", foto, eks(foto)) : f.gambar || null };
    const h = id ? await db.from("produk").update(data).eq("id", id) : await db.from("produk").insert(data);
    if (!h.error) { setF(kosong); setFoto(null); }
    return h;
  }, "Produk disimpan.");

  const kirimMedia = (jenis: string, file: Blob, ext: string, judul: string) => jalan(async () =>
    db.from("media").insert({ jenis, judul, url: await unggah("media", file, ext) }), "Sudah tayang di web.");

  async function vn() {
    if (rekam) { perekam.current?.stop(); setRekam(false); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tipe = MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "audio/webm";
      const r = new MediaRecorder(s, { mimeType: tipe }); const isi: Blob[] = [];
      r.ondataavailable = e => isi.push(e.data);
      r.onstop = async () => {
        s.getTracks().forEach(t => t.stop());
        if (await tanya("Kirim VN ini ke semua pengunjung?")) kirimMedia("vn", new Blob(isi, { type: tipe }), tipe.split("/")[1], "Himbauan admin");
      };
      r.start(); perekam.current = r; setRekam(true);
    } catch { setInfo("Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di browser."); }
  }
  const isi = (k: string, label: string, type = "text") =>
    <input type={type} placeholder={label} aria-label={label} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />;

  if (boleh === null) return <p className="burst m-4">Memuat...</p>;
  if (!boleh) return <main className="panel m-4"><p>Halaman khusus admin. Masuk dengan akun admin.</p><a className="btn" href="/masuk">Masuk</a></main>;
  return <main className="mx-auto max-w-xl space-y-4 p-3">
    <h1>Dashboard admin</h1>
    {info && <p role="status" className="burst">{info}</p>}

    <section className="panel space-y-2"><h2>Top up menunggu</h2>
      {!top.length && <p>Tidak ada.</p>}
      {top.map(t => <div key={t.id} className="flex justify-between gap-2"><span>{rp(t.nominal)} · user {t.user_id.slice(0, 8)}</span>
        <button className="btn" disabled={sibuk} onClick={async () => await tanya(`Uang ${rp(t.nominal)} sudah masuk di mutasi?`) && jalan(async () => db.rpc("setujui_topup", { p_id: t.id }), "Saldo ditambahkan.")}>Setujui</button><button className="chip" disabled={sibuk} onClick={async () => await tanya("Tolak permintaan ini? Saldo tidak bertambah.") && jalan(async () => db.from("topup").update({ status: "ditolak" }).eq("id", t.id), "Ditolak.")}>Tolak</button></div>)}
    </section>

    <section className="panel space-y-2"><h2>{f.id ? "Edit produk" : "Tambah produk"}</h2>
      {isi("nama", "Nama")}{isi("kategori", "Kategori")}{isi("harga", "Harga", "number")}{isi("harga_diskon", "Harga promo (boleh kosong)", "number")}{isi("stok", "Stok", "number")}{isi("deskripsi", "Deskripsi")}
      <label className="block">Foto<input key={f.id + String(!!foto)} type="file" accept="image/*" onChange={e => setFoto(e.target.files?.[0] ?? null)} /></label>
      <button className="chip" aria-pressed={f.aktif} onClick={() => setF({ ...f, aktif: !f.aktif })}>{f.aktif ? "Tampil di toko" : "Disembunyikan"}</button>
      <button className="btn w-full" disabled={sibuk || !f.nama || !(Number(f.harga) > 0)} onClick={simpan}>Simpan</button>
      {f.id && <button className="menu" onClick={() => { setF(kosong); setFoto(null); }}>Batal edit</button>}
      <button className="menu" disabled={sibuk} onClick={async () => await tanya("Hapus semua produk SOLD (stok 0) dari web dan admin?") && jalan(async () => db.from("produk").update({ dihapus: true, aktif: false }).eq("stok", 0), "Produk SOLD dihapus.")}>Hapus semua SOLD</button>
      {produk.map(p => <div key={p.id} className="flex items-center justify-between gap-2"><span>{p.nama} · {rp(p.harga)} · stok {p.stok}{p.aktif ? "" : " (sembunyi)"}</span>
        <button className="chip" onClick={() => { setF({ ...p, harga: String(p.harga), harga_diskon: p.harga_diskon ? String(p.harga_diskon) : "", stok: String(p.stok), gambar: p.gambar ?? "" }); setFoto(null); window.scrollTo(0, 0); }}>Edit</button><button className="chip" disabled={sibuk} onClick={async () => await tanya(`Hapus ${p.nama} dari web dan admin?`) && jalan(async () => db.from("produk").update({ dihapus: true, aktif: false }).eq("id", p.id), "Produk dihapus.")}>Hapus</button></div>)}
    </section>

    <section className="panel space-y-2"><h2>Ganti QRIS</h2>
      <button className="menu" disabled={sibuk} onClick={async () => await tanya("Hapus QRIS dari halaman pembeli?") && jalan(async () => db.from("setelan").delete().eq("kunci", "qris"), "QRIS dihapus.")}>Hapus QRIS</button>
      <input type="file" accept="image/*" disabled={sibuk} onChange={async e => { const x = e.target.files?.[0]; if (x && await tanya("Pakai gambar ini sebagai QRIS toko?")) jalan(async () => db.from("setelan").upsert({ kunci: "qris", nilai: await unggah("media", x, eks(x)) }), "QRIS diganti."); }} />
    </section>

    <section className="panel space-y-2"><h2>VN global</h2>
      <button className="btn w-full" disabled={sibuk} onClick={vn}>{rekam ? "Stop dan kirim" : "Mulai rekam"}</button>
    </section>

    <section className="panel space-y-2"><h2>Musik global (MP3)</h2>
      <input type="file" accept="audio/*" disabled={sibuk} onChange={async e => { const x = e.target.files?.[0]; if (x) kirimMedia("musik", x, eks(x), x.name.replace(/\.\w+$/, "")); }} />
      {media.map(m => <div key={m.id} className="flex items-center justify-between gap-2"><span className="min-w-0 truncate">{m.jenis === "vn" ? "VN" : "Lagu"}: {m.judul}</span><span className="flex gap-2">
        {m.jenis === "musik" && <button className="chip" onClick={() => jalan(async () => db.from("media").update({ urutan: Math.min(...media.map(x => x.urutan)) - 1 }).eq("id", m.id), "Urutan diubah.")}>Naik</button>}
        <button className="chip" onClick={async () => await tanya("Hapus dari web?") && jalan(async () => db.from("media").delete().eq("id", m.id), "Dihapus.")}>Hapus</button></span></div>)}
    </section>
    <AdminTampilan />
    <a className="menu" href="/">Kembali ke toko</a>
  </main>;
}
