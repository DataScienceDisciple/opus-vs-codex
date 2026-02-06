import { readFileSync } from "node:fs";

import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

import { loadLocalEnv, requireEnv } from "./lib/env";

const IDEAS_FILE_PATH = "/Users/lukeskyward/Personal/openclaw/content/ideas/inbox.jsonl";

type IdeaStatus = "inbox" | "considering" | "writing" | "published" | "rejected";
type IdeaSourceType = "x" | "youtube" | "hn" | "manual";
type IdeaStream = "timely" | "evergreen";

interface RawIdea {
  id?: string;
  title?: string;
  source?: {
    type?: string;
    handle?: string;
    url?: string;
  };
  captured_at?: string;
  summary?: string;
  angle?: string;
  content_type?: string;
  score?: number;
  tags?: unknown;
  status?: string;
  stream?: string;
}

interface IdeaCandidate {
  originalId?: string;
  title: string;
  summary: string;
  sourceType: IdeaSourceType;
  status: IdeaStatus;
  stream: IdeaStream;
  score: number;
  tags: string[];
  sourceUrl?: string;
  notes?: string;
}

const listIdeasRef = makeFunctionReference<"query">("ideas:listIdeas");
const createIdeaRef = makeFunctionReference<"mutation">("ideas:createIdea");

const STATUS_MAP: Record<string, IdeaStatus> = {
  inbox: "inbox",
  new: "inbox",
  considered: "considering",
  considering: "considering",
  writing: "writing",
  published: "published",
  rejected: "rejected",
};

const SOURCE_TYPE_MAP: Record<string, IdeaSourceType> = {
  x: "x",
  youtube: "youtube",
  hn: "hn",
  hacker_news: "hn",
  manual: "manual",
};

function normalizeText(input: string) {
  return input.trim().replace(/\s+/g, " ");
}

function normalizeTitleKey(title: string) {
  return normalizeText(title).toLowerCase();
}

function normalizeSourceUrlKey(sourceUrl: string | undefined, title: string) {
  if (!sourceUrl) {
    return undefined;
  }

  return `${sourceUrl.trim().toLowerCase()}::${normalizeTitleKey(title)}`;
}

function parseSourceType(value: string | undefined): IdeaSourceType {
  const normalized = value?.trim().toLowerCase() ?? "";
  return SOURCE_TYPE_MAP[normalized] ?? "manual";
}

function parseStatus(value: string | undefined): IdeaStatus {
  const normalized = value?.trim().toLowerCase() ?? "";
  return STATUS_MAP[normalized] ?? "inbox";
}

function parseStream(value: string | undefined): IdeaStream {
  return value === "timely" ? "timely" : "evergreen";
}

function normalizeScore(value: number | undefined) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 5;
  }

  return Math.min(10, Math.max(1, Math.round(numeric)));
}

function extractTags(tags: unknown, contentType: string | undefined) {
  const values = Array.isArray(tags)
    ? tags
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  if (contentType?.trim()) {
    values.push(`type:${contentType.trim().toLowerCase()}`);
  }

  return Array.from(new Set(values)).slice(0, 20);
}

function buildNotes(idea: RawIdea) {
  const notes: string[] = [];

  if (idea.angle?.trim()) {
    notes.push(`Angle: ${idea.angle.trim()}`);
  }

  if (idea.source?.handle?.trim()) {
    notes.push(`Source handle: ${idea.source.handle.trim()}`);
  }

  if (idea.captured_at?.trim()) {
    notes.push(`Captured at: ${idea.captured_at.trim()}`);
  }

  if (idea.id?.trim()) {
    notes.push(`Original ID: ${idea.id.trim()}`);
  }

  return notes.length > 0 ? notes.join("\n") : undefined;
}

function extractOriginalId(notes: string | undefined) {
  if (!notes) {
    return undefined;
  }

  const match = notes.match(/Original ID:\s*(.+)/);
  return match?.[1]?.trim();
}

function parseIdeaLine(line: string) {
  const raw = JSON.parse(line) as RawIdea;

  const rawTitle = raw.title?.trim();
  if (!rawTitle) {
    return null;
  }

  const title = normalizeText(rawTitle);
  const summary = raw.summary?.trim() || raw.angle?.trim() || "Imported from content database.";
  const sourceUrl = raw.source?.url?.trim();

  const candidate: IdeaCandidate = {
    ...(raw.id?.trim() ? { originalId: raw.id.trim() } : {}),
    title,
    summary,
    sourceType: parseSourceType(raw.source?.type),
    status: parseStatus(raw.status),
    stream: parseStream(raw.stream),
    score: normalizeScore(raw.score),
    tags: extractTags(raw.tags, raw.content_type),
    ...(sourceUrl ? { sourceUrl } : {}),
    ...(buildNotes(raw) ? { notes: buildNotes(raw) } : {}),
  };

  return candidate;
}

async function main() {
  loadLocalEnv();

  const convexUrl = requireEnv("VITE_CONVEX_URL");
  const client = new ConvexHttpClient(convexUrl);

  console.log(`[ideas] Reading source data from ${IDEAS_FILE_PATH}`);
  const raw = readFileSync(IDEAS_FILE_PATH, "utf8");
  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);

  console.log(`[ideas] Loaded ${lines.length} JSONL rows`);

  const existingIdeas = (await client.query(listIdeasRef, {})) as Array<{
    title: string;
    sourceUrl?: string;
    notes?: string;
    status: IdeaStatus;
  }>;

  const seenTitleKeys = new Set(existingIdeas.map((idea) => normalizeTitleKey(idea.title)));
  const seenSourceTitleKeys = new Set(
    existingIdeas
      .map((idea) => normalizeSourceUrlKey(idea.sourceUrl, idea.title))
      .filter((key): key is string => Boolean(key)),
  );
  const seenOriginalIds = new Set(
    existingIdeas
      .map((idea) => extractOriginalId(idea.notes))
      .filter((id): id is string => Boolean(id)),
  );

  let parsed = 0;
  let imported = 0;
  let skippedDuplicates = 0;
  let skippedInvalid = 0;
  let errors = 0;

  const importedByStatus: Record<IdeaStatus, number> = {
    inbox: 0,
    considering: 0,
    writing: 0,
    published: 0,
    rejected: 0,
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    let candidate: IdeaCandidate | null = null;
    try {
      candidate = parseIdeaLine(line);
    } catch (error) {
      skippedInvalid += 1;
      console.error(`[ideas] Invalid JSON on line ${index + 1}`);
      console.error(error);
      continue;
    }

    if (!candidate) {
      skippedInvalid += 1;
      continue;
    }

    parsed += 1;
    const titleKey = normalizeTitleKey(candidate.title);
    const sourceTitleKey = normalizeSourceUrlKey(candidate.sourceUrl, candidate.title);

    const isDuplicateByOriginalId = candidate.originalId ? seenOriginalIds.has(candidate.originalId) : false;
    const isDuplicateByFallback = seenTitleKeys.has(titleKey) || (sourceTitleKey && seenSourceTitleKeys.has(sourceTitleKey));

    if (isDuplicateByOriginalId || (!candidate.originalId && isDuplicateByFallback)) {
      skippedDuplicates += 1;
      continue;
    }

    try {
      await client.mutation(createIdeaRef, {
        title: candidate.title,
        summary: candidate.summary,
        sourceType: candidate.sourceType,
        status: candidate.status,
        stream: candidate.stream,
        score: candidate.score,
        tags: candidate.tags,
        ...(candidate.sourceUrl ? { sourceUrl: candidate.sourceUrl } : {}),
        ...(candidate.notes ? { notes: candidate.notes } : {}),
      });

      seenTitleKeys.add(titleKey);
      if (sourceTitleKey) {
        seenSourceTitleKeys.add(sourceTitleKey);
      }
      if (candidate.originalId) {
        seenOriginalIds.add(candidate.originalId);
      }

      imported += 1;
      importedByStatus[candidate.status] += 1;

      if (imported % 50 === 0) {
        console.log(`[ideas] Imported ${imported} ideas so far...`);
      }
    } catch (error) {
      errors += 1;
      console.error(`[ideas] Failed to import line ${index + 1}: ${candidate.title}`);
      console.error(error);
    }
  }

  const finalIdeas = (await client.query(listIdeasRef, {})) as Array<{ status: IdeaStatus }>;
  const finalBreakdown: Record<IdeaStatus, number> = {
    inbox: 0,
    considering: 0,
    writing: 0,
    published: 0,
    rejected: 0,
  };

  for (const idea of finalIdeas) {
    finalBreakdown[idea.status] += 1;
  }

  console.log("\n[ideas] Migration complete");
  console.log(`[ideas] Parsed rows: ${parsed}`);
  console.log(`[ideas] Imported: ${imported}`);
  console.log(`[ideas] Skipped duplicates: ${skippedDuplicates}`);
  console.log(`[ideas] Skipped invalid: ${skippedInvalid}`);
  console.log(`[ideas] Errors: ${errors}`);
  console.log(`[ideas] Imported breakdown: ${JSON.stringify(importedByStatus)}`);
  console.log(`[ideas] Final table count: ${finalIdeas.length}`);
  console.log(`[ideas] Final status breakdown: ${JSON.stringify(finalBreakdown)}`);
}

void main().catch((error) => {
  console.error("[ideas] Migration failed");
  console.error(error);
  process.exitCode = 1;
});
