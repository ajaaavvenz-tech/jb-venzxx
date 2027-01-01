import { useEffect, useState } from "react";
export function useIngat<T>(kunci: string, awal: T) {
  const [v, set] = useState<T>(awal);
  useEffect(() => { try { const s = localStorage.getItem(kunci); if (s !== null) set(JSON.parse(s)); } catch {} }, [kunci]);
  return [v, (b: T) => { set(b); try { localStorage.setItem(kunci, JSON.stringify(b)); } catch {} }] as const;
}
