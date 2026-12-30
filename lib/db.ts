import { createClient } from "@supabase/supabase-js";
export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://belum-diisi.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "belum-diisi");
export const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
export const wa = (t: string) => "https://wa.me/628563839711?text=" + encodeURIComponent(t);
