"use client";
import { useState } from "react";
import { db } from "@/lib/db";
export default function Banding({ tutup }: { tutup: () => void }) {
  const [isi, setIsi] = useState(""), [info, setInfo] = useState("");
  async function kirim() {
    const { error } = await db.rpc("ajukan_banding", { p_isi: isi });
    setInfo(error ? error.message : "Banding terkirim. Admin akan meninjau.");
  }
  return <div className="space-y-2"><textarea className="w-full rounded-lg border-[3px] border-black p-3 text-black" rows={4} placeholder="Jelaskan alasan bandingmu" value={isi} onChange={e => setIsi(e.target.value)} />
    {info && <p role="status">{info}</p>}
    <button className="btn w-full" disabled={!isi.trim() || !!info} onClick={kirim}>Kirim Banding</button>
    <button className="menu" onClick={tutup}>Tutup</button></div>;
}
