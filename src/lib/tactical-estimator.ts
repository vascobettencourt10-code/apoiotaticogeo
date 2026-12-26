import type { EventCategoryId } from "./brand";

export interface SimulatorInput {
  category: EventCategoryId;
  audience: number;
  venueType: "indoor" | "outdoor" | "multi";
  durationHours: 4 | 6 | 8 | 12 | 24;
  hasOpenBar: boolean;
  hasVipGuests: boolean;
  city: string;
}

export interface TacticalEstimate {
  protocolCode: string;
  totalAgents: number;
  maleAgents: number;
  femaleAgents: number;
  coordinators: number;
  dressCode: string;
  riskTier: "Padrão Executivo" | "Reforçado Tático" | "Máxima Blindagem";
  coverageLayers: string[];
  operationalNote: string;
  ratioLabel: string;
}

const CATEGORY_META: Record<
  EventCategoryId,
  {
    label: string;
    baseRatio: number; // 1 agent per N guests
    femaleShare: number;
    dressCode: string;
    baseLayers: string[];
  }
> = {
  festival: {
    label: "Show / Festival / Arena",
    baseRatio: 65,
    femaleShare: 0.25,
    dressCode: "Tático Evento · Preto Fosco + Rádio Digital",
    baseLayers: ["Triagem & Revista", "Perímetro Externo", "Front-Stage & Palco", "Ronda Interna"],
  },
  corporate: {
    label: "Corporativo / Congresso",
    baseRatio: 95,
    femaleShare: 0.3,
    dressCode: "Social Executivo · Terno Escuro & Ponto Acústico",
    baseLayers: ["Credenciamento VIP", "Controle de Auditórios", "Proteção de Equipamentos", "Recepção Executiva"],
  },
  wedding: {
    label: "Casamento / Gala Social",
    baseRatio: 85,
    femaleShare: 0.25,
    dressCode: "Black-Tie / Social Sob Medida",
    baseLayers: ["Lista Nominal Discreta", "Valet & Estacionamento", "Apoio Cerimonial", "Proteção de Presentes"],
  },
  vip: {
    label: "Privado / VIP / Artistas",
    baseRatio: 38,
    femaleShare: 0.25,
    dressCode: "Executivo Discreto · Ponto Acústico Transparente",
    baseLayers: ["Perímetro Fechado", "Acompanhamento VIP", "Controle Nominal Rigoroso", "Rota de Embarque"],
  },
  fair: {
    label: "Feira / Exposição",
    baseRatio: 110,
    femaleShare: 0.25,
    dressCode: "Social Operacional · Identificação GEO",
    baseLayers: ["Portões de Carga & Expositores", "Fluxo de Pavilhão", "Controle de Credenciais", "Ronda Noturna"],
  },
  graduation: {
    label: "Formatura / Baile de Gala",
    baseRatio: 70,
    femaleShare: 0.3,
    dressCode: "Social Executivo · Alta Presença",
    baseLayers: ["Acesso de Formandos & Convidados", "Área Open Bar", "Estacionamento", "Palco & Banda"],
  },
};

export const EVENT_CATEGORY_OPTIONS: { id: EventCategoryId; label: string; short: string }[] = [
  { id: "festival", label: "Show & Festival", short: "Shows" },
  { id: "corporate", label: "Corporativo", short: "Corporativo" },
  { id: "wedding", label: "Casamento & Gala", short: "Casamentos" },
  { id: "vip", label: "Privado & VIP", short: "VIP" },
  { id: "graduation", label: "Formatura", short: "Formaturas" },
  { id: "fair", label: "Feira & Expo", short: "Feiras" },
];

export function calculateTacticalEstimate(input: SimulatorInput): TacticalEstimate {
  const meta = CATEGORY_META[input.category];

  let factor = 1;
  if (input.venueType === "outdoor") factor *= 1.22;
  if (input.venueType === "multi") factor *= 1.18;
  if (input.hasOpenBar) factor *= 1.2;
  if (input.hasVipGuests) factor *= 1.15;
  if (input.durationHours >= 12) factor *= 1.12;

  const rawAgents = Math.ceil((input.audience / meta.baseRatio) * factor);
  const minAgents = input.category === "vip" ? 3 : input.audience <= 100 ? 3 : 4;
  const baseAgents = Math.max(minAgents, rawAgents);

  const coordinators = baseAgents >= 24 ? 3 : baseAgents >= 10 ? 2 : 1;
  const totalAgents = baseAgents + coordinators;

  const femaleAgents = Math.max(1, Math.round(baseAgents * meta.femaleShare));
  const maleAgents = Math.max(1, baseAgents - femaleAgents);

  const layers = [...meta.baseLayers];
  if (input.hasVipGuests && !layers.includes("Blindagem VIP & Camarim")) {
    layers.push("Blindagem VIP & Camarim");
  }
  if (input.hasOpenBar && !layers.includes("Prevenção em Bares & Fluxo")) {
    layers.push("Prevenção em Bares & Fluxo");
  }
  if (input.venueType === "outdoor" && !layers.includes("Monitoramento de Perímetro Aberto")) {
    layers.push("Monitoramento de Perímetro Aberto");
  }

  let riskTier: TacticalEstimate["riskTier"] = "Padrão Executivo";
  if (
    input.audience >= 1500 ||
    (input.hasOpenBar && input.venueType === "outdoor") ||
    (input.hasVipGuests && input.audience >= 600)
  ) {
    riskTier = "Máxima Blindagem";
  } else if (
    input.audience >= 450 ||
    input.hasOpenBar ||
    input.hasVipGuests ||
    input.venueType !== "indoor"
  ) {
    riskTier = "Reforçado Tático";
  }

  const hashSeed =
    (input.audience * 7 +
      input.durationHours * 31 +
      input.category.length * 53 +
      (input.hasOpenBar ? 17 : 0) +
      (input.hasVipGuests ? 29 : 0)) %
    900;
  const protocolCode = `GEO-GV-${String(100 + hashSeed)}`;

  const effectiveRatio = Math.max(15, Math.round(input.audience / totalAgents));

  const operationalNote =
    input.durationHours === 24
      ? "Operação multi-turnos com rendição escalonada para manter 100% de alerta operacional."
      : `Escala calibrada para ${input.durationHours}h contínuas em ${input.city} com comando dedicado via rádio digital.`;

  return {
    protocolCode,
    totalAgents,
    maleAgents,
    femaleAgents,
    coordinators,
    dressCode: meta.dressCode,
    riskTier,
    coverageLayers: layers.slice(0, 6),
    operationalNote,
    ratioLabel: `1 agente / ${effectiveRatio} convidados`,
  };
}

export function formatWhatsAppBriefing(
  input: SimulatorInput,
  estimate: TacticalEstimate,
  lead?: {
    name?: string;
    company?: string;
    eventDate?: string;
    notes?: string;
  }
): string {
  const categoryLabel = CATEGORY_META[input.category].label;
  const venueLabel =
    input.venueType === "indoor"
      ? "Espaço Fechado / Cerimonial"
      : input.venueType === "outdoor"
        ? "Área Aberta / Praia / Arena"
        : "Múltiplos Ambientes";

  const lines = [
    `Olá *GEO Grande Vitória*! Solicito proposta comercial de segurança para evento.`,
    ``,
    `*Protocolo de Simulação:* ${estimate.protocolCode}`,
    lead?.name ? `*Solicitante:* ${lead.name}${lead.company ? ` (${lead.company})` : ""}` : null,
    lead?.eventDate ? `*Data prevista:* ${lead.eventDate}` : null,
    `*Categoria:* ${categoryLabel}`,
    `*Cidade:* ${input.city} - ES`,
    `*Público estimado:* ${input.audience.toLocaleString("pt-BR")} pessoas`,
    `*Formato do local:* ${venueLabel}`,
    `*Duração:* ${input.durationHours === 24 ? "Multi-dias / 24h" : `${input.durationHours} horas`}`,
    `*Adicionais:* ${[
      input.hasOpenBar ? "Open Bar / Alto Fluxo" : null,
      input.hasVipGuests ? "Presença VIP / Artistas" : null,
    ]
      .filter(Boolean)
      .join(" + ") || "Operação padrão"}`,
    ``,
    `*Efetivo Sugerido:* ${estimate.totalAgents} profissionais (${estimate.maleAgents} agentes + ${estimate.femaleAgents} agentes fem. + ${estimate.coordinators} coord.)`,
    `*Nível:* ${estimate.riskTier}`,
    `*Traje:* ${estimate.dressCode}`,
    lead?.notes ? `*Observações:* ${lead.notes}` : null,
  ];

  return lines.filter((l) => l !== null).join("\n");
}
