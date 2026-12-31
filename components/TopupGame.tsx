"use client";
import { useState } from "react";
import { wa } from "@/lib/db";
const GAME = [["Free Fire", "Diamond / Membership", "#ff8a00"], ["Mobile Legends", "Diamond / Weekly Pass", "#00e5ff"], ["PUBG Mobile", "UC", "#ffe600"], ["Roblox", "Robux / Gift Card", "#ff2e93"]];
export default function TopupGame() {
  const [g, setG] = useState(0), [id, setId] = useState(""), [server, setServer] = useState(""), [item, setItem] = useState("");
  const ml = g === 1, siap = id.trim() && item.trim() && (!ml || server.trim());
  return <div className="space-y-4">
    <h1>GAME TOP UP CENTER</h1><p>Your favorite games, your digital needs, all in one place.</p>
    <div className="grid grid-cols-2 gap-4">{GAME.map(([n, d, w], i) => <button key={n} className="card tile" aria-pressed={g === i} style={{ background: w, outline: g === i ? "4px solid white" : "none" }} onClick={() => setG(i)}><b>{n}</b><p className="text-sm">{d}</p></button>)}</div>
    <div className="panel space-y-2">
      <input placeholder="User ID / username" value={id} onChange={e => setId(e.target.value)} />
      {ml && <input placeholder="Server ID" value={server} onChange={e => setServer(e.target.value)} />}
      <input placeholder={`Item dan jumlah (${GAME[g][1]})`} value={item} onChange={e => setItem(e.target.value)} />
      {siap ? <a className="btn w-full" href={wa(`Halo Admin JB VENZXXX#, saya mau top up.\nGame: ${GAME[g][0]}\nID: ${id}${ml ? `\nServer: ${server}` : ""}\nItem: ${item}`)}>Pesan lewat WhatsApp</a> : <button className="btn w-full" disabled>Lengkapi data dulu</button>}
      <p className="text-sm">Harga dikonfirmasi admin. Pesanan diproses manual.</p>
    </div></div>;
}
