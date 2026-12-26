"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { buildGeoWhatsAppUrl, GEO_BRAND } from "@/lib/brand";
import { AwardMedalSvg, BrigadeFlameSvg, GeoShieldSvg, WhatsAppSvg } from "./BrandSvgs";

const ANNOUNCEMENTS = [
  {
    id: "agenda",
    icon: "shield",
    text: "Agenda Aberta 2026 · Segurança 100% Exclusiva para Eventos na Grande Vitória & ES",
    cta: "Reservar data",
    href: "#simular",
    external: false,
  },
  {
    id: "honraria",
    icon: "award",
    text: "Voto de Congratulação na Câmara Municipal · 8 dias de operação com ordem total",
    cta: "Ver operações",
    href: "#operacoes",
    external: false,
  },
  {
    id: "brigada",
    icon: "brigade",
    text: "Segurança Desarmada + Brigada de Eventos + Equipe Masculina & Feminina no mesmo time",
    cta: "Simular equipe",
    href: "#simular",
    external: false,
  },
  {
    id: "whatsapp",
    icon: "whatsapp",
    text: "Atendimento rápido direto com o Comando Operacional · Resposta imediata",
    cta: "Falar no WhatsApp",
    href: buildGeoWhatsAppUrl(
      `Olá ${GEO_BRAND.name}! Vim pelo site oficial e quero solicitar um orçamento de segurança para evento.`
    ),
    external: true,
  },
] as const;

export function RotatingAnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = ANNOUNCEMENTS[index];

  function renderIcon(kind: (typeof ANNOUNCEMENTS)[number]["icon"]) {
    if (kind === "award") return <AwardMedalSvg className="h-3.5 w-3.5 shrink-0 text-[#f7c61e]" />;
    if (kind === "brigade") return <BrigadeFlameSvg className="h-3.5 w-3.5 shrink-0 text-[#f7c61e]" />;
    if (kind === "whatsapp") return <WhatsAppSvg className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />;
    return <GeoShieldSvg className="h-4 w-3.5 shrink-0" />;
  }

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative z-50 border-b border-white/[0.08] bg-[#0c0c10]"
    >
      <div className="mx-auto flex min-h-[38px] max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
        <button
          type="button"
          onClick={() =>
            setIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length)
          }
          aria-label="Anúncio anterior"
          className="hidden h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#71717a] transition hover:bg-white/10 hover:text-white sm:flex"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-center text-[11px] sm:text-xs"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#e4e4e7]">
                {renderIcon(current.icon)}
                <span>{current.text}</span>
              </span>
              <a
                href={current.href}
                target={current.external ? "_blank" : undefined}
                rel={current.external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-0.5 font-semibold text-[#f7c61e] underline-offset-4 transition hover:underline"
              >
                {current.cta}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length)}
          aria-label="Próximo anúncio"
          className="hidden h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#71717a] transition hover:bg-white/10 hover:text-white sm:flex"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
