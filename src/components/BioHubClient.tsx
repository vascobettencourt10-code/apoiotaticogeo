"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Copy, UserPlus } from "lucide-react";
import { buildGeoVCard, buildGeoWhatsAppUrl, GEO_BRAND } from "@/lib/brand";
import { GeoShieldSvg, InstagramSvg, SparkStarSvg, WhatsAppSvg } from "./BrandSvgs";
import { LeadModal } from "./LeadModal";

const BIO_GALLERY = [
  {
    title: "Formação Tática",
    image: "/images/real/post04-equipe-9semanas.jpg",
    pos: "object-[50%_24%]",
  },
  {
    title: "Social Executivo",
    image: "/images/real/post10-villaggio.jpg",
    pos: "object-[50%_15%]",
  },
  {
    title: "Brigada",
    image: "/images/real/post06-brigada.jpg",
    pos: "object-[50%_18%]",
  },
  {
    title: "Honraria Câmara",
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
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-10 text-[#f5f5f7]">
      <div className="w-full max-w-[400px] space-y-5">
        {/* Pure SVG Brand Header */}
        <header className="flex flex-col items-center text-center">
          <GeoShieldSvg className="h-20 w-18" />
          <h1 className="font-crest mt-4 text-xl font-bold tracking-[0.14em] text-white">
            GEO SEGURANÇA
          </h1>
          <p className="mt-1 text-xs text-[#a1a1aa]">
            Apoio Tático · Segurança &amp; Brigada de Eventos
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#f7c61e]">
            {GEO_BRAND.instagramHandle} · {GEO_BRAND.motto}
          </p>
        </header>

        {/* Primary WhatsApp CTA — Clean & Unmistakable */}
        <a
          href={buildGeoWhatsAppUrl(
            `Olá ${GEO_BRAND.name}! Vim pelo link da bio (${GEO_BRAND.instagramHandle}) e gostaria de solicitar um orçamento para meu evento.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary flex h-14 w-full items-center justify-between rounded-2xl px-5"
        >
          <span className="flex items-center gap-3 text-left">
            <WhatsAppSvg className="h-5 w-5 shrink-0" />
            <span>
              <span className="block text-sm font-bold leading-tight">
                Falar no WhatsApp
              </span>
              <span className="block text-[11px] opacity-80">
                Orçamento rápido com o Comando
              </span>
            </span>
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0" />
        </a>

        {/* Clean Interactive Action List */}
        <div className="surface-panel divide-y divide-white/[0.08] overflow-hidden rounded-2xl">
          <Link
            href="/#simular"
            className="flex items-center justify-between px-4 py-3.5 transition hover:bg-white/[0.04]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f7c61e]/15 text-[#f7c61e]">
                <SparkStarSvg className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Montar Equipe &amp; IA</p>
                <p className="text-xs text-[#a1a1aa]">Simule agentes, traje e brigada</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#71717a]" />
          </Link>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition hover:bg-white/[0.04]"
          >
            <div>
              <p className="text-sm font-semibold text-white">Pedir Proposta Comercial</p>
              <p className="text-xs text-[#a1a1aa]">Protocolo rápido para produtoras</p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#71717a]" />
          </button>

          <button
            type="button"
            onClick={handleSaveVCard}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition hover:bg-white/[0.04]"
          >
            <div>
              <p className="text-sm font-semibold text-white">Salvar Contato na Agenda</p>
              <p className="text-xs text-[#a1a1aa]">Cartão .vcf para iPhone e Android</p>
            </div>
            <UserPlus className="h-4 w-4 text-[#f7c61e]" />
          </button>

          <button
            type="button"
            onClick={handleCopyPhone}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition hover:bg-white/[0.04]"
          >
            <div>
              <p className="text-sm font-semibold text-white">
                {copiedPhone ? "Contato copiado!" : "Copiar Telefone Oficial"}
              </p>
              <p className="font-mono-spec text-xs text-[#a1a1aa]">
                {GEO_BRAND.whatsappDisplay}
              </p>
            </div>
            {copiedPhone ? (
              <Check className="h-4 w-4 text-[#f7c61e]" />
            ) : (
              <Copy className="h-4 w-4 text-[#71717a]" />
            )}
          </button>
        </div>

        {/* Clean 2x2 Real Photo Proof */}
        <div>
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a1a1aa]">
              Operações Reais
            </span>
            <Link
              href="/#operacoes"
              className="text-xs font-medium text-[#f7c61e] hover:underline"
            >
              Ver todas
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {BIO_GALLERY.map((item) => (
              <Link
                key={item.title}
                href="/#operacoes"
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b0d]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-black">
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${item.pos}`}
                  />
                </div>
                <p className="px-3 py-2 text-xs font-medium text-[#e4e4e7]">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Pure SVG Footer Links */}
        <footer className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-[#a1a1aa]">
          <Link href="/" className="font-medium transition hover:text-white">
            Abrir site completo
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
        </footer>
      </div>

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={{
          source: "bio_quick",
          title: "Pedir Proposta",
        }}
      />
    </main>
  );
}
