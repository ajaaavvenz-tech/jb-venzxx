"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { isian, tanya } from "@/lib/dialog";

export default function Keamanan({ userId }: { userId: string }) {
  const [sesi, setSesi] = useState<{ aktif: string }[]>([]);
  const [notif, setNotif] = useState<{ id: number; pesan: string; dibuat: string }[]>([]);
  const [info, setInfo] = useState("");
  async function muat() {
    const { data: s } = await db.from("profil").select("sesi_sejak").eq("id", userId).single();
    setSesi(s?.sesi_sejak ? [{ aktif: s.sesi_sejak }] : []);
    const { data: n } = await db.from("notifikasi").select("id,pesan,dibuat").eq("user_id", userId).order("id", { ascending: false }).limit(10);
    setNotif(n ?? []);
  }
  useEffect(() => { muat(); }, [userId]);
  async function lapor() {
    const h = await isian("Ceritakan aktivitas mencurigakan yang kamu lihat.", { label: "" });
    if (!h) return;
    const { error } = await db.from("laporan").insert({ user_id: userId, isi: h.alasan });
    setInfo(error ? error.message : "Laporan terkirim. Admin akan memeriksanya.");
  }
  async function keluarSemua() {
    if (!(await tanya("Keluar dari semua perangkat lain, termasuk HP ini?"))) return;
    await db.auth.signOut({ scope: "others" });
    setInfo("Sesi lain sudah dikeluarkan."); muat();
  }
  return <section className="panel space-y-3"><h2>Keamanan akun</h2>
    {info && <p role="status" className="burst">{info}</p>}
    <p>Login aktif sejak: {sesi[0] ? new Date(sesi[0].aktif).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) : "-"} WIB</p>
    <button className="menu" onClick={keluarSemua}>Keluar dari perangkat lain</button>
    <button className="chip" onClick={lapor}>Laporkan aktivitas mencurigakan</button>
    {notif.length > 0 && <div className="space-y-1 border-t border-white/30 pt-2"><b>Notifikasi</b>
      {notif.map(n => <p key={n.id} className="text-sm">{n.pesan}<br /><small>{new Date(n.dibuat).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</small></p>)}</div>}
  </section>;
}
