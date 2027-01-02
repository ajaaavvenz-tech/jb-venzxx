"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
type R = Record<string, any>;
export default function AdminPeringatan() {
  const [list, setList] = useState<R[]>([]);
  useEffect(() => {
    const muat = async () => setList((await db.rpc("peringatan_keamanan")).data ?? []);
    muat(); const t = setInterval(muat, 20000); return () => clearInterval(t);
  }, []);
  if (!list.length) return null;
  return <section className="panel space-y-2" style={{ outline: "3px solid #ff4040" }}><h2>⚠️ Peringatan keamanan</h2>
    {list.map((r, i) => <p key={i}>User {r.user_id.slice(0, 8)} · {r.jenis} · {r.jumlah}× dalam 10 menit terakhir</p>)}
    <p className="text-sm">Ini bukan deteksi otomatis yang sempurna. Periksa akun ini secara manual sebelum mengambil tindakan.</p>
  </section>;
}
