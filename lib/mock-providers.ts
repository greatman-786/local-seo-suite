/**
 * Mock adapters for external SEO/business data providers.
 * Real implementations would call Google Places, Yelp Fusion, BrightLocal, etc.
 * All functions are pure + deterministic given the same input where possible.
 */

import type { Business } from "@prisma/client";

const TIER1 = [
  { name: "Google Business Profile", authority: 100 },
  { name: "Bing Places", authority: 88 },
  { name: "Apple Maps", authority: 92 },
  { name: "Yelp", authority: 90 },
  { name: "Facebook", authority: 95 },
];

const TIER2 = [
  { name: "YellowPages", authority: 72 },
  { name: "Superpages", authority: 65 },
  { name: "Citysearch", authority: 60 },
  { name: "Foursquare", authority: 78 },
  { name: "MapQuest", authority: 70 },
  { name: "Better Business Bureau", authority: 85 },
  { name: "Yellowbook", authority: 55 },
  { name: "Manta", authority: 60 },
  { name: "Hotfrog", authority: 50 },
  { name: "Brownbook", authority: 48 },
];

const INDUSTRY: Record<string, Array<{ name: string; authority: number }>> = {
  restaurant: [
    { name: "TripAdvisor", authority: 92 },
    { name: "OpenTable", authority: 86 },
    { name: "Zomato", authority: 75 },
    { name: "MenuPages", authority: 60 },
    { name: "Allmenus", authority: 55 },
  ],
  healthcare: [
    { name: "Healthgrades", authority: 88 },
    { name: "Vitals", authority: 80 },
    { name: "RateMDs", authority: 72 },
    { name: "WebMD", authority: 90 },
    { name: "Zocdoc", authority: 85 },
  ],
  legal: [
    { name: "Avvo", authority: 86 },
    { name: "Justia", authority: 80 },
    { name: "Lawyers.com", authority: 78 },
    { name: "FindLaw", authority: 82 },
    { name: "Martindale-Hubbell", authority: 78 },
  ],
  "home services": [
    { name: "Angi", authority: 85 },
    { name: "HomeAdvisor", authority: 82 },
    { name: "Thumbtack", authority: 80 },
    { name: "Porch", authority: 65 },
    { name: "Houzz", authority: 78 },
  ],
};

function industryKey(category: string): keyof typeof INDUSTRY | null {
  const c = category.toLowerCase();
  if (c.includes("restaurant") || c.includes("pizza") || c.includes("cafe") || c.includes("bar")) {
    return "restaurant";
  }
  if (c.includes("doctor") || c.includes("dentist") || c.includes("clinic") || c.includes("medical")) {
    return "healthcare";
  }
  if (c.includes("law") || c.includes("attorney") || c.includes("legal")) return "legal";
  if (
    c.includes("plumb") ||
    c.includes("hvac") ||
    c.includes("electric") ||
    c.includes("roof") ||
    c.includes("contractor") ||
    c.includes("landscap")
  ) {
    return "home services";
  }
  return null;
}

export type MockCitation = {
  directory: string;
  authority: number;
  status: "found" | "missing" | "inconsistent";
  tier: 1 | 2 | 3;
  napName: string | null;
  napAddress: string | null;
  napPhone: string | null;
  napWebsite: string | null;
  consistent: boolean;
  url: string | null;
};

export function mockCitationScan(business: Business): MockCitation[] {
  const seed = hashStr(business.id);
  const industryDirs = industryKey(business.category)
    ? INDUSTRY[industryKey(business.category)!]
    : [];
  const all = [
    ...TIER1.map((d) => ({ ...d, tier: 1 as const })),
    ...TIER2.map((d) => ({ ...d, tier: 2 as const })),
    ...industryDirs.map((d) => ({ ...d, tier: 3 as const })),
  ];

  const canonicalPhone = business.phone ?? "";
  const canonicalName = business.name;
  const canonicalAddress = [business.addressLine, business.city, business.region, business.postalCode]
    .filter(Boolean)
    .join(", ");
  const canonicalSite = business.website ?? "";

  return all.map((d, i) => {
    const dice = (seed + i * 7919) % 100;
    let status: MockCitation["status"];
    if (dice < 15) status = "missing";
    else if (dice < 35) status = "inconsistent";
    else status = "found";

    if (status === "missing") {
      return {
        directory: d.name,
        authority: d.authority,
        status,
        tier: d.tier,
        napName: null,
        napAddress: null,
        napPhone: null,
        napWebsite: null,
        consistent: false,
        url: null,
      };
    }

    const inconsistent = status === "inconsistent";
    return {
      directory: d.name,
      authority: d.authority,
      status,
      tier: d.tier,
      napName: inconsistent ? mutateName(canonicalName, dice) : canonicalName,
      napAddress: inconsistent ? mutateAddress(canonicalAddress, dice) : canonicalAddress,
      napPhone: inconsistent ? mutatePhone(canonicalPhone, dice) : canonicalPhone,
      napWebsite: inconsistent ? mutateSite(canonicalSite, dice) : canonicalSite,
      consistent: !inconsistent,
      url: `https://${d.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.example.com/listing/${business.id}`,
    };
  });
}

function mutateName(name: string, salt: number): string {
  if (salt % 3 === 0) return name.replace(/\s+LLC$/i, "");
  if (salt % 3 === 1) return name.replace(/\s+Inc\.?$/i, " Incorporated");
  return name + " Co.";
}

function mutateAddress(addr: string, salt: number): string {
  if (salt % 2 === 0) return addr.replace(/Street/gi, "St.").replace(/Suite/gi, "Ste");
  return addr.replace(/\bSt\.?/g, "Street").replace(/\bAve\.?/g, "Avenue");
}

function mutatePhone(phone: string, salt: number): string {
  if (!phone) return "(000) 000-0000";
  if (salt % 2 === 0) return phone.replace(/[()\-\s]/g, "");
  return phone.replace(/^(\d{3})/, "+1 $1");
}

function mutateSite(site: string, _salt: number): string {
  if (!site) return "";
  return site.replace(/^https/, "http").replace(/^http:\/\/www\./, "http://");
}

export type MockGbpData = {
  completenessScore: number;
  categoryScore: number;
  photosScore: number;
  reviewsScore: number;
  postsScore: number;
  qaScore: number;
  attributesScore: number;
  findings: Array<{ severity: "high" | "medium" | "low"; area: string; message: string; recommendation: string }>;
};

export function mockGbpAudit(business: Business): MockGbpData {
  const seed = hashStr(business.id + business.name);
  const r = (offset: number, max = 100) => ((seed + offset * 1009) % max);

  const completenessScore = 55 + r(1, 40);
  const categoryScore = 60 + r(2, 35);
  const photosScore = 40 + r(3, 50);
  const reviewsScore = 50 + r(4, 45);
  const postsScore = 20 + r(5, 60);
  const qaScore = 30 + r(6, 55);
  const attributesScore = 45 + r(7, 50);

  const findings: MockGbpData["findings"] = [];
  if (photosScore < 70) {
    findings.push({
      severity: "high",
      area: "Photos",
      message: "Only 8 photos found. Top competitors average 35+.",
      recommendation: "Upload exterior, interior, team, and product photos (target 30+ total).",
    });
  }
  if (postsScore < 50) {
    findings.push({
      severity: "high",
      area: "Google Posts",
      message: "No Google Posts published in the last 30 days.",
      recommendation: "Post weekly: offers, events, and product spotlights.",
    });
  }
  if (qaScore < 60) {
    findings.push({
      severity: "medium",
      area: "Q&A",
      message: "Q&A section has 0 seeded questions.",
      recommendation: "Seed 10-15 FAQs you commonly hear from customers.",
    });
  }
  if (categoryScore < 80) {
    findings.push({
      severity: "medium",
      area: "Categories",
      message: "Primary category set but no secondary categories.",
      recommendation: "Add 2-3 relevant secondary categories for additional visibility.",
    });
  }
  if (attributesScore < 70) {
    findings.push({
      severity: "low",
      area: "Attributes",
      message: "Several relevant attributes missing.",
      recommendation: "Enable accessibility, payment, and amenity attributes that apply.",
    });
  }
  if (!business.website) {
    findings.push({
      severity: "high",
      area: "Website",
      message: "No website URL set on the profile.",
      recommendation: "Add the business website (HTTPS) to capture click-throughs.",
    });
  }
  if (findings.length === 0) {
    findings.push({
      severity: "low",
      area: "Maintenance",
      message: "Profile in good shape. Focus on ongoing engagement.",
      recommendation: "Maintain weekly post cadence and respond to reviews within 24h.",
    });
  }

  return {
    completenessScore,
    categoryScore,
    photosScore,
    reviewsScore,
    postsScore,
    qaScore,
    attributesScore,
    findings,
  };
}

function hashStr(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
