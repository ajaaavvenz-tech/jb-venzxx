import { midtrans, server } from "@/lib/gateway";

export async function POST(req: Request) {
  const { order_id } = await req.json();
  if (!/^[0-9a-f-]{36}$/.test(String(order_id))) return Response.json({ ok: true });
  // Isi notifikasi tidak dipercaya: status ditanyakan langsung ke Midtrans.
  const s = await midtrans(`${order_id}/status`);
  if (s.order_id === order_id && s.transaction_status === "settlement") {
    const { error } = await server().rpc("lunas_topup", { p_id: order_id, p_nominal: Math.round(Number(s.gross_amount)) });
    if (error) return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
