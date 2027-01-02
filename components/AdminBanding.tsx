"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { tanya } from "@/lib/dialog";
export default function AdminBanding() {
  const [list, setList] = useState<Record<string, any>[]>([]);
  const muat = async () => setList((await db.from("banding").select("*").order("dibuat", { ascending: false })).data ?? []);
  useEffect(() => { muat(); const t = setInterval(muat, 20000); return () => clearInterval(t); }, []);
  async function putus(id: string, setuju: boolean) {
    if (!(await tanya(setuju ? "Setujui banding dan aktifkan akun?" : "Tolak banding ini?"))) return;
    await db.rpc("putuskan_banding", { p_id: id, p_setuju: setuju }); muat();
  }
  return <section className="panel space-y-2"><h2>Daftar banding</h2>
    {!list.length && <p>Belum ada pengajuan.</p>}
    {list.map(b => <div key={b.id} className="border-t border-white/30 pt-2"><b>{b.status}</b> · user {b.user_id.slice(0, 8)}<br />{b.isi}<br />
      {b.status === "menunggu" && <div className="mt-1 flex gap-2"><button className="chip" onClick={() => putus(b.id, true)}>Setujui</button><button className="chip" onClick={() => putus(b.id, false)}>Tolak</button></div>}</div>)}
  </section>;
}
