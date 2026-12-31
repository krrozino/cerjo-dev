/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Authorized static public catalog adapter for Taekwondo para Todos demo.
 * - ZERO Supabase connections, ZERO .env, ZERO unapproved draft/research records.
 * - Reuses public Taekwondo educational concepts (Chagi, Makgi, Jireugi, Seogi,
 *   Taegeuk 1–8 themes, body atlas regions matching zones.ts slugs).
 */

export type TermAlias = { alias: string; alias_kind: string; is_official: boolean };
export type TechnicalTerm = {
  id: string;
  slug: string;
  category: string;
  hangul: string | null;
  romanization: string;
  translation_pt: string | null;
  pronunciation_pt: string | null;
  definition_pt: string | null;
  publication_status: "published" | "draft";
  record_kind?: string;
  pronunciation_status?: "unverified" | "provisional" | "verified";
  pronunciation_notes?: string | null;
  pronunciation_audio_url?: string | null;
  pronunciation_audio_kind?: "human" | "synthetic" | null;
  term_aliases?: TermAlias[];
};
export type TermSource = {
  source_locator: string;
  checked_at: string | null;
  content_sources: {
    institution: string;
    title: string;
    edition: string | null;
    publication_year: number | null;
    official_url: string;
  } | null;
};
export type TermMedia = {
  id: string;
  media_kind: "image" | "video" | "audio";
  media_url: string;
  caption_pt: string | null;
  creator?: string | null;
  license_name?: string | null;
  rights_evidence_url?: string | null;
};
export type BodyRegion = {
  id: string;
  slug: string;
  region_group: string;
  atlas_area: string;
  name_pt: string;
  detail_view: "front" | "back" | "both" | null;
  detail_x: number | null;
  detail_y: number | null;
};
export type RegionTerm = {
  term_id: string;
  usage_context: "surface" | "target" | "movement" | "other";
  anatomical_role: "surface" | "target" | "movement" | "anatomy" | null;
  source_locator?: string | null;
  content_sources?: TermSource["content_sources"];
  technical_terms: {
    slug: string;
    romanization: string;
    translation_pt: string | null;
    publication_status?: "published";
    record_kind?: string;
  } | null;
};
export type TermRelation = {
  relation_kind: string;
  source_locator?: string;
  checked_at?: string | null;
  content_sources?: TermSource["content_sources"];
  technical_terms: { slug: string; romanization: string; publication_status?: "published" } | null;
};
export type TermDetails = {
  term: TechnicalTerm;
  sources: TermSource[];
  media: TermMedia[];
  regions: { usage_context: string; body_regions: BodyRegion | null }[];
  relations: TermRelation[];
};
export type CatalogPage = { items: TechnicalTerm[]; total: number };
export type CatalogOptions = {
  query?: string;
  category?: string;
  region?: string;
  family?: string;
  page?: number;
  pageSize?: number;
};
export type CatalogFacets = {
  categories: string[];
  regions: { slug: string; name_pt: string }[];
  families: { slug: string; romanization: string }[];
};

export const isReviewMode = false;
export const isCatalogConfigured = () => true;

const PUBLIC_SOURCE: TermSource["content_sources"] = {
  institution: "Kukkiwon (referência pública)",
  title: "Taekwondo Textbook — Terminologia Geral (consulta educacional)",
  edition: "Edição pública de referência",
  publication_year: 2012,
  official_url: "https://research.kukkiwon.or.kr/",
};

const DEMO_REGIONS: BodyRegion[] = [
  { id: "r-jumeok", slug: "jumeok", region_group: "hands", atlas_area: "hands", name_pt: "Punho fechado (Jumeok)", detail_view: "both", detail_x: 50, detail_y: 45 },
  { id: "r-sonnal", slug: "sonnal", region_group: "hands", atlas_area: "hands", name_pt: "Faca da mão (Sonnal)", detail_view: "front", detail_x: 28, detail_y: 55 },
  { id: "r-batangson", slug: "batangson", region_group: "hands", atlas_area: "hands", name_pt: "Base da palma (Batangson)", detail_view: "front", detail_x: 52, detail_y: 66 },
  { id: "r-anpalmok", slug: "anpalmok", region_group: "arms", atlas_area: "arms", name_pt: "Antebraço interno (Anpalmok)", detail_view: "both", detail_x: 34, detail_y: 55 },
  { id: "r-bakkatpalmok", slug: "bakkatpalmok", region_group: "arms", atlas_area: "arms", name_pt: "Antebraço externo (Bakkatpalmok)", detail_view: "both", detail_x: 68, detail_y: 55 },
  { id: "r-palgup", slug: "palgup", region_group: "arms", atlas_area: "arms", name_pt: "Cotovelo (Palgup)", detail_view: "both", detail_x: 30, detail_y: 48 },
  { id: "r-mureup", slug: "mureup", region_group: "legs", atlas_area: "legs", name_pt: "Joelho (Mureup)", detail_view: "front", detail_x: 42, detail_y: 52 },
  { id: "r-apchuk", slug: "apchuk", region_group: "feet", atlas_area: "feet", name_pt: "Bola do pé (Apchuk)", detail_view: "front", detail_x: 48, detail_y: 42 },
  { id: "r-baldeung", slug: "baldeung", region_group: "feet", atlas_area: "feet", name_pt: "Peito do pé (Baldeung)", detail_view: "front", detail_x: 56, detail_y: 46 },
];

type DemoEntry = {
  term: TechnicalTerm;
  regionSlugs: { slug: string; context: "surface" | "target" | "movement" | "other" }[];
  familySlug?: string;
};

const DEMO_TERMS: DemoEntry[] = [
  {
    term: {
      id: "ap-chagi",
      slug: "ap-chagi",
      category: "chute",
      hangul: "앞차기",
      romanization: "Ap Chagi",
      translation_pt: "Chute frontal",
      pronunciation_pt: "Ap tchágui",
      definition_pt: "Chute projetado para a frente utilizando principalmente a bola do pé (apchuk), com elevação prévia do joelho e retração controlada.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Front Kick", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "apchuk", context: "surface" }, { slug: "mureup", context: "movement" }],
    familySlug: "chagi",
  },
  {
    term: {
      id: "dollyo-chagi",
      slug: "dollyo-chagi",
      category: "chute",
      hangul: "돌려차기",
      romanization: "Dollyo Chagi",
      translation_pt: "Chute circular",
      pronunciation_pt: "Dól-lio tchágui",
      definition_pt: "Chute em arco horizontal executado com rotação do quadril e do pé de apoio, geralmente atingindo com o peito do pé (baldeung).",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Roundhouse Kick", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "baldeung", context: "surface" }],
    familySlug: "chagi",
  },
  {
    term: {
      id: "yeop-chagi",
      slug: "yeop-chagi",
      category: "chute",
      hangul: "옆차기",
      romanization: "Yeop Chagi",
      translation_pt: "Chute lateral",
      pronunciation_pt: "Ióp tchágui",
      definition_pt: "Chute linear para o lado com alinhamento lateral do quadril e do tronco, projetando a força pela borda externa ou calcanhar.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Side Kick", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "mureup", context: "movement" }],
    familySlug: "chagi",
  },
  {
    term: {
      id: "arae-makgi",
      slug: "arae-makgi",
      category: "defesa",
      hangul: "아래막기",
      romanization: "Arae Makgi",
      translation_pt: "Defesa baixa",
      pronunciation_pt: "Aré mágui",
      definition_pt: "Bloqueio descendente voltado à região baixa do tronco e coxas, empregando a parte externa do antebraço (bakkatpalmok).",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Low Block", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "bakkatpalmok", context: "surface" }],
    familySlug: "makgi",
  },
  {
    term: {
      id: "momtong-makgi",
      slug: "momtong-makgi",
      category: "defesa",
      hangul: "몸통막기",
      romanization: "Momtong Makgi",
      translation_pt: "Defesa média",
      pronunciation_pt: "Mom-tóng mágui",
      definition_pt: "Defesa direcionada à altura média (tronco), interceptando golpes frontais ou laterais com o antebraço.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Middle Block", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "anpalmok", context: "surface" }, { slug: "bakkatpalmok", context: "surface" }],
    familySlug: "makgi",
  },
  {
    term: {
      id: "eolgul-makgi",
      slug: "eolgul-makgi",
      category: "defesa",
      hangul: "얼굴막기",
      romanization: "Eolgul Makgi",
      translation_pt: "Defesa alta",
      pronunciation_pt: "Ól-gul mágui",
      definition_pt: "Bloqueio ascendente posicionado acima da linha da testa para proteger a cabeça contra ataques verticais.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "High Block", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "bakkatpalmok", context: "surface" }],
    familySlug: "makgi",
  },
  {
    term: {
      id: "sonnal-makgi",
      slug: "sonnal-makgi",
      category: "defesa",
      hangul: "손날막기",
      romanization: "Sonnal Makgi",
      translation_pt: "Defesa com faca da mão",
      pronunciation_pt: "Son-nál mágui",
      definition_pt: "Interceptação com a mão aberta utilizando a borda lateral externa (sonnal) para desviar ou bloquear ataques na altura média.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Knifehand Block", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "sonnal", context: "surface" }],
    familySlug: "makgi",
  },
  {
    term: {
      id: "momtong-jireugi",
      slug: "momtong-jireugi",
      category: "golpe-de-punho",
      hangul: "몸통지르기",
      romanization: "Momtong Jireugi",
      translation_pt: "Soco médio",
      pronunciation_pt: "Mom-tóng djirúgui",
      definition_pt: "Golpe linear de punho fechado (jumeok) dirigido ao centro do tronco com rotação de antebraço ao final do trajeto.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Middle Punch", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "jumeok", context: "surface" }],
    familySlug: "jireugi",
  },
  {
    term: {
      id: "batangson-makgi",
      slug: "batangson-makgi",
      category: "defesa",
      hangul: "바탕손막기",
      romanization: "Batangson Makgi",
      translation_pt: "Defesa com a base da palma",
      pronunciation_pt: "Bá-tang-son mágui",
      definition_pt: "Desvio frontal curto utilizando a base almofadada da palma da mão (batangson) para redirecionar ataques médios.",
      publication_status: "published",
      record_kind: "technique",
      term_aliases: [{ alias: "Palm Block", alias_kind: "english", is_official: false }],
    },
    regionSlugs: [{ slug: "batangson", context: "surface" }],
    familySlug: "makgi",
  },
  {
    term: {
      id: "palgup-chigi",
      slug: "palgup-chigi",
      category: "ataque-manual",
      hangul: "팔굽치기",
      romanization: "Palgup Chigi",
      translation_pt: "Golpe com cotovelo",
      pronunciation_pt: "Pál-gup tchígui",
      definition_pt: "Técnica de curta distância executada com o cotovelo (palgup) em trajetória horizontal, ascendente ou lateral.",
      publication_status: "published",
      record_kind: "technique",
    },
    regionSlugs: [{ slug: "palgup", context: "surface" }],
    familySlug: "jireugi",
  },
  {
    term: {
      id: "ap-seogi",
      slug: "ap-seogi",
      category: "base",
      hangul: "앞서기",
      romanization: "Ap Seogi",
      translation_pt: "Base curta frontal",
      pronunciation_pt: "Ap sógui",
      definition_pt: "Postura de caminhada natural, com distribuição equilibrada de peso entre as duas pernas para deslocamentos ágeis.",
      publication_status: "published",
      record_kind: "stance",
    },
    regionSlugs: [],
    familySlug: "seogi",
  },
  {
    term: {
      id: "ap-kubi",
      slug: "ap-kubi",
      category: "base",
      hangul: "앞굽이",
      romanization: "Ap Kubi",
      translation_pt: "Base longa frontal",
      pronunciation_pt: "Ap cúbi",
      definition_pt: "Postura ampla e firme com o joelho dianteiro flexionado e a perna traseira estendida, voltada à potência em avanços.",
      publication_status: "published",
      record_kind: "stance",
    },
    regionSlugs: [{ slug: "mureup", context: "movement" }],
    familySlug: "seogi",
  },
  {
    term: {
      id: "juchum-seogi",
      slug: "juchum-seogi",
      category: "base",
      hangul: "주춤서기",
      romanization: "Juchum Seogi",
      translation_pt: "Base de montaria",
      pronunciation_pt: "Djú-tchum sógui",
      definition_pt: "Postura lateral simétrica com os joelhos flexionados e centro de gravidade baixo, amplamente praticada no treino de socos.",
      publication_status: "published",
      record_kind: "stance",
    },
    regionSlugs: [{ slug: "mureup", context: "movement" }],
    familySlug: "seogi",
  },
  {
    term: {
      id: "dwit-kubi",
      slug: "dwit-kubi",
      category: "base",
      hangul: "뒷굽이",
      romanization: "Dwit Kubi",
      translation_pt: "Base recuada em L",
      pronunciation_pt: "Duít cúbi",
      definition_pt: "Postura defensiva com maior concentração de peso na perna de trás, facilitando recuos e contra-ataques rápidos.",
      publication_status: "published",
      record_kind: "stance",
    },
    regionSlugs: [{ slug: "mureup", context: "movement" }],
    familySlug: "seogi",
  },
];

const DEMO_FAMILIES = [
  { slug: "chagi", romanization: "Chagi (Chutes)" },
  { slug: "makgi", romanization: "Makgi (Defesas)" },
  { slug: "jireugi", romanization: "Jireugi (Golpes manuais)" },
  { slug: "seogi", romanization: "Seogi (Bases)" },
];

const norm = (v: string) =>
  v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export async function fetchPublic<T>(): Promise<T> {
  return [] as unknown as T;
}

export async function fetchCatalogFacets(): Promise<CatalogFacets> {
  return {
    categories: Array.from(new Set(DEMO_TERMS.map((e) => e.term.category))),
    regions: DEMO_REGIONS.map((r) => ({ slug: r.slug, name_pt: r.name_pt })),
    families: DEMO_FAMILIES,
  };
}

export async function fetchCatalogPage(opts: CatalogOptions = {}): Promise<CatalogPage> {
  const q = norm(opts.query || "");
  const page = Math.max(1, opts.page || 1);
  const pageSize = Math.min(24, opts.pageSize || 24);
  const filtered = DEMO_TERMS.filter((e) => {
    if (opts.category && e.term.category !== opts.category) return false;
    if (opts.region && !e.regionSlugs.some((r) => r.slug === opts.region)) return false;
    if (opts.family && e.familySlug !== opts.family) return false;
    if (q) {
      const hay = norm(
        [
          e.term.romanization,
          e.term.hangul || "",
          e.term.translation_pt || "",
          e.term.definition_pt || "",
          ...(e.term.term_aliases || []).map((a) => a.alias),
        ].join(" "),
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  }).map((e) => e.term);
  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
  };
}

export async function fetchRegions(): Promise<BodyRegion[]> {
  return DEMO_REGIONS;
}

export async function fetchRegion(slug: string): Promise<BodyRegion | null> {
  return DEMO_REGIONS.find((r) => r.slug === slug) || null;
}

export async function fetchRegionTerms(regionId: string): Promise<RegionTerm[]> {
  const region = DEMO_REGIONS.find((r) => r.id === regionId || r.slug === regionId);
  if (!region) return [];
  return DEMO_TERMS.filter((e) => e.regionSlugs.some((rs) => rs.slug === region.slug)).map((e) => {
    const link = e.regionSlugs.find((rs) => rs.slug === region.slug)!;
    return {
      term_id: e.term.id,
      usage_context: link.context,
      anatomical_role: link.context === "movement" ? "movement" : "surface",
      source_locator: "Catálogo público demonstrativo",
      content_sources: PUBLIC_SOURCE,
      technical_terms: {
        slug: e.term.slug,
        romanization: e.term.romanization,
        translation_pt: e.term.translation_pt,
        publication_status: "published",
        record_kind: e.term.record_kind,
      },
    };
  });
}

export async function fetchTermDetails(slug: string): Promise<TermDetails | null> {
  const entry = DEMO_TERMS.find((e) => e.term.slug === slug);
  if (!entry) return null;
  return {
    term: entry.term,
    sources: [{ source_locator: "Terminologia geral pública (modo demonstrativo)", checked_at: "2026-12-31", content_sources: PUBLIC_SOURCE }],
    media: [],
    regions: entry.regionSlugs.map((rs) => ({
      usage_context: rs.context,
      body_regions: DEMO_REGIONS.find((r) => r.slug === rs.slug) || null,
    })),
    relations: [],
  };
}
