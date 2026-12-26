import fs from "node:fs";
import path from "node:path";
import type { EventCategoryId } from "./brand";

export type GeoLeadSource =
  | "simulator"
  | "ai_advisor"
  | "ai_risk_audit"
  | "bio_quick"
  | "hero_cta"
  | "division_card";

export type GeoLeadPriority = "VIP / GRANDE PORTE" | "ALTA PRIORIDADE" | "PADRÃO EXECUTIVO";

export interface GeoLead {
  id: string;
  name: string;
  company?: string;
  whatsapp: string;
  email?: string;
  source: GeoLeadSource;
  eventCategory?: EventCategoryId;
  city?: string;
  audience?: number;
  eventDate?: string;
  recommendedAgents?: number;
  dressCode?: string;
  notes?: string;
  priority: GeoLeadPriority;
  score: number;
  createdAt: string;
}

const DATA_FILE = path.join(process.cwd(), "data", "geo-leads.json");

let memoryLeads: GeoLead[] = [];

export function normalizeBrazilianWhatsApp(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    return digits;
  }
  return null;
}

export function qualifyGeoLead(input: {
  audience?: number;
  eventCategory?: EventCategoryId;
  hasDate?: boolean;
  company?: string;
}): { priority: GeoLeadPriority; score: number } {
  let score = 55;
  if (input.audience && input.audience >= 1000) score += 30;
  else if (input.audience && input.audience >= 300) score += 20;
  else if (input.audience && input.audience >= 100) score += 10;

  if (input.eventCategory === "festival" || input.eventCategory === "corporate" || input.eventCategory === "vip") {
    score += 10;
  }
  if (input.hasDate) score += 8;
  if (input.company && input.company.trim().length > 1) score += 7;

  score = Math.min(100, score);

  const priority: GeoLeadPriority =
    score >= 85 ? "VIP / GRANDE PORTE" : score >= 70 ? "ALTA PRIORIDADE" : "PADRÃO EXECUTIVO";

  return { priority, score };
}

function readLeadsFile(): GeoLead[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (Array.isArray(parsed)) return parsed as GeoLead[];
    }
  } catch {
    // fallback to memory store in read-only serverless environments
  }
  return memoryLeads;
}

function writeLeadsFile(leads: GeoLead[]): void {
  memoryLeads = leads;
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2), "utf8");
  } catch {
    // serverless read-only fs: keep in memory cleanly
  }
}

export async function listGeoLeads(): Promise<GeoLead[]> {
  return readLeadsFile();
}

export async function createGeoLead(input: {
  name: string;
  company?: string;
  whatsapp: string;
  email?: string;
  source: GeoLeadSource;
  eventCategory?: EventCategoryId;
  city?: string;
  audience?: number;
  eventDate?: string;
  recommendedAgents?: number;
  dressCode?: string;
  notes?: string;
}): Promise<GeoLead> {
  const existing = readLeadsFile();
  const qualification = qualifyGeoLead({
    audience: input.audience,
    eventCategory: input.eventCategory,
    hasDate: Boolean(input.eventDate?.trim()),
    company: input.company,
  });

  const code = `GEO-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`;
  const lead: GeoLead = {
    id: code,
    name: input.name.trim(),
    company: input.company?.trim() || undefined,
    whatsapp: input.whatsapp,
    email: input.email?.trim() || undefined,
    source: input.source,
    eventCategory: input.eventCategory,
    city: input.city?.trim() || "Grande Vitória",
    audience: input.audience,
    eventDate: input.eventDate?.trim() || undefined,
    recommendedAgents: input.recommendedAgents,
    dressCode: input.dressCode,
    notes: input.notes?.trim() || undefined,
    priority: qualification.priority,
    score: qualification.score,
    createdAt: new Date().toISOString(),
  };

  writeLeadsFile([lead, ...existing].slice(0, 200));
  return lead;
}
