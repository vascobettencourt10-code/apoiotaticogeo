"use client";

import React, { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Loader2,
  Send,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { buildGeoWhatsAppUrl, GEO_BRAND, type EventCategoryId } from "@/lib/brand";
import type { TacticalEstimate } from "@/lib/tactical-estimator";
import type { LeadModalPrefill } from "./LeadModal";

interface GeoCommandAIProps {
  onOpenLeadModal: (prefill: LeadModalPrefill) => void;
}

interface AuditResponse {
  ok: boolean;
  aiPoweredBy: "vercel_ai_gateway" | "geo_tactical_engine";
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

const CHAT_QUICK_PROMPTS = [
  "Show para 2.000 pessoas em Vila Velha com open bar e camarim VIP",
  "Casamento de alto padrão para 320 convidados em Vitória, traje social",
  "Plano de risco para festival de 3 dias em Guarapari com brigada",
  "Evento esportivo em 4 finais de semana com 800 pessoas por dia",
];

const AUDIT_PRESETS = [
  {
    label: "Festival Open Air · 2.500 pax",
    text: "Festival musical em área aberta em Vila Velha para 2.500 pessoas, duração de 12 horas, open bar, palco principal e área VIP com artistas. Precisamos de controle de acesso, revista feminina e brigada.",
  },
  {
    label: "Casamento Luxo · 350 pax",
    text: "Casamento em cerimonial fechado na Ilha do Boi em Vitória para 350 convidados, das 18h às 02h, presença de empresários e autoridades. Queremos traje social executivo discreto com ponto acústico.",
  },
  {
    label: "Congresso Corporativo · 700 pax",
    text: "Congresso empresarial de 2 dias em Vitória com 700 executivos em múltiplos ambientes, credenciamento restrito, equipamentos de audiovisual e recepção de palestrantes VIP.",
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

export function GeoCommandAI({ onOpenLeadModal }: GeoCommandAIProps) {
  const [activeTab, setActiveTab] = useState<"advisor" | "audit">("advisor");

  // Tab 1: Real Streaming AI Chat with Tool Calling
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
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 120);
  }

  // Tab 2: Real AI Briefing Auditor
  const [briefing, setBriefing] = useState(AUDIT_PRESETS[0].text);
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [copiedAudit, setCopiedAudit] = useState(false);

  async function runRiskAudit(textToAudit?: string) {
    const payload = (textToAudit ?? briefing).trim();
    if (payload.length < 12) {
      setAuditError("Descreva seu evento com mais detalhes (cidade, público e formato).");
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
      setAuditError("Falha ao conectar com a Auditoria IA. Tente novamente.");
    } finally {
      setAuditing(false);
    }
  }

  function handleCopyDossier() {
    if (!auditResult) return;
    const summary = [
      `DOSSIÊ TÁTICO — ${GEO_BRAND.name} (${auditResult.estimate.protocolCode})`,
      `Cidade: ${auditResult.extracted.city} · Público: ${auditResult.extracted.audience} pessoas`,
      `Efetivo: ${auditResult.estimate.totalAgents} profissionais (${auditResult.estimate.maleAgents} agentes + ${auditResult.estimate.femaleAgents} fem. + ${auditResult.estimate.coordinators} coord.)`,
      `Traje: ${auditResult.estimate.dressCode}`,
      `Nível: ${auditResult.estimate.riskTier}`,
      ``,
      `Resumo: ${auditResult.executiveSummary}`,
      `Pontos críticos:`,
      ...auditResult.criticalPoints.map((pt, i) => `${i + 1}. ${pt}`),
    ].join("\n");
    navigator.clipboard.writeText(summary);
    setCopiedAudit(true);
    setTimeout(() => setCopiedAudit(false), 2200);
  }

  return (
    <section id="ia-command" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7c61e]">
              <Sparkles className="h-3.5 w-3.5" />
              GEO Intelligence Suite · IA Funcional em Tempo Real
            </div>
            <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Planeje a segurança do seu evento com{" "}
              <span className="text-gold-gradient">inteligência tática.</span>
            </h2>
            <p className="mt-3 text-base text-[#9898a6] sm:text-lg">
              Converse com a <strong className="text-white">GEO Command IA</strong> para dimensionar equipes e protocolos ao vivo, ou cole o briefing do seu evento para gerar um dossiê operacional instantâneo.
            </p>
          </div>

          {/* Apple Segmented Control */}
          <div
            role="tablist"
            aria-label="Ferramentas de IA GEO"
            className="inline-flex shrink-0 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "advisor"}
              onClick={() => setActiveTab("advisor")}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                activeTab === "advisor"
                  ? "bg-[#f7c61e] text-[#09090b] shadow-lg"
                  : "text-[#b4b4c4] hover:text-white"
              }`}
            >
              <Bot className="h-4 w-4" />
              GEO Command IA
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "audit"}
              onClick={() => setActiveTab("audit")}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                activeTab === "audit"
                  ? "bg-[#f7c61e] text-[#09090b] shadow-lg"
                  : "text-[#b4b4c4] hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              Auditoria de Briefing
            </button>
          </div>
        </div>

        {/* Interactive Studio Frame */}
        <div className="apple-glass mt-8 overflow-hidden rounded-[32px]">
          {/* Window chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-3.5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#f7c61e]" />
              </div>
              <span className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#b4b4c4]">
                {activeTab === "advisor"
                  ? "GEO-COMMAND-AI · STREAMING + TOOL CALLING"
                  : "GEO-AUDIT-ENGINE · DOSSIÊ OPERACIONAL INSTANTÂNEO"}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Motor Ativo
            </span>
          </div>

          {activeTab === "advisor" ? (
            <div className="grid lg:grid-cols-12">
              {/* Left Sidebar: Quick Scenarios */}
              <div className="border-b border-white/10 bg-black/25 p-5 sm:p-6 lg:col-span-4 lg:border-b-0 lg:border-r">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#f7c61e]">
                  Cenários rápidos
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9898a6]">
                  Toque em um cenário real ou digite os dados do seu evento. A IA aciona ferramentas reais de dimensionamento, matriz de risco e protocolo comercial.
                </p>

                <div className="mt-4 space-y-2">
                  {CHAT_QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => submitChat(prompt)}
                      className="w-full cursor-pointer rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-left text-xs leading-snug text-[#d4d4df] transition hover:border-[#f7c61e]/40 hover:bg-[#f7c61e]/[0.06] hover:text-white disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 text-[11px] text-[#9898a6]">
                  <p className="font-semibold text-white">Ferramentas conectadas à IA:</p>
                  <ul className="mt-2 space-y-1.5 font-mono-spec text-[10px] text-[#b4b4c4]">
                    <li>• dimensionar_efetivo()</li>
                    <li>• analisar_riscos_evento()</li>
                    <li>• registrar_proposta_lead()</li>
                  </ul>
                </div>
              </div>

              {/* Right Chat Area */}
              <div className="flex flex-col lg:col-span-8">
                <div
                  ref={scrollRef}
                  className="max-h-[470px] min-h-[340px] flex-1 space-y-4 overflow-y-auto p-5 sm:p-6"
                >
                  {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                      <img
                        src="/images/geo-shield.png"
                        alt="Brasão GEO"
                        className="h-14 w-14 object-contain opacity-90 drop-shadow-[0_0_24px_rgba(247,198,30,0.35)]"
                      />
                      <h3 className="font-display mt-4 text-xl font-semibold text-white">
                        Comando Tático GEO pronto.
                      </h3>
                      <p className="mt-2 max-w-md text-sm text-[#9898a6]">
                        Informe o tipo de evento, cidade e público estimado (ex.:{" "}
                        <span className="text-white/85">
                          &ldquo;Formatura para 600 pessoas em Vitória com open bar&rdquo;
                        </span>
                        ) para receber o dimensionamento exato e plano preventivo.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col gap-2 ${
                          msg.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <span className="font-mono-spec text-[10px] uppercase tracking-[0.16em] text-[#7c7c8c]">
                          {msg.role === "user" ? "Produtor / Cliente" : "GEO Command IA"}
                        </span>

                        <div className="max-w-[92%] space-y-2.5 sm:max-w-[85%]">
                          {msg.parts.map((part, idx) => {
                            if (part.type === "text" && part.text) {
                              return (
                                <div
                                  key={idx}
                                  className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                    msg.role === "user"
                                      ? "bg-[#f7c61e] font-medium text-[#09090b]"
                                      : "border border-white/10 bg-white/[0.04] text-[#e6e6ee]"
                                  }`}
                                >
                                  {msg.role === "user" ? part.text : renderInlineBold(part.text)}
                                </div>
                              );
                            }

                            // Render structured tool outputs cleanly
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
                                  className="rounded-2xl border border-[#f7c61e]/35 bg-[#f7c61e]/[0.07] p-4"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-mono-spec inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7c61e]">
                                      <Shield className="h-3.5 w-3.5" />
                                      Dimensionamento · {out.protocolCode}
                                    </span>
                                    <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                                      {out.riskTier}
                                    </span>
                                  </div>

                                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                                    <div className="rounded-xl bg-black/45 p-2.5">
                                      <p className="font-mono-spec text-lg font-bold text-[#f7c61e]">
                                        {out.totalAgents}
                                      </p>
                                      <p className="text-[10px] uppercase text-[#a1a1b0]">Total</p>
                                    </div>
                                    <div className="rounded-xl bg-black/45 p-2.5">
                                      <p className="font-mono-spec text-lg font-bold text-white">
                                        {out.maleAgents}M / {out.femaleAgents}F
                                      </p>
                                      <p className="text-[10px] uppercase text-[#a1a1b0]">Agentes</p>
                                    </div>
                                    <div className="rounded-xl bg-black/45 p-2.5">
                                      <p className="font-mono-spec text-lg font-bold text-white">
                                        {out.coordinators}
                                      </p>
                                      <p className="text-[10px] uppercase text-[#a1a1b0]">Coord.</p>
                                    </div>
                                  </div>

                                  <p className="mt-3 text-xs text-[#d4d4df]">
                                    <strong className="text-white">Traje:</strong> {out.dressCode}
                                  </p>

                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {out.coverageLayers.map((layer) => (
                                      <span
                                        key={layer}
                                        className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-[10px] text-[#d4d4df]"
                                      >
                                        {layer}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="mt-3 flex flex-wrap gap-2">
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
                                          notes: `Protocolo IA ${out.protocolCode} · ${out.riskTier}`,
                                          title: `Confirmar Escala ${out.protocolCode}`,
                                        })
                                      }
                                      className="btn-geo-gold inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                                    >
                                      Solicitar Proposta Oficial
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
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
                                  className="rounded-2xl border border-white/12 bg-black/45 p-4"
                                >
                                  <p className="font-mono-spec text-[11px] uppercase tracking-[0.16em] text-[#f7c61e]">
                                    Matriz de Prevenção · {out.city}
                                  </p>
                                  <div className="mt-2.5 space-y-2">
                                    {out.pillars.map((pillar) => (
                                      <div
                                        key={pillar.area}
                                        className="rounded-xl border border-white/8 bg-white/[0.03] p-2.5"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-semibold text-white">
                                            {pillar.area}
                                          </span>
                                          <span className="font-mono-spec text-[10px] text-[#f7c61e]">
                                            {pillar.priority}
                                          </span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-[#a1a1b0]">
                                          {pillar.protocol}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            }

                            if (
                              part.type === "tool-registrar_proposta_lead" &&
                              part.state === "output-available"
                            ) {
                              const out = part.output as {
                                ok: boolean;
                                protocolId?: string;
                                priority?: string;
                                whatsappUrl?: string;
                                error?: string;
                              };
                              if (!out.ok) return null;
                              return (
                                <div
                                  key={idx}
                                  className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4"
                                >
                                  <div className="flex items-center gap-2 text-emerald-300">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span className="font-mono-spec text-xs font-semibold">
                                      Protocolo {out.protocolId} registrado ({out.priority})
                                    </span>
                                  </div>
                                  {out.whatsappUrl && (
                                    <a
                                      href={out.whatsappUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn-geo-gold mt-3 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                                    >
                                      Abrir WhatsApp {GEO_BRAND.whatsappDisplay}
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </a>
                                  )}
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
                    <div className="flex items-center gap-2 text-xs text-[#f7c61e]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Calculando estratégia operacional...
                    </div>
                  )}

                  {error && (
                    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
                      Não foi possível completar a resposta agora. Tente novamente.
                    </p>
                  )}
                </div>

                {/* Chat Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitChat(chatInput);
                  }}
                  className="border-t border-white/10 bg-black/40 p-3.5 sm:p-4"
                >
                  <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] p-1.5 focus-within:border-[#f7c61e]/60">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ex.: Show para 1.500 pessoas em Serra com open bar e 2 portarias..."
                      className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isStreaming || !chatInput.trim()}
                      className="btn-geo-gold flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Analisar</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            /* Tab 2: AI Briefing Auditor */
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div>
                  <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#f7c61e]">
                    1 · Descreva seu evento
                  </p>
                  <p className="mt-1 text-xs text-[#9898a6]">
                    Cole o briefing do cliente, cerimonial ou produtora. Nossa IA extrai público, cidade, riscos e gera o dossiê tático completo.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {AUDIT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setBriefing(preset.text);
                        runRiskAudit(preset.text);
                      }}
                      className="cursor-pointer rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-[#d4d4df] transition hover:border-[#f7c61e]/45 hover:text-white"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={6}
                  value={briefing}
                  onChange={(e) => setBriefing(e.target.value)}
                  placeholder="Ex.: Evento corporativo para 500 convidados em Vitória, 8 horas, área VIP, controle de acesso nominal e brigada..."
                  className="w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-4 text-sm leading-relaxed text-white placeholder:text-white/30 focus:border-[#f7c61e]/60 focus:outline-none"
                />

                {auditError && (
                  <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                    {auditError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={auditing}
                  onClick={() => runRiskAudit()}
                  className="btn-geo-gold flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold disabled:opacity-60"
                >
                  {auditing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Auditando cenário com IA...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Gerar Dossiê Tático com IA
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-7">
                {auditResult ? (
                  <div className="h-full space-y-4 rounded-3xl border border-[#f7c61e]/30 bg-black/55 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <p className="font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#f7c61e]">
                          Dossiê Operacional · {auditResult.estimate.protocolCode}
                        </p>
                        <h3 className="font-display mt-1 text-xl font-semibold text-white">
                          {auditResult.extracted.city} ·{" "}
                          {auditResult.extracted.audience.toLocaleString("pt-BR")} pessoas
                        </h3>
                      </div>
                      <span className="rounded-full border border-[#f7c61e]/35 bg-[#f7c61e]/15 px-3 py-1 text-[11px] font-semibold text-[#f7c61e]">
                        {auditResult.estimate.riskTier}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-[#d4d4df]">
                      {auditResult.executiveSummary}
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] uppercase text-[#9898a6]">Efetivo Total</p>
                        <p className="font-mono-spec mt-1 text-xl font-bold text-[#f7c61e]">
                          {auditResult.estimate.totalAgents}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] uppercase text-[#9898a6]">Masculino / Fem.</p>
                        <p className="font-mono-spec mt-1 text-xl font-bold text-white">
                          {auditResult.estimate.maleAgents}/{auditResult.estimate.femaleAgents}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] uppercase text-[#9898a6]">Coordenação</p>
                        <p className="font-mono-spec mt-1 text-xl font-bold text-white">
                          {auditResult.estimate.coordinators}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[10px] uppercase text-[#9898a6]">Proporção</p>
                        <p className="font-mono-spec mt-1 text-xs font-semibold text-white">
                          {auditResult.estimate.ratioLabel}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono-spec text-[10px] uppercase tracking-[0.18em] text-[#9898a6]">
                        Recomendações Críticas da IA
                      </p>
                      {auditResult.criticalPoints.map((pt, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] p-3 text-xs text-[#e2e2ea]"
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f7c61e]" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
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
                            notes: `Auditoria IA ${auditResult.estimate.protocolCode}: ${briefing.slice(0, 260)}`,
                            title: `Orçamento para ${auditResult.estimate.protocolCode}`,
                          })
                        }
                        className="btn-geo-gold inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                      >
                        <Users className="h-3.5 w-3.5" />
                        Fechar Escala com o Comando
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <a
                        href={buildGeoWhatsAppUrl(
                          `Olá ${GEO_BRAND.name}! Gerei a Auditoria IA ${auditResult.estimate.protocolCode} (${auditResult.extracted.city}, ${auditResult.extracted.audience} pessoas, ${auditResult.estimate.totalAgents} profissionais) e gostaria de receber a proposta oficial.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-apple-glass inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                      >
                        WhatsApp Direto
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyDossier}
                        className="btn-apple-glass inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                      >
                        {copiedAudit ? (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar Dossiê
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-black/30 p-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#f7c61e]/30 bg-[#f7c61e]/10 text-[#f7c61e]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <h3 className="font-display mt-4 text-lg font-semibold text-white">
                      Seu Dossiê Tático aparecerá aqui
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#9898a6]">
                      Clique em <strong className="text-white">Gerar Dossiê Tático com IA</strong> ou escolha um dos modelos prontos ao lado para testar o motor operacional ao vivo.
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
