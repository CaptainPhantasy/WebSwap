// ClientRebuildPro methodology constants — derived from SKILL.md and references
// Do not invent values; these are sourced from the skill files.

export const CLIENT_REBUILD_PHASES = [
  "trend-refresh",
  "discovery-live-verification",
  "strategy-page-set",
  "asset-content-anchors",
  "baseline-build",
  "critique-loop",
  "verification-delivery",
] as const;

export const MIN_CLIENT_REBUILD_CRITIQUE_ROUNDS = 3;

export interface CritiqueRound {
  round: number;
  itemRange: [number, number];
  description: string;
}

export const CLIENT_REBUILD_CRITIQUE_ROUNDS: CritiqueRound[] = [
  { round: 1, itemRange: [5, 9], description: "Run the rubric for each version. Aim for 5-9 items per version. If you have fewer than 5, you're being too generous." },
  { round: 2, itemRange: [3, 6], description: "Catch issues visible only after Round 1 fixes: composition, consistency, focus theft, overflow. Aim for 3-6 items per version." },
  { round: 3, itemRange: [1, 4], description: "Chase nits: alignment, contrast, motion timing, copy clarity, mobile awkwardness. Aim for 1-4 items per version." },
];

export const CLIENT_REBUILD_BASELINE_GATES = [
  "skip-link-first-body-element",
  "favicon-real-image",
  "localbusiness-json-ld",
  "emergency-urgency-band",
  "utility-bar-phone-email",
  "mobile-menu-aria-expanded",
  "real-navigation-current-class",
  "footer-brand-sitemap-contact-hours-social",
  "mailto-fallback-on-contact-form",
  "scroll-reveal-respects-prefers-reduced-motion",
] as const;


import { classifyPages, classifySiteIndustry, type BusinessCategory, type PageClassification, type PageLabel } from "./pageClassifier";
import type { ScrapedSite, SectionKind } from "./types";

export interface ClientRebuildPlan {
  industry: BusinessCategory;
  schemaType: string;
  pageSet: PageLabel[];
  pageDecisions: MethodPageDecision[];
  ownerRole: string;
  trustSignals: string[];
  reviewSources: string[];
  photographyFocus: string[];
  pricingMode: "transparent" | "contextual" | "consultative" | "not-applicable";
  brandName: string;
  tagline: string;
  warnings: string[];
}

export interface MethodPageDecision {
  label: PageLabel;
  title: string;
  sourcePageRefs: number[];
  visitorJob: string;
  evidence: string[];
  sectionKinds: SectionKind[];
}

interface VisitorJob {
  id: string;
  label: PageLabel;
  title: string;
  sectionKinds: SectionKind[];
  required?: boolean;
  match: RegExp;
}

const VISITOR_JOBS: VisitorJob[] = [
  { id: "land", label: "home", title: "Home", required: true, sectionKinds: ["hero", "marquee", "feature-grid", "reviews", "image-split", "cta"], match: /./i },
  { id: "choose-service", label: "services", title: "Services", sectionKinds: ["hero", "feature-grid", "quote", "faq", "cta"], match: /service|repair|install|maintenance|replacement|treatment|capabilit|practice area/i },
  { id: "choose-product", label: "products", title: "Products", sectionKinds: ["hero", "feature-grid", "gallery", "faq", "cta"], match: /product|shop|collection|inventory|buy|order/i },
  { id: "view-menu", label: "menu", title: "Menu", sectionKinds: ["hero", "feature-grid", "image-split", "faq", "cta"], match: /menu|food|drink|cocktail|dining|chef|kitchen/i },
  { id: "verify-area", label: "locations", title: "Service Areas", sectionKinds: ["hero", "image-split", "feature-grid", "faq", "cta"], match: /area|location|near|serve|coverage|community|neighborhood|city/i },
  { id: "trust-owner", label: "about", title: "About", sectionKinds: ["hero", "quote", "image-split", "reviews", "cta"], match: /about|owner|family|team|story|licensed|insured|bonded|years|certified/i },
  { id: "meet-team", label: "team", title: "Team", sectionKinds: ["hero", "team", "quote", "faq", "cta"], match: /team|staff|founder|owner|doctor|attorney|agent|technician/i },
  { id: "see-work", label: "gallery-portfolio", title: "Gallery", sectionKinds: ["hero", "gallery", "image-split", "reviews", "cta"], match: /gallery|photo|project|portfolio|case stud|before|after|work/i },
  { id: "understand-price", label: "pricing", title: "Pricing", sectionKinds: ["hero", "pricing", "faq", "quote", "cta"], match: /price|pricing|rate|fee|estimate|quote|cost|plan/i },
  { id: "reduce-friction", label: "faq", title: "FAQ", sectionKinds: ["hero", "faq", "quote", "contact", "cta"], match: /faq|question|answer|what to expect|how it works|process/i },
  { id: "schedule", label: "booking", title: "Schedule", sectionKinds: ["hero", "contact", "faq", "cta"], match: /book|schedule|appointment|reserve|consultation/i },
  { id: "contact", label: "contact", title: "Contact", required: true, sectionKinds: ["hero", "contact", "faq", "cta"], match: /contact|call|phone|email|quote|estimate|get in touch/i },
  { id: "freshness", label: "blog-news", title: "News", sectionKinds: ["hero", "feature-grid", "quote", "cta"], match: /blog|news|press|article|update|resource/i },
];

export function deriveClientRebuildPlan(site: ScrapedSite): ClientRebuildPlan {
  const industryResult = classifySiteIndustry(site);
  const classifications = classifyPages(site);
  const evidenceText = siteEvidenceText(site);
  const domain = inferDomainExpectations(industryResult.category, evidenceText);
  const scored = VISITOR_JOBS.map((job) => scoreVisitorJob(job, classifications, evidenceText, site))
    .filter((decision) => decision.score > 0 || decision.job.required)
    .sort((a, b) => Number(b.job.required) - Number(a.job.required) || b.score - a.score);

  const decisions = selectCoherentDecisions(scored, classifications, site);
  return {
    industry: industryResult.category,
    ...domain,
    pageSet: decisions.map((decision) => decision.label),
    pageDecisions: decisions,
    brandName: bestBrandName(site),
    tagline: bestTagline(site),
    warnings: critiqueMethodInputs(site, decisions, domain.photographyFocus),
  };
}

function scoreVisitorJob(job: VisitorJob, classifications: PageClassification[], evidenceText: string, site: ScrapedSite) {
  const classified = classifications.find((classification) => classification.label === job.label);
  const directTextScore = job.match.test(evidenceText) ? 2 : 0;
  const classifiedScore = classified ? 2 + classified.confidence : 0;
  const contactScore = job.label === "contact" && (site.brand.phones.length || site.brand.emails.length) ? 2 : 0;
  const imageScore = (job.label === "gallery-portfolio" || job.label === "about") && site.allImages.length ? 1 : 0;
  const score = (job.required ? 10 : 0) + directTextScore + classifiedScore + contactScore + imageScore;
  const sourceIndex = classified?.index ?? fallbackSourceIndex(job.label, classifications);
  const evidence = [classified ? `classified:${classified.label}:${classified.confidence.toFixed(2)}` : "", directTextScore ? `matched:${job.id}` : "", contactScore ? "contact-paths" : "", imageScore ? "visual-assets" : ""].filter(Boolean);
  return { job, score, sourceIndex, evidence };
}

function selectCoherentDecisions(
  scored: ReturnType<typeof scoreVisitorJob>[],
  classifications: PageClassification[],
  site: ScrapedSite,
 ): MethodPageDecision[] {
  const selected: MethodPageDecision[] = [];
  const usedLabels = new Set<PageLabel>();
  const add = (candidate: ReturnType<typeof scoreVisitorJob>) => {
    if (usedLabels.has(candidate.job.label)) return;
    usedLabels.add(candidate.job.label);
    selected.push({
      label: candidate.job.label,
      title: candidate.job.title,
      sourcePageRefs: [candidate.sourceIndex],
      visitorJob: candidate.job.id,
      evidence: candidate.evidence,
      sectionKinds: candidate.job.sectionKinds,
    });
  };

  for (const candidate of scored) {
    if (candidate.job.required) add(candidate);
  }
  for (const candidate of scored) {
    if (selected.length >= targetPageCount(site, classifications)) break;
    add(candidate);
  }
  if (!usedLabels.has("services") && !usedLabels.has("products") && !usedLabels.has("menu")) {
    const fallback = scored.find((candidate) => ["services", "products", "menu"].includes(candidate.job.label));
    if (fallback) add(fallback);
  }
  return selected.sort((a, b) => pageOrder(a.label) - pageOrder(b.label)).slice(0, 6);
}

function targetPageCount(site: ScrapedSite, classifications: PageClassification[]): number {
  const meaningfulLabels = new Set(classifications.map((classification) => classification.label).filter((label) => label !== "home" && label !== "other"));
  const contactRich = site.brand.phones.length || site.brand.emails.length ? 1 : 0;
  return Math.min(6, Math.max(4, meaningfulLabels.size + contactRich + 2));
}

function fallbackSourceIndex(label: PageLabel, classifications: PageClassification[]): number {
  if (label === "contact") return classifications.find((classification) => classification.label === "contact")?.index ?? Math.max(0, classifications.length - 1);
  return classifications.find((classification) => classification.label !== "contact" && classification.label !== "home")?.index ?? 0;
}

function pageOrder(label: PageLabel): number {
  const order: PageLabel[] = ["home", "services", "products", "menu", "locations", "gallery-portfolio", "about", "team", "pricing", "faq", "booking", "contact", "blog-news", "events", "other"];
  const index = order.indexOf(label);
  return index === -1 ? 99 : index;
}

function inferDomainExpectations(industry: BusinessCategory, evidenceText: string) {
  const isLocal = /\b(call|service area|near|local|residential|commercial|licensed|insured|appointment)\b/i.test(evidenceText);
  const isAppointment = /\b(schedule|appointment|consultation|estimate|quote|booking)\b/i.test(evidenceText);
  const isProduct = /\b(product|shop|buy|order|cart|collection)\b/i.test(evidenceText);
  const schemaType = industry === "healthcare" ? "MedicalBusiness" : industry === "hospitality" ? "Restaurant" : industry === "tech-saas" ? "SoftwareApplication" : industry === "real-estate" ? "RealEstateAgent" : isLocal ? "LocalBusiness" : "Organization";
  return {
    schemaType,
    ownerRole: /\b(owner|founder|family|team|staff|technician|doctor|attorney|agent)\b/i.test(evidenceText) ? "Named operator or team" : "Business operator",
    trustSignals: ["contact clarity", isLocal ? "local availability" : "clear scope", isAppointment ? "scheduling path" : "next-step clarity", /\b(licensed|insured|bonded|certified|award|review)\b/i.test(evidenceText) ? "credential proof" : "observed proof"],
    reviewSources: ["Google", "social profiles", "industry directories"],
    photographyFocus: [isProduct ? "products" : "people doing the work", "place", "process", "finished outcome"],
    pricingMode: /\b(price|pricing|rate|cost|starting at|fee)\b/i.test(evidenceText) ? "transparent" as const : isAppointment ? "contextual" as const : "consultative" as const,
  };
}

export function bestBrandName(site: ScrapedSite): string {
  const generic = /^(residential|commercial|local|trusted|expert|professional|licensed|affordable|reliable|best)\b|\b(experts?|services?|solutions?|professionals?)$/i;
  const candidates = [site.brand.name, ...site.pages.flatMap((page) => splitTitleCandidates(page.title)), hostNameCandidate(site.rootUrl)]
    .map(clean)
    .filter((name) => name.length >= 3 && name.length <= 60);
  return candidates.find((name) => !generic.test(name)) || candidates[0] || "Client Site";
}

function bestTagline(site: ScrapedSite): string {
  return clean(site.brand.tagline) || clean(site.pages[0]?.metaDescription) || clean(site.pages[0]?.paragraphs[0]) || "";
}

function splitTitleCandidates(title: string): string[] {
  return clean(title).split(/\s+[|—–-]\s+/).map((part) => part.replace(/^(home|contact|about|services?)\s*/i, "").trim()).filter(Boolean);
}

function hostNameCandidate(rootUrl: string): string {
  try {
    const host = new URL(rootUrl).hostname.replace(/^www\./, "");
    const label = host.split(".")[0] || host;
    return label.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  } catch {
    return "";
  }
}

function critiqueMethodInputs(site: ScrapedSite, decisions: MethodPageDecision[], photographyFocus: string[]): string[] {
  const warnings: string[] = [];
  if (!site.brand.phones.length) warnings.push("No phone captured; verify tel: links before launch.");
  if (!site.brand.emails.length) warnings.push("No email captured; verify mailto: links before launch.");
  if (!site.allImages.some((image) => image.role === "hero" || image.role === "content")) warnings.push(`Photography gap: ${photographyFocus.join(", ")} needed.`);
  if (!decisions.some((decision) => decision.label === "contact")) warnings.push("No contact page decision selected.");
  return warnings;
}

function siteEvidenceText(site: ScrapedSite): string {
  return [
    site.brand.name,
    site.brand.tagline,
    ...site.pages.flatMap((page) => [page.path, page.title, page.metaDescription, ...page.h1, ...page.h2, ...page.ctas, ...page.paragraphs.slice(0, 8)]),
  ].join(" \n ");
}

function clean(value: string | undefined): string {
  return (value || "").replace(/\s+/g, " ").trim();
}