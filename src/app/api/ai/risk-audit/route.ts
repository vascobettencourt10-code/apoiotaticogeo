import { generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { type EventCategoryId } from "@/lib/brand";
import { calculateTacticalEstimate } from "@/lib/tactical-estimator";

export const maxDuration = 30;

const AuditRequestSchema = z.object({
  briefing: z.string().trim().min(12, "Descreva seu evento com pelo menos 12 caracteres.").max(1500),
});

function deterministicParse(briefing: string) {
  const lower = briefing.toLowerCase();

  let category: EventCategoryId = "corporate";
  if (lower.includes("show") || lower.includes("festival") || lower.includes("arena") || lower.includes("dj") || lower.includes("festa") || lower.includes("funk") || lower.includes("sertanejo")) {
    category = "festival";
  } else if (lower.includes("casamento") || lower.includes("noiv") || lower.includes("15 anos") || lower.includes("cerimonial")) {
    category = "wedding";
  } else if (lower.includes("vip") || lower.includes("artista") || lower.includes("camarim") || lower.includes("privad") || lower.includes("lancha") || lower.includes("condom")) {
    category = "vip";
  } else if (lower.includes("formatura") || lower.includes("baile")) {
    category = "graduation";
  } else if (lower.includes("feira") || lower.includes("expo") || lower.includes("stand")) {
    category = "fair";
  }

  let audience = category === "festival" ? 1500 : category === "wedding" ? 300 : category === "vip" ? 100 : 450;
  const milMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*mil/);
  const dottedMatch = lower.match(/(\d{1,2}\.\d{3})\s*(?:pessoas|convidados|participantes|pax|público|publico)?/);
  const numMatch = lower.match(/(?<![.\d])(\d{2,5})\s*(?:pessoas|convidados|participantes|pax|público|publico)/);
  const rawNum = lower.match(/(?<![.\d])(\d{3,5})(?![.\d])/);
  if (milMatch) {
    audience = Math.round(parseFloat(milMatch[1].replace(",", ".")) * 1000);
  } else if (dottedMatch) {
    audience = Math.min(50000, Math.max(20, parseInt(dottedMatch[1].replace(/\./g, ""), 10)));
  } else if (numMatch) {
    audience = Math.min(50000, Math.max(20, parseInt(numMatch[1], 10)));
  } else if (rawNum) {
    const val = parseInt(rawNum[1], 10);
    if (val >= 50 && val <= 30000 && val !== 2025 && val !== 2026 && val !== 2027) audience = val;
  }

  const venueType: "indoor" | "outdoor" | "multi" =
    lower.includes("praia") || lower.includes("abert") || lower.includes("arena") || lower.includes("sítio") || lower.includes("sitio") || lower.includes("parque") || lower.includes("sunset")
      ? "outdoor"
      : lower.includes("ambientes") || lower.includes("salas") || lower.includes("pavilhões") || lower.includes("andares")
        ? "multi"
        : "indoor";

  let durationHours: 4 | 6 | 8 | 12 | 24 = 8;
  if (lower.includes("24h") || lower.includes("2 dias") || lower.includes("3 dias") || lower.includes("fim de semana")) durationHours = 24;
  else if (lower.includes("12h") || lower.includes("12 horas") || lower.includes("madrugada")) durationHours = 12;
  else if (lower.includes("6h") || lower.includes("6 horas")) durationHours = 6;
  else if (lower.includes("4h") || lower.includes("4 horas")) durationHours = 4;

  const hasOpenBar =
    lower.includes("open bar") ||
    lower.includes("openbar") ||
    lower.includes("bebida") ||
    lower.includes("drink") ||
    lower.includes("chopp") ||
    category === "festival" ||
    category === "graduation";

  const hasVipGuests =
    lower.includes("vip") ||
    lower.includes("camarote") ||
    lower.includes("artista") ||
    lower.includes("autoridade") ||
    lower.includes("palestrante") ||
    lower.includes("empresário") ||
    category === "vip";

  let city = "Vitória";
  if (lower.includes("vila velha") || lower.includes("praia da costa") || lower.includes("itaparica") || lower.includes("itapuã")) city = "Vila Velha";
  else if (lower.includes("serra") || lower.includes("laranjeiras") || lower.includes("manguinhos") || lower.includes("jacaraípe")) city = "Serra";
  else if (lower.includes("cariacica") || lower.includes("campo grande")) city = "Cariacica";
  else if (lower.includes("guarapari") || lower.includes("meaípe") || lower.includes("meaipe") || lower.includes("enseada azul")) city = "Guarapari";
  else if (lower.includes("viana")) city = "Viana";

  return { category, audience, venueType, durationHours, hasOpenBar, hasVipGuests, city };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsedBody = AuditRequestSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(
      { ok: false, error: parsedBody.error.issues[0]?.message ?? "Briefing inválido." },
      { status: 400 }
    );
  }

  const briefing = parsedBody.data.briefing;
  const extracted = deterministicParse(briefing);
  const estimate = calculateTacticalEstimate(extracted);

  let executiveSummary = `Operação calibrada para ${extracted.audience.toLocaleString("pt-BR")} pessoas em ${extracted.city}, com foco em prevenção silenciosa, fluidez de acesso e comando centralizado via rádio digital. Escala recomendada de ${estimate.totalAgents} profissionais sob padrão ${estimate.riskTier}.`;
  let criticalPoints = [
    extracted.hasOpenBar
      ? "Monitoramento preventivo em ilhas de bar e controle de fluxo para evitar gargalos e conflitos."
      : "Triagem ágil na portaria principal para eliminar filas na chegada do público.",
    extracted.hasVipGuests
      ? "Corredor dedicado e proteção discreta para convidados VIP, autoridades ou camarins."
      : "Cobertura perimetral de acessos secundários, docas de fornecedores e estacionamento.",
    extracted.venueType === "outdoor"
      ? "Blindagem de perímetro aberto com rondas sincronizadas e ponto de observação elevado."
      : "Integração direta entre coordenação GEO, cerimonial e brigada/produção local.",
  ];
  let aiPoweredBy: "vercel_ai_gateway" | "geo_tactical_engine" = "geo_tactical_engine";

  const hasGatewayAuth = Boolean(
    process.env.AI_GATEWAY_API_KEY?.trim() || process.env.VERCEL_OIDC_TOKEN?.trim()
  );

  if (hasGatewayAuth) {
    try {
      const modelId = process.env.GEO_AI_MODEL?.trim() || "openai/gpt-4.1-mini";
      const { text } = await generateText({
        model: modelId,
        prompt: `Você é o Diretor de Operações da Apoio Tático GEO (segurança exclusiva de eventos na Grande Vitória - ES).
Analise o briefing abaixo e responda SOMENTE em JSON válido com as chaves:
- "executiveSummary": resumo executivo de 2 frases, tom Apple empresarial, direto e específico para o evento.
- "criticalPoints": array com exatamente 3 recomendações táticas práticas e específicas para este cenário.

Briefing do cliente: "${briefing}"
Parâmetros calculados: ${estimate.totalAgents} profissionais (${estimate.maleAgents} agentes, ${estimate.femaleAgents} agentes femininas, ${estimate.coordinators} coordenadores), cidade ${extracted.city}, nível ${estimate.riskTier}, traje ${estimate.dressCode}.`,
      });

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const aiJson = JSON.parse(jsonMatch[0]) as {
          executiveSummary?: string;
          criticalPoints?: string[];
        };
        if (aiJson.executiveSummary) executiveSummary = aiJson.executiveSummary;
        if (Array.isArray(aiJson.criticalPoints) && aiJson.criticalPoints.length >= 2) {
          criticalPoints = aiJson.criticalPoints.slice(0, 3);
        }
        aiPoweredBy = "vercel_ai_gateway";
      }
    } catch {
      // Keep deterministic executive analysis cleanly
    }
  }

  return NextResponse.json({
    ok: true,
    aiPoweredBy,
    extracted,
    estimate,
    executiveSummary,
    criticalPoints,
  });
}
