"use client";
import { useEffect, useState } from "react";
import { db, wa } from "@/lib/db";

export default function Penjaga() {
  const [pesan, setPesan] = useState("");
  useEffect(() => {
    const cek = async () => {
      const { data: { session } } = await db.auth.getSession();
      if (!session) return setPesan("");
      const { error } = await db.auth.getUser();
      if (error?.status === 403) { await db.auth.signOut({ scope: "local" }); return location.assign("/masuk"); }
      const { data: p } = await db.from("profil").select("diblokir,ditangguhkan_sampai,alasan_status").eq("id", session.user.id).single();
      if (p?.diblokir) setPesan("Akun ini dinonaktifkan karena aktivitas yang tidak sesuai dengan ketentuan platform. Jika kamu merasa keputusan ini keliru, silakan hubungi admin.");
      else if (p?.ditangguhkan_sampai && Date.parse(p.ditangguhkan_sampai) > Date.now()) setPesan(`Akun kamu sedang ditangguhkan sementara. Akun dapat digunakan kembali pada ${new Date(p.ditangguhkan_sampai).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" })} WIB. Alasan: ${p.alasan_status}`);
      else setPesan("");
    };
    cek(); const t = setInterval(cek, 15000); return () => clearInterval(t);
  }, []);
  if (!pesan) return null;
  return <div className="tanya" role="dialog"><div className="panel space-y-3"><p>{pesan}</p>
    <a className="btn w-full" href={wa("Halo Admin, saya ingin bertanya soal status akun saya.")}>Hubungi admin</a>
    <button className="menu" onClick={async () => { await db.auth.signOut({ scope: "local" }); location.assign("/"); }}>Keluar</button></div></div>;
}
