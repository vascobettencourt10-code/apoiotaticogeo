"use client";

import React, { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Copy,
  Loader2,
  Send,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { buildGeoWhatsAppUrl, GEO_BRAND, type EventCategoryId } from "@/lib/brand";
import {
  calculateTacticalEstimate,
  EVENT_CATEGORY_OPTIONS,
  formatWhatsAppBriefing,
  type TacticalEstimate,
} from "@/lib/tactical-estimator";
import { BrigadeFlameSvg, SparkStarSvg, WhatsAppSvg } from "./BrandSvgs";
import type { LeadModalPrefill } from "./LeadModal";

export type PlannerMode = "simulator" | "advisor" | "audit";

interface PrecisionPlannerProps {
  mode: PlannerMode;
  onModeChange: (mode: PlannerMode) => void;
  selectedCategory: EventCategoryId;
  onCategoryChange: (cat: EventCategoryId) => void;
  audience: number;
  onAudienceChange: (val: number) => void;
  onOpenLeadModal: (prefill: LeadModalPrefill) => void;
}

interface AuditResponse {
  ok: boolean;
  extracted: {
    category: EventCategoryId;
    audience: number;
    venueType: "indoor" | "outdoor" | "multi";
    durationHours: number;
    hasOpenBar: boolean;
    hasVipGuests: boolean;
    city: string;
  };
  estimate: TacticalEstimate;
  executiveSummary: string;
  criticalPoints: string[];
}

const AUDIENCE_PRESETS = [200, 500, 1000, 2500, 5000];
const DURATION_OPTIONS: (4 | 6 | 8 | 12 | 24)[] = [4, 6, 8, 12, 24];

const CHAT_STARTERS = [
  "Show para 2.000 pessoas em Vila Velha com open bar e camarim VIP",
  "Casamento para 320 convidados em Vitória com traje social",
  "Plano de segurança para festival de 3 dias em Guarapari com brigada",
];

const AUDIT_PRESETS = [
  {
    label: "Festival 2.500 pessoas",
    text: "Festival musical em área aberta em Vila Velha para 2.500 pessoas, duração de 12 horas, open bar, palco principal e área VIP com artistas. Precisamos de controle de acesso, revista feminina e brigada.",
  },
  {
    label: "Casamento 350 pessoas",
    text: "Casamento em cerimonial fechado na Ilha do Boi em Vitória para 350 convidados, das 18h às 02h, presença de empresários e autoridades. Traje social executivo discreto com ponto acústico.",
  },
  {
    label: "Congresso 700 pessoas",
    text: "Congresso empresarial de 2 dias em Vitória com 700 executivos em múltiplos ambientes, credenciamento restrito e recepção de palestrantes VIP.",
  },
];

function renderInlineBold(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{seg}</React.Fragment>;
  });
}

export function PrecisionPlanner({
  mode,
  onModeChange,
  selectedCategory,
  onCategoryChange,
  audience,
  onAudienceChange,
  onOpenLeadModal,
}: PrecisionPlannerProps) {
  const [venueType, setVenueType] = useState<"indoor" | "outdoor" | "multi">("indoor");
  const [durationHours, setDurationHours] = useState<4 | 6 | 8 | 12 | 24>(8);
  const [hasOpenBar, setHasOpenBar] = useState(true);
  const [hasVipGuests, setHasVipGuests] = useState(false);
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
  const grandTotal = estimate.totalAgents + brigadeCount;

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
        ? { notes: `Incluir Brigada de Eventos (${brigadeCount} brigadistas).` }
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

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/ai/tactical-advisor" }),
    []
  );
  const { messages, sendMessage, status, error } = useChat({ transport });
  const [chatInput, setChatInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isStreaming = status === "streaming" || status === "submitted";

  async function submitChat(text: string) {
    const clean = text.trim();
    if (!clean || isStreaming) return;
    setChatInput("");
    await sendMessage({ text: clean });
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 100);
  }

  const [briefing, setBriefing] = useState(AUDIT_PRESETS[0].text);
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [copiedAudit, setCopiedAudit] = useState(false);

  async function runRiskAudit(textToAudit?: string) {
    const payload = (textToAudit ?? briefing).trim();
    if (payload.length < 12) {
      setAuditError("Descreva cidade, público e formato do evento.");
      return;
    }
    setAuditError(null);
    setAuditing(true);
    try {
      const res = await fetch("/api/ai/risk-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ briefing: payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuditError(data.error ?? "Erro ao analisar briefing.");
      } else {
        setAuditResult(data as AuditResponse);
      }
    } catch {
      setAuditError("Falha de conexão. Tente novamente.");
    } finally {
      setAuditing(false);
    }
  }

  function copyDossier() {
    if (!auditResult) return;
    const summary = [
      `${GEO_BRAND.name} · Protocolo ${auditResult.estimate.protocolCode}`,
      `${auditResult.extracted.city} · ${auditResult.extracted.audience.toLocaleString("pt-BR")} pessoas`,
      `Equipe sugerida: ${auditResult.estimate.totalAgents} profissionais (${auditResult.estimate.maleAgents}M / ${auditResult.estimate.femaleAgents}F / ${auditResult.estimate.coordinators} coord.)`,
      `Traje: ${auditResult.estimate.dressCode}`,
      "",
      auditResult.executiveSummary,
      ...auditResult.criticalPoints.map((pt, i) => `${i + 1}. ${pt}`),
    ].join("\n");
    navigator.clipboard.writeText(summary);
    setCopiedAudit(true);
    setTimeout(() => setCopiedAudit(false), 2000);
  }

  return (
    <section id="simular" className="border-t border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Intuitive Header + Interactive Tabs */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f7c61e]">
              Rápido e Interativo
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-4xl">
              Monte a equipe ideal em segundos.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#a1a1aa]">
              Escolha o formato abaixo: ajuste os controles ao vivo, converse com o Assistente IA ou cole o resumo do seu evento.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Ferramentas de simulação"
            className="inline-flex rounded-2xl border border-white/10 bg-[#101014] p-1"
          >
            {(
              [
                { id: "simulator", label: "Montar Equipe", icon: SlidersHorizontal },
                { id: "advisor", label: "Assistente IA", icon: SparkStarSvg },
                { id: "audit", label: "Analisar Briefing", icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
                    active
                      ? "bg-[#f7c61e] text-[#09090b]"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Card */}
        <div className="surface-panel mt-7 overflow-hidden rounded-3xl">
          {mode === "simulator" && (
            <div className="grid divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Left Interactive Controls */}
              <div className="space-y-6 p-6 sm:p-8 lg:col-span-7">
                {/* Step 1: Event Type */}
                <div>
                  <p className="text-xs font-semibold text-white">1. Qual é o tipo do evento?</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {EVENT_CATEGORY_OPTIONS.map((opt) => {
                      const active = selectedCategory === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onCategoryChange(opt.id)}
                          className={`cursor-pointer rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition ${
                            active
                              ? "border-[#f7c61e] bg-[#f7c61e]/15 text-white"
                              : "border-white/10 bg-black/40 text-[#a1a1aa] hover:border-white/25 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Audience */}
                <div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-xs font-semibold text-white">2. Quantas pessoas são esperadas?</p>
                    <p className="font-mono-spec text-2xl font-bold text-[#f7c61e]">
                      {audience.toLocaleString("pt-BR")}{" "}
                      <span className="text-xs font-normal text-[#a1a1aa]">pessoas</span>
                    </p>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={8000}
                    step={50}
                    value={audience}
                    onChange={(e) => onAudienceChange(Number(e.target.value))}
                    aria-label="Público estimado"
                    className="precision-slider mt-3.5"
                  />
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {AUDIENCE_PRESETS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onAudienceChange(val)}
                        className={`font-mono-spec cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          audience === val
                            ? "border-[#f7c61e] bg-[#f7c61e]/15 text-[#f7c61e]"
                            : "border-white/10 text-[#a1a1aa] hover:text-white"
                        }`}
                      >
                        {val.toLocaleString("pt-BR")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: City, Space & Duration */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-white">3. Cidade</span>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full cursor-pointer rounded-xl border border-white/12 bg-black px-3 py-2.5 text-xs text-white focus:border-[#f7c61e] focus:outline-none"
                    >
                      {GEO_BRAND.cities.map((c) => (
                        <option key={c} value={c} className="bg-[#0b0b0d]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-white">Formato do local</span>
                    <select
                      value={venueType}
                      onChange={(e) =>
                        setVenueType(e.target.value as "indoor" | "outdoor" | "multi")
                      }
                      className="w-full cursor-pointer rounded-xl border border-white/12 bg-black px-3 py-2.5 text-xs text-white focus:border-[#f7c61e] focus:outline-none"
                    >
                      <option value="indoor" className="bg-[#0b0b0d]">
                        Espaço Fechado
                      </option>
                      <option value="outdoor" className="bg-[#0b0b0d]">
                        Área Aberta / Arena
                      </option>
                      <option value="multi" className="bg-[#0b0b0d]">
                        Múltiplos Ambientes
                      </option>
                    </select>
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-white">Duração</span>
                    <div className="grid grid-cols-5 gap-1">
                      {DURATION_OPTIONS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setDurationHours(h)}
                          className={`font-mono-spec cursor-pointer rounded-lg border py-2 text-[11px] font-medium transition ${
                            durationHours === h
                              ? "border-[#f7c61e] bg-[#f7c61e] text-[#09090b]"
                              : "border-white/10 text-[#a1a1aa] hover:text-white"
                          }`}
                        >
                          {h === 24 ? "24h+" : `${h}h`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Step 4: Quick Switches */}
                <div>
                  <p className="text-xs font-semibold text-white">4. Adicionais do evento</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      { active: hasOpenBar, toggle: () => setHasOpenBar((v) => !v), label: "Open Bar" },
                      { active: hasVipGuests, toggle: () => setHasVipGuests((v) => !v), label: "Área VIP / Camarim" },
                      { active: includeBrigade, toggle: () => setIncludeBrigade((v) => !v), label: "Brigada de Eventos" },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.toggle}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                          opt.active
                            ? "border-[#f7c61e] bg-[#f7c61e]/15 text-white"
                            : "border-white/10 bg-black/40 text-[#a1a1aa] hover:text-white"
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-md border ${
                            opt.active
                              ? "border-[#f7c61e] bg-[#f7c61e] text-black"
                              : "border-white/25"
                          }`}
                        >
                          {opt.active && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Live Interactive Readout */}
              <div className="flex flex-col justify-between bg-[#09090c] p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-spec text-[#71717a]">{estimate.protocolCode}</span>
                    <span className="rounded-md bg-[#f7c61e]/15 px-2.5 py-1 text-[11px] font-semibold text-[#f7c61e]">
                      {estimate.riskTier}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2.5">
                    <motion.span
                      key={grandTotal}
                      initial={{ opacity: 0.4, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-mono-spec text-5xl font-bold tracking-tight text-white"
                    >
                      {grandTotal}
                    </motion.span>
                    <span className="text-sm text-[#a1a1aa]">profissionais sugeridos</span>
                  </div>

                  {/* Team Split Grid */}
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/10 bg-black/60 p-3 text-center">
                      <p className="font-mono-spec text-lg font-bold text-white">
                        {estimate.maleAgents}
                      </p>
                      <p className="text-[11px] text-[#a1a1aa]">Agentes M</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/60 p-3 text-center">
                      <p className="font-mono-spec text-lg font-bold text-white">
                        {estimate.femaleAgents}
                      </p>
                      <p className="text-[11px] text-[#a1a1aa]">Agentes F</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/60 p-3 text-center">
                      <p className="font-mono-spec text-lg font-bold text-[#f7c61e]">
                        {estimate.coordinators}
                      </p>
                      <p className="text-[11px] text-[#a1a1aa]">Coordenação</p>
                    </div>
                  </div>

                  {includeBrigade && (
                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-3.5 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-white">
                        <BrigadeFlameSvg className="h-4 w-4 text-[#f7c61e]" />
                        Brigada de Eventos
                      </span>
                      <span className="font-mono-spec font-semibold text-[#f7c61e]">
                        +{brigadeCount} brigadistas
                      </span>
                    </div>
                  )}

                  <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Traje</dt>
                      <dd className="text-right font-medium text-[#e4e4e7]">
                        {estimate.dressCode}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Cobertura</dt>
                      <dd className="text-right text-[#a1a1aa]">
                        {estimate.coverageLayers.slice(0, 4).join(" · ")}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-7 space-y-2.5">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold"
                  >
                    <WhatsAppSvg className="h-4 w-4" />
                    Enviar no WhatsApp
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLeadModal({
                        source: "simulator",
                        eventCategory: selectedCategory,
                        city,
                        audience,
                        recommendedAgents: grandTotal,
                        dressCode: estimate.dressCode,
                        notes: `Simulação ${estimate.protocolCode} · ${durationHours === 24 ? "Multi-dias" : `${durationHours}h`}${
                          includeBrigade ? ` + ${brigadeCount} brigadistas` : ""
                        }`,
                        title: `Proposta · ${estimate.protocolCode}`,
                      })
                    }
                    className="btn-secondary h-11 w-full cursor-pointer rounded-xl text-xs font-medium"
                  >
                    Salvar Protocolo e Receber Retorno
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === "advisor" && (
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#09090c] px-5 py-3.5">
                <span className="text-xs text-[#71717a]">Toque para testar:</span>
                {CHAT_STARTERS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => submitChat(prompt)}
                    className="cursor-pointer rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-[#e4e4e7] transition hover:border-[#f7c61e]/60 hover:text-white disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div
                ref={scrollRef}
                className="max-h-[430px] min-h-[290px] space-y-4 overflow-y-auto p-5 sm:p-7"
              >
                {messages.length === 0 ? (
                  <div className="flex h-[220px] flex-col items-center justify-center text-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7c61e]/15 text-[#f7c61e]">
                      <SparkStarSvg className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-base font-semibold text-white">
                      Conte como vai ser o seu evento
                    </p>
                    <p className="mt-1 max-w-md text-xs text-[#a1a1aa]">
                      Nosso assistente calcula na hora a quantidade de agentes, traje ideal e plano de prevenção.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-1.5 ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[11px] font-medium text-[#71717a]">
                        {msg.role === "user" ? "Você" : "Assistente GEO"}
                      </span>
                      <div className="max-w-[92%] space-y-2.5 sm:max-w-[78%]">
                        {msg.parts.map((part, idx) => {
                          if (part.type === "text" && part.text) {
                            return (
                              <div
                                key={idx}
                                className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                  msg.role === "user"
                                    ? "bg-[#f7c61e] font-medium text-[#09090b]"
                                    : "border border-white/10 bg-black/60 text-[#e4e4e7]"
                                }`}
                              >
                                {msg.role === "user" ? part.text : renderInlineBold(part.text)}
                              </div>
                            );
                          }

                          if (
                            part.type === "tool-dimensionar_efetivo" &&
                            part.state === "output-available"
                          ) {
                            const out = part.output as TacticalEstimate & {
                              audience: number;
                              city: string;
                              category: EventCategoryId;
                            };
                            return (
                              <div
                                key={idx}
                                className="rounded-2xl border border-[#f7c61e]/35 bg-[#121217] p-4"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-mono-spec text-[#f7c61e]">
                                    {out.protocolCode}
                                  </span>
                                  <span className="text-[#a1a1aa]">{out.riskTier}</span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                                  <div className="rounded-xl bg-black/60 p-2.5">
                                    <p className="font-mono-spec text-lg font-bold text-white">
                                      {out.totalAgents}
                                    </p>
                                    <p className="text-[10px] text-[#a1a1aa]">Total</p>
                                  </div>
                                  <div className="rounded-xl bg-black/60 p-2.5">
                                    <p className="font-mono-spec text-lg font-bold text-white">
                                      {out.maleAgents}M / {out.femaleAgents}F
                                    </p>
                                    <p className="text-[10px] text-[#a1a1aa]">Agentes</p>
                                  </div>
                                  <div className="rounded-xl bg-black/60 p-2.5">
                                    <p className="font-mono-spec text-lg font-bold text-[#f7c61e]">
                                      {out.coordinators}
                                    </p>
                                    <p className="text-[10px] text-[#a1a1aa]">Coord.</p>
                                  </div>
                                </div>
                                <p className="mt-3 text-xs text-[#a1a1aa]">
                                  <span className="text-white">Traje:</span> {out.dressCode}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenLeadModal({
                                      source: "ai_advisor",
                                      eventCategory: out.category,
                                      city: out.city,
                                      audience: out.audience,
                                      recommendedAgents: out.totalAgents,
                                      dressCode: out.dressCode,
                                      notes: `Protocolo IA ${out.protocolCode}`,
                                      title: `Proposta · ${out.protocolCode}`,
                                    })
                                  }
                                  className="btn-primary mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                                >
                                  Pedir Orçamento desta Equipe
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            );
                          }

                          if (
                            part.type === "tool-analisar_riscos_evento" &&
                            part.state === "output-available"
                          ) {
                            const out = part.output as {
                              city: string;
                              pillars: { area: string; priority: string; protocol: string }[];
                            };
                            return (
                              <div
                                key={idx}
                                className="rounded-2xl border border-white/10 bg-black/60 p-4"
                              >
                                <p className="text-xs font-semibold text-[#f7c61e]">
                                  Plano de Prevenção · {out.city}
                                </p>
                                <div className="mt-2.5 divide-y divide-white/8">
                                  {out.pillars.map((p) => (
                                    <div key={p.area} className="py-2 first:pt-0 last:pb-0">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="font-medium text-white">{p.area}</span>
                                        <span className="font-mono-spec text-[10px] text-[#f7c61e]">
                                          {p.priority}
                                        </span>
                                      </div>
                                      <p className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                        {p.protocol}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          return null;
                        })}
                      </div>
                    </div>
                  ))
                )}

                {isStreaming && (
                  <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#f7c61e]" />
                    Montando recomendação...
                  </div>
                )}

                {error && (
                  <p className="text-xs text-red-400">
                    Não foi possível responder agora. Tente novamente.
                  </p>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitChat(chatInput);
                }}
                className="border-t border-white/[0.08] bg-[#09090c] p-3.5 sm:p-4"
              >
                <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-black p-1.5 focus-within:border-[#f7c61e]">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ex.: Show para 1.500 pessoas em Serra com open bar..."
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-[#71717a] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isStreaming || !chatInput.trim()}
                    className="btn-primary flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Enviar
                  </button>
                </div>
              </form>
            </div>
          )}

          {mode === "audit" && (
            <div className="grid divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="space-y-4 p-6 sm:p-8 lg:col-span-5">
                <p className="text-xs font-semibold text-white">
                  Cole o resumo do evento ou escolha um modelo:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {AUDIT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setBriefing(preset.text);
                        runRiskAudit(preset.text);
                      }}
                      className="cursor-pointer rounded-lg border border-white/12 px-3 py-1.5 text-xs text-[#d4d4d8] transition hover:border-[#f7c61e] hover:text-white"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={5}
                  value={briefing}
                  onChange={(e) => setBriefing(e.target.value)}
                  placeholder="Ex.: Casamento para 350 pessoas em Vitória com open bar..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black p-3.5 text-sm leading-relaxed text-white placeholder:text-[#71717a] focus:border-[#f7c61e] focus:outline-none"
                />

                {auditError && <p className="text-xs text-red-400">{auditError}</p>}

                <button
                  type="button"
                  disabled={auditing}
                  onClick={() => runRiskAudit()}
                  className="btn-primary flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-bold disabled:opacity-60"
                >
                  {auditing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analisando evento...
                    </>
                  ) : (
                    "Analisar Evento com IA"
                  )}
                </button>
              </div>

              <div className="bg-[#09090c] p-6 sm:p-8 lg:col-span-7">
                {auditResult ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <p className="font-mono-spec text-xs text-[#f7c61e]">
                          {auditResult.estimate.protocolCode} · {auditResult.estimate.riskTier}
                        </p>
                        <h3 className="font-display mt-1 text-xl font-semibold text-white">
                          {auditResult.extracted.city} ·{" "}
                          {auditResult.extracted.audience.toLocaleString("pt-BR")} pessoas
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={copyDossier}
                        className="btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                      >
                        {copiedAudit ? (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar resumo
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-[#e4e4e7]">
                      {auditResult.executiveSummary}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/10 bg-black/60 p-3">
                        <p className="font-mono-spec text-xl font-bold text-[#f7c61e]">
                          {auditResult.estimate.totalAgents}
                        </p>
                        <p className="text-[11px] text-[#a1a1aa]">Profissionais</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/60 p-3">
                        <p className="font-mono-spec text-xl font-bold text-white">
                          {auditResult.estimate.maleAgents}M / {auditResult.estimate.femaleAgents}F
                        </p>
                        <p className="text-[11px] text-[#a1a1aa]">Agentes</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/60 p-3">
                        <p className="font-mono-spec text-xl font-bold text-white">
                          {auditResult.estimate.coordinators}
                        </p>
                        <p className="text-[11px] text-[#a1a1aa]">Coordenação</p>
                      </div>
                    </div>

                    <ul className="space-y-2 text-xs text-[#d4d4d8]">
                      {auditResult.criticalPoints.map((pt, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="font-mono-spec font-semibold text-[#f7c61e]">
                            0{i + 1}
                          </span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <a
                        href={buildGeoWhatsAppUrl(
                          `Olá ${GEO_BRAND.name}! Analisei meu evento (${auditResult.extracted.city}, ${auditResult.extracted.audience} pessoas, ${auditResult.estimate.totalAgents} profissionais - ${auditResult.estimate.protocolCode}) e quero orçamento.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
                      >
                        <WhatsAppSvg className="h-4 w-4" />
                        Enviar no WhatsApp
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLeadModal({
                            source: "ai_risk_audit",
                            eventCategory: auditResult.extracted.category,
                            city: auditResult.extracted.city,
                            audience: auditResult.extracted.audience,
                            recommendedAgents: auditResult.estimate.totalAgents,
                            dressCode: auditResult.estimate.dressCode,
                            notes: `Análise IA ${auditResult.estimate.protocolCode}`,
                            title: `Orçamento · ${auditResult.estimate.protocolCode}`,
                          })
                        }
                        className="btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium"
                      >
                        Salvar Protocolo
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[250px] flex-col items-center justify-center text-center">
                    <p className="text-sm font-semibold text-white">
                      Resumo inteligente do seu evento
                    </p>
                    <p className="mt-1.5 max-w-xs text-xs text-[#a1a1aa]">
                      Clique em &ldquo;Analisar Evento com IA&rdquo; ou toque em um dos modelos prontos ao lado.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
