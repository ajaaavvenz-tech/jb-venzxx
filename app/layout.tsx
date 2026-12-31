import "./globals.css";
import { Tema } from "@/components/Tampilan";
import Suara from "@/components/Suara";
export const metadata = { title: "JB VENZXXX#", description: "Jual beli akun dan top up game" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}<Suara /><Tema /></body></html>;
}
