import { z } from "zod";
import type { DesignTemplate, ScrapedSite, ScrapedPage, SectionKind } from "./types";
import { classifySecondaryPage, type PageLabel } from "./pageClassifier";
import { deriveClientRebuildPlan, type ClientRebuildPlan, type MethodPageDecision } from "./clientRebuildMethod";

export const SECTION_KINDS = [
  "hero",
  "feature-grid",
  "image-split",
  "stats",
  "quote",
  "reviews",
  "marquee",
  "gallery",
  "cta",
  "logos",
  "pricing",
  "faq",
  "team",
  "contact",
] as const satisfies readonly SectionKind[];

export const SectionKindSchema = z.enum(SECTION_KINDS);

export const BuildBlueprintSchema = z
  .object({
    brandVoice: z.string().min(1).max(500),
    pagePlan: z
      .array(
        z
          .object({
            slug: z.string().min(1).max(60),
            title: z.string().min(1).max(120),
            sourcePageRefs: z.array(z.number().int().nonnegative()).min(1).max(5),
            sectionPlan: z
              .array(
                z
                  .object({
                    kind: SectionKindSchema,
                    sourceRefs: z.array(z.string().min(1).max(120)).max(12),
                    intent: z.string().min(1).max(240),
                    copyBrief: z.string().min(1).max(500),
                    imageRole: z.enum(["hero", "content", "logo"]).optional(),
                  })
                  .strict(),
              )
              .min(3)
              .max(6),
          })
          .strict(),
      )
      .min(3)
      .max(12),
    contentWarnings: z.array(z.string().max(300)).max(10),
  })
  .strict();

export type BuildBlueprint = z.infer<typeof BuildBlueprintSchema>;

export interface ParsedBlueprint {
  blueprint: BuildBlueprint;
  usedFallback: boolean;
  warnings: string[];
}

export function parseBuildBlueprintOrFallback(
  value: unknown,
  site: ScrapedSite,
  template: DesignTemplate,
): ParsedBlueprint {
  const parsed = BuildBlueprintSchema.safeParse(value);
  if (parsed.success) {
    return { blueprint: parsed.data, usedFallback: false, warnings: [] };
  }

  const firstIssue = parsed.error.issues[0];
  const issuePath = firstIssue?.path.length ? firstIssue.path.join(".") : "root";
  const issueText = firstIssue
    ? `${issuePath}: ${firstIssue.message}`
    : "unknown schema error";

  return {
    blueprint: createFallbackBlueprint(site, template),
    usedFallback: true,
    warnings: [`Invalid blueprint from model; used deterministic fallback (${issueText}).`],
  };
}

export function createFallbackBlueprint(
  site: ScrapedSite,
  template: DesignTemplate,
  _unused?: never,
 ): BuildBlueprint {
  const method = deriveClientRebuildPlan(site);
  const brandVoice = [
    method.tagline,
    template.mood.slice(0, 3).join(", "),
    `reasoned:${method.industry}:${method.schemaType}:${method.pricingMode}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    brandVoice,
    pagePlan: method.pageDecisions.map((decision) => pagePlanForDecision(decision, method, site)).slice(0, 12),
    contentWarnings: method.warnings,
  };
}

function pagePlanForDecision(
  decision: MethodPageDecision,
  method: ClientRebuildPlan,
  site: ScrapedSite,
 ): BuildBlueprint["pagePlan"][number] {
  const sourceIndex = decision.sourcePageRefs[0] ?? 0;
  const sourcePage = site.pages[sourceIndex] || site.pages[0];
  const title = decision.title || titleForLabel(decision.label, sourcePage?.title || "Page");
  const slug = slugForLabel(decision.label, sourcePage?.path || title);
  return {
    slug,
    title,
    sourcePageRefs: decision.sourcePageRefs.length ? decision.sourcePageRefs : [0],
    sectionPlan: decision.sectionKinds.slice(0, 6).map((kind) => sectionForDecision(kind, decision, method, sourceIndex)),
  };
}

function sectionForDecision(
  kind: SectionKind,
  decision: MethodPageDecision,
  method: ClientRebuildPlan,
  sourceIndex: number,
 ): BuildBlueprint["pagePlan"][number]["sectionPlan"][number] {
  const baseRefs = [`page:${sourceIndex}:h1:0`, `page:${sourceIndex}:h2`, `page:${sourceIndex}:paragraphs`, ...decision.evidence.slice(0, 4)];
  const decisionContext = `${decision.title}: ${decision.visitorJob}`;
  switch (kind) {
    case "hero":
      return section("hero", [...baseRefs, "brand:phone", "brand:emails"], `Answer the ${decision.visitorJob} visitor job immediately.`, `Use ${method.brandName}, observed page language, and the clearest real next action for ${decisionContext}.`, "hero");
    case "feature-grid":
      return section("feature-grid", baseRefs, `Turn evidence into choices for ${decision.title}.`, `Group observed headings and paragraphs into decision-ready cards; no invented services or credentials.`);
    case "reviews":
      return section("reviews", [...baseRefs, "brand:socials"], "Expose trust without manufacturing testimonials.", "Use observed social/contact/service proof only; omit fake ratings, fake quotes, and invented customer names.");
    case "marquee":
      return section("marquee", [...baseRefs, "brand:socials"], "Compress the strongest observable anchors.", "Use only service labels, CTAs, contact paths, or social platforms found in the source.");
    case "image-split":
      return section("image-split", [...baseRefs, "images:hero", "images:content"], "Let real visuals carry credibility.", `Prefer ${method.photographyFocus.join(", ")} when those assets exist; avoid logos as primary imagery.`, "content");
    case "gallery":
      return section("gallery", [...baseRefs, "images:content"], "Show real work or place context.", "Use localized source images only; leave the section quiet when useful images are missing.", "content");
    case "pricing":
      return section("pricing", baseRefs, "Clarify buying risk before contact.", `Reflect the observed pricing mode (${method.pricingMode}); never invent dollar amounts.`);
    case "faq":
      return section("faq", baseRefs, "Remove friction created by missing context.", "Answer process, timing, contact, and expectation questions from observed content only.");
    case "team":
      return section("team", baseRefs, "Make the operator legible if the source supports it.", `Use observed owner/team/role signals for ${method.ownerRole}; do not fabricate staff.`);
    case "contact":
      return section("contact", [...baseRefs, "brand:phone", "brand:emails"], "Make the next step reliable.", "Expose real phone, email, social, and form paths with a static-site-safe fallback.");
    case "quote":
      return section("quote", baseRefs, "Add human texture from source material.", "Use an observed paragraph as a positioning pull quote, not a fake testimonial.", "content");
    case "cta":
    default:
      return section("cta", [...baseRefs, "brand:phone", "brand:emails"], `Close the ${decision.visitorJob} path.`, "Repeat the strongest observed action and direct contact route.");
  }
}

function section(
  kind: SectionKind,
  sourceRefs: string[],
  intent: string,
  copyBrief: string,
  imageRole?: "hero" | "content" | "logo",
): BuildBlueprint["pagePlan"][number]["sectionPlan"][number] {
  return { kind, sourceRefs, intent, copyBrief, ...(imageRole ? { imageRole } : {}) };
}


function titleForLabel(label: PageLabel, fallback: string): string {
  const titles: Record<PageLabel, string> = {
    home: "Home",
    about: "About",
    services: "Services",
    products: "Products",
    menu: "Menu",
    events: "Events",
    "gallery-portfolio": "Gallery",
    team: "Team",
    contact: "Contact",
    faq: "FAQ",
    pricing: "Pricing",
    "blog-news": "News",
    locations: "Locations",
    booking: "Booking",
    other: fallback || "Page",
  };
  return titles[label] || fallback || "Page";
}

function slugForLabel(label: PageLabel, path: string): string {
  const slug = label === "gallery-portfolio" ? "gallery" : label === "blog-news" ? "news" : label;
  if (slug !== "other") return slug;
  return path.replace(/^\/+/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "page";
}

function chooseSecondaryPage(site: ScrapedSite) {
  const result = classifySecondaryPage(site);
  return { index: result.index, slug: result.slug, title: result.title };
}

function chooseContactPageIndex(site: ScrapedSite): number {
  const idx = site.pages.findIndex((page) => {
    const haystack = `${page.path} ${page.title} ${page.h1.join(" ")}`.toLowerCase();
    return /(contact|schedule|quote|estimate|get in touch)/.test(haystack);
  });
  return idx >= 0 ? idx : Math.max(0, site.pages.length - 1);
}
