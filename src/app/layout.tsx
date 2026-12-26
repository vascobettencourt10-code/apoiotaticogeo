import type { Metadata, Viewport } from "next";
import { Cinzel, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GEO_BRAND } from "@/lib/brand";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${GEO_BRAND.name} · Segurança Exclusiva de Eventos`,
    template: `%s · ${GEO_BRAND.name}`,
  },
  description:
    "Empresa registrada especializada em Gestão de Estratégia Operacional Desarmada e Brigada para eventos na Grande Vitória e Espírito Santo. Shows, corporativos, casamentos, esportivos e grandes públicos. ADSUMUS.",
  keywords: [
    "Apoio Tático GEO",
    "GEO Segurança",
    "segurança de eventos Grande Vitória",
    "segurança de eventos Espírito Santo",
    "brigada de eventos Vitória",
    "segurança para shows ES",
    "apoiotaticogeo",
  ],
  openGraph: {
    title: `${GEO_BRAND.name} · Gestão de Estratégia Operacional para Eventos`,
    description:
      "Competência organizacional, menor uso de força e maior controle da ordem pública. Simule seu efetivo com IA em segundos. ADSUMUS.",
    locale: "pt_BR",
    type: "website",
    url: GEO_BRAND.siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${cinzel.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#050507] text-[#f5f5f7] antialiased selection:bg-[#f7c61e]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
