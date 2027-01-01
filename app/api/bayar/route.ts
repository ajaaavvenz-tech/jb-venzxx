import { live, midtrans, server } from "@/lib/gateway";
const balas = (pesan: string, status: number) => Response.json({ pesan }, { status });
type DB = ReturnType<typeof server>;
async function siapa(db: DB, req: Request) {
  return (await db.auth.getUser(req.headers.get("authorization")?.replace("Bearer ", "") ?? "")).data.user;
}
async function cekLunas(id: string, db: DB) {
  const s = await midtrans(`${id}/status`);
  if (s.order_id !== id || s.transaction_status !== "settlement") return false;
  const { error } = await db.rpc("lunas_topup", { p_id: id, p_nominal: Math.round(Number(s.gross_amount)) });
  if (error) throw error;
  return true;
}
async function aktif(db: DB, user: string) {
  const { data } = await db.from("topup").select("id,qr,nominal,kedaluwarsa,produk_id").eq("user_id", user).eq("status", "menunggu").not("qr", "is", null).order("dibuat", { ascending: false }).limit(1).maybeSingle();
  if (!data) return null;
  const sisa = Math.floor((Date.parse(data.kedaluwarsa) - Date.now()) / 1000);
  if (sisa > 0) return { ...data, sisa };
  if (!(await cekLunas(data.id, db))) await db.from("topup").update({ status: "kedaluwarsa" }).eq("id", data.id).eq("status", "menunggu");
  return null;
}
export async function GET(req: Request) {
  const db = server(), user = await siapa(db, req);
  if (!user) return balas("Silakan masuk dulu.", 401);
  const trx = await aktif(db, user.id);
  const id = new URL(req.url).searchParams.get("id");
  const hasil = id ? (await db.from("topup").select("status,pesanan_nomor").eq("id", id).eq("user_id", user.id).maybeSingle()).data : null;
  return Response.json({ trx, hasil });
}
export async function DELETE(req: Request) {
  const db = server(), user = await siapa(db, req);
  if (!user) return balas("Silakan masuk dulu.", 401);
  const trx = await aktif(db, user.id);
  if (trx && !(await cekLunas(trx.id, db))) await db.from("topup").update({ status: "batal" }).eq("id", trx.id).eq("status", "menunggu");
  return Response.json({ ok: true });
}
export async function POST(req: Request) {
  const db = server(), user = await siapa(db, req);
  if (!user) return balas("Silakan masuk dulu.", 401);
  if (!live) {
    const { data } = await db.from("profil").select("admin").eq("id", user.id).single();
    if (!data?.admin) return balas("Pembayaran otomatis masih diuji.", 403);
  }
  const ada = await aktif(db, user.id);
  if (ada) return Response.json({ trx: ada });
  const { nominal: diminta, produk } = await req.json();
  let nominal = diminta;
  if (produk) return balas("Produk hanya bisa dibeli memakai saldo web.", 400);
  if (produk) {
    const { data: p } = await db.from("produk").select("harga,harga_diskon,stok").eq("id", produk).eq("aktif", true).single();
    if (!p || p.stok < 1) return balas("Stok habis.", 409);
    nominal = p.harga_diskon ?? p.harga;
  }
  if (!Number.isInteger(nominal) || nominal < 10000 || nominal > 10000000) return balas("Nominal 10.000 sampai 10.000.000.", 400);
  const sejak = new Date(Date.now() - 10 * 60000).toISOString();
  const { count } = await db.from("topup").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("dibuat", sejak);
  if ((count ?? 0) >= 5) return balas("Terlalu sering. Coba 10 menit lagi.", 429);
  const { data: t, error } = await db.from("topup").insert({ user_id: user.id, nominal, produk_id: produk ?? null }).select("id").single();
  if (error) return balas("Gagal membuat transaksi.", 500);
  const h = await midtrans("charge", { payment_type: "qris", transaction_details: { order_id: t.id, gross_amount: nominal }, custom_expiry: { expiry_duration: 5, unit: "minute" } });
  const qr = h.actions?.find((a: { name: string }) => a.name.startsWith("generate-qr-code"))?.url;
  if (!qr) { await db.from("topup").update({ status: "batal" }).eq("id", t.id); return balas(h.status_message ?? "QRIS gagal dibuat.", 502); }
  await db.from("topup").update({ qr, kedaluwarsa: new Date(Date.now() + 300000).toISOString() }).eq("id", t.id);
  return Response.json({ trx: { id: t.id, qr, nominal, sisa: 300, produk_id: produk ?? null } });
}
