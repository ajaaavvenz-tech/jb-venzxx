"use client";
import { useEffect, useState } from "react";
import { db, rp } from "@/lib/db";
type T = { id: string; user_id: string; nominal: number; dibuat: string };
export default function Admin() {
  const [list, setList] = useState<T[]>([]), [info, setInfo] = useState("");
  const muat = async () => setList((await db.from("topup").select("*").eq("status", "menunggu")).data ?? []);
  useEffect(() => { muat(); }, []);
  async function setujui(t: T) {
    if (!confirm(`Uang ${rp(t.nominal)} sudah benar-benar masuk di mutasi?`)) return;
    const { error } = await db.rpc("setujui_topup", { p_id: t.id });
    setInfo(error ? error.message : "Saldo ditambahkan."); muat();
  }
  return <main className="mx-auto max-w-xl space-y-3 p-4"><h1>Verifikasi top up</h1><p role="status">{info}</p>
    {!list.length && <p>Tidak ada top up menunggu, atau akun ini bukan admin.</p>}
    {list.map(t => <div key={t.id} className="panel flex justify-between"><span>{rp(t.nominal)}<br />User {t.user_id.slice(0, 8)}, {new Date(t.dibuat).toLocaleString("id-ID")}</span><button className="btn" onClick={() => setujui(t)}>Setujui</button></div>)}
    <a href="/">Kembali</a></main>;
}
