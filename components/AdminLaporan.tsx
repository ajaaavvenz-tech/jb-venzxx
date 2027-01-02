"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { tanya } from "@/lib/dialog";
type R = Record<string, any>;
export default function AdminLaporan() {
  const [list, setList] = useState<R[]>([]), [info, setInfo] = useState("");
  const muat = async () => setList((await db.from("laporan").select("*").order("dibuat", { ascending: false })).data ?? []);
  useEffect(() => { muat(); const t = setInterval(muat, 20000); return () => clearInterval(t); }, []);
  async function selesai(id: number) {
    if (!(await tanya("Tandai laporan ini sudah diperiksa?"))) return;
    const { error } = await db.from("laporan").update({ status: "selesai" }).eq("id", id);
    setInfo(error ? error.message : "Ditandai selesai."); muat();
  }
  return <section className="panel space-y-2"><h2>Pusat laporan</h2>
    {info && <p role="status" className="burst">{info}</p>}
    {!list.length && <p>Belum ada laporan.</p>}
    {list.map(l => <div key={l.id} className="border-t border-white/30 pt-2"><b>{l.status === "selesai" ? "✅ Selesai" : "🟡 Baru"}</b> · user {l.user_id.slice(0, 8)}<br />{l.isi}<br /><small>{new Date(l.dibuat).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</small>
      {l.status !== "selesai" && <button className="chip mt-1" onClick={() => selesai(l.id)}>Tandai selesai</button>}</div>)}
  </section>;
}
