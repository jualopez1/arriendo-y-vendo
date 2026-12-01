import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata = {
  title: "Arriendo y Vendo | Inmuebles directos en Casanare",
  description: "Arriendos y ventas sin intermediarios en Yopal, Aguazul, Maní y Tauramena. Publica gratis y descarga contratos legales.",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${jakarta.className} bg-[#F8FAFC] text-[#0F172A] antialiased`}>
        {children}
      </body>
    </html>
  );
}
