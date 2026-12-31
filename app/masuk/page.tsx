"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";

const SOSIAL = [
  { id: "google", nama: "Google" },
  // { id: "facebook", nama: "Facebook" },
  // { id: "x", nama: "X (Twitter)" },
] as const;

export default function Masuk() {
  const [email, setEmail] = useState(""), [sandi, setSandi] = useState(""), [info, setInfo] = useState("");
  useEffect(() => {
    db.auth.getSession().then(({ data }) => { if (data.session) location.replace("/"); });
  }, []);
  async function sosial(provider: (typeof SOSIAL)[number]["id"]) {
    const { error } = await db.auth.signInWithOAuth({ provider, options: {
      redirectTo: location.origin,
      queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
    } });
    if (error) setInfo(error.message);
  }
  async function kirim(daftar: boolean) {
    const { data, error } = daftar ? await db.auth.signUp({ email, password: sandi }) : await db.auth.signInWithPassword({ email, password: sandi });
    if (error) return setInfo(error.message);
    if (data.session) location.assign("/"); else setInfo("Cek email untuk konfirmasi akun, lalu masuk.");
  }
  return <main className="panel mx-auto mt-10 max-w-sm space-y-3">
    <h1>Masuk</h1>
    {SOSIAL.map(s => <button key={s.id} className="btn w-full" onClick={() => sosial(s.id)}>Lanjut dengan {s.nama}</button>)}
    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
    <input type="password" placeholder="Kata sandi (min. 6 karakter)" value={sandi} onChange={e => setSandi(e.target.value)} />
    <div className="flex gap-3"><button className="btn" onClick={() => kirim(false)}>Masuk</button><button className="btn" onClick={() => kirim(true)}>Daftar</button></div>
    <p role="status">{info}</p><a href="/">Kembali ke toko</a> <a href="/privasi">Kebijakan privasi</a> <a href="/privasi">Kebijakan privasi</a> <a href="/privasi">Kebijakan privasi</a>
  </main>;
}
