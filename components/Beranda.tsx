"use client";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Banner } from "@/components/Tampilan";
import { wa } from "@/lib/db";
import Banner from "@/components/Banner";
const W = ["#ff2e93", "#00e5ff", "#ffe600", "#9dff3c"];
const halo = wa("Halo Admin JB VENZXXX#, saya ingin bertanya mengenai layanan marketplace.");
const prinsip = [["TRUST", "Mengutamakan kepercayaan."], ["TRANSPARENCY", "Informasi produk dan transaksi jelas."], ["RESPONSIVE", "Bantuan pelanggan mudah dijangkau."], ["RESPONSIBILITY", "Bertanggung jawab dalam pelayanan."]];
const cerita = ["JB VENZXXX# dibangun dengan satu tujuan: tempat jual beli digital yang nyaman, mudah dipahami, dan transparan.", "Transaksi yang baik bukan hanya soal produk dan harga, tapi juga kepercayaan, komunikasi, dan tanggung jawab.", "Setiap pembeli berhak tahu apa yang dibeli, bagaimana prosesnya, dan ke mana mencari bantuan."];
const alasan = ["Informasi produk jelas", "Proses transaksi terstruktur", "Riwayat transaksi", "Informasi pembayaran", "Bantuan pelanggan", "Akun pengguna", "Pengelolaan saldo", "Top up lewat admin"];
const langkah = ["Buat akun atau login", "Pilih layanan", "Periksa detail produk", "Lakukan pembayaran", "Tunggu verifikasi", "Nikmati layananmu"];
const layanan = [["Jual Beli Akun", "#stok"], ["Free Fire", "#topup"], ["Mobile Legends", "#topup"], ["PUBG Mobile", "#topup"], ["Roblox", "#topup"], ["Saldo Digital", "#saldo"]];
export const faq = [
  ["Bagaimana cara membeli akun?", "Masuk, buka menu Stok, ketuk produk, lalu Beli. Pembayaran memakai saldo."],
  ["Bagaimana cara mengisi saldo?", "Buka menu Saldo, buat permintaan, bayar, lalu kirim bukti ke admin."],
  ["Bagaimana cara top up game?", "Buka menu Top Up, pilih game, isi ID, lalu kirim ke admin lewat WhatsApp."],
  ["Bagaimana cara mengecek transaksi?", "Buka menu Transaksi."],
  ["Pembayaran belum masuk?", "Saldo diverifikasi manual. Kirim bukti bayar ke admin."],
  ["Bagaimana cara menghubungi admin?", "Lewat tombol WhatsApp di menu Bantuan."],
  ["Bagaimana prosedur refund?", "Aturan refund belum ditulis di sini. Tanyakan admin sebelum membeli."],
];
const Judul = ({ t }: { t: string }) => <h2 className="!text-2xl">{t}</h2>;

export default function Beranda() {
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let diam = 0;
    const el = document.getElementById("komunitas");
    const tahan = () => { diam = Date.now() + 8000; };
    el?.addEventListener("pointerdown", tahan);
    const t = setInterval(() => { if (el && !document.hidden && Date.now() > diam) el.scrollTo({ left: el.scrollLeft > 20 ? 0 : el.scrollWidth, behavior: "smooth" }); }, 4500);
    return () => { clearInterval(t); el?.removeEventListener("pointerdown", tahan); };
  }, []);
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const kartu = gsap.utils.toArray<HTMLElement>("#cerita .card");
      kartu.slice(0, -1).forEach((el, i) => ScrollTrigger.create({ trigger: el, start: `top ${70 + i * 22}px`, endTrigger: kartu[kartu.length - 1], end: `top ${70 + (kartu.length - 1) * 22}px`, pin: true, pinSpacing: false }));
    });
    return () => ctx.revert();
  }, []);
  return <div className="space-y-8">
    <section className="panel space-y-3 !p-2">
      <Banner />
      <h1 className="hidup !text-4xl">WELCOME TO JB VENZXXX#</h1>
      <p className="burst">YOUR TRUSTED DIGITAL MARKETPLACE.</p>
      <p>Bukan sekadar tempat transaksi digital. Ini tempat untuk pengalaman jual beli yang lebih nyaman, praktis, dan transparan.</p>
      <div className="grid grid-cols-2 gap-3"><a className="btn" href="#stok">Jelajahi Marketplace</a><a className="menu" href="#cerita" onClick={e => { e.preventDefault(); document.getElementById("cerita")?.scrollIntoView({ behavior: "smooth" }); }}>Kenali Kami</a></div>
    </section>
    <section id="cerita" className="muncul space-y-4"><Judul t="THE STORY BEHIND VENZ." />
      {cerita.map((c, i) => <p key={i} className="card panel" style={{ ["--a" as string]: W[i] }}>{c}</p>)}</section>
    <section className="muncul"><Judul t="Prinsip kami" /><div className="grid grid-cols-2 gap-4">
      {prinsip.map(([n, d], i) => <div key={n} className="card tile" style={{ background: W[i] }}><div className="text-3xl">◆</div><b>{n}</b><p className="text-sm">{d}</p></div>)}</div></section>
    <section className="muncul"><Judul t="Kenapa JB VENZXXX#?" /><div className="grid grid-cols-2 gap-4">
      {alasan.map((a, i) => <div key={a} className="card panel" style={{ ["--a" as string]: W[i % 4] }}>{a}</div>)}</div></section>
    <section className="muncul space-y-3"><Judul t="How it works" />
      {langkah.map((l, i) => <div key={l} className="panel flex items-center gap-3"><b className="logo text-2xl" style={{ color: W[i % 4] }}>0{i + 1}</b>{l}</div>)}</section>
    <section className="muncul"><Judul t="Explore our services" /><div className="grid grid-cols-2 gap-3">
      {layanan.map(([n, h], i) => <a key={n} className="tile" style={{ background: W[i % 4] }} href={h}>{n}</a>)}</div></section>
    <section className="muncul"><Banner /></section>
    <section className="muncul panel space-y-3"><Judul t="Transparency center" />
      <p>Verifikasi top up saldo dilakukan manual oleh admin. Saldo baru bertambah setelah pembayaran dicek.</p>
      <p>Periksa detail produk sebelum membeli. Jangan pernah berikan password atau OTP kepada siapa pun.</p>
      <a className="menu" href="#bantuan">FAQ dan kontak bantuan</a><a className="menu" href="/privasi">Kebijakan privasi</a></section>
    <section><Judul t="Komunitas" /><div id="komunitas" className="geser" data-lenis-prevent>
      <div className="panel space-y-3"><b>IKUTI CHANNEL JB VENZXXX#</b><p>Info terbaru, update stok, promo, dan pengumuman.</p><a className="btn w-full" target="_blank" href="https://whatsapp.com/channel/0029Vb6DDfdHAdNZm4uely3o">IKUTI CHANNEL</a></div>
      <div className="panel space-y-3"><b>GABUNG KOMUNITAS JB VENZXXX#</b><p>Bergabung dan dapatkan info seputar jual beli digital.</p><a className="btn w-full" target="_blank" href="https://chat.whatsapp.com/Jn65zt762Ab0Da790YfNt7?s=cl&p=a&iam=2">GABUNG GRUP</a></div>
    </div></section>
    <section className="muncul panel text-center"><Judul t="Ulasan pembeli" /><p>Belum ada ulasan terverifikasi. Jadilah pembeli pertama yang memberi kabar ke admin.</p></section>
    <section className="muncul panel space-y-3 text-center"><Judul t="READY TO EXPLORE JB VENZXXX#?" />
      <p>Temukan layanan digital yang kamu butuhkan dalam satu tempat.</p>
      <a className="btn w-full" href="#stok">Mulai Belanja</a><a className="menu" href="#topup">Lihat Layanan</a><a className="menu" href={halo}>Hubungi Admin</a></section>
  </div>;
}
