"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { GEO_BRAND, type EventCategoryId } from "@/lib/brand";
import type { GeoLeadSource } from "@/lib/lead-store";

export interface LeadModalPrefill {
  source: GeoLeadSource;
  eventCategory?: EventCategoryId;
  city?: string;
  audience?: number;
  recommendedAgents?: number;
  dressCode?: string;
  notes?: string;
  title?: string;
}

interface LeadModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: LeadModalPrefill;
}

export function LeadModal({ open, onClose, prefill }: LeadModalProps) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState(prefill?.notes ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    protocolId: string;
    priority: string;
    whatsappUrl: string;
  } | null>(null);

  React.useEffect(() => {
    if (open) {
      setNotes(prefill?.notes ?? "");
      setError(null);
      setResult(null);
    }
  }, [open, prefill?.notes]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company: company || undefined,
          whatsapp,
          eventDate: eventDate || undefined,
          source: prefill?.source ?? "hero_cta",
          eventCategory: prefill?.eventCategory,
          city: prefill?.city ?? "Grande Vitória",
          audience: prefill?.audience,
          recommendedAgents: prefill?.recommendedAgents,
          dressCode: prefill?.dressCode,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Não foi possível registrar. Verifique seus dados.");
      } else {
        setResult({
          protocolId: data.lead.id,
          priority: data.lead.priority,
          whatsappUrl: data.whatsappUrl,
        });
      }
    } catch {
      setError("Falha de conexão. Tente novamente ou chame direto no WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Solicitar Proposta Apoio Tático GEO"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="apple-glass-gold relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#9898a6] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {result ? (
              <div className="space-y-5 py-2 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f7c61e]/40 bg-[#f7c61e]/15 text-[#f7c61e]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-1.5">
                  <p className="font-mono-spec text-[11px] uppercase tracking-[0.22em] text-[#f7c61e]">
                    Protocolo Gerado · {result.priority}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {result.protocolId}
                  </h3>
                  <p className="text-sm text-[#a1a1b0]">
                    Seu briefing operacional foi registrado. Envie agora para o Comando Comercial da{" "}
                    <strong className="text-white">{GEO_BRAND.name}</strong> no WhatsApp para receber o orçamento oficial.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <a
                    href={result.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-geo-gold flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Abrir WhatsApp com Protocolo ({GEO_BRAND.whatsappDisplay})
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-apple-glass min-h-[46px] w-full cursor-pointer rounded-2xl px-5 text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    Voltar ao Aplicativo
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="pr-8">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#f7c61e]/30 bg-[#f7c61e]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f7c61e]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Comando Comercial · {GEO_BRAND.motto}
                  </div>
                  <h3 className="font-display mt-3 text-xl font-semibold text-white sm:text-2xl">
                    {prefill?.title ?? "Solicitar Proposta de Efetivo"}
                  </h3>
                  <p className="mt-1 text-xs text-[#9898a6]">
                    Gere seu protocolo oficial e encaminhe direto para o WhatsApp {GEO_BRAND.whatsappDisplay}.
                  </p>
                </div>

                {(prefill?.recommendedAgents || prefill?.audience) && (
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#9898a6]">Cidade</p>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {prefill.city ?? "Grande Vitória"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#9898a6]">Público</p>
                      <p className="font-mono-spec mt-0.5 text-xs font-semibold text-white">
                        {prefill.audience ? `${prefill.audience.toLocaleString("pt-BR")} pax` : "Sob medida"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#9898a6]">Efetivo</p>
                      <p className="font-mono-spec mt-0.5 text-xs font-semibold text-[#f7c61e]">
                        {prefill.recommendedAgents ? `${prefill.recommendedAgents} prof.` : "A definir"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#c5c5d2]">Seu nome *</span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: Lucas Ferreira"
                      className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f7c61e]/60 focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#c5c5d2]">WhatsApp com DDD *</span>
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="(27) 99999-0000"
                      className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f7c61e]/60 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#c5c5d2]">Produtora / Empresa</span>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Opcional"
                      className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f7c61e]/60 focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#c5c5d2]">Data prevista</span>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-[#f7c61e]/60 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#c5c5d2]">Detalhes do evento</span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Local, horário, se precisa de brigada de eventos ou traje social..."
                    className="w-full resize-none rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f7c61e]/60 focus:outline-none"
                  />
                </label>

                {error && (
                  <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-geo-gold flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Gerando protocolo...
                    </>
                  ) : (
                    <>
                      Gerar Protocolo & Enviar ao Comando
                      <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
