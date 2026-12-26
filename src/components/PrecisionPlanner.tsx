"use client";

import React, { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Copy,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { buildGeoWhatsAppUrl, GEO_BRAND, type EventCategoryId } from "@/lib/brand";
import {
  calculateTacticalEstimate,
  EVENT_CATEGORY_OPTIONS,
  formatWhatsAppBriefing,
  type TacticalEstimate,
} from "@/lib/tactical-estimator";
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
  "Casamento para 320 convidados em Vitória com traje social executivo",
  "Plano de risco para festival de 3 dias em Guarapari com brigada",
];

const AUDIT_PRESETS = [
  {
    label: "Festival 2.500 pax",
    text: "Festival musical em área aberta em Vila Velha para 2.500 pessoas, duração de 12 horas, open bar, palco principal e área VIP com artistas. Precisamos de controle de acesso, revista feminina e brigada.",
  },
  {
    label: "Casamento 350 pax",
    text: "Casamento em cerimonial fechado na Ilha do Boi em Vitória para 350 convidados, das 18h às 02h, presença de empresários e autoridades. Traje social executivo discreto com ponto acústico.",
  },
  {
    label: "Congresso 700 pax",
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
  // Simulator state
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

  // AI Chat state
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

  // AI Audit state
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
        setAuditError(data.error ?? "Erro ao gerar auditoria.");
      } else {
        setAuditResult(data as AuditResponse);
      }
    } catch {
      setAuditError("Falha de conexão com a Auditoria IA.");
    } finally {
      setAuditing(false);
    }
  }

  function copyDossier() {
    if (!auditResult) return;
    const summary = [
      `${GEO_BRAND.name} · Protocolo ${auditResult.estimate.protocolCode}`,
      `${auditResult.extracted.city} · ${auditResult.extracted.audience.toLocaleString("pt-BR")} pessoas`,
      `Efetivo: ${auditResult.estimate.totalAgents} profissionais (${auditResult.estimate.maleAgents}M / ${auditResult.estimate.femaleAgents}F / ${auditResult.estimate.coordinators} coord.)`,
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
    <section id="planejar" className="border-t border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Compact Header + Precision Mode Switcher */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#71717a]">
              Planejamento &amp; Inteligência Operacional
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-4xl">
              Calcule o efetivo do seu evento.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Modo de planejamento"
            className="inline-flex rounded-xl border border-white/10 bg-[#0b0b0d] p-1"
          >
            {(
              [
                { id: "simulator", label: "Simulador" },
                { id: "advisor", label: "Consultor IA" },
                { id: "audit", label: "Auditoria IA" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => onModeChange(tab.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium transition sm:px-4 ${
                  mode === tab.id
                    ? "bg-[#f5f5f7] text-[#09090b]"
                    : "text-[#a1a1aa] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Workspace Container */}
        <div className="surface-panel mt-8 overflow-hidden rounded-2xl">
          {mode === "simulator" && (
            <div className="grid divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Controls */}
              <div className="space-y-7 p-6 sm:p-8 lg:col-span-7">
                {/* Category */}
                <div>
                  <p className="text-xs font-medium text-[#a1a1aa]">Tipo de evento</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {EVENT_CATEGORY_OPTIONS.map((opt) => {
                      const active = selectedCategory === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onCategoryChange(opt.id)}
                          className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                            active
                              ? "border-[#f7c61e] bg-[#f7c61e]/10 text-white"
                              : "border-white/10 bg-black/40 text-[#a1a1aa] hover:border-white/25 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Audience */}
                <div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-xs font-medium text-[#a1a1aa]">Público estimado</p>
                    <p className="font-mono-spec text-xl font-semibold text-white">
                      {audience.toLocaleString("pt-BR")}{" "}
                      <span className="text-xs font-normal text-[#71717a]">pessoas</span>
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
                        className={`font-mono-spec cursor-pointer rounded-md border px-2.5 py-1 text-[11px] transition ${
                          audience === val
                            ? "border-white/40 bg-white/10 text-white"
                            : "border-white/8 text-[#71717a] hover:text-white"
                        }`}
                      >
                        {val.toLocaleString("pt-BR")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* City + Duration + Venue */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#a1a1aa]">Cidade</span>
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
                    <span className="text-xs font-medium text-[#a1a1aa]">Espaço</span>
                    <select
                      value={venueType}
                      onChange={(e) =>
                        setVenueType(e.target.value as "indoor" | "outdoor" | "multi")
                      }
                      className="w-full cursor-pointer rounded-xl border border-white/12 bg-black px-3 py-2.5 text-xs text-white focus:border-[#f7c61e] focus:outline-none"
                    >
                      <option value="indoor" className="bg-[#0b0b0d]">
                        Fechado / Cerimonial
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
                    <span className="text-xs font-medium text-[#a1a1aa]">Duração</span>
                    <div className="grid grid-cols-5 gap-1">
                      {DURATION_OPTIONS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setDurationHours(h)}
                          className={`font-mono-spec cursor-pointer rounded-lg border py-2 text-[11px] transition ${
                            durationHours === h
                              ? "border-[#f7c61e] bg-[#f7c61e]/15 text-[#f7c61e]"
                              : "border-white/10 text-[#a1a1aa] hover:text-white"
                          }`}
                        >
                          {h === 24 ? "24h+" : `${h}h`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Extras */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { active: hasOpenBar, toggle: () => setHasOpenBar((v) => !v), label: "Open Bar" },
                    { active: hasVipGuests, toggle: () => setHasVipGuests((v) => !v), label: "Área VIP / Camarim" },
                    { active: includeBrigade, toggle: () => setIncludeBrigade((v) => !v), label: "Incluir Brigada de Eventos" },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={opt.toggle}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        opt.active
                          ? "border-[#f7c61e]/60 bg-[#f7c61e]/10 text-white"
                          : "border-white/10 bg-black/40 text-[#a1a1aa] hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
                          opt.active
                            ? "border-[#f7c61e] bg-[#f7c61e] text-black"
                            : "border-white/25"
                        }`}
                      >
                        {opt.active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean Live Readout */}
              <div className="flex flex-col justify-between bg-[#08080a] p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#71717a]">
                    <span className="font-mono-spec">{estimate.protocolCode}</span>
                    <span>{estimate.riskTier}</span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2.5">
                    <span className="font-mono-spec text-5xl font-semibold tracking-tight text-white">
                      {grandTotal}
                    </span>
                    <span className="text-sm text-[#a1a1aa]">profissionais</span>
                  </div>

                  <div className="mt-6 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3.5">
                    <div>
                      <p className="text-[11px] text-[#71717a]">Agentes M</p>
                      <p className="font-mono-spec mt-0.5 text-base font-semibold text-white">
                        {estimate.maleAgents}
                      </p>
                    </div>
                    <div className="pl-4">
                      <p className="text-[11px] text-[#71717a]">Agentes F</p>
                      <p className="font-mono-spec mt-0.5 text-base font-semibold text-white">
                        {estimate.femaleAgents}
                      </p>
                    </div>
                    <div className="pl-4">
                      <p className="text-[11px] text-[#71717a]">Coordenação</p>
                      <p className="font-mono-spec mt-0.5 text-base font-semibold text-[#f7c61e]">
                        {estimate.coordinators}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 space-y-3 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Apresentação</dt>
                      <dd className="text-right font-medium text-[#e4e4e7]">
                        {estimate.dressCode}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Proporção</dt>
                      <dd className="font-mono-spec text-right text-[#e4e4e7]">
                        {estimate.ratioLabel}
                      </dd>
                    </div>
                    {includeBrigade && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#71717a]">Brigada Integrada</dt>
                        <dd className="font-mono-spec text-right font-semibold text-[#f7c61e]">
                          +{brigadeCount} brigadistas
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#71717a]">Cobertura</dt>
                      <dd className="text-right text-[#a1a1aa]">
                        {estimate.coverageLayers.slice(0, 4).join(" · ")}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 space-y-2.5">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enviar Escala no WhatsApp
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
                        title: `Protocolo ${estimate.protocolCode}`,
                      })
                    }
                    className="btn-secondary h-11 w-full cursor-pointer rounded-xl text-xs font-medium"
                  >
                    Registrar Protocolo Oficial
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === "advisor" && (
            <div className="flex flex-col">
              {/* Starter strip */}
              <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#08080a] px-5 py-3.5">
                <span className="text-[11px] text-[#71717a]">Exemplos:</span>
                {CHAT_STARTERS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => submitChat(prompt)}
                    className="cursor-pointer rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-[#d4d4d8] transition hover:border-white/30 hover:text-white disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Conversation */}
              <div
                ref={scrollRef}
                className="max-h-[440px] min-h-[300px] space-y-4 overflow-y-auto p-5 sm:p-7"
              >
                {messages.length === 0 ? (
                  <div className="flex h-[240px] flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-white">
                      Descreva seu evento em uma frase.
                    </p>
                    <p className="mt-1.5 max-w-md text-xs text-[#71717a]">
                      A IA da Apoio Tático GEO calcula o efetivo exato, sugere o traje e monta a matriz de prevenção em tempo real.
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
                      <span className="font-mono-spec text-[10px] uppercase tracking-[0.12em] text-[#71717a]">
                        {msg.role === "user" ? "Você" : "GEO IA"}
                      </span>
                      <div className="max-w-[92%] space-y-2.5 sm:max-w-[78%]">
                        {msg.parts.map((part, idx) => {
                          if (part.type === "text" && part.text) {
                            return (
                              <div
                                key={idx}
                                className={`whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${
                                  msg.role === "user"
                                    ? "bg-[#f5f5f7] font-medium text-[#09090b]"
                                    : "border border-white/10 bg-black/60 text-[#d4d4d8]"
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
                                className="rounded-xl border border-white/15 bg-[#0e0e12] p-4"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-mono-spec text-[#f7c61e]">
                                    {out.protocolCode}
                                  </span>
                                  <span className="text-[#a1a1aa]">{out.riskTier}</span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-2.5 text-center">
                                  <div>
                                    <p className="font-mono-spec text-lg font-semibold text-white">
                                      {out.totalAgents}
                                    </p>
                                    <p className="text-[10px] text-[#71717a]">Total</p>
                                  </div>
                                  <div>
                                    <p className="font-mono-spec text-lg font-semibold text-white">
                                      {out.maleAgents}M / {out.femaleAgents}F
                                    </p>
                                    <p className="text-[10px] text-[#71717a]">Agentes</p>
                                  </div>
                                  <div>
                                    <p className="font-mono-spec text-lg font-semibold text-[#f7c61e]">
                                      {out.coordinators}
                                    </p>
                                    <p className="text-[10px] text-[#71717a]">Coord.</p>
                                  </div>
                                </div>
                                <p className="mt-2.5 text-xs text-[#a1a1aa]">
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
                                  className="btn-primary mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                                >
                                  Solicitar Proposta Oficial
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
                                className="rounded-xl border border-white/10 bg-black/60 p-4"
                              >
                                <p className="font-mono-spec text-[11px] uppercase tracking-[0.12em] text-[#a1a1aa]">
                                  Matriz de Prevenção · {out.city}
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
                    Processando dimensionamento...
                  </div>
                )}

                {error && (
                  <p className="text-xs text-red-400">
                    Não foi possível completar agora. Tente novamente.
                  </p>
                )}
              </div>

              {/* Input bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitChat(chatInput);
                }}
                className="border-t border-white/[0.08] bg-[#08080a] p-3.5 sm:p-4"
              >
                <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black p-1.5 focus-within:border-white/30">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ex.: Show para 1.500 pessoas em Serra com open bar..."
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-[#52525b] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isStreaming || !chatInput.trim()}
                    className="btn-primary flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:opacity-40"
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
                <div className="flex flex-wrap gap-1.5">
                  {AUDIT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setBriefing(preset.text);
                        runRiskAudit(preset.text);
                      }}
                      className="cursor-pointer rounded-md border border-white/10 px-2.5 py-1 text-[11px] text-[#a1a1aa] transition hover:border-white/30 hover:text-white"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={6}
                  value={briefing}
                  onChange={(e) => setBriefing(e.target.value)}
                  placeholder="Cole o briefing do evento (cidade, público, duração, open bar, área VIP, brigada)..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black p-3.5 text-sm leading-relaxed text-white placeholder:text-[#52525b] focus:border-[#f7c61e] focus:outline-none"
                />

                {auditError && <p className="text-xs text-red-400">{auditError}</p>}

                <button
                  type="button"
                  disabled={auditing}
                  onClick={() => runRiskAudit()}
                  className="btn-primary flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-semibold disabled:opacity-60"
                >
                  {auditing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Auditando...
                    </>
                  ) : (
                    "Gerar Dossiê Operacional"
                  )}
                </button>
              </div>

              <div className="bg-[#08080a] p-6 sm:p-8 lg:col-span-7">
                {auditResult ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <p className="font-mono-spec text-[11px] text-[#f7c61e]">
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
                        className="btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px]"
                      >
                        {copiedAudit ? (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-[#d4d4d8]">
                      {auditResult.executiveSummary}
                    </p>

                    <div className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3">
                      <div>
                        <p className="text-[11px] text-[#71717a]">Efetivo</p>
                        <p className="font-mono-spec mt-0.5 text-xl font-semibold text-[#f7c61e]">
                          {auditResult.estimate.totalAgents}
                        </p>
                      </div>
                      <div className="pl-4">
                        <p className="text-[11px] text-[#71717a]">Agentes M / F</p>
                        <p className="font-mono-spec mt-0.5 text-xl font-semibold text-white">
                          {auditResult.estimate.maleAgents} / {auditResult.estimate.femaleAgents}
                        </p>
                      </div>
                      <div className="pl-4">
                        <p className="text-[11px] text-[#71717a]">Coordenação</p>
                        <p className="font-mono-spec mt-0.5 text-xl font-semibold text-white">
                          {auditResult.estimate.coordinators}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2 text-xs text-[#a1a1aa]">
                      {auditResult.criticalPoints.map((pt, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="font-mono-spec text-[#f7c61e]">0{i + 1}</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-2.5 pt-1">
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
                            notes: `Auditoria IA ${auditResult.estimate.protocolCode}`,
                            title: `Orçamento · ${auditResult.estimate.protocolCode}`,
                          })
                        }
                        className="btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                      >
                        Fechar Escala
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={buildGeoWhatsAppUrl(
                          `Olá ${GEO_BRAND.name}! Gerei a Auditoria ${auditResult.estimate.protocolCode} (${auditResult.extracted.city}, ${auditResult.extracted.audience} pessoas, ${auditResult.estimate.totalAgents} profissionais).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium"
                      >
                        WhatsApp {GEO_BRAND.whatsappDisplay}
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-white">
                      Pronto para auditar seu briefing.
                    </p>
                    <p className="mt-1.5 max-w-xs text-xs text-[#71717a]">
                      Clique em &ldquo;Gerar Dossiê Operacional&rdquo; ou escolha um modelo ao lado.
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
