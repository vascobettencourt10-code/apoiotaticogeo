"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bot,
  Check,
  Copy,
  FileText,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Sliders,
  UserPlus,
} from "lucide-react";
import { buildGeoVCard, buildGeoWhatsAppUrl, GEO_BRAND } from "@/lib/brand";
import { LeadModal } from "./LeadModal";

const BIO_GALLERY = [
  {
    title: "Equipe Padronizada",
    tag: "9 Finais de Semana",
    image: "/images/real/post04-equipe-9semanas.jpg",
    pos: "object-[50%_24%]",
  },
  {
    title: "Social Executivo",
    tag: "Villaggio Eventos",
    image: "/images/real/post10-villaggio.jpg",
    pos: "object-[50%_15%]",
  },
  {
    title: "Brigada de Eventos",
    tag: "Prontidão Total",
    image: "/images/real/post06-brigada.jpg",
    pos: "object-[50%_18%]",
  },
  {
    title: "Honraria Oficial",
    tag: "Câmara Municipal",
    image: "/images/real/post02-camara-reconhecimento.jpg",
    pos: "object-[50%_24%]",
  },
] as const;

export function BioHubClient() {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  function handleSaveVCard() {
    const vcf = buildGeoVCard();
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Apoio-Tatico-GEO.vcf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleCopyPhone() {
    navigator.clipboard.writeText(GEO_BRAND.whatsappDisplay);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#050507] bg-tactical-grid px-4 py-10 text-[#f5f5f7] sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(247,198,30,0.16),transparent_65%)]"
      />

      <div className="w-full max-w-md space-y-4">
        {/* Identity Header Card */}
        <section className="apple-glass-gold rounded-[30px] p-6 text-center sm:p-7">
          <div className="relative mx-auto h-22 w-22">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-full bg-[#f7c61e]/25 blur-xl"
            />
            <img
              src="/images/geo-shield.png"
              alt="Brasão Oficial Apoio Tático GEO"
              className="relative h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(247,198,30,0.4)]"
            />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Atendimento Comercial Ativo · Eventos
          </div>

          <h1 className="font-crest mt-3 text-2xl font-bold tracking-[0.12em] text-white">
            GEO SEGURANÇA
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#f7c61e]">
            Apoio Tático · {GEO_BRAND.motto}
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-[#b4b4c4]">
            Empresa Registrada · {GEO_BRAND.meaning} &amp; Brigada de Eventos na Grande Vitória e Espírito Santo.
          </p>
          <p className="font-mono-spec mt-2 text-[10px] uppercase tracking-[0.16em] text-[#7c7c8c]">
            {GEO_BRAND.instagramHandle} · {GEO_BRAND.cnpjMasked.split("·")[0].trim()}
          </p>
        </section>

        {/* Primary Gold WhatsApp CTA */}
        <a
          href={buildGeoWhatsAppUrl(
            `Olá ${GEO_BRAND.name}! Vim pelo link da bio (${GEO_BRAND.instagramHandle}) e gostaria de um orçamento de segurança para evento.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-geo-gold flex min-h-[58px] w-full items-center justify-between rounded-2xl px-5"
        >
          <span className="flex items-center gap-3 text-left">
            <MessageCircle className="h-5 w-5 shrink-0" />
            <span>
              <span className="block text-sm font-bold leading-tight">
                Orçamento Rápido no WhatsApp
              </span>
              <span className="font-mono-spec block text-[11px] font-medium opacity-80">
                {GEO_BRAND.whatsappDisplay} · Comando Operacional
              </span>
            </span>
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0" />
        </a>

        {/* 2x2 Apple Glass Interactive Action Bento */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/#ia-command"
            className="apple-card apple-card-hover flex flex-col items-start rounded-2xl p-4"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f7c61e]/30 bg-[#f7c61e]/12 text-[#f7c61e]">
              <Bot className="h-4 w-4" />
            </div>
            <p className="mt-3 text-xs font-bold text-white">GEO Command IA</p>
            <p className="mt-0.5 text-[11px] text-[#9898a6]">
              Consultor tático ao vivo
            </p>
          </Link>

          <Link
            href="/#simulador"
            className="apple-card apple-card-hover flex flex-col items-start rounded-2xl p-4"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f7c61e]/30 bg-[#f7c61e]/12 text-[#f7c61e]">
              <Sliders className="h-4 w-4" />
            </div>
            <p className="mt-3 text-xs font-bold text-white">Simular Efetivo</p>
            <p className="mt-0.5 text-[11px] text-[#9898a6]">
              Calcule agentes e brigada
            </p>
          </Link>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="apple-card apple-card-hover flex cursor-pointer flex-col items-start rounded-2xl p-4 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f7c61e]/30 bg-[#f7c61e]/12 text-[#f7c61e]">
              <FileText className="h-4 w-4" />
            </div>
            <p className="mt-3 text-xs font-bold text-white">Gerar Protocolo</p>
            <p className="mt-0.5 text-[11px] text-[#9898a6]">
              Proposta para produtoras
            </p>
          </button>

          <button
            type="button"
            onClick={handleSaveVCard}
            className="apple-card apple-card-hover flex cursor-pointer flex-col items-start rounded-2xl p-4 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f7c61e]/30 bg-[#f7c61e]/12 text-[#f7c61e]">
              <UserPlus className="h-4 w-4" />
            </div>
            <p className="mt-3 text-xs font-bold text-white">Salvar Contato</p>
            <p className="mt-0.5 text-[11px] text-[#9898a6]">
              Agenda iPhone / Android
            </p>
          </button>
        </div>

        {/* Real Operations Mini Proof Grid */}
        <section className="apple-glass rounded-[26px] p-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="font-mono-spec inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f7c61e]">
              <Award className="h-3.5 w-3.5" />
              Operações Reais em Campo
            </span>
            <Link
              href="/#operacoes"
              className="text-[11px] font-medium text-[#b4b4c4] hover:text-white"
            >
              Ver todas
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {BIO_GALLERY.map((item) => (
              <Link
                key={item.title}
                href="/#operacoes"
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${item.pos}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute inset-x-2.5 bottom-2">
                  <p className="text-[11px] font-bold leading-tight text-white">{item.title}</p>
                  <p className="font-mono-spec text-[9px] uppercase tracking-wider text-[#f7c61e]">
                    {item.tag}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Secondary Navigation Links */}
        <div className="space-y-2">
          <Link
            href="/"
            className="apple-card apple-card-hover flex min-h-[52px] items-center justify-between rounded-2xl px-4 text-xs font-semibold text-white"
          >
            <span className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-[#f7c61e]" />
              Experiência Completa Apoio Tático GEO
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#9898a6]" />
          </Link>

          <a
            href={GEO_BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="apple-card apple-card-hover flex min-h-[52px] items-center justify-between rounded-2xl px-4 text-xs font-semibold text-white"
          >
            <span className="flex items-center gap-3">
              <Instagram className="h-4 w-4 text-[#f7c61e]" />
              Instagram Oficial · {GEO_BRAND.instagramHandle}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#9898a6]" />
          </a>

          <button
            type="button"
            onClick={handleCopyPhone}
            className="apple-card apple-card-hover flex min-h-[50px] w-full cursor-pointer items-center justify-between rounded-2xl px-4 text-xs font-semibold text-[#d4d4df]"
          >
            <span className="flex items-center gap-3">
              {copiedPhone ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4 text-[#f7c61e]" />
              )}
              {copiedPhone
                ? "Número copiado para a área de transferência!"
                : `Copiar WhatsApp · ${GEO_BRAND.whatsappDisplay}`}
            </span>
          </button>
        </div>

        <p className="pt-2 text-center font-mono-spec text-[10px] uppercase tracking-[0.22em] text-[#6d6d7c]">
          {GEO_BRAND.name} · {GEO_BRAND.region} · {GEO_BRAND.motto}
        </p>
      </div>

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={{
          source: "bio_quick",
          title: "Solicitação Rápida via /bio",
        }}
      />
    </main>
  );
}
