"use client";
import { useEffect, useRef, useState } from "react";
import { db } from "@/lib/db";
type M = { id: string; jenis: string; judul: string; url: string };

export default function Suara() {
  const audio = useRef<HTMLAudioElement>(null);
  const [lagu, setLagu] = useState<M[]>([]);
  const [vn, setVn] = useState<M | null>(null);
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<"diam" | "lagu" | "vn">("diam");
  const [vol, setVol] = useState(0.6);
  const mulai = useRef(false);

  useEffect(() => {
    const muat = async () => {
      const { data } = await db.from("media").select("*").order("urutan").order("dibuat", { ascending: false });
      setLagu((data ?? []).filter(m => m.jenis === "musik"));
      setVn((data ?? []).filter(m => m.jenis === "vn").sort((a, b) => b.dibuat.localeCompare(a.dibuat))[0] ?? null);
    };
    muat(); const t = setInterval(muat, 60000); return () => clearInterval(t);
  }, []);

  function putar(m: M, jenis: "lagu" | "vn") {
    const a = audio.current!;
    if (a.dataset.id !== m.id) { a.src = m.url; a.dataset.id = m.id; }
    a.volume = vol;
    a.play().then(() => {
      setMode(jenis);
      if (jenis === "vn") try { localStorage.setItem("vn", m.id); } catch {}
    }).catch(() => setMode("diam"));
  }
  const vnBaru = () => { try { return !!vn && localStorage.getItem("vn") !== vn.id; } catch { return !!vn; } };
  const mati = () => { try { return localStorage.getItem("musik") === "off"; } catch { return false; } };

  useEffect(() => {
    const sentuh = (e: MouseEvent) => {
      if (mulai.current || (e.target as Element).closest("#suara") || (!vn && !lagu.length)) return;
      mulai.current = true;
      if (vnBaru()) putar(vn!, "vn"); else if (lagu[i] && !mati()) putar(lagu[i], "lagu");
    };
    document.addEventListener("click", sentuh);
    return () => document.removeEventListener("click", sentuh);
  });

  function selesai() {
    if (mode === "vn") { if (lagu[i] && !mati()) putar(lagu[i], "lagu"); else setMode("diam"); return; }
    const n = (i + 1) % lagu.length; setI(n); if (lagu[n]) { audio.current!.dataset.id = ""; putar(lagu[n], "lagu"); }
  }
  function tombol() {
    mulai.current = true;
    if (mode !== "diam") { audio.current!.pause(); setMode("diam"); try { localStorage.setItem("musik", "off"); } catch {} }
    else if (lagu[i]) { try { localStorage.removeItem("musik"); } catch {} putar(lagu[i], "lagu"); }
  }

  return <div id="suara">
    <audio ref={audio} onEnded={selesai} />
    {(vn || lagu.length > 0) && <div className="panel fixed right-2 z-20 flex max-w-[92vw] items-center gap-2 !p-2" style={{ bottom: "calc(98px + env(safe-area-inset-bottom))" }}>
      {vn && <button className="chip" onClick={() => { mulai.current = true; putar(vn, "vn"); }}>Himbauan</button>}
      {lagu.length > 0 && <>
        <button className="btn" onClick={tombol}>{mode === "diam" ? "▶" : "❚❚"}</button>
        {mode !== "diam" && <>
          <span className="max-w-24 truncate text-sm">{mode === "vn" ? vn?.judul : lagu[i]?.judul}</span>
          <input type="range" min="0" max="1" step="0.1" aria-label="Volume" className="!w-16" value={vol} onChange={e => { setVol(+e.target.value); audio.current!.volume = +e.target.value; }} />
        </>}
      </>}
    </div>}
  </div>;
}
