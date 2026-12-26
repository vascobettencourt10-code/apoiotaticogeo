"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Instagram,
  MapPin,
  MessageCircle,
  Radio,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  buildGeoWhatsAppUrl,
  EVENT_DIVISIONS,
  EXECUTIVE_FAQ,
  GEO_BRAND,
  PROTOCOL_PHASES,
  REAL_OPERATIONS,
  REGIONAL_ZONES,
  type EventCategoryId,
} from "@/lib/brand";
import { GeoCommandAI } from "./GeoCommandAI";
import { GeoLogo } from "./GeoLogo";
import { LeadModal, type LeadModalPrefill } from "./LeadModal";
import { TacticalSimulator } from "./TacticalSimulator";

const HERO_LENSES = [
  {
    id: "squad",
    label: "Formação Tática",
    badge: "EQUIPE MASCULINA & FEMININA · 9 FINAIS DE SEMANA",
    caption: "Efetivo padronizado, entrosado e treinado para grandes públicos sem uso excessivo de força.",
    image: "/images/real/post04-equipe-9semanas.jpg",
    position: "object-[50%_24%]",
  },
  {
    id: "executive",
    label: "Social Executivo",
    badge: "VILLAGGIO CENTRO DE EVENTOS · PONTO ACÚSTICO",
    caption: "Presença elegante em terno escuro para casamentos, galas, formaturas e eventos corporativos.",
    image: "/images/real/post10-villaggio.jpg",
    position: "object-[50%_15%]",
  },
  {
    id: "brigade",
    label: "Brigada de Eventos",
    badge: "PRONTIDÃO PREVENTIVA & PRIMEIROS SOCORROS",
    caption: "Brigadistas uniformizados integrados à coordenação de segurança para resposta imediata.",
    image: "/images/real/post06-brigada.jpg",
    position: "object-[50%_18%]",
  },
  {
    id: "cftv",
    label: "Central CFTV",
    badge: "MONITORAMENTO EM TEMPO REAL · 50ª FESTA",
    caption: "Gestão estratégica com monitoramento por câmeras sincronizado às equipes de campo via rádio.",
    image: "/images/real/post13-festa50-show.jpg",
    position: "object-[50%_22%]",
  },
] as const;

export function GeoHomeExperience() {
  const [heroLens, setHeroLens] = useState<(typeof HERO_LENSES)[number]["id"]>("squad");
  const [simCategory, setSimCategory] = useState<EventCategoryId>("festival");
  const [simAudience, setSimAudience] = useState<number>(800);
  const [selectedCityId, setSelectedCityId] = useState<string>(REGIONAL_ZONES[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadPrefill, setLeadPrefill] = useState<LeadModalPrefill | undefined>(undefined);

  const activeLens = HERO_LENSES.find((l) => l.id === heroLens) ?? HERO_LENSES[0];
  const activeZone = REGIONAL_ZONES.find((z) => z.id === selectedCityId) ?? REGIONAL_ZONES[0];

  function openLeadModal(prefill?: LeadModalPrefill) {
    setLeadPrefill(prefill);
    setLeadModalOpen(true);
  }

  function jumpToSimulatorWith(category: EventCategoryId, defaultAudience: number) {
    setSimCategory(category);
    setSimAudience(defaultAudience);
    document.getElementById("simulador")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="relative min-h-screen bg-[#050507] text-[#f5f5f7] pb-20 md:pb-0">
      {/* Subtle Ambient Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_at_top,rgba(247,198,30,0.13),transparent_65%)]"
      />

      {/* Apple Frosted Floating Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050507]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0">
            <GeoLogo size="sm" showLockup showSubline={false} />
          </Link>

          <nav aria-label="Navegação principal" className="hidden items-center gap-6 md:flex">
            {[
              { href: "#ia-command", label: "GEO IA" },
              { href: "#simulador", label: "Simulador" },
              { href: "#divisoes", label: "Especialidades" },
              { href: "#operacoes", label: "Operações Reais" },
              { href: "#cobertura", label: "Grande Vitória" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium tracking-wide text-[#a1a1b0] transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/bio"
              className="btn-apple-glass hidden rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-wide sm:inline-flex"
            >
              /bio
            </Link>
            <button
              type="button"
              onClick={() =>
                openLeadModal({
                  source: "hero_cta",
                  title: "Solicitar Efetivo · Apoio Tático GEO",
                })
              }
              className="btn-geo-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <span>Solicitar Efetivo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-tactical-grid pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-4xl text-center"
            >
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7c61e]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Empresa Registrada · {GEO_BRAND.meaning}</span>
                <span className="hidden text-white/40 sm:inline">•</span>
                <span className="font-crest hidden tracking-[0.22em] text-white sm:inline">
                  {GEO_BRAND.motto}
                </span>
              </div>

              <h1 className="font-display mt-6 text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[68px]">
                Competência organizacional.{" "}
                <span className="text-gold-gradient">Ordem absoluta</span> no seu evento.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#a1a1b0] sm:text-xl">
                Segurança estratégica desarmada e brigada <strong className="text-white">100% exclusivas para eventos</strong> na Grande Vitória e Espírito Santo — menor uso de força, postura executiva e controle total do público.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#ia-command"
                  className="btn-geo-gold inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-7 text-sm font-bold sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" />
                  Planejar com GEO Command IA
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href={buildGeoWhatsAppUrl(
                    `Olá ${GEO_BRAND.name}! Vim pelo aplicativo oficial e quero um orçamento de segurança para evento.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-apple-glass inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-7 text-sm font-semibold sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-[#f7c61e]" />
                  WhatsApp {GEO_BRAND.whatsappDisplay}
                </a>
              </div>
            </motion.div>

            {/* Real-Photo Apple Keynote Stage */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 sm:mt-16"
            >
              <div className="apple-glass-gold overflow-hidden rounded-[32px] p-2 sm:p-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[24px] bg-black sm:aspect-[16/8.6]">
                  <img
                    src={activeLens.image}
                    alt={`${GEO_BRAND.name} — ${activeLens.label}`}
                    className={`h-full w-full object-cover transition-all duration-500 ${activeLens.position}`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/25 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/65 via-transparent to-transparent" />

                  {/* Top Left Live Real Verification Badge */}
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 backdrop-blur-xl sm:left-6 sm:top-6">
                    <img
                      src="/images/geo-shield.png"
                      alt="GEO"
                      className="h-5 w-5 object-contain"
                    />
                    <span className="font-mono-spec text-[10px] font-semibold uppercase tracking-[0.16em] text-white sm:text-[11px]">
                      Registro Real · {GEO_BRAND.instagramHandle}
                    </span>
                  </div>

                  {/* Bottom Left Overlay Info */}
                  <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-4 sm:inset-x-6 sm:bottom-6 md:flex-row md:items-end">
                    <div className="max-w-xl">
                      <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f7c61e] sm:text-[11px]">
                        {activeLens.badge}
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-white sm:text-base">
                        {activeLens.caption}
                      </p>
                    </div>

                    {/* Interactive Lens Selector */}
                    <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-black/70 p-1.5 backdrop-blur-xl">
                      {HERO_LENSES.map((lens) => (
                        <button
                          key={lens.id}
                          type="button"
                          onClick={() => setHeroLens(lens.id)}
                          className={`cursor-pointer rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                            heroLens === lens.id
                              ? "bg-[#f7c61e] text-[#09090b]"
                              : "text-[#c4c4d0] hover:text-white"
                          }`}
                        >
                          {lens.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Authentic Verified Track Record Strip */}
              <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  {
                    metric: "8 Dias",
                    label: "Voto de Congratulação",
                    sub: "Câmara Municipal · 50ª Festa",
                  },
                  {
                    metric: "72 Horas",
                    label: "Plantão Contínuo",
                    sub: "Super Open de Parapente",
                  },
                  {
                    metric: "9 Semanas",
                    label: "Operação Consecutiva",
                    sub: "Efetivo padronizado em campo",
                  },
                  {
                    metric: "100%",
                    label: "Exclusiva em Eventos",
                    sub: "Empresa Registrada · ADSUMUS",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="apple-card rounded-2xl p-4 sm:p-5"
                  >
                    <p className="font-mono-spec text-2xl font-bold text-[#f7c61e] sm:text-3xl">
                      {stat.metric}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-white sm:text-sm">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9898a6]">{stat.sub}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* REAL AI SUITE */}
        <GeoCommandAI onOpenLeadModal={openLeadModal} />

        {/* INTERACTIVE TACTICAL SIMULATOR */}
        <TacticalSimulator
          selectedCategory={simCategory}
          onCategoryChange={setSimCategory}
          audience={simAudience}
          onAudienceChange={setSimAudience}
          onOpenLeadModal={openLeadModal}
        />

        {/* OPERATIONAL DIVISIONS BENTO GRID */}
        <section id="divisoes" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="font-mono-spec text-xs uppercase tracking-[0.22em] text-[#f7c61e]">
                Especialidades Operacionais
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Cada evento exige uma{" "}
                <span className="text-titanium-gradient">arquitetura própria.</span>
              </h2>
              <p className="mt-3 text-base text-[#9898a6] sm:text-lg">
                Do terno executivo com ponto acústico à linha de frente de festivais, brigada e monitoramento CFTV — tudo documentado em operações reais.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {EVENT_DIVISIONS.map((div) => (
                <article
                  key={div.id}
                  className="apple-card apple-card-hover group flex flex-col overflow-hidden rounded-[28px]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                    <img
                      src={div.image}
                      alt={div.title}
                      className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${
                        div.imagePosition ?? "object-center"
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090a0e] via-transparent to-black/25" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="font-mono-spec rounded-full border border-[#f7c61e]/40 bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f7c61e] backdrop-blur-md">
                        {div.code}
                      </span>
                      <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                        {div.idealFor}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono-spec text-[11px] uppercase tracking-[0.16em] text-[#f7c61e]">
                      {div.dressCode}
                    </p>
                    <h3 className="font-display mt-2 text-2xl font-semibold text-white">
                      {div.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#a1a1b0]">
                      {div.description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#d4d4df]">
                      {div.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f7c61e]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => jumpToSimulatorWith(div.simulatorType, div.defaultAudience)}
                        className="btn-geo-gold inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                      >
                        Simular esta Divisão
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openLeadModal({
                            source: "division_card",
                            eventCategory: div.simulatorType,
                            audience: div.defaultAudience,
                            dressCode: div.dressCode,
                            title: `Orçamento · ${div.title}`,
                          })
                        }
                        className="btn-apple-glass inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                      >
                        Pedir Proposta
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* REAL OPERATIONS PORTFOLIO & OFFICIAL HONOR */}
        <section id="operacoes" className="relative border-y border-white/[0.07] bg-white/[0.015] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7c61e]">
                  <Award className="h-3.5 w-3.5" />
                  Acervo Real · {GEO_BRAND.instagramHandle}
                </div>
                <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  Autoridade provada{" "}
                  <span className="text-gold-gradient">em campo.</span>
                </h2>
                <p className="mt-3 text-base text-[#9898a6] sm:text-lg">
                  Cada foto e marco abaixo pertence às operações reais da <strong className="text-white">{GEO_BRAND.name}</strong>, incluindo honraria oficial recebida em Câmara Municipal.
                </p>
              </div>

              <a
                href={GEO_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-apple-glass inline-flex shrink-0 items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-semibold md:self-auto"
              >
                <Instagram className="h-4 w-4 text-[#f7c61e]" />
                Ver perfil oficial {GEO_BRAND.instagramHandle}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {REAL_OPERATIONS.map((op) => (
                <a
                  key={op.id}
                  href={op.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-card apple-card-hover group flex flex-col overflow-hidden rounded-[26px]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                    <img
                      src={op.image}
                      alt={op.title}
                      className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
                        op.imagePosition ?? "object-center"
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-black/25" />
                    <span className="font-mono-spec absolute left-3.5 top-3.5 rounded-full border border-[#f7c61e]/40 bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f7c61e] backdrop-blur-md">
                      {op.badge}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#9898a6]">
                      <span>{op.location}</span>
                      <span className="font-mono-spec text-[#f7c61e]">{op.duration}</span>
                    </div>
                    <h3 className="font-display mt-2 text-lg font-semibold text-white group-hover:text-[#fde073] transition">
                      {op.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#a1a1b0]">
                      {op.summary}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#f7c61e]">
                      Ver registro no Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* PROTOCOLO ADSUMUS EM 4 FASES */}
        <section className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="font-mono-spec text-xs uppercase tracking-[0.22em] text-[#f7c61e]">
                Metodologia · {GEO_BRAND.motto}
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Protocolo operacional{" "}
                <span className="text-titanium-gradient">em 4 etapas.</span>
              </h2>
              <p className="mt-3 text-base text-[#9898a6] sm:text-lg">
                &ldquo;{GEO_BRAND.manifesto}&rdquo;
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {PROTOCOL_PHASES.map((phase) => (
                <div
                  key={phase.step}
                  className="apple-card flex flex-col justify-between rounded-[26px] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-spec text-2xl font-bold text-[#f7c61e]">
                        {phase.step}
                      </span>
                      <span className="font-mono-spec text-[10px] uppercase tracking-[0.14em] text-[#9898a6]">
                        {phase.duration}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-semibold text-white">
                      {phase.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#a1a1b0]">
                      {phase.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-3">
                    <p className="font-mono-spec text-[10px] uppercase tracking-[0.14em] text-[#f7c61e]">
                      Entrega: {phase.deliverable}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REGIONAL COVERAGE — GRANDE VITÓRIA & ES */}
        <section id="cobertura" className="relative py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="apple-glass overflow-hidden rounded-[32px] p-6 sm:p-9">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f7c61e]">
                    <MapPin className="h-3.5 w-3.5" />
                    Cobertura Espírito Santo
                  </div>
                  <h2 className="font-display mt-4 text-3xl font-semibold text-white sm:text-4xl">
                    Presença estratégica na Grande Vitória & ES.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#9898a6]">
                    Selecione a cidade do seu evento para ver regiões atendidas e prontidão da equipe GEO.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {REGIONAL_ZONES.map((zone) => (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedCityId(zone.id)}
                        className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          selectedCityId === zone.id
                            ? "border-[#f7c61e] bg-[#f7c61e] text-[#09090b]"
                            : "border-white/12 bg-white/[0.03] text-[#c4c4d0] hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {zone.city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex h-full flex-col justify-between rounded-[26px] border border-[#f7c61e]/25 bg-black/55 p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-2xl font-semibold text-white">
                          {activeZone.city} · ES
                        </h3>
                        <span className="font-mono-spec rounded-full border border-[#f7c61e]/35 bg-[#f7c61e]/15 px-3 py-1 text-[10px] font-semibold uppercase text-[#f7c61e]">
                          {activeZone.readiness}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#c4c4d0]">
                        {activeZone.typicalEvents}
                      </p>

                      <div className="mt-5">
                        <p className="font-mono-spec text-[10px] uppercase tracking-[0.18em] text-[#9898a6]">
                          Principais polos atendidos
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {activeZone.focusAreas.map((area) => (
                            <span
                              key={area}
                              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2 text-xs text-[#a1a1b0]">
                        <Radio className="h-4 w-4 text-[#f7c61e]" />
                        <span>{activeZone.deploymentWindow}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openLeadModal({
                            source: "hero_cta",
                            city: activeZone.city,
                            title: `Evento em ${activeZone.city} — ES`,
                          })
                        }
                        className="btn-geo-gold inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        Cotar em {activeZone.city}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXECUTIVE FAQ */}
        <section className="relative py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center">
              <p className="font-mono-spec text-xs uppercase tracking-[0.22em] text-[#f7c61e]">
                Dúvidas Frequentes
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Perguntas de produtoras e contratantes.
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {EXECUTIVE_FAQ.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="apple-card overflow-hidden rounded-2xl transition"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span className="text-sm font-semibold text-white sm:text-base">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#f7c61e] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/8 px-5 py-4 text-sm leading-relaxed text-[#a1a1b0] sm:px-6">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL EXECUTIVE CONVERSION CTA */}
        <section className="relative py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="apple-glass-gold relative overflow-hidden rounded-[36px] p-8 text-center sm:p-14">
              <img
                src="/images/geo-shield.png"
                alt="Brasão Apoio Tático GEO"
                className="mx-auto h-20 w-20 object-contain drop-shadow-[0_10px_28px_rgba(247,198,30,0.4)]"
              />
              <p className="font-crest mt-4 text-xs tracking-[0.34em] text-[#f7c61e]">
                {GEO_BRAND.motto} · {GEO_BRAND.mottoTranslation.toUpperCase()}
              </p>
              <h2 className="font-display mx-auto mt-3 max-w-2xl text-3xl font-semibold text-white sm:text-5xl">
                Pronto para blindar o seu próximo evento?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-[#c4c4d0] sm:text-base">
                Fale direto com o Comando Operacional da <strong className="text-white">{GEO_BRAND.name}</strong> ou acesse nossa página rápida <code className="font-mono-spec text-[#f7c61e]">/bio</code> para salvar nosso contato.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={buildGeoWhatsAppUrl(
                    `Olá ${GEO_BRAND.name}! Gostaria de solicitar uma proposta comercial para o meu evento.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-geo-gold inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-8 text-sm font-bold sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chamar no WhatsApp {GEO_BRAND.whatsappDisplay}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link
                  href="/bio"
                  className="btn-apple-glass inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-7 text-sm font-semibold sm:w-auto"
                >
                  <Shield className="h-4 w-4 text-[#f7c61e]" />
                  Abrir Cartão /bio
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ENTERPRISE FOOTER */}
      <footer className="border-t border-white/10 bg-[#040406] py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <GeoLogo size="sm" showLockup showSubline />
            <p className="font-mono-spec mt-1 text-[11px] text-[#7c7c8c]">
              {GEO_BRAND.cnpjMasked} · {GEO_BRAND.region}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#a1a1b0]">
            <Link href="/bio" className="transition hover:text-[#f7c61e]">
              Página /bio
            </Link>
            <a
              href={GEO_BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-[#f7c61e]"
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

      {/* STICKY MOBILE CONVERSION BAR */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#07070b]/90 px-4 py-3 backdrop-blur-2xl md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <a
            href="#ia-command"
            className="btn-apple-glass flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#f7c61e]" />
            GEO IA
          </a>
          <a
            href={buildGeoWhatsAppUrl(
              `Olá ${GEO_BRAND.name}! Vim pelo aplicativo e quero cotar segurança para evento.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-geo-gold flex min-h-[44px] flex-[1.5] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold"
          >
            <Users className="h-3.5 w-3.5" />
            Orçamento WhatsApp
          </a>
        </div>
      </div>

      {/* LEAD CAPTURE MODAL */}
      <LeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        prefill={leadPrefill}
      />
    </div>
  );
}
