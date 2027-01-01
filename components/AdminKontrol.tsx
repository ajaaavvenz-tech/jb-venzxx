"use client";
import { useCallback, useEffect, useState } from "react";
import { db, rp } from "@/lib/db";
import { isian, tanya } from "@/lib/dialog";
import { useIngat } from "@/lib/ingat";
type R = Record<string, any>;
const tgl = (d: string) => new Date(d).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
const LABEL: Record<string, string> = { menunggu: "Menunggu", selesai: "Berhasil", ditolak: "Ditolak", batal: "Gagal/dibatalkan", kedaluwarsa: "Kedaluwarsa" };

export default function AdminKontrol() {
  const [top, setTop] = useState<R[]>([]), [users, setUsers] = useState<R[]>([]), [log, setLog] = useState<R[]>([]), [mutasi, setMutasi] = useState<R[]>([]);
  const [filter, setFilter] = useIngat("filter-admin", "menunggu");
  const [cari, setCari] = useState(""), [proses, setProses] = useState(false), [info, setInfo] = useState("");
  const [file, setFile] = useState<File | null>(null), [pratinjau, setPratinjau] = useState("");

  const muat = useCallback(async () => {
    const [a, b, c, d] = await Promise.all([
      db.from("topup").select("*").order("dibuat", { ascending: false }).limit(100),
      db.rpc("daftar_user", { p_cari: cari }),
      db.from("log_admin").select("*").order("waktu", { ascending: false }).limit(20),
      db.from("mutasi").select("*").order("id", { ascending: false }).limit(20),
    ]);
    setTop(a.data ?? []); setUsers(b.data ?? []); setLog(c.data ?? []); setMutasi(d.data ?? []);
  }, [cari]);
  useEffect(() => { muat(); const t = setInterval(muat, 15000); return () => clearInterval(t); }, [muat]);

  async function jalan(tanyaan: string, nama: string, isi: R) {
    if (tanyaan && !(await tanya(tanyaan))) return;
    setProses(true);
    const { error } = await db.rpc(nama, isi);
    setProses(false);
    if (error?.message.includes("LOGIN_ULANG")) {
      if (await tanya("Demi keamanan, login ulang dulu sebelum tindakan ini. Login sekarang?")) { await db.auth.signOut({ scope: "local" }); location.assign("/masuk"); }
      return;
    }
    setInfo(error ? error.message : "Berhasil."); muat();
  }
  async function aksi(a: string, target: string, judul: string, opsi?: Parameters<typeof isian>[1]) {
    const h = await isian(judul, opsi);
    if (h) jalan("", "aksi_admin", { p_target: target, p_aksi: a, p_alasan: h.alasan, p_nilai: h.nilai });
  }
  const daftar = top.filter(t => t.status === filter);

  return <>
    {info && <p role="status" className="burst">{info}</p>}
    <section className="panel space-y-2"><h2>Pembayaran</h2>
      <div className="flex flex-wrap gap-2">{Object.entries(LABEL).map(([k, n]) => <button key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{n}</button>)}</div>
      {!daftar.length && <p>Tidak ada.</p>}
      {daftar.map(t => <div key={t.id} className="break-all border-t border-white/30 pt-2"><b>{rp(t.nominal)}</b> · {t.qr ? "QRIS" : "Manual"}<br /><small>ID {t.id}<br />User {t.user_id.slice(0, 8)} · {tgl(t.dibuat)}{t.kedaluwarsa && ` · batas ${tgl(t.kedaluwarsa)}`}{t.alasan && ` · ${t.alasan}`}</small>
        {t.status === "menunggu" && !t.qr && <div className="mt-2 flex gap-3">
          <button className="btn" disabled={proses} onClick={() => jalan(`Uang ${rp(t.nominal)} sudah masuk di mutasi?`, "setujui_topup", { p_id: t.id })}>Setujui</button>
          <button className="chip" disabled={proses} onClick={() => aksi("tolak", t.id, `Tolak top up ${rp(t.nominal)}?`)}>Tolak</button></div>}</div>)}
    </section>
    <section className="panel space-y-2"><h2>Akun user</h2>
      <input placeholder="Cari nama, email, atau ID" value={cari} onChange={e => setCari(e.target.value)} />
      {users.map(u => <div key={u.id} className="break-all border-t border-white/30 pt-2"><b>{u.nama}</b> · {rp(u.saldo)}{u.dibekukan && " · BEKU"}{u.diblokir && " · BANNED"}<br /><small>{u.email}<br />ID {u.id}</small>
        {u.ditangguhkan_sampai && Date.parse(u.ditangguhkan_sampai) > Date.now() && <p className="font-bold text-yellow-300">Ditangguhkan sampai {tgl(u.ditangguhkan_sampai)}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="chip" disabled={proses} onClick={() => u.dibekukan ? jalan(`Cairkan saldo ${u.nama}?`, "aksi_admin", { p_target: u.id, p_aksi: "cairkan", p_alasan: "" }) : aksi("beku", u.id, `Bekukan saldo ${u.nama}?`)}>{u.dibekukan ? "Cairkan saldo" : "Bekukan saldo"}</button>
          <button className="chip" disabled={proses} onClick={() => aksi("koreksi", u.id, `Koreksi saldo ${u.nama}. Saldo sekarang ${rp(u.saldo)}. Saldo dari pembayaran sah bisa berubah!`, { label: "Saldo baru" })}>Koreksi saldo</button>
          <button className="chip" disabled={proses} onClick={() => jalan(`Keluarkan ${u.nama} dari semua sesi?`, "aksi_admin", { p_target: u.id, p_aksi: "kick", p_alasan: "" })}>Keluarkan dari sesi</button>
          <button className="chip" disabled={proses} onClick={() => u.ditangguhkan_sampai && Date.parse(u.ditangguhkan_sampai) > Date.now() ? jalan(`Akhiri penangguhan ${u.nama}?`, "aksi_admin", { p_target: u.id, p_aksi: "aktifkan", p_alasan: "" }) : aksi("tangguh", u.id, `Tangguhkan ${u.nama}?`, { label: "Durasi", pilihan: [[2, "2 jam"], [24, "24 jam"], [168, "7 hari"], [336, "14 hari"], [720, "30 hari"]] })}>{u.ditangguhkan_sampai && Date.parse(u.ditangguhkan_sampai) > Date.now() ? "Akhiri penangguhan" : "Tangguhkan akun"}</button>
          <button className="chip" disabled={proses} onClick={() => u.diblokir ? jalan(`Cabut ban ${u.nama}?`, "aksi_admin", { p_target: u.id, p_aksi: "unban", p_alasan: "" }) : aksi("ban", u.id, `Ban ${u.nama}?`)}>{u.diblokir ? "Cabut ban" : "Ban"}</button></div></div>)}
    </section>
    <section className="panel space-y-2"><h2>QRIS manual</h2>
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { const f = e.target.files?.[0] ?? null; setFile(f); setPratinjau(f ? URL.createObjectURL(f) : ""); }} />
      {pratinjau && <><img src={pratinjau} alt="Pratinjau QRIS" className="qris" />
        <button className="btn w-full" onClick={async () => {
          if (!file || file.size > 3e6) return setInfo("Gambar maksimal 3 MB.");
          const n = `${crypto.randomUUID()}.${file.name.split(".").pop()}`;
          const up = await db.storage.from("media").upload(n, file);
          if (up.error) return setInfo(up.error.message);
          const { error } = await db.from("setelan").upsert({ kunci: "qris", nilai: db.storage.from("media").getPublicUrl(n).data.publicUrl });
          setInfo(error ? error.message : "QRIS dipublikasikan."); setFile(null); setPratinjau("");
        }}>Publikasikan</button></>}
      <button className="menu" onClick={() => jalan("Hapus QRIS dari halaman buyer?", "aksi_admin", { p_target: null, p_aksi: "hapus_qris", p_alasan: "" })}>Hapus QRIS</button>
    </section>
    <section className="panel space-y-2"><h2>Saldo masuk dan pembelian</h2>
      {mutasi.map(m => <p key={m.id}>{m.jumlah > 0 ? "+" : "-"}{rp(Math.abs(m.jumlah))} · {m.ket} · <small>{m.user_id.slice(0, 8)} · {tgl(m.dibuat)}</small></p>)}
    </section>
    <section className="panel space-y-2"><h2>Riwayat tindakan admin</h2>
      {log.map(l => <p key={l.id} className="break-all"><b>{l.aksi}</b> {l.target?.slice(0, 8)} {l.alasan}<br /><small>{tgl(l.waktu)}</small></p>)}
    </section>
  </>;
}
