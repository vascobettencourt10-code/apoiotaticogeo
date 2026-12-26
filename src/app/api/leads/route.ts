import { NextResponse } from "next/server";
import { z } from "zod";
import { buildGeoWhatsAppUrl, GEO_BRAND } from "@/lib/brand";
import {
  createGeoLead,
  listGeoLeads,
  normalizeBrazilianWhatsApp,
} from "@/lib/lead-store";

const CreateLeadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome completo."),
  company: z.string().trim().max(120).optional(),
  whatsapp: z.string().trim().min(10, "Informe seu WhatsApp com DDD."),
  email: z.string().trim().email("E-mail inválido.").optional().or(z.literal("")),
  source: z
    .enum(["simulator", "ai_advisor", "ai_risk_audit", "bio_quick", "hero_cta", "division_card"])
    .default("simulator"),
  eventCategory: z
    .enum(["festival", "corporate", "wedding", "vip", "fair", "graduation"])
    .optional(),
  city: z.string().trim().max(80).optional(),
  audience: z.number().int().min(10).max(100000).optional(),
  eventDate: z.string().trim().max(40).optional(),
  recommendedAgents: z.number().int().min(1).max(500).optional(),
  dressCode: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(800).optional(),
});

export async function GET() {
  const leads = await listGeoLeads();
  return NextResponse.json({
    ok: true,
    count: leads.length,
    leads: leads.slice(0, 20).map((l) => ({
      id: l.id,
      city: l.city,
      eventCategory: l.eventCategory,
      audience: l.audience,
      priority: l.priority,
      createdAt: l.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreateLeadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 }
    );
  }

  const normalizedPhone = normalizeBrazilianWhatsApp(parsed.data.whatsapp);
  if (!normalizedPhone) {
    return NextResponse.json(
      { ok: false, error: "WhatsApp inválido. Use DDD + número (ex.: 27 99999-0000)." },
      { status: 400 }
    );
  }

  const lead = await createGeoLead({
    ...parsed.data,
    email: parsed.data.email || undefined,
    whatsapp: normalizedPhone,
  });

  const summaryLines = [
    `Olá *${GEO_BRAND.name}* (${GEO_BRAND.instagramHandle})!`,
    `Acabei de gerar um protocolo de segurança para evento no aplicativo:`,
    ``,
    `*Protocolo:* ${lead.id}`,
    `*Solicitante:* ${lead.name}${lead.company ? ` — ${lead.company}` : ""}`,
    lead.city ? `*Cidade:* ${lead.city}` : null,
    lead.audience ? `*Público estimado:* ${lead.audience.toLocaleString("pt-BR")} pessoas` : null,
    lead.eventDate ? `*Data prevista:* ${lead.eventDate}` : null,
    lead.recommendedAgents
      ? `*Efetivo sugerido:* ${lead.recommendedAgents} profissionais`
      : null,
    lead.dressCode ? `*Traje:* ${lead.dressCode}` : null,
    lead.notes ? `*Detalhes:* ${lead.notes}` : null,
  ].filter(Boolean);

  return NextResponse.json({
    ok: true,
    lead,
    whatsappUrl: buildGeoWhatsAppUrl(summaryLines.join("\n")),
  });
}
