import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import {
  buildGeoWhatsAppUrl,
  GEO_BRAND,
  type EventCategoryId,
} from "@/lib/brand";
import { createGeoLead, normalizeBrazilianWhatsApp } from "@/lib/lead-store";
import { calculateTacticalEstimate } from "@/lib/tactical-estimator";

export const maxDuration = 30;

const SYSTEM_PROMPT = `Você é a **GEO Command IA**, consultora tática e comercial especialista da **${GEO_BRAND.name}** (${GEO_BRAND.instagramHandle}), empresa 100% dedicada à **Segurança de Eventos** na Grande Vitória e Espírito Santo (Vitória, Vila Velha, Serra, Cariacica, Guarapari e Viana).

Regras de atuação:
- Fale sempre em português do Brasil, com tom executivo, claro, preciso e padrão Apple empresarial — sem exageros nem jargões agressivos.
- A GEO atua EXCLUSIVAMENTE em eventos: shows, festivais, eventos corporativos, congressos, feiras, casamentos de alto padrão, formaturas, festas privadas e proteção VIP/camarim. Se perguntarem sobre vigilância patrimonial fixa de condomínios/lojas, esclareça educadamente que nosso foco é 100% especializado em eventos.
- SEMPRE acione a ferramenta \`dimensionar_efetivo\` quando o cliente mencionar público, tipo de evento, cidade ou duração.
- Acione \`analisar_riscos_evento\` quando pedirem plano de segurança, vulnerabilidades, checklist ou protocolo.
- Acione \`registrar_proposta_lead\` quando o cliente fornecer nome + WhatsApp para receber proposta comercial oficial.
- Ao final de uma recomendação técnica, convide objetivamente o cliente a gerar o protocolo comercial ou chamar o comando no WhatsApp.`;

function extractLastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.role !== "user") continue;
    const textPart = m.parts?.find((p) => p.type === "text");
    if (textPart && "text" in textPart && typeof textPart.text === "string") {
      return textPart.text;
    }
  }
  return "";
}

function parseEventIntentFromText(text: string): {
  category: EventCategoryId;
  audience: number;
  venueType: "indoor" | "outdoor" | "multi";
  durationHours: 4 | 6 | 8 | 12 | 24;
  hasOpenBar: boolean;
  hasVipGuests: boolean;
  city: string;
} {
  const lower = text.toLowerCase();

  let category: EventCategoryId = "corporate";
  if (lower.includes("show") || lower.includes("festival") || lower.includes("arena") || lower.includes("balada") || lower.includes("festa")) {
    category = "festival";
  } else if (lower.includes("casamento") || lower.includes("noiv") || lower.includes("15 anos") || lower.includes("gala")) {
    category = "wedding";
  } else if (lower.includes("vip") || lower.includes("artista") || lower.includes("camarim") || lower.includes("privad") || lower.includes("celebridade")) {
    category = "vip";
  } else if (lower.includes("formatura") || lower.includes("baile")) {
    category = "graduation";
  } else if (lower.includes("feira") || lower.includes("expo") || lower.includes("pavilh")) {
    category = "fair";
  }

  // Extract audience number (supports Brazilian dotted thousands like "2.500" and "2 mil")
  let audience = category === "festival" ? 1200 : category === "wedding" ? 280 : category === "vip" ? 120 : 400;
  const milMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*mil/);
  const dottedMatch = lower.match(/(\d{1,2}\.\d{3})\s*(?:pessoas|convidados|participantes|pax|público|publico|lugares)?/);
  const numMatch = lower.match(/(?<![.\d])(\d{2,5})\s*(?:pessoas|convidados|participantes|pax|público|publico|lugares)/);
  if (milMatch) {
    audience = Math.round(parseFloat(milMatch[1].replace(",", ".")) * 1000);
  } else if (dottedMatch) {
    const val = parseInt(dottedMatch[1].replace(/\./g, ""), 10);
    if (val >= 20 && val <= 50000) audience = val;
  } else if (numMatch) {
    const val = parseInt(numMatch[1], 10);
    if (val >= 20 && val <= 50000) audience = val;
  }

  const venueType: "indoor" | "outdoor" | "multi" =
    lower.includes("abert") || lower.includes("praia") || lower.includes("arena") || lower.includes("campo") || lower.includes("sítio") || lower.includes("sitio") || lower.includes("parque") || lower.includes("sunset")
      ? "outdoor"
      : lower.includes("ambientes") || lower.includes("andares") || lower.includes("pavilh")
        ? "multi"
        : "indoor";

  let durationHours: 4 | 6 | 8 | 12 | 24 = 8;
  if (lower.includes("24") || lower.includes("dias") || lower.includes("fim de semana")) durationHours = 24;
  else if (lower.includes("12h") || lower.includes("12 horas")) durationHours = 12;
  else if (lower.includes("6h") || lower.includes("6 horas")) durationHours = 6;
  else if (lower.includes("4h") || lower.includes("4 horas")) durationHours = 4;

  const hasOpenBar =
    lower.includes("open bar") ||
    lower.includes("openbar") ||
    lower.includes("bebida") ||
    lower.includes("álcool") ||
    lower.includes("alcool") ||
    category === "festival" ||
    category === "graduation";

  const hasVipGuests =
    lower.includes("vip") ||
    lower.includes("camarim") ||
    lower.includes("artista") ||
    lower.includes("autoridade") ||
    lower.includes("executivo") ||
    category === "vip";

  let city = "Vitória";
  if (lower.includes("vila velha") || lower.includes("praia da costa") || lower.includes("itaparica")) city = "Vila Velha";
  else if (lower.includes("serra") || lower.includes("laranjeiras") || lower.includes("manguinhos")) city = "Serra";
  else if (lower.includes("cariacica") || lower.includes("campo grande")) city = "Cariacica";
  else if (lower.includes("guarapari") || lower.includes("meaípe") || lower.includes("meaipe") || lower.includes("enseada azul")) city = "Guarapari";
  else if (lower.includes("viana")) city = "Viana";

  return { category, audience, venueType, durationHours, hasOpenBar, hasVipGuests, city };
}

function buildRiskMatrix(input: {
  category: EventCategoryId;
  audience: number;
  venueType: "indoor" | "outdoor" | "multi";
  hasOpenBar: boolean;
  hasVipGuests: boolean;
  city: string;
}) {
  return {
    city: input.city,
    pillars: [
      {
        area: "Controle de Acesso & Triagem",
        priority: "CRÍTICO",
        protocol:
          input.category === "wedding" || input.category === "corporate"
            ? "Lista nominal digital com recepção discreta, validação de fornecedores e fluxo sem filas."
            : "Triagem preventiva em corredor duplo com agentes masculinos e femininas e detector manual.",
      },
      {
        area: "Perímetro & Estacionamento",
        priority: input.venueType === "outdoor" ? "CRÍTICO" : "ALTO",
        protocol:
          "Monitoramento constante de acessos secundários, embarque/desembarque VIP e proteção de veículos.",
      },
      {
        area: "Prevenção Interna & Desescalada",
        priority: input.hasOpenBar ? "CRÍTICO" : "ALTO",
        protocol:
          "Ronda silenciosa com abordagem verbal humanizada e contenção preventiva em áreas de bar e pista.",
      },
      {
        area: "Camarim, Palco & Ativos",
        priority: input.hasVipGuests ? "CRÍTICO" : "MODERADO",
        protocol:
          "Posto fixo exclusivo para convidados VIP, artistas, equipamentos de som/luz e controle de backstage.",
      },
      {
        area: "Comando & Comunicação Digital",
        priority: "ALTO",
        protocol:
          "Coordenação dedicada em rádio digital criptografado integrada diretamente ao produtor do evento.",
      },
    ],
  };
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { messages?: UIMessage[] };
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const hasGatewayAuth = Boolean(
    process.env.AI_GATEWAY_API_KEY?.trim() || process.env.VERCEL_OIDC_TOKEN?.trim()
  );

  const tools = {
    dimensionar_efetivo: tool({
      description:
        "Calcula o dimensionamento técnico de efetivo da Apoio Tático GEO para um evento na Grande Vitória (agentes masculinos, femininas, coordenadores, traje, camadas de cobertura e protocolo).",
      inputSchema: z.object({
        category: z.enum(["festival", "corporate", "wedding", "vip", "fair", "graduation"]),
        audience: z.number().min(20).max(50000),
        venueType: z.enum(["indoor", "outdoor", "multi"]).default("indoor"),
        durationHours: z.union([z.literal(4), z.literal(6), z.literal(8), z.literal(12), z.literal(24)]).default(8),
        hasOpenBar: z.boolean().default(false),
        hasVipGuests: z.boolean().default(false),
        city: z.string().default("Vitória"),
      }),
      execute: async (input) => {
        const estimate = calculateTacticalEstimate(input);
        return {
          ...estimate,
          audience: input.audience,
          city: input.city,
          durationHours: input.durationHours,
          category: input.category,
        };
      },
    }),

    analisar_riscos_evento: tool({
      description:
        "Gera a matriz de 5 pilares de vulnerabilidade e protocolos de prevenção para o evento.",
      inputSchema: z.object({
        category: z.enum(["festival", "corporate", "wedding", "vip", "fair", "graduation"]),
        audience: z.number().min(20).max(50000),
        venueType: z.enum(["indoor", "outdoor", "multi"]).default("indoor"),
        hasOpenBar: z.boolean().default(false),
        hasVipGuests: z.boolean().default(false),
        city: z.string().default("Vitória"),
      }),
      execute: async (input) => buildRiskMatrix(input),
    }),

    registrar_proposta_lead: tool({
      description:
        "Registra uma solicitação comercial oficial do cliente na Apoio Tático GEO, gera protocolo e link direto de WhatsApp.",
      inputSchema: z.object({
        name: z.string().min(2),
        whatsapp: z.string().min(10),
        company: z.string().optional(),
        city: z.string().optional(),
        eventCategory: z.enum(["festival", "corporate", "wedding", "vip", "fair", "graduation"]).optional(),
        audience: z.number().int().optional(),
        eventDate: z.string().optional(),
        notes: z.string().optional(),
      }),
      execute: async (input) => {
        const normalized = normalizeBrazilianWhatsApp(input.whatsapp);
        if (!normalized) {
          return { ok: false, error: "WhatsApp inválido. Informe DDD + número." };
        }
        const lead = await createGeoLead({
          ...input,
          whatsapp: normalized,
          source: "ai_advisor",
        });
        const waMsg = `Olá ${GEO_BRAND.name}! Sou ${lead.name}. Registrei o protocolo ${lead.id} via GEO Command IA${
          lead.city ? ` para evento em ${lead.city}` : ""
        }${lead.audience ? ` (${lead.audience} pessoas)` : ""}.`;
        return {
          ok: true,
          protocolId: lead.id,
          priority: lead.priority,
          whatsappUrl: buildGeoWhatsAppUrl(waMsg),
        };
      },
    }),
  };

  if (hasGatewayAuth) {
    try {
      const modelId = process.env.GEO_AI_MODEL?.trim() || "openai/gpt-4.1-mini";
      const result = streamText({
        model: modelId,
        system: SYSTEM_PROMPT,
        messages: await convertToModelMessages(messages),
        tools,
        stopWhen: stepCountIs(5),
      });
      return result.toUIMessageStreamResponse();
    } catch {
      // Fallback to deterministic tactical engine stream below
    }
  }

  const lastText = extractLastUserText(messages);
  const parsed = parseEventIntentFromText(lastText);
  const estimate = calculateTacticalEstimate(parsed);
  const risks = buildRiskMatrix(parsed);
  const wantsRisk =
    lastText.toLowerCase().includes("risco") ||
    lastText.toLowerCase().includes("plano") ||
    lastText.toLowerCase().includes("protocolo") ||
    lastText.toLowerCase().includes("checklist");

  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const callId1 = `call_dim_${Date.now().toString(36)}`;
      writer.write({
        type: "tool-input-available",
        toolCallId: callId1,
        toolName: "dimensionar_efetivo",
        input: parsed,
      });
      writer.write({
        type: "tool-output-available",
        toolCallId: callId1,
        output: {
          ...estimate,
          audience: parsed.audience,
          city: parsed.city,
          durationHours: parsed.durationHours,
          category: parsed.category,
        },
      });

      if (wantsRisk) {
        const callId2 = `call_risk_${Date.now().toString(36)}`;
        writer.write({
          type: "tool-input-available",
          toolCallId: callId2,
          toolName: "analisar_riscos_evento",
          input: parsed,
        });
        writer.write({
          type: "tool-output-available",
          toolCallId: callId2,
          output: risks,
        });
      }

      const reply = [
        `Análise tática concluída para seu evento em **${parsed.city}** (${parsed.audience.toLocaleString("pt-BR")} pessoas · ${parsed.durationHours === 24 ? "operação multi-turnos" : `${parsed.durationHours}h`}).`,
        ``,
        `• **Efetivo recomendado:** **${estimate.totalAgents} profissionais** (${estimate.maleAgents} agentes + ${estimate.femaleAgents} agentes femininas + ${estimate.coordinators} ${estimate.coordinators > 1 ? "coordenadores dedicados" : "coordenador dedicado"}).`,
        `• **Padrão de traje:** ${estimate.dressCode}.`,
        `• **Nível operacional:** ${estimate.riskTier} (${estimate.ratioLabel}).`,
        `• **Camadas de proteção:** ${estimate.coverageLayers.join(" · ")}.`,
        ``,
        `Se quiser travar essa escala e receber a proposta comercial oficial com o protocolo **${estimate.protocolCode}**, me envie seu **nome, data do evento e WhatsApp** (ou clique no botão de proposta logo abaixo).`,
      ].join("\n");

      const textId = `txt_${Date.now().toString(36)}`;
      writer.write({ type: "text-start", id: textId });
      writer.write({ type: "text-delta", id: textId, delta: reply });
      writer.write({ type: "text-end", id: textId });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
