"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  Instagram,
  MessageCircle,
} from "lucide-react";
import {
  buildGeoWhatsAppUrl,
  EXECUTIVE_FAQ,
  GEO_BRAND,
  REAL_OPERATIONS,
  type EventCategoryId,
} from "@/lib/brand";
import { GeoLogo } from "./GeoLogo";
import { LeadModal, type LeadModalPrefill } from "./LeadModal";
import { PrecisionPlanner, type PlannerMode } from "./PrecisionPlanner";

const HERO_VIEWS = [
  {
    id: "squad",
    label: "Formação Tática",
    meta: "9 Finais de Semana · Equipe Masculina & Feminina",
    image: "/images/real/post04-equipe-9semanas.jpg",
    pos: "object-[50%_24%]",
  },
  {
    id: "executive",
    label: "Social Executivo",
    meta: "Villaggio Centro de Eventos · Terno & Ponto Acústico",
    image: "/images/real/post10-villaggio.jpg",
    pos: "object-[50%_15%]",
  },
  {
    id: "brigade",
    label: "Brigada",
    meta: "Brigada de Eventos · Prevenção & Prontidão",
    image: "/images/real/post06-brigada.jpg",
    pos: "object-[50%_18%]",
  },
  {
    id: "cftv",
    label: "Central CFTV",
    meta: "50ª Festa · Monitoramento em Tempo Real",
    image: "/images/real/post13-festa50-show.jpg",
    pos: "object-[50%_22%]",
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
  const [heroView, setHeroView] = useState<(typeof HERO_VIEWS)[number]["id"]>("squad");
  const [plannerMode, setPlannerMode] = useState<PlannerMode>("simulator");
  const [simCategory, setSimCategory] = useState<EventCategoryId>("festival");
  const [simAudience, setSimAudience] = useState<number>(800);
  const [opFilter, setOpFilter] = useState<OpFilter>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadPrefill, setLeadPrefill] = useState<LeadModalPrefill | undefined>(undefined);

  const activeHero = HERO_VIEWS.find((v) => v.id === heroView) ?? HERO_VIEWS[0];
  const visibleOps =
    opFilter === "all"
      ? FILTERED_OPS
      : FILTERED_OPS.filter((item) => item.group === opFilter);

  function openLeadModal(prefill?: LeadModalPrefill) {
    setLeadPrefill(prefill);
    setLeadModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-black text-[#f5f5f7] pb-20 md:pb-0">
      {/* Minimalist Precision Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0">
            <GeoLogo size="sm" showLockup />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
            <a href="#planejar" className="text-xs text-[#a1a1aa] transition hover:text-white">
              Planejar &amp; IA
            </a>
            <a href="#operacoes" className="text-xs text-[#a1a1aa] transition hover:text-white">
              Operações Reais
            </a>
            <a href="#duvidas" className="text-xs text-[#a1a1aa] transition hover:text-white">
              Dúvidas
            </a>
            <Link href="/bio" className="text-xs text-[#a1a1aa] transition hover:text-white">
              /bio
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/bio"
              className="btn-secondary inline-flex rounded-lg px-3 py-1.5 text-xs font-medium md:hidden"
            >
              /bio
            </Link>
            <button
              type="button"
              onClick={() => openLeadModal({ source: "hero_cta", title: "Solicitar Efetivo" })}
              className="btn-primary inline-flex cursor-pointer items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              Orçamento
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* CHAPTER 1: EDITORIAL PRECISION HERO */}
        <section className="py-12 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#a1a1aa]">
                Empresa Registrada · {GEO_BRAND.meaning} · {GEO_BRAND.motto}
              </p>

              <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
                Ordem sem excesso.{" "}
                <span className="text-[#a1a1aa]">Presença para o seu evento.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#a1a1aa] sm:text-lg">
                Segurança estratégica desarmada e brigada 100% exclusivas para eventos na Grande Vitória e Espírito Santo — menor uso de força e controle real de público.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#planejar"
                  className="btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
                >
                  Calcular Efetivo &amp; IA
                </a>
                <a
                  href={buildGeoWhatsAppUrl(
                    `Olá ${GEO_BRAND.name}! Quero um orçamento de segurança para evento.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium"
                >
                  <MessageCircle className="h-4 w-4 text-[#f7c61e]" />
                  WhatsApp {GEO_BRAND.whatsappDisplay}
                </a>
              </div>
            </div>

            {/* Clean Real Photography Frame — Zero badges over faces */}
            <div className="mt-10 sm:mt-14">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-black sm:aspect-[16/8.5]">
                  <img
                    src={activeHero.image}
                    alt={`${GEO_BRAND.name} — ${activeHero.label}`}
                    className={`h-full w-full object-cover transition-opacity duration-300 ${activeHero.pos}`}
                  />
                </div>

                {/* Clean Control Bar BELOW the photo */}
                <div className="flex flex-col justify-between gap-3 border-t border-white/[0.08] px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
                  <p className="font-mono-spec text-[11px] text-[#a1a1aa]">
                    {activeHero.meta}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_VIEWS.map((view) => (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => setHeroView(view.id)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          heroView === view.id
                            ? "bg-white text-black"
                            : "text-[#a1a1aa] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {view.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Architectural Hairline Proof Strip */}
              <div className="mt-8 grid grid-cols-2 gap-y-6 border-y border-white/[0.08] py-6 sm:grid-cols-4 sm:divide-x sm:divide-white/[0.08]">
                {[
                  { value: "8 Dias", label: "Voto de Congratulação · Câmara" },
                  { value: "72 Horas", label: "Plantão contínuo · Super Open" },
                  { value: "9 Semanas", label: "Operação consecutiva em campo" },
                  { value: "100%", label: "Foco exclusivo em eventos" },
                ].map((stat, idx) => (
                  <div key={stat.label} className={idx > 0 ? "sm:pl-6" : ""}>
                    <p className="font-mono-spec text-2xl font-semibold text-white">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-[#71717a]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 2: UNIFIED PRECISION PLANNER & AI */}
        <PrecisionPlanner
          mode={plannerMode}
          onModeChange={setPlannerMode}
          selectedCategory={simCategory}
          onCategoryChange={setSimCategory}
          audience={simAudience}
          onAudienceChange={setSimAudience}
          onOpenLeadModal={openLeadModal}
        />

        {/* CHAPTER 3: REAL OPERATIONS GALLERY (UNCLUTTERED) */}
        <section id="operacoes" className="border-t border-white/[0.08] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#71717a]">
                  Acervo Real · {GEO_BRAND.instagramHandle}
                </p>
                <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-4xl">
                  Operações comprovadas em campo.
                </h2>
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
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      opFilter === tab.id
                        ? "border-white bg-white text-black"
                        : "border-white/10 text-[#a1a1aa] hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOps.map((op) => (
                <a
                  key={op.id}
                  href={op.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b0b0d] transition hover:border-white/25"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-black">
                    <img
                      src={op.image}
                      alt={op.title}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
                        op.imagePosition ?? "object-center"
                      }`}
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 font-mono-spec text-[11px] text-[#71717a]">
                      <span className="truncate">{op.location}</span>
                      <span className="shrink-0 text-[#f7c61e]">{op.duration}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-white">
                      {op.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
                      {op.summary}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 4: COVERAGE, FAQ & DIRECT CONTACT */}
        <section id="duvidas" className="border-t border-white/[0.08] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-12">
              {/* Left: Coverage + Direct CTA */}
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#71717a]">
                    Atuação · Espírito Santo
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
                    Grande Vitória e todo o estado.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
                    {GEO_BRAND.cities.join(" · ")}. Escala completa com agentes masculinos, femininas, coordenação via rádio e Brigada de Eventos.
                  </p>
                </div>

                <div className="surface-panel rounded-2xl p-5">
                  <p className="font-mono-spec text-[11px] uppercase tracking-[0.14em] text-[#f7c61e]">
                    Comando Comercial · {GEO_BRAND.motto}
                  </p>
                  <p className="mt-2 text-sm text-[#d4d4d8]">
                    &ldquo;{GEO_BRAND.manifesto}&rdquo;
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <a
                      href={buildGeoWhatsAppUrl(
                        `Olá ${GEO_BRAND.name}! Gostaria de solicitar uma proposta para meu evento.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp {GEO_BRAND.whatsappDisplay}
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

              {/* Right: Clean Hairline FAQ */}
              <div className="lg:col-span-7">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#71717a]">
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

      {/* Clean Architectural Footer */}
      <footer className="border-t border-white/[0.08] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/geo-shield.png"
              alt="GEO"
              className="h-7 w-7 object-contain"
            />
            <div className="text-xs text-[#71717a]">
              <span className="font-medium text-white">{GEO_BRAND.name}</span> ·{" "}
              {GEO_BRAND.cnpjMasked}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#a1a1aa]">
            <Link href="/bio" className="transition hover:text-white">
              /bio
            </Link>
            <a
              href={GEO_BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-white"
            >
              <Instagram className="h-3.5 w-3.5" />
              {GEO_BRAND.instagramHandle}
            </a>
            <a
              href={buildGeoWhatsAppUrl(`Olá ${GEO_BRAND.name}!`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-spec text-white transition hover:text-[#f7c61e]"
            >
              {GEO_BRAND.whatsappDisplay}
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/95 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <a
            href="#planejar"
            className="btn-secondary flex h-11 flex-1 items-center justify-center rounded-xl text-xs font-medium"
          >
            Simulador &amp; IA
          </a>
          <a
            href={buildGeoWhatsAppUrl(
              `Olá ${GEO_BRAND.name}! Vim pelo aplicativo e quero cotar segurança para evento.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex h-11 flex-[1.3] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>

      <LeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        prefill={leadPrefill}
      />
    </div>
  );
}
