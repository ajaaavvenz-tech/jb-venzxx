"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";

export default function Masuk() {
  const [email, setEmail] = useState(""), [sandi, setSandi] = useState(""), [info, setInfo] = useState("");
  useEffect(() => { db.auth.getSession().then(({ data }) => { if (data.session) location.replace("/"); }); }, []);
  async function google() {
    const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin, queryParams: { prompt: "select_account" } } });
    if (error) setInfo(error.message);
  }
  async function kirim(daftar: boolean) {
    const { data, error } = daftar ? await db.auth.signUp({ email, password: sandi }) : await db.auth.signInWithPassword({ email, password: sandi });
    if (error) return setInfo(error.message);
    if (data.session) location.assign("/"); else setInfo("Cek email untuk konfirmasi akun, lalu masuk.");
  }
  return <main className="mx-auto max-w-sm space-y-5 p-4">
    <div className="panel !p-1" style={{ ["--a" as string]: "#ff2e93" }}><img src="/banner.jpg" alt="JB VENZXXX#" className="w-full rounded-lg" /></div>
    <p className="burst">TRUSTED SHOP, HAPPY BUYER!</p>
    <div className="panel space-y-3">
      <h1>Masuk</h1>
      <button className="btn w-full" style={{ background: "#fffbea" }} onClick={google}>Lanjut dengan Google</button>
      <input type="email" placeholder="Email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Kata sandi (min. 6 karakter)" autoComplete="current-password" value={sandi} onChange={e => setSandi(e.target.value)} />
      <div className="grid grid-cols-2 gap-3"><button className="btn" onClick={() => kirim(false)}>Masuk</button><button className="btn" style={{ background: "#ff2e93" }} onClick={() => kirim(true)}>Daftar</button></div>
      <p role="status">{info}</p>
    </div>
    <a className="menu" href="/">Kembali ke toko</a>
    <p className="text-center"><a href="/privasi">Kebijakan privasi</a></p>
  </main>;
}
