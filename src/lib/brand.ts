export const GEO_BRAND = {
  shortName: "GEO",
  name: "Apoio Tático GEO",
  officialTitle: "GEO Segurança · Apoio Tático",
  meaning: "Gestão de Estratégia Operacional Desarmada",
  motto: "ADSUMUS",
  mottoTranslation: "Estamos presentes",
  manifesto:
    "Competência organizacional, menor uso de força e maior controle da ordem pública.",
  cnpjMasked: "CNPJ 55.###.##2/0001-50 · Empresa Registrada",
  region: "Grande Vitória & Espírito Santo",
  cities: [
    "Vitória",
    "Vila Velha",
    "Serra",
    "Cariacica",
    "Guarapari",
    "Alfredo Chaves & Região",
  ],
  whatsappPhone: "5527981122384",
  whatsappDisplay: "(27) 98112-2384",
  instagramHandle: "@apoiotaticogeo",
  instagramUrl: "https://www.instagram.com/apoiotaticogeo/",
  instagramFollowers: "439",
  instagramPostsCount: 19,
  siteUrl: "https://apoiotaticogeo.vercel.app",
  hours: "Plantão Operacional 24h · Exclusiva para Eventos",
  slaProposal: "Proposta técnica rápida via WhatsApp",
} as const;

export function buildGeoWhatsAppUrl(message: string): string {
  const text = encodeURIComponent(message);
  return `https://wa.me/${GEO_BRAND.whatsappPhone}?text=${text}`;
}

export function buildGeoVCard(): string {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:Apoio Tático GEO — Segurança de Eventos",
    "ORG:GEO Segurança · Gestão de Estratégia Operacional Desarmada",
    "TITLE:Comando Operacional & Comercial de Eventos",
    `TEL;TYPE=CELL,VOICE:+${GEO_BRAND.whatsappPhone}`,
    `URL:${GEO_BRAND.siteUrl}`,
    `X-SOCIALPROFILE;TYPE=instagram:${GEO_BRAND.instagramUrl}`,
    "ADR;TYPE=WORK:;;Grande Vitória;;ES;;Brasil",
    "NOTE:Empresa registrada especializada em Gestão de Estratégia Operacional Desarmada e Brigada para eventos no Espírito Santo. ADSUMUS.",
    "END:VCARD",
  ].join("\r\n");
}

export type EventCategoryId =
  | "festival"
  | "corporate"
  | "wedding"
  | "vip"
  | "fair"
  | "graduation";

export interface EventDivision {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imagePosition?: string;
  dressCode: string;
  highlights: string[];
  idealFor: string;
  defaultAudience: number;
  simulatorType: EventCategoryId;
}

export const EVENT_DIVISIONS: EventDivision[] = [
  {
    id: "shows-festivais",
    code: "DIV-01",
    title: "Shows, Festivais & Grandes Públicos",
    subtitle: "Front-stage, perímetro e múltiplos palcos simultâneos",
    description:
      "Operação desarmada com competência organizacional, menor uso de força e controle absoluto da ordem pública — com histórico comprovado em festas municipais de 8 dias, carnavais simultâneos e integração com a Polícia Militar.",
    image: "/images/real/post01-carnaval-01.jpg",
    imagePosition: "object-[50%_22%]",
    dressCode: "Tático Evento · Preto Padronizado + Rádio",
    highlights: [
      "Linha de frente de palco, triagem e controle de acesso",
      "Equipe masculina e feminina para abordagem humanizada",
      "Capacidade comprovada para 2+ eventos simultâneos",
    ],
    idealFor: "300 a 15.000+ pessoas",
    defaultAudience: 1800,
    simulatorType: "festival",
  },
  {
    id: "social-executivo",
    code: "DIV-02",
    title: "Social Executivo, Cerimoniais & Galas",
    subtitle: "Terno sob medida, ponto acústico e discrição total",
    description:
      "Presença elegante em centros de eventos, casamentos de alto padrão, formaturas, congressos e festas temáticas (como no Villaggio Centro de Eventos), preservando o clima dos convidados sem perder o controle operacional.",
    image: "/images/real/post10-villaggio.jpg",
    imagePosition: "object-[50%_15%]",
    dressCode: "Social Executivo · Terno Escuro & Ponto Acústico",
    highlights: [
      "Lista nominal rigorosa e recepção discreta",
      "Proteção de camarins, presentes e estacionamento",
      "Integração total com cerimonial e produção",
    ],
    idealFor: "80 a 1.500 convidados",
    defaultAudience: 350,
    simulatorType: "wedding",
  },
  {
    id: "brigada-eventos",
    code: "DIV-03",
    title: "Brigada de Eventos & Prontidão",
    subtitle: "Prevenção, atendimento imediato e suporte a emergências",
    description:
      "Brigadistas devidamente uniformizados e equipados para atuar lado a lado com o Apoio Tático GEO, garantindo resposta rápida, rotas de evacuação desobstruídas e integração com ambulância e equipe médica.",
    image: "/images/real/post06-brigada.jpg",
    imagePosition: "object-[50%_18%]",
    dressCode: "Uniforme Brigadista · Alta Visibilidade",
    highlights: [
      "Prevenção de incidentes e primeiros atendimentos",
      "Sincronia direta com sala de comando e ambulância",
      "Conformidade operacional para eventos fechados e abertos",
    ],
    idealFor: "Cerimoniais, Arenas & Festas",
    defaultAudience: 500,
    simulatorType: "corporate",
  },
  {
    id: "monitoramento-estrategico",
    code: "DIV-04",
    title: "Central CFTV, Esportivos & Plantões 72h",
    subtitle: "Monitoramento em tempo real e longa duração sem falhas",
    description:
      "Operação com central de monitoramento por câmeras, rádio digital e escalas contínuas — comprovadas em campeonatos de 8 a 9 finais de semana seguidos e plantões de 72 horas no Super Open de Parapente.",
    image: "/images/real/post13-festa50-show.jpg",
    imagePosition: "object-[50%_20%]",
    dressCode: "Estratégia Operacional · Central & Campo",
    highlights: [
      "Monitoramento simultâneo em telas CFTV e campo",
      "Rendição escalonada para eventos de múltiplos dias",
      "Experiência em campeonatos esportivos e festivais abertos",
    ],
    idealFor: "Campeonatos, Feiras & Multi-dias",
    defaultAudience: 800,
    simulatorType: "fair",
  },
];

export interface RealOperationCase {
  id: string;
  badge: string;
  title: string;
  location: string;
  duration: string;
  highlight: string;
  summary: string;
  image: string;
  imagePosition?: string;
  instagramUrl: string;
}

export const REAL_OPERATIONS: RealOperationCase[] = [
  {
    id: "voto-congratulacao",
    badge: "RECONHECIMENTO OFICIAL",
    title: "Voto de Congratulação — Câmara Municipal",
    location: "Câmara de Alfredo Chaves · ES",
    duration: "8 dias de operação",
    highlight: "Honraria oficial pelos 8 dias da 50ª Festa da Banana e do Leite",
    summary:
      "Reconhecimento formal do Presidente da Câmara e vereadores pelos serviços prestados pela equipe GEO nos 8 dias de eventos esportivos e festivos sem intercorrências.",
    image: "/images/real/post02-camara-reconhecimento.jpg",
    imagePosition: "object-[50%_25%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/DNEOYOryYI_/",
  },
  {
    id: "nove-finais-semana",
    badge: "EQUIPE COMPLETA · ADSUMUS",
    title: "9 Finais de Semana de Operação Contínua",
    location: "Espírito Santo",
    duration: "9 finais de semana",
    highlight: "Efetivo masculino e feminino padronizado em campo",
    summary:
      "Nove finais de semana consecutivos de comprometimento e profissionalismo com equipe entrosada, capacitada e uniformizada transmitindo segurança real do início ao fim.",
    image: "/images/real/post04-equipe-9semanas.jpg",
    imagePosition: "object-[50%_25%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/Dc7YeI6og6a/",
  },
  {
    id: "carnaval-simultaneo",
    badge: "OPERAÇÃO SIMULTÂNEA",
    title: "7 Noites de Carnaval · 3 Eventos",
    location: "Alfredo Chaves & Mathilde · ES",
    duration: "7 noites · 2 simultâneos",
    highlight: "Integração direta com a Polícia Militar e Prefeitura",
    summary:
      "Cobertura do Pré-Carnaval, Carnaval de Mathilde e Carnaval de Alfredo Chaves — dois eventos rodando ao mesmo tempo com ordem e tranquilidade para os foliões.",
    image: "/images/real/post01-carnaval-01.jpg",
    imagePosition: "object-[50%_20%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/DG03eCdRSoZ/",
  },
  {
    id: "festa-50-palco",
    badge: "GRANDE PORTE",
    title: "50ª Festa da Banana e do Leite",
    location: "Parque de Exposições · ES",
    duration: "8 dias consecutivos",
    highlight: "Front-stage, perímetro, CFTV e comando integrado",
    summary:
      "Time completo atuando no palco principal, central de monitoramento por câmeras e áreas de grande circulação durante uma das maiores festas tradicionais do estado.",
    image: "/images/real/post03-festa50-01.jpg",
    imagePosition: "object-[50%_22%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/DMtM8d2S3l5/",
  },
  {
    id: "super-open-parapente",
    badge: "PLANTÃO 72 HORAS",
    title: "Super Open de Parapente · 4 Dias",
    location: "Espírito Santo",
    duration: "72h de plantão",
    highlight: "4 dias de operação ininterrupta concluídos com êxito",
    summary:
      "Gestão estratégica de público, atletas e estrutura em parceria com @super.open.parapente e @takeoff.co.oficial ao longo de 72 horas de plantão operacional.",
    image: "/images/real/post16-parapente-72h.jpg",
    imagePosition: "object-[50%_20%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/DJzpCpMSPxu/",
  },
  {
    id: "villaggio-social",
    badge: "TRAJE SOCIAL EXECUTIVO",
    title: "1ª Flashback · Villaggio Centro de Eventos",
    location: "Villaggio Centro de Eventos",
    duration: "Operação Noturna",
    highlight: "Postura social executiva com ponto acústico discreto",
    summary:
      "Equipe em traje social alinhado à sofisticação do centro de eventos, mantendo controle de acesso e conforto para todos os convidados.",
    image: "/images/real/post10-villaggio.jpg",
    imagePosition: "object-[50%_15%]",
    instagramUrl: "https://www.instagram.com/apoiotaticogeo/p/DOjZVM4D24A/",
  },
];

export const PROTOCOL_PHASES = [
  {
    step: "01",
    title: "Diagnóstico & Estratégia Operacional",
    duration: "Pré-evento",
    description:
      "Mapeamento de acessos, pontos sensíveis, fluxo de público, áreas VIP e integração com brigada, produção e forças públicas locais.",
    deliverable: "Dimensionamento + Mapa de Postos",
  },
  {
    step: "02",
    title: "Alinhamento de Traje & Efetivo",
    duration: "Pré-abertura",
    description:
      "Escala balanceada entre agentes masculinos, femininas e brigadistas (quando contratado), com apresentação Social Executiva ou Tática Padronizada.",
    deliverable: "Check-in & Briefing do Time",
  },
  {
    step: "03",
    title: "Menor Uso de Força · Máxima Ordem",
    duration: "Durante todo o evento",
    description:
      "Atuação preventiva, comunicação em rádio digital, monitoramento por câmeras e resolução inteligente de ocorrências sem desgaste para o público.",
    deliverable: "Comando Ativo · ADSUMUS",
  },
  {
    step: "04",
    title: "Desmobilização & Fechamento Seguro",
    duration: "Encerramento",
    description:
      "Acompanhamento da dispersão final do público e dos fornecedores até a entrega integral do espaço com relatório ao contratante.",
    deliverable: "Relatório Pós-Evento",
  },
] as const;

export interface RegionalZone {
  id: string;
  city: string;
  readiness: string;
  focusAreas: string[];
  typicalEvents: string;
  deploymentWindow: string;
}

export const REGIONAL_ZONES: RegionalZone[] = [
  {
    id: "vitoria",
    city: "Vitória",
    readiness: "Grande Vitória · Atendimento Direto",
    focusAreas: ["Enseada do Suá", "Praia do Canto", "Ilha do Boi", "Camburi", "Centro"],
    typicalEvents: "Eventos corporativos, cerimoniais de alto padrão, congressos e festas privadas.",
    deploymentWindow: "Planejamento técnico e escala sob medida",
  },
  {
    id: "vila-velha",
    city: "Vila Velha",
    readiness: "Grande Vitória · Prontidão Total",
    focusAreas: ["Praia da Costa", "Itapuã", "Itaparica", "Barra do Jucu", "Centro"],
    typicalEvents: "Shows, formaturas, casamentos à beira-mar e eventos esportivos.",
    deploymentWindow: "Equipe capacitada para pequeno, médio e grande porte",
  },
  {
    id: "serra",
    city: "Serra",
    readiness: "Polo de Eventos & Pavilhões",
    focusAreas: ["Laranjeiras", "Manguinhos", "Jacaraípe", "CIVIT", "Colina de Laranjeiras"],
    typicalEvents: "Feiras, convenções, shows em áreas abertas e festas comunitárias.",
    deploymentWindow: "Cobertura completa com coordenação dedicada",
  },
  {
    id: "cariacica",
    city: "Cariacica",
    readiness: "Operações de Alto Fluxo",
    focusAreas: ["Campo Grande", "Alto Lage", "Itacibá", "Estádios & Arenas"],
    typicalEvents: "Campeonatos esportivos, festivais culturais e eventos de massa.",
    deploymentWindow: "Logística preparada para múltiplos acessos",
  },
  {
    id: "guarapari",
    city: "Guarapari",
    readiness: "Litoral & Temporada",
    focusAreas: ["Meaípe", "Enseada Azul", "Praia do Morro", "Peracanga", "Centro"],
    typicalEvents: "Shows de verão, beach clubs, casamentos e festas sunset.",
    deploymentWindow: "Escala reforçada para finais de semana e feriados",
  },
  {
    id: "alfredo-chaves",
    city: "Alfredo Chaves & Região",
    readiness: "Histórico Comprovado · Honraria Oficial",
    focusAreas: ["Parque de Exposições", "Villaggio", "Mathilde", "Sede & Comunidades"],
    typicalEvents: "Festa da Banana e do Leite, Carnavais, Super Open de Parapente e campeonatos.",
    deploymentWindow: "Operações de até 8 dias e 72h contínuas comprovadas",
  },
];

export const EXECUTIVE_FAQ = [
  {
    q: "A Apoio Tático GEO é empresa registrada e focada apenas em eventos?",
    a: "Sim. Somos empresa registrada especializada em Gestão de Estratégia Operacional Desarmada exclusivamente para eventos — de pequeno, médio e grande porte — além de Brigada de Eventos.",
  },
  {
    q: "Vocês atuam na Grande Vitória e também em outras cidades do Espírito Santo?",
    a: "Sim. Atendemos toda a Grande Vitória (Vitória, Vila Velha, Serra, Cariacica, Viana), Guarapari e diversas cidades do Espírito Santo — com histórico comprovado inclusive em grandes eventos públicos, esportivos e centros de eventos como o Villaggio e a 50ª Festa da Banana e do Leite.",
  },
  {
    q: "Vocês possuem agentes femininas e brigadistas na mesma operação?",
    a: "Sim. Escalamos equipe masculina e feminina padronizada para triagem respeitosa e proteção de áreas VIP/camarins, e também integramos Brigada de Eventos uniformizada conforme a exigência do espaço.",
  },
  {
    q: "Como funciona a abordagem da GEO durante o evento?",
    a: "Nosso pilar oficial é competência organizacional, menor uso de força e maior controle da ordem pública. Trabalhamos com prevenção ativa e resolução inteligente de ocorrências sem tumulto, preservando a imagem da produtora e o bem-estar do público.",
  },
  {
    q: "Como solicitar orçamento rápido para meu evento?",
    a: "Use o Simulador de Efetivo, a Auditoria de Briefing com IA ou o GEO Command IA aqui no aplicativo para gerar seu protocolo técnico em segundos e enviar tudo formatado direto para nosso WhatsApp (27) 98112-2384.",
  },
] as const;
