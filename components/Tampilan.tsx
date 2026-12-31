"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
const baca = async (k: string) => (await db.from("setelan").select("nilai").eq("kunci", k).maybeSingle()).data?.nilai as string | undefined;
export function Tema() {
  useEffect(() => { baca("tema").then(t => { document.documentElement.dataset.tema = t ?? "neon"; }); }, []);
  return null;
}
export function Banner() {
  const [src, setSrc] = useState("/banner.jpg");
  useEffect(() => { baca("banner").then(u => u && setSrc(u)); }, []);
  return <img src={src} alt="Banner JB VENZXXX#" className="w-full rounded-lg" />;
}
