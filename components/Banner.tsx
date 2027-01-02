"use client";
import { useEffect, useRef, useState } from "react";
import { db } from "@/lib/db";
type B = { id: string; gambar: string; judul: string; deskripsi: string | null; link: string | null; tombol: string | null };

export default function Banner() {
  const [list, setList] = useState<B[]>([]), [i, setI] = useState(0), ref = useRef<HTMLDivElement>(null), tahan = useRef(0);
  useEffect(() => {
    const kini = new Date().toISOString();
    db.from("banner").select("*").eq("aktif", true).lte("mulai", kini).or(`berakhir.is.null,berakhir.gte.${kini}`).order("urutan").then(({ data }) => setList(data ?? []));
  }, []);
  useEffect(() => {
    if (list.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (Date.now() > tahan.current) setI(n => (n + 1) % list.length); }, 4000);
    return () => clearInterval(t);
  }, [list]);
  useEffect(() => { ref.current?.children[i]?.scrollIntoView({ behavior: "smooth", inline: "center" }); }, [i]);
  if (!list.length) return null;
  return <div className="space-y-2">
    <div ref={ref} className="geser" data-lenis-prevent onPointerDown={() => { tahan.current = Date.now() + 8000; }}
      onScroll={() => { const k = ref.current; if (!k) return; const n = Math.round(k.scrollLeft / k.clientWidth); if (n !== i) setI(n); }}>
      {list.map(b => <a key={b.id} href={b.link ?? undefined} className="card panel block space-y-1 !p-2">
        <img src={b.gambar} alt={b.judul} className="aspect-[2/1] w-full rounded-lg object-cover" />
        <b>{b.judul}</b>{b.deskripsi && <p className="text-sm">{b.deskripsi}</p>}{b.tombol && <span className="chip">{b.tombol}</span>}</a>)}
    </div>
    <div className="flex justify-center gap-2">{list.map((_, n) => <span key={n} className="h-2 w-2 rounded-full" style={{ background: n === i ? "#ffe600" : "#ffffff55" }} />)}</div>
  </div>;
}
