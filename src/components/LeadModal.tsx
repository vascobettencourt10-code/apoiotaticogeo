"use client";

import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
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

  if (!open) return null;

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
        setError(data.error ?? "Verifique seus dados e tente novamente.");
      } else {
        setResult({
          protocolId: data.lead.id,
          priority: data.lead.priority,
          whatsappUrl: data.whatsappUrl,
        });
      }
    } catch {
      setError("Falha de conexão. Tente novamente ou chame no WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Solicitar Proposta Apoio Tático GEO"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
      />

      <div className="surface-panel relative z-10 w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#71717a] transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {result ? (
          <div className="space-y-5 py-2">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[#f7c61e]" />
              <div>
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                  Protocolo registrado
                </p>
                <h3 className="font-mono-spec text-lg font-semibold text-white">
                  {result.protocolId}
                </h3>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#a1a1aa]">
              Envie o protocolo para o WhatsApp da{" "}
              <strong className="text-white">{GEO_BRAND.name}</strong> para receber o orçamento oficial.
            </p>

            <div className="space-y-2 pt-1">
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                Abrir WhatsApp ({GEO_BRAND.whatsappDisplay})
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary h-11 w-full cursor-pointer rounded-xl text-xs font-medium"
              >
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <p className="font-mono-spec text-[11px] uppercase tracking-[0.14em] text-[#71717a]">
                Orçamento · {GEO_BRAND.whatsappDisplay}
              </p>
              <h3 className="font-display mt-1 text-xl font-semibold text-white">
                {prefill?.title ?? "Solicitar Efetivo"}
              </h3>
            </div>

            {(prefill?.recommendedAgents || prefill?.audience) && (
              <div className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-black/50 py-2.5 text-center">
                <div className="px-2">
                  <p className="text-[10px] text-[#71717a]">Cidade</p>
                  <p className="mt-0.5 truncate text-xs font-medium text-white">
                    {prefill.city ?? "Grande Vitória"}
                  </p>
                </div>
                <div className="px-2">
                  <p className="text-[10px] text-[#71717a]">Público</p>
                  <p className="font-mono-spec mt-0.5 text-xs font-medium text-white">
                    {prefill.audience ? prefill.audience.toLocaleString("pt-BR") : "—"}
                  </p>
                </div>
                <div className="px-2">
                  <p className="text-[10px] text-[#71717a]">Efetivo</p>
                  <p className="font-mono-spec mt-0.5 text-xs font-semibold text-[#f7c61e]">
                    {prefill.recommendedAgents ? `${prefill.recommendedAgents} prof.` : "—"}
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs text-[#a1a1aa]">Nome *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-sm text-white placeholder:text-[#52525b] focus:border-[#f7c61e] focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#a1a1aa]">WhatsApp *</span>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(27) 99999-0000"
                  className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-sm text-white placeholder:text-[#52525b] focus:border-[#f7c61e] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs text-[#a1a1aa]">Produtora / Empresa</span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-sm text-white placeholder:text-[#52525b] focus:border-[#f7c61e] focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#a1a1aa]">Data do evento</span>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-sm text-white focus:border-[#f7c61e] focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs text-[#a1a1aa]">Observações</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Local, horário ou necessidade de brigada..."
                className="w-full resize-none rounded-lg border border-white/12 bg-black px-3 py-2 text-sm text-white placeholder:text-[#52525b] focus:border-[#f7c61e] focus:outline-none"
              />
            </label>

            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  Gerar Protocolo & Enviar
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
