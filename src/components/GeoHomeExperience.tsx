"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, X } from "lucide-react";
import {
  buildGeoWhatsAppUrl,
  EXECUTIVE_FAQ,
  GEO_BRAND,
  REAL_OPERATIONS,
  type EventCategoryId,
  type RealOperationCase,
} from "@/lib/brand";
import {
  BrigadeFlameSvg,
  CameraEyeSvg,
  EventStageSvg,
  GeoShieldSvg,
  InstagramSvg,
  TuxedoSvg,
  WhatsAppSvg,
} from "./BrandSvgs";
import { GeoLogo } from "./GeoLogo";
import { LeadModal, type LeadModalPrefill } from "./LeadModal";
import { PrecisionPlanner, type PlannerMode } from "./PrecisionPlanner";
import { RotatingAnnouncementBar } from "./RotatingAnnouncementBar";

const INTERACTIVE_SHOWCASE = [
  {
    id: "shows",
    label: "Shows & Arenas",
    shortDesc: "Equipe masculina e feminina em linha de frente",
    meta: "9 Finais de Semana · Equipe Padronizada em Campo",
    image: "/images/real/post04-equipe-9semanas.jpg",
    pos: "object-[50%_24%]",
    icon: EventStageSvg,
    category: "festival" as EventCategoryId,
    defaultAudience: 1500,
  },
  {
    id: "social",
    label: "Social Executivo",
    shortDesc: "Terno sob medida e ponto acústico discreto",
    meta: "Villaggio Centro de Eventos · Postura Executiva",
    image: "/images/real/post10-villaggio.jpg",
    pos: "object-[50%_15%]",
    icon: TuxedoSvg,
    category: "wedding" as EventCategoryId,
    defaultAudience: 350,
  },
  {
    id: "brigada",
    label: "Brigada de Eventos",
    shortDesc: "Prevenção, pronto atendimento e evacuação",
    meta: "Brigadistas Uniformizados · Prontidão Integrada",
    image: "/images/real/post06-brigada.jpg",
    pos: "object-[50%_18%]",
    icon: BrigadeFlameSvg,
    category: "corporate" as EventCategoryId,
    defaultAudience: 600,
  },
  {
    id: "central",
    label: "Central CFTV",
    shortDesc: "Monitoramento por câmeras e rádio digital",
    meta: "50ª Festa · Monitoramento em Tempo Real",
    image: "/images/real/post13-festa50-show.jpg",
    pos: "object-[50%_22%]",
    icon: CameraEyeSvg,
    category: "fair" as EventCategoryId,
    defaultAudience: 1000,
  },
] as const;

type OpFilter = "all" | "large" | "social" | "endurance";

const FILTERED_OPS = REAL_OPERATIONS.map((op) => ({
  ...op,
  group:
    op.id === "villaggio-social"
      ? ("social" as const)
      : op.id === "super-open-parapente" || op.id === "nove-finais-semana"
        ? ("endurance" as const)
        : ("large" as const),
}));

export function GeoHomeExperience() {
  const [activeShowcaseId, setActiveShowcaseId] =
    useState<(typeof INTERACTIVE_SHOWCASE)[number]["id"]>("shows");
  const [plannerMode, setPlannerMode] = useState<PlannerMode>("simulator");
  const [simCategory, setSimCategory] = useState<EventCategoryId>("festival");
  const [simAudience, setSimAudience] = useState<number>(800);
  const [opFilter, setOpFilter] = useState<OpFilter>("all");
  const [lightboxOp, setLightboxOp] = useState<RealOperationCase | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadPrefill, setLeadPrefill] = useState<LeadModalPrefill | undefined>(undefined);

  const activeShowcase =
    INTERACTIVE_SHOWCASE.find((s) => s.id === activeShowcaseId) ?? INTERACTIVE_SHOWCASE[0];
  const visibleOps =
    opFilter === "all"
      ? FILTERED_OPS
      : FILTERED_OPS.filter((item) => item.group === opFilter);

  function openLeadModal(prefill?: LeadModalPrefill) {
    setLeadPrefill(prefill);
    setLeadModalOpen(true);
  }

  function simulateFromShowcase(cat: EventCategoryId, aud: number) {
    setSimCategory(cat);
    setSimAudience(aud);
    setPlannerMode("simulator");
    document.getElementById("simular")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-black text-[#f5f5f7] pb-20 md:pb-0">
      {/* ROTATING TOP ANNOUNCEMENT BAR */}
      <RotatingAnnouncementBar />

      {/* CLEAN STICKY NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0">
            <GeoLogo size="sm" showLockup />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
            <a
              href="#simular"
              onClick={() => setPlannerMode("simulator")}
              className="text-xs font-medium text-[#a1a1aa] transition hover:text-white"
            >
              Montar Equipe
            </a>
            <a
              href="#simular"
              onClick={() => setPlannerMode("advisor")}
              className="text-xs font-medium text-[#a1a1aa] transition hover:text-white"
            >
              Assistente IA
            </a>
            <a href="#operacoes" className="text-xs font-medium text-[#a1a1aa] transition hover:text-white">
              Operações Reais
            </a>
            <Link href="/bio" className="text-xs font-medium text-[#a1a1aa] transition hover:text-white">
              /bio
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/bio"
              className="btn-secondary inline-flex rounded-xl px-3 py-1.5 text-xs font-medium md:hidden"
            >
              /bio
            </Link>
            <a
              href={buildGeoWhatsAppUrl(
                `Olá ${GEO_BRAND.name}! Vim pelo site oficial e quero solicitar um orçamento para meu evento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
            >
              <WhatsAppSvg className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION — INTUITIVE & INTERACTIVE */}
        <section className="py-10 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f7c61e]">
                  Segurança 100% Exclusiva para Eventos · {GEO_BRAND.motto}
                </p>

                <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.06] text-white sm:text-5xl lg:text-[54px]">
                  Seu evento seguro, organizado e sem tumulto.
                </h1>

                <p className="mt-4 text-base leading-relaxed text-[#a1a1aa] sm:text-lg">
                  Empresa registrada em Gestão de Estratégia Operacional Desarmada e Brigada na Grande Vitória e Espírito Santo — menor uso de força e controle real do público.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#simular"
                    onClick={() => setPlannerMode("simulator")}
                    className="btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold"
                  >
                    Montar minha Equipe
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={buildGeoWhatsAppUrl(
                      `Olá ${GEO_BRAND.name}! Quero falar com o comando operacional sobre segurança para meu evento.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
                  >
                    <WhatsAppSvg className="h-4 w-4 text-[#25D366]" />
                    Falar no WhatsApp
                  </a>
                </div>

                {/* Compact Trust Numbers */}
                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
                  <div>
                    <p className="font-mono-spec text-xl font-bold text-white sm:text-2xl">8 Dias</p>
                    <p className="mt-0.5 text-[11px] text-[#a1a1aa]">Honraria Câmara</p>
                  </div>
                  <div>
                    <p className="font-mono-spec text-xl font-bold text-white sm:text-2xl">72h</p>
                    <p className="mt-0.5 text-[11px] text-[#a1a1aa]">Plantão contínuo</p>
                  </div>
                  <div>
                    <p className="font-mono-spec text-xl font-bold text-[#f7c61e] sm:text-2xl">100%</p>
                    <p className="mt-0.5 text-[11px] text-[#a1a1aa]">Foco em eventos</p>
                  </div>
                </div>
              </div>

              {/* Right Interactive Real Photo Stage */}
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#0b0b0d]">
                  <div className="aspect-[16/11] w-full overflow-hidden bg-black">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeShowcase.id}
                        src={activeShowcase.image}
                        alt={`${GEO_BRAND.name} — ${activeShowcase.label}`}
                        initial={{ opacity: 0.35, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: 0.28 }}
                        className={`h-full w-full object-cover ${activeShowcase.pos}`}
                      />
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-3.5">
                    <p className="text-xs text-[#d4d4d8]">{activeShowcase.meta}</p>
                    <button
                      type="button"
                      onClick={() =>
                        simulateFromShowcase(
                          activeShowcase.category,
                          activeShowcase.defaultAudience
                        )
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-[#f7c61e] hover:underline"
                    >
                      Simular
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 4-Specialty Quick Selector Cards */}
            <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {INTERACTIVE_SHOWCASE.map((item) => {
                const Icon = item.icon;
                const active = activeShowcaseId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveShowcaseId(item.id)}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#f7c61e] bg-[#141418]"
                        : "border-white/[0.09] bg-[#0b0b0d] hover:border-white/25"
                    }`}
                  >
                    <div
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? "bg-[#f7c61e] text-[#09090b]"
                          : "bg-white/[0.06] text-[#f7c61e]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">{item.label}</p>
                    <p className="mt-1 text-xs leading-snug text-[#a1a1aa]">{item.shortDesc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTERACTIVE PLANNER & AI */}
        <PrecisionPlanner
          mode={plannerMode}
          onModeChange={setPlannerMode}
          selectedCategory={simCategory}
          onCategoryChange={setSimCategory}
          audience={simAudience}
          onAudienceChange={setSimAudience}
          onOpenLeadModal={openLeadModal}
        />

        {/* INTERACTIVE REAL OPERATIONS GALLERY WITH LIGHTBOX */}
        <section id="operacoes" className="border-t border-white/[0.08] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f7c61e]">
                  Fotos Reais · {GEO_BRAND.instagramHandle}
                </p>
                <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-4xl">
                  Quem contrata vê o resultado.
                </h2>
                <p className="mt-1.5 text-sm text-[#a1a1aa]">
                  Toque em qualquer operação para ampliar os detalhes reais.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "Todas" },
                    { id: "large", label: "Grandes Eventos" },
                    { id: "social", label: "Social Executivo" },
                    { id: "endurance", label: "Longa Duração" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOpFilter(tab.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                      opFilter === tab.id
                        ? "border-[#f7c61e] bg-[#f7c61e] text-[#09090b]"
                        : "border-white/10 text-[#a1a1aa] hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOps.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setLightboxOp(op)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b0b0d] text-left transition hover:border-[#f7c61e]/50"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-black">
                    <img
                      src={op.image}
                      alt={op.title}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${
                        op.imagePosition ?? "object-center"
                      }`}
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-[#a1a1aa]">{op.location}</span>
                      <span className="shrink-0 font-semibold text-[#f7c61e]">{op.duration}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-white group-hover:text-[#fde073] transition">
                      {op.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#a1a1aa]">
                      {op.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* COVERAGE, FAQ & DIRECT CONTACT */}
        <section id="duvidas" className="border-t border-white/[0.08] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f7c61e]">
                    Atuação no Espírito Santo
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
                    Grande Vitória e todo o estado.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
                    {GEO_BRAND.cities.join(" · ")}. Equipe completa com agentes masculinos, femininas, rádio digital e Brigada de Eventos.
                  </p>
                </div>

                <div className="surface-panel rounded-2xl p-6">
                  <div className="flex items-center gap-3">
                    <GeoShieldSvg className="h-10 w-9 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-white">{GEO_BRAND.name}</p>
                      <p className="text-xs text-[#a1a1aa]">{GEO_BRAND.motto} · Atendimento rápido</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-[#d4d4d8]">
                    &ldquo;{GEO_BRAND.manifesto}&rdquo;
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <a
                      href={buildGeoWhatsAppUrl(
                        `Olá ${GEO_BRAND.name}! Gostaria de solicitar uma proposta para meu evento.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-xs font-bold"
                    >
                      <WhatsAppSvg className="h-4 w-4" />
                      Falar no WhatsApp
                    </a>
                    <Link
                      href="/bio"
                      className="btn-secondary inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-xs font-medium"
                    >
                      Abrir /bio
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#71717a]">
                  Perguntas Frequentes
                </p>
                <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {EXECUTIVE_FAQ.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
                        >
                          <span className="text-sm font-medium text-white">{item.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#71717a] transition-transform ${
                              isOpen ? "rotate-180 text-[#f7c61e]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-4 pr-6 text-sm leading-relaxed text-[#a1a1aa]">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* PURE SVG FOOTER */}
      <footer className="border-t border-white/[0.08] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <GeoShieldSvg className="h-8 w-7 shrink-0" />
            <div className="text-xs text-[#71717a]">
              <span className="font-semibold text-white">{GEO_BRAND.name}</span> ·{" "}
              {GEO_BRAND.cnpjMasked}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#a1a1aa]">
            <Link href="/bio" className="transition hover:text-white">
              Cartão /bio
            </Link>
            <a
              href={GEO_BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-white"
            >
              <InstagramSvg className="h-3.5 w-3.5" />
              {GEO_BRAND.instagramHandle}
            </a>
            <a
              href={buildGeoWhatsAppUrl(`Olá ${GEO_BRAND.name}!`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-white transition hover:text-[#f7c61e]"
            >
              <WhatsAppSvg className="h-3.5 w-3.5 text-[#25D366]" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY ACTION BAR */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/95 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <a
            href="#simular"
            className="btn-secondary flex h-11 flex-1 items-center justify-center rounded-xl text-xs font-semibold"
          >
            Montar Equipe
          </a>
          <a
            href={buildGeoWhatsAppUrl(
              `Olá ${GEO_BRAND.name}! Vim pelo aplicativo e quero orçamento de segurança para evento.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex h-11 flex-[1.3] items-center justify-center gap-1.5 rounded-xl text-xs font-bold"
          >
            <WhatsAppSvg className="h-4 w-4" />
            Falar no WhatsApp
          </a>
        </div>
      </div>

      {/* INTERACTIVE PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightboxOp && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxOp.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOp(null)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="surface-panel relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl"
            >
              <button
                type="button"
                onClick={() => setLightboxOp(null)}
                aria-label="Fechar foto"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="aspect-[16/10] w-full bg-black">
                <img
                  src={lightboxOp.image}
                  alt={lightboxOp.title}
                  className={`h-full w-full object-cover ${lightboxOp.imagePosition ?? "object-center"}`}
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#a1a1aa]">{lightboxOp.location}</span>
                  <span className="font-semibold text-[#f7c61e]">{lightboxOp.duration}</span>
                </div>
                <h3 className="font-display mt-2 text-xl font-semibold text-white">
                  {lightboxOp.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#d4d4d8]">
                  {lightboxOp.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href={buildGeoWhatsAppUrl(
                      `Olá ${GEO_BRAND.name}! Vi a operação "${lightboxOp.title}" no aplicativo e quero esse padrão no meu evento.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-xs font-bold"
                  >
                    <WhatsAppSvg className="h-4 w-4" />
                    Quero essa equipe no meu evento
                  </a>
                  <a
                    href={lightboxOp.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-xs font-medium"
                  >
                    <InstagramSvg className="h-3.5 w-3.5" />
                    Ver no Instagram
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        prefill={leadPrefill}
      />
    </div>
  );
}
