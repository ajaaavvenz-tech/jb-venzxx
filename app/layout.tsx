import "./globals.css";
import "aos/dist/aos.css";
import "lenis/dist/lenis.css";
import Suara from "@/components/Suara";
import { Tema } from "@/components/Tampilan";
import Efek from "@/components/Efek";
export const metadata = { title: "JB VENZXXX#", description: "Jual beli akun dan top up game" };
export const viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body><Efek />{children}<Suara /><Tema /></body></html>;
}
