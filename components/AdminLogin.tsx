"use client";
import { useEffect, useState } from "react";
import { useIngat } from "@/lib/ingat";
import { db } from "@/lib/db";
type L = { id: string; email: string | null; nama: string | null; lewat: string | null; masuk: string };

export default function AdminLogin() {
  const [jam, setJam] = useIngat("jam-login", 1);
  const [list, setList] = useState<L[]>([]), [info, setInfo] = useState("");
  useEffect(() => {
    const muat = async () => {
      const { data, error } = await db.rpc("daftar_login", { p_jam: jam });
      setInfo(error ? error.message : ""); setList(data ?? []);
    };
    muat(); const t = setInterval(muat, 30000); return () => clearInterval(t);
  }, [jam]);
  return <section className="panel space-y-2"><h2>Login terbaru</h2>
    <div className="flex gap-2">{[[1, "1 jam"], [24, "24 jam"], [168, "7 hari"]].map(([j, n]) => <button key={j} className="chip" aria-pressed={jam === j} onClick={() => setJam(Number(j))}>{n}</button>)}</div>
    <p><b>{list.length} akun</b></p>
    {info && <p role="status">{info}</p>}
    {list.map(u => <div key={u.id} className="break-all border-t border-white/30 pt-2"><b>{u.nama ?? "Tanpa nama"}</b> · {u.lewat}<br />{u.email}<br />
      <small>ID {u.id}<br />{new Date(u.masuk).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</small></div>)}
  </section>;
}
