import express, { type NextFunction, type Request, type Response } from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { readFile } from "fs/promises";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import dotenv from "dotenv";
import { DESIGN_TEMPLATES, getTemplate } from "./src/templates.ts";
import { assertPublicHost, scrapeSite } from "./src/scraper.ts";
import { BuildBlueprintSchema, SECTION_KINDS, createFallbackBlueprint, parseBuildBlueprintOrFallback, type BuildBlueprint } from "./src/blueprint.ts";
import { buildWorkspaceSite } from "./src/localBuilder.ts";
import { createSiteSummary } from "./src/siteSummary.ts";
import { rankTemplatesForSite } from "./src/templateRecommendations.ts";
import {
  DEFAULT_WORKSPACE_ROOT,
  createWorkspace,
  loadWorkspaceSite,
  resolvePreviewFile,
  resolveWorkspace,
} from "./src/workspaces.ts";
import { MIN_CLIENT_REBUILD_CRITIQUE_ROUNDS, CLIENT_REBUILD_CRITIQUE_ROUNDS } from "./src/clientRebuildMethod.ts";
import type { DesignTemplate, ScrapedSite } from "./src/types.ts";


dotenv.config({ path: ".env.local" });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 10337;
const REDESIGN_MODEL = process.env.REDESIGN_MODEL || "gpt-5.5";
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || (REDESIGN_MODEL.startsWith("claude") ? REDESIGN_MODEL : "claude-sonnet-4-5-20250929");
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;
const PORTKEY_API_KEY = process.env.PORTKEY_API_KEY;
const PORTKEY_MODEL = process.env.PORTKEY_MODEL || REDESIGN_MODEL;
const PORTKEY_VIRTUAL_KEY = process.env.PORTKEY_VIRTUAL_KEY || "portkeyopenai";
const PORTKEY_CONFIG = process.env.PORTKEY_CONFIG;
const PORTKEY_BASE_URL = process.env.PORTKEY_BASE_URL || "https://api.portkey.ai/v1";
const CURRENT_DESIGN_DIRECTIVES = [
  "2026-grade output: avoid generic SaaS/utility pages unless the source is actually SaaS or infrastructure.",
  "Use AI as a design director: choose layout rhythm, section order, image roles, proof density, and motion intent from source evidence.",
  "Prefer authentic human/source photography, expressive typography pairings, editorial hierarchy, asymmetric/bento composition, mature glass/depth, and tactile micro-interactions when compatible with the selected template.",
  "Motion should stage hierarchy: reveal sequences, marquee proof strips, counters, parallax/ken-burns imagery, and hover depth only where they support comprehension.",
  "Accessibility and speed remain hard constraints: semantic sections, readable contrast, responsive stacking, reduced-motion safety, and static export compatibility.",
] as const;

type BuildStatus = "queued" | "running" | "complete" | "failed";
type BuildMode = "model" | "local";

interface BuildJob {
  id: string;
  workspaceId: string;
  templateId: string;
  status: BuildStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;
  error?: string;
  warnings: string[];
  previewUrl?: string;
  exportUrl?: string;
  redesign?: unknown;
}

interface RetryableError {
  status?: number;
  error?: { type?: string };
}

type ModelClient =
  | { provider: "portkey"; client: OpenAI; model: string }
  | { provider: "anthropic"; apiKey: string; model: string }
  | { provider: "openai"; client: OpenAI; model: string };

const jobs = new Map<string, BuildJob>();

function createModelClient(): ModelClient | null {
  if (REDESIGN_MODEL === "local") return null;
  if (PORTKEY_API_KEY) {
    return {
      provider: "portkey",
      model: PORTKEY_MODEL,
      client: new OpenAI({
        apiKey: PORTKEY_API_KEY,
        baseURL: PORTKEY_BASE_URL,
        defaultHeaders: portkeyHeaders(),
      }),
    };
  }
  if (ANTHROPIC_API_KEY) {
    return { provider: "anthropic", apiKey: ANTHROPIC_API_KEY, model: ANTHROPIC_MODEL };
  }
  if (OPENAI_API_KEY) {
    return { provider: "openai", client: new OpenAI({ apiKey: OPENAI_API_KEY }), model: REDESIGN_MODEL };
  }
  return null;
}

function portkeyHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "x-portkey-api-key": PORTKEY_API_KEY || "",
    "x-portkey-request-timeout": "30000",
  };
  if (PORTKEY_VIRTUAL_KEY) headers["x-portkey-virtual-key"] = PORTKEY_VIRTUAL_KEY;
  if (PORTKEY_CONFIG) headers["x-portkey-config"] = PORTKEY_CONFIG;
  return headers;
}

function isRetryable(err: unknown): err is RetryableError {
  if (typeof err !== "object" || !err) return false;
  const e = err as RetryableError;
  return e.status === 429 || e.status === 500 || e.status === 502 || e.status === 503 || e.status === 504 || e.status === 529;
}

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 800,
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxAttempts || !isRetryable(err)) throw err;
      const delay = baseDelayMs * 2 ** (attempt - 1);
      console.warn(`[model] transient failure; retrying attempt ${attempt + 1}/${maxAttempts} in ${delay}ms`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error("Retry loop exhausted");
}

async function requestBlueprint(
  site: ScrapedSite,
  template: DesignTemplate,
  client: ModelClient | null,
  ): Promise<{ blueprint: BuildBlueprint; warnings: string[]; source: "model" | "local" }> {
  if (!client) {
    return {
      blueprint: createFallbackBlueprint(site, template),
      warnings: ["No blueprint model configured; used deterministic local blueprint."],
      source: "local",
    };
  }

  const summary = createSiteSummary(site, template);
  const referenceBrief = await loadClientRebuildReferenceBrief();
  const trendGrounding = CURRENT_DESIGN_DIRECTIVES.map((directive) => `- ${directive}`).join("\n");
  const systemPrompt = [
    "You are WebSwap's design director for a deterministic static-site generator.",
    "Your job is to activate the selected template's design DNA, current web-design capabilities, and scraped evidence — not to write generic SaaS pages.",
    "Use ClientRebuildPro as the built-in production standard for what WebSwap output should become.",
    "Return only the JSON blueprint the local builder needs: page plan, section kinds, source references, image roles, and content warnings.",
    "Use harvested real photography whenever available: hero sections should request imageRole hero, visual proof sections should request imageRole content, and rich sources should include image-split or gallery sections.",
    "For local service businesses, avoid generic utility layouts when the source has real photos, reviews, contact paths, and concrete service pages.",
    "Current design grounding:\n" + trendGrounding,
    "ClientRebuildPro reference grounding:\n" + referenceBrief,
    "Do not invent URLs, business names, contact details, or image sources. The local builder owns final copy and export artifacts.",
  ].join(" ");

  try {
    const parsed = client.provider === "anthropic"
      ? await requestAnthropicBlueprint(client, systemPrompt, referenceBrief, summary)
      : client.provider === "portkey"
        ? await requestPortkeyBlueprint(client, systemPrompt, referenceBrief, summary)
        : await requestOpenAIBlueprint(client, systemPrompt, summary);
    const result = parseBuildBlueprintOrFallback(parsed, site, template);
    return {
      blueprint: result.blueprint,
      warnings: result.warnings,
      source: result.usedFallback ? "local" : "model",
    };
  } catch (err: any) {
    return {
      blueprint: createFallbackBlueprint(site, template),
      warnings: [`Blueprint model failed; used deterministic local blueprint (${err?.message || String(err)}).`],
      source: "local",
    };
  }
}

async function requestOpenAIBlueprint(
  client: Extract<ModelClient, { provider: "openai" }>,
  systemPrompt: string,
  summary: ReturnType<typeof createSiteSummary>,
  ): Promise<unknown> {
  const response = await retryWithBackoff(() =>
    client.client.responses.parse({
      model: client.model,
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(summary) },
      ],
      reasoning: { effort: "medium" },
      text: {
        verbosity: "low",
        format: zodTextFormat(BuildBlueprintSchema, "webswap_build_blueprint"),
      },
      store: false,
    } as any),
  );
  return (response as any).output_parsed;
}

function buildMethodologyPrompt(referenceBrief: string, summary: ReturnType<typeof createSiteSummary>): string {
  const rounds = CLIENT_REBUILD_CRITIQUE_ROUNDS.map(
    (r) => `  - Round ${r.round}: ${r.itemRange[0]}-${r.itemRange[1]} items. ${r.description}`,
  ).join("\n");
  return [
    "Follow the ClientRebuildPro methodology. Work through these phases internally before producing output:",
    "",
    "Phase 0 — Trend refresh: review current design grounding.",
    "Phase 1 — Discovery and verification: audit scraped evidence. Flag missing phone, email, JSON-LD, images, or stale data.",
    "Phase 2 — Strategy: choose the page set and section rhythm from source evidence only. Do not invent pages the source does not support.",
    "Phase 4 — Content anchors: identify trust signals, review sources, pricing mode, and owner role from evidence.",
    "Phase 5 — Baseline build: every page plan must respect the baseline gates (skip-link, mobile nav aria-expanded, real contact paths, mailto fallback, footer social pills).",
    "",
    `PO Critique Loop — minimum ${MIN_CLIENT_REBUILD_CRITIQUE_ROUNDS} rounds internally:`,
    rounds,
    "",
    "After completing the internal methodology and critique, produce the final strict WebSwap blueprint JSON.",
    "",
    "ClientRebuildPro reference brief:",
    referenceBrief,
    "",
    "Scraped site summary:",
    JSON.stringify(summary),
  ].join("\n");
}

async function requestPortkeyBlueprint(
  client: Extract<ModelClient, { provider: "portkey" }>,
  systemPrompt: string,
  referenceBrief: string,
  summary: ReturnType<typeof createSiteSummary>,
): Promise<unknown> {
  const methodologyPrompt = buildMethodologyPrompt(referenceBrief, summary);
  const blueprintText = await requestPortkeyText(client, systemPrompt, [
    methodologyPrompt,
    "",
    "Return JSON only. No markdown fence. No commentary.",
    "Top-level keys: brandVoice, pagePlan, contentWarnings.",
    "Each pagePlan item needs slug, title, sourcePageRefs, and 3-6 sectionPlan entries.",
    `Allowed section kinds: ${SECTION_KINDS.join(", ")}.`,
    "Each sectionPlan entry needs kind, sourceRefs, intent, copyBrief, and optional imageRole of hero/content/logo.",
    "Use imageRole hero/content aggressively when source images exist; include image-split, gallery, marquee, reviews, faq, and cta where source evidence supports them.",
  ].join("\n"), 3800);
  return JSON.parse(extractJsonObject(blueprintText));
}

async function requestPortkeyText(
  client: Extract<ModelClient, { provider: "portkey" }>,
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number,
): Promise<string> {
  const response = await retryWithBackoff(() =>
    client.client.chat.completions.create({
      model: client.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.2,
    }),
  );
  const text = response.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Portkey response did not include text content");
  return text;
}

async function requestAnthropicBlueprint(
  client: Extract<ModelClient, { provider: "anthropic" }>,
  systemPrompt: string,
  referenceBrief: string,
  summary: ReturnType<typeof createSiteSummary>,
  ): Promise<unknown> {
  const methodologyPrompt = buildMethodologyPrompt(referenceBrief, summary);
  const blueprintText = await requestAnthropicText(client, systemPrompt, [
    methodologyPrompt,
    "",
    "Return JSON only. No markdown fence. No commentary.",
    "Top-level keys: brandVoice, pagePlan, contentWarnings.",
    "Each pagePlan item needs slug, title, sourcePageRefs, and 3-6 sectionPlan entries.",
    `Allowed section kinds: ${SECTION_KINDS.join(", ")}.`,
    "Each sectionPlan entry needs kind, sourceRefs, intent, copyBrief, and optional imageRole of hero/content/logo.",
    "Use imageRole hero/content aggressively when source images exist; include image-split, gallery, marquee, reviews, faq, and cta where source evidence supports them.",
  ].join("\n"), 3800);
  return JSON.parse(extractJsonObject(blueprintText));
}

async function requestAnthropicText(
  client: Extract<ModelClient, { provider: "anthropic" }>,
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number,
): Promise<string> {

  const response = await retryWithBackoff(async () => {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": client.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: client.model,
        max_tokens: maxTokens,
        temperature: 0.2,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      const err = new Error(`Anthropic request failed (${r.status}) ${body.slice(0, 240)}`) as Error & { status?: number };
      err.status = r.status;
      throw err;
    }
    return r.json() as Promise<{ content?: Array<{ type: string; text?: string }> }>;
  });
  const text = response.content?.filter((part) => part.type === "text").map((part) => part.text || "").join("\n").trim();
  if (!text) throw new Error("Anthropic response did not include text content");
  return text;
}

async function loadClientRebuildReferenceBrief(): Promise<string> {
  const root = path.join(__dirname, "ClientRebuildPro");
  const files = [
    "SKILL.md",
    "references/modern-design-spec.md",
    "references/discovery-and-content.md",
    "references/build-baseline.md",
    "references/motion-and-icons.md",
    "references/quality-gates.md",
    "references/stylesheet-patterns.md",
    "references/gotchas.md",
    "references/industry-adapters.md",
    "references/po-critique.md",
    "assets/page-template.html",
    "assets/AGENT_BRIEF.template.md",
  ];
  const parts = await Promise.all(files.map(async (relative) => {
    try {
      const text = await readFile(path.join(root, relative), "utf8");
      return `## ${relative}\n${text.slice(0, 5000)}`;
    } catch (err) {
      return `## ${relative}\nUNAVAILABLE: ${err instanceof Error ? err.message : String(err)}`;
    }
  }));
  return parts.join("\n\n").slice(0, 28000);
}


function extractJsonObject(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const raw = fenced || text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("Model response did not include a JSON object");
  return raw.slice(start, end + 1);
}

function publicJob(job: BuildJob): BuildJob {
  return { ...job };
}

function setJob(jobId: string, patch: Partial<BuildJob>): BuildJob {
  const current = jobs.get(jobId);
  if (!current) throw new Error(`Unknown job id: ${jobId}`);
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  jobs.set(jobId, next);
  return next;
}

async function runBuildJob(
  jobId: string,
  mode: BuildMode,
  client: ModelClient | null,
): Promise<void> {
  const job = jobs.get(jobId);
  if (!job) return;

  try {
    setJob(jobId, { status: "running", progress: 10 });
    const template = getTemplate(job.templateId);
    if (!template) throw new Error(`Unknown templateId: ${job.templateId}`);

    const site = await loadWorkspaceSite(job.workspaceId);
    setJob(jobId, { progress: 25 });

    const blueprint = await requestBlueprint(site, template, mode === "local" ? null : client);
    setJob(jobId, { progress: 55, warnings: blueprint.warnings });

    const artifact = await buildWorkspaceSite(job.workspaceId, site, template, blueprint.blueprint);
    setJob(jobId, {
      status: "complete",
      progress: 100,
      warnings: artifact.warnings.length ? artifact.warnings : blueprint.warnings,
      previewUrl: `/api/workspaces/${job.workspaceId}/preview/index.html`,
      exportUrl: `/api/workspaces/${job.workspaceId}/export.zip`,
      redesign: artifact.redesign,
    });
  } catch (err: any) {
    setJob(jobId, {
      status: "failed",
      progress: 100,
      error: err?.message || "Build failed",
    });
  }
}

function httpStatusForError(err: unknown): number {
  const message = err instanceof Error ? err.message : String(err || "");
  if (message.includes("Invalid workspace") || message.includes("Invalid preview")) return 400;
  if (message.includes("ENOENT")) return 404;
  return 500;
}

async function sendPreviewFile(req: Request, res: Response): Promise<void> {
  try {
    const fileName = req.params.fileName || "index.html";
    const filePath = resolvePreviewFile(req.params.workspaceId, fileName);
    res.sendFile(filePath);
  } catch (err) {
    res.status(httpStatusForError(err)).json({ error: err instanceof Error ? err.message : "Preview unavailable" });
  }
}

async function startServer() {
  const modelClient = createModelClient();
  const app = express();

  app.use(express.json({ limit: "2mb" }));
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      builder: "server-local-static",
      buildMode: modelClient ? "model-assisted" : "local",
      templateCount: DESIGN_TEMPLATES.length,
    });
  });

  app.get("/api/templates", (_req, res) => {
    res.json({ templates: DESIGN_TEMPLATES });
  });

  app.post("/api/scrape", async (req: Request, res: Response) => {
    const { url } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "Body must include { url: string }" });
    }

    try {
      await assertPublicHost(url);
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || "Invalid URL" });
    }

    try {
      const site = await scrapeSite(url);
      const workspace = await createWorkspace(site);
      const recommendations = rankTemplatesForSite(site, DESIGN_TEMPLATES);
      res.json({
        workspaceId: workspace.id,
        siteSummary: createSiteSummary(site, undefined, recommendations),
      });
    } catch (err: any) {
      console.error("[scrape] failed:", err?.message);
      res.status(502).json({ error: err?.message || "Scrape failed" });
    }
  });

  app.post("/api/workspaces/:workspaceId/build", async (req: Request, res: Response) => {
    const { templateId, model } = req.body || {};
    if (!templateId || typeof templateId !== "string") {
      return res.status(400).json({ error: "Body must include { templateId: string }" });
    }
    if (!getTemplate(templateId)) {
      return res.status(400).json({ error: `Unknown templateId: ${templateId}` });
    }

    try {
      resolveWorkspace(req.params.workspaceId);
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || "Invalid workspace id" });
    }

    const mode: BuildMode = model === "local" ? "local" : "model";
    const now = new Date().toISOString();
    const job: BuildJob = {
      id: randomUUID(),
      workspaceId: req.params.workspaceId,
      templateId,
      status: "queued",
      progress: 0,
      createdAt: now,
      updatedAt: now,
      warnings: [],
    };
    jobs.set(job.id, job);

    void runBuildJob(job.id, mode, modelClient);
    res.status(202).json({ jobId: job.id });
  });

  app.get("/api/jobs/:jobId", (req, res) => {
    const job = jobs.get(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Unknown job id" });
    res.json({ job: publicJob(job) });
  });

  app.get("/api/workspaces/:workspaceId/export.zip", (req, res) => {
    try {
      const workspace = resolveWorkspace(req.params.workspaceId);
      res.download(workspace.zipPath, `${workspace.id}.zip`);
    } catch (err) {
      res.status(httpStatusForError(err)).json({ error: err instanceof Error ? err.message : "Export unavailable" });
    }
  });

  app.get("/api/workspaces/:workspaceId/preview", sendPreviewFile);
  app.get("/api/workspaces/:workspaceId/preview/:fileName", sendPreviewFile);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[unhandled]", err);
    res.status(500).json({ error: "Internal error" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WebSwap running at http://localhost:${PORT}`);
    console.log(`Builder: server-local-static · Templates: ${DESIGN_TEMPLATES.length}`);
    console.log(`Workspace root: ${DEFAULT_WORKSPACE_ROOT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
