import type { Metadata } from "next";
import { BioHubClient } from "@/components/BioHubClient";
import { GEO_BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Links Oficiais · ${GEO_BRAND.instagramHandle}`,
  description: `Acesso rápido oficial da ${GEO_BRAND.name} (${GEO_BRAND.instagramHandle}) — WhatsApp ${GEO_BRAND.whatsappDisplay}, GEO Command IA, Simulador de Efetivo e Brigada de Eventos.`,
};

export default function BioPage() {
  return <BioHubClient />;
}
