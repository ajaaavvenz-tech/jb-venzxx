import { createClient } from "@supabase/supabase-js";
export const live = process.env.MIDTRANS_PRODUCTION === "true";
export const server = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
export async function midtrans(path: string, body?: unknown) {
  const res = await fetch(`https://api.${live ? "" : "sandbox."}midtrans.com/v2/${path}`, {
    method: body ? "POST" : "GET", cache: "no-store",
    headers: { Accept: "application/json", "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(process.env.MIDTRANS_SERVER_KEY + ":").toString("base64"),
      "X-Override-Notification": "https://jbvenzxxx.netlify.app/api/midtrans" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}
