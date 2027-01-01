import { live, midtrans, server } from "@/lib/gateway";
const balas = (pesan: string, status: number) => Response.json({ pesan }, { status });

export async function POST(req: Request) {
  const db = server();
  const token = req.headers.get("authorization")?.replace("Bearer ", "") ?? "";
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return balas("Silakan masuk dulu.", 401);
  const { nominal: diminta, produk } = await req.json();
  let nominal = diminta;
  if (produk) {
    const { data: p } = await db.from("produk").select("harga,harga_diskon,stok").eq("id", produk).eq("aktif", true).single();
    if (!p || p.stok < 1) return balas("Stok habis.", 409);
    nominal = p.harga_diskon ?? p.harga;
  }
  if (!Number.isInteger(nominal) || nominal < 10000 || nominal > 10000000) return balas("Nominal 10.000 sampai 10.000.000.", 400);
  if (!live) {
    const { data } = await db.from("profil").select("admin").eq("id", user.id).single();
    if (!data?.admin) return balas("Pembayaran otomatis masih diuji.", 403);
  }
  const sejak = new Date(Date.now() - 10 * 60000).toISOString();
  const { count } = await db.from("topup").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("dibuat", sejak);
  if ((count ?? 0) >= 5) return balas("Terlalu sering. Coba 10 menit lagi.", 429);
  const { data: t, error } = await db.from("topup").insert({ user_id: user.id, nominal, produk_id: produk ?? null }).select("id").single();
  if (error) return balas("Gagal membuat transaksi.", 500);
  const h = await midtrans("charge", { payment_type: "qris", transaction_details: { order_id: t.id, gross_amount: nominal } });
  const qr = h.actions?.find((a: { name: string }) => a.name.startsWith("generate-qr-code"))?.url;
  if (!qr) return balas(h.status_message ?? "QRIS gagal dibuat.", 502);
  return Response.json({ id: t.id, qr, nominal });
}
