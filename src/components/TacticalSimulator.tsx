"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Flame,
  MessageCircle,
  Radio,
  Shield,
  Sliders,
  Sparkles,
  Users,
} from "lucide-react";
import { buildGeoWhatsAppUrl, GEO_BRAND, type EventCategoryId } from "@/lib/brand";
import {
  calculateTacticalEstimate,
  EVENT_CATEGORY_OPTIONS,
  formatWhatsAppBriefing,
} from "@/lib/tactical-estimator";
import type { LeadModalPrefill } from "./LeadModal";

interface TacticalSimulatorProps {
  selectedCategory: EventCategoryId;
  onCategoryChange: (cat: EventCategoryId) => void;
  audience: number;
  onAudienceChange: (val: number) => void;
  onOpenLeadModal: (prefill: LeadModalPrefill) => void;
}

const AUDIENCE_PRESETS = [150, 350, 800, 1500, 3500, 6000];
const DURATION_OPTIONS: (4 | 6 | 8 | 12 | 24)[] = [4, 6, 8, 12, 24];

export function TacticalSimulator({
  selectedCategory,
  onCategoryChange,
  audience,
  onAudienceChange,
  onOpenLeadModal,
}: TacticalSimulatorProps) {
  const [venueType, setVenueType] = useState<"indoor" | "outdoor" | "multi">("indoor");
  const [durationHours, setDurationHours] = useState<4 | 6 | 8 | 12 | 24>(8);
  const [hasOpenBar, setHasOpenBar] = useState(true);
  const [hasVipGuests, setHasVipGuests] = useState(true);
  const [includeBrigade, setIncludeBrigade] = useState(false);
  const [city, setCity] = useState<string>(GEO_BRAND.cities[0]);

  const estimate = useMemo(
    () =>
      calculateTacticalEstimate({
        category: selectedCategory,
        audience,
        venueType,
        durationHours,
        hasOpenBar,
        hasVipGuests,
        city,
      }),
    [selectedCategory, audience, venueType, durationHours, hasOpenBar, hasVipGuests, city]
  );

  const brigadeCount = includeBrigade ? Math.max(2, Math.ceil(audience / 500)) : 0;

  const whatsappDirectUrl = useMemo(() => {
    const base = formatWhatsAppBriefing(
      {
        category: selectedCategory,
        audience,
        venueType,
        durationHours,
        hasOpenBar,
        hasVipGuests,
        city,
      },
      estimate,
      includeBrigade
        ? { notes: `Incluir Brigada de Eventos sugerida (${brigadeCount} brigadistas).` }
        : undefined
    );
    return buildGeoWhatsAppUrl(base);
  }, [
    selectedCategory,
    audience,
    venueType,
    durationHours,
    hasOpenBar,
    hasVipGuests,
    city,
    estimate,
    includeBrigade,
    brigadeCount,
  ]);

  return (
    <section id="simulador" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7c61e]">
            <Sliders className="h-3.5 w-3.5" />
            Configurador Tático · Padrão Apple Enterprise
          </div>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Dimensione seu efetivo{" "}
            <span className="text-titanium-gradient">em tempo real.</span>
          </h2>
          <p className="mt-3 text-base text-[#9898a6] sm:text-lg">
            Calibre porte do público, formato do espaço, duração e Brigada de Eventos. O sistema calcula a escala exata de agentes masculinos, femininas e coordenação.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Controls */}
          <div className="apple-glass space-y-7 rounded-[30px] p-5 sm:p-7 lg:col-span-7">
            {/* 1. Category */}
            <div>
              <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#9898a6]">
                01 · Categoria do Evento
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {EVENT_CATEGORY_OPTIONS.map((opt) => {
                  const active = selectedCategory === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onCategoryChange(opt.id)}
                      className={`cursor-pointer rounded-2xl border px-3.5 py-3 text-left text-xs font-semibold transition sm:text-sm ${
                        active
                          ? "border-[#f7c61e] bg-[#f7c61e]/15 text-white shadow-[0_0_24px_-8px_rgba(247,198,30,0.45)]"
                          : "border-white/10 bg-white/[0.03] text-[#b4b4c4] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Audience Slider */}
            <div>
              <div className="flex items-end justify-between gap-2">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#9898a6]">
                  02 · Público Estimado
                </p>
                <p className="font-mono-spec text-2xl font-bold text-[#f7c61e]">
                  {audience.toLocaleString("pt-BR")}{" "}
                  <span className="text-xs font-medium text-[#9898a6]">pessoas</span>
                </p>
              </div>
              <input
                type="range"
                min={50}
                max={8000}
                step={50}
                value={audience}
                onChange={(e) => onAudienceChange(Number(e.target.value))}
                aria-label="Público estimado do evento"
                className="geo-slider mt-4"
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {AUDIENCE_PRESETS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onAudienceChange(val)}
                    className={`font-mono-spec cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition ${
                      audience === val
                        ? "border-[#f7c61e]/60 bg-[#f7c61e]/20 text-[#f7c61e]"
                        : "border-white/10 bg-white/[0.03] text-[#9898a6] hover:text-white"
                    }`}
                  >
                    {val.toLocaleString("pt-BR")}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Venue & Duration */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#9898a6]">
                  03 · Formato do Local
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2">
                  {[
                    { id: "indoor", label: "Espaço Fechado / Cerimonial" },
                    { id: "outdoor", label: "Área Aberta / Arena / Praia" },
                    { id: "multi", label: "Múltiplos Ambientes / Pavilhão" },
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVenueType(v.id as "indoor" | "outdoor" | "multi")}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                        venueType === v.id
                          ? "border-[#f7c61e]/70 bg-[#f7c61e]/12 text-white"
                          : "border-white/10 bg-white/[0.025] text-[#a1a1b0] hover:text-white"
                      }`}
                    >
                      <span>{v.label}</span>
                      {venueType === v.id && <Check className="h-3.5 w-3.5 text-[#f7c61e]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#9898a6]">
                  04 · Duração & Cidade
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {DURATION_OPTIONS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDurationHours(h)}
                      className={`font-mono-spec cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        durationHours === h
                          ? "border-[#f7c61e] bg-[#f7c61e] text-[#09090b]"
                          : "border-white/10 bg-white/[0.03] text-[#b4b4c4] hover:text-white"
                      }`}
                    >
                      {h === 24 ? "Multi-dias" : `${h}h`}
                    </button>
                  ))}
                </div>

                <label className="mt-3 block">
                  <span className="sr-only">Cidade do evento</span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#f7c61e]/60 focus:outline-none"
                  >
                    {GEO_BRAND.cities.map((c) => (
                      <option key={c} value={c} className="bg-[#0b0c10] text-white">
                        {c} — ES
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* 4. Operational Toggles */}
            <div>
              <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#9898a6]">
                05 · Camadas Adicionais
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {[
                  {
                    active: hasOpenBar,
                    toggle: () => setHasOpenBar((v) => !v),
                    label: "Open Bar / Alto Fluxo",
                    sub: "Prevenção reforçada",
                  },
                  {
                    active: hasVipGuests,
                    toggle: () => setHasVipGuests((v) => !v),
                    label: "Área VIP / Camarim",
                    sub: "Acesso nominal",
                  },
                  {
                    active: includeBrigade,
                    toggle: () => setIncludeBrigade((v) => !v),
                    label: "Brigada de Eventos",
                    sub: "Prontidão integrada",
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.toggle}
                    className={`cursor-pointer rounded-2xl border p-3 text-left transition ${
                      item.active
                        ? "border-[#f7c61e]/60 bg-[#f7c61e]/12"
                        : "border-white/10 bg-white/[0.025] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{item.label}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          item.active
                            ? "border-[#f7c61e] bg-[#f7c61e] text-[#09090b]"
                            : "border-white/25"
                        }`}
                      >
                        {item.active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#9898a6]">{item.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Tactical Blueprint */}
          <div className="apple-glass-gold rounded-[30px] p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#f7c61e]">
                  Protocolo {estimate.protocolCode}
                </p>
                <h3 className="font-display mt-0.5 text-xl font-semibold text-white">
                  Escala Recomendada
                </h3>
              </div>
              <span className="rounded-full border border-[#f7c61e]/35 bg-[#f7c61e]/15 px-3 py-1 text-[11px] font-semibold text-[#f7c61e]">
                {estimate.riskTier}
              </span>
            </div>

            <div className="mt-5 flex items-baseline justify-between">
              <div>
                <p className="font-mono-spec text-5xl font-bold tracking-tight text-white">
                  {estimate.totalAgents + brigadeCount}
                </p>
                <p className="mt-1 text-xs text-[#b4b4c4]">
                  profissionais dedicados · {estimate.ratioLabel}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#f7c61e]/30 bg-[#f7c61e]/10 text-[#f7c61e]">
                <Shield className="h-6 w-6" />
              </div>
            </div>

            {/* Breakdown */}
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-white/10 bg-black/45 p-3">
                <p className="font-mono-spec text-lg font-bold text-white">{estimate.maleAgents}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#9898a6]">Agentes M</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-3">
                <p className="font-mono-spec text-lg font-bold text-white">{estimate.femaleAgents}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#9898a6]">Agentes F</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-3">
                <p className="font-mono-spec text-lg font-bold text-[#f7c61e]">
                  {estimate.coordinators}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#9898a6]">Coord.</p>
              </div>
            </div>

            {includeBrigade && (
              <div className="mt-3 flex items-center justify-between rounded-2xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-red-200">
                  <Flame className="h-4 w-4 text-red-400" />
                  Brigada de Eventos Integrada
                </span>
                <span className="font-mono-spec font-bold text-white">
                  +{brigadeCount} brigadistas
                </span>
              </div>
            )}

            <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-xs">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#f7c61e]" />
                <div>
                  <p className="font-semibold text-white">Padrão de Apresentação</p>
                  <p className="text-[#a1a1b0]">{estimate.dressCode}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Radio className="mt-0.5 h-4 w-4 shrink-0 text-[#f7c61e]" />
                <div>
                  <p className="font-semibold text-white">Operação & Rádio Digital</p>
                  <p className="text-[#a1a1b0]">{estimate.operationalNote}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {estimate.coverageLayers.map((layer) => (
                <span
                  key={layer}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-[#d4d4df]"
                >
                  {layer}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenLeadModal({
                    source: "simulator",
                    eventCategory: selectedCategory,
                    city,
                    audience,
                    recommendedAgents: estimate.totalAgents + brigadeCount,
                    dressCode: estimate.dressCode,
                    notes: `Simulação ${estimate.protocolCode} · ${durationHours === 24 ? "Multi-dias" : `${durationHours}h`}${
                      includeBrigade ? ` + ${brigadeCount} brigadistas` : ""
                    }`,
                    title: `Proposta Comercial · ${estimate.protocolCode}`,
                  })
                }
                className="btn-geo-gold flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold"
              >
                <Users className="h-4 w-4" />
                Receber Orçamento Oficial
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-apple-glass flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-xs font-semibold"
              >
                <MessageCircle className="h-4 w-4 text-[#f7c61e]" />
                Enviar Simulação no WhatsApp {GEO_BRAND.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
