import { readFileSync } from "node:fs";

import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

import { loadLocalEnv, requireEnv } from "./lib/env";

const SOURCES_FILE_PATH = "/Users/lukeskyward/Personal/openclaw/content/sources.json";
const IDEAS_FILE_PATH = "/Users/lukeskyward/Personal/openclaw/content/ideas/inbox.jsonl";

const listSourcesRef = makeFunctionReference<"query">("sources:listSources");
const listIdeasRef = makeFunctionReference<"query">("ideas:listIdeas");

type IdeaStatus = "inbox" | "considering" | "writing" | "published" | "rejected";

function normalizeTitle(title: string) {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

function extractOriginalId(notes: string | undefined) {
  if (!notes) {
    return undefined;
  }

  const match = notes.match(/Original ID:\s*(.+)/);
  return match?.[1]?.trim();
}

async function main() {
  loadLocalEnv();

  const convexUrl = requireEnv("VITE_CONVEX_URL");
  const client = new ConvexHttpClient(convexUrl);

  const [dbSources, dbIdeas] = await Promise.all([
    client.query(listSourcesRef, {}),
    client.query(listIdeasRef, {}),
  ]);

  const sourceData = JSON.parse(readFileSync(SOURCES_FILE_PATH, "utf8")) as {
    x_accounts?: unknown[];
    youtube?: {
      quick_scan?: unknown[];
      deep_dive?: unknown[];
    };
    hacker_news?: {
      feeds?: unknown[];
    };
  };

  const sourceCandidatesCount =
    (sourceData.x_accounts?.length ?? 0) +
    (sourceData.youtube?.quick_scan?.length ?? 0) +
    (sourceData.youtube?.deep_dive?.length ?? 0) +
    (sourceData.hacker_news?.feeds?.length ?? 0);

  const rawIdeaLines = readFileSync(IDEAS_FILE_PATH, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  const sourceIdeas = rawIdeaLines.map((line) => JSON.parse(line) as { id?: string; title?: string });

  const sourceIdSet = new Set(sourceIdeas.map((idea) => idea.id?.trim()).filter((id): id is string => Boolean(id)));
  const sourceTitleList = sourceIdeas
    .map((idea) => idea.title?.trim())
    .filter((title): title is string => Boolean(title));

  const dbTitleSet = new Set(
    (dbIdeas as Array<{ title: string }>).map((idea) => normalizeTitle(idea.title)),
  );
  const dbOriginalIdSet = new Set(
    (dbIdeas as Array<{ notes?: string }>)
      .map((idea) => extractOriginalId(idea.notes))
      .filter((id): id is string => Boolean(id)),
  );

  let ideasMatchedByTitle = 0;
  for (const title of sourceTitleList) {
    if (dbTitleSet.has(normalizeTitle(title))) {
      ideasMatchedByTitle += 1;
    }
  }

  let ideasMatchedByOriginalId = 0;
  for (const originalId of sourceIdSet) {
    if (dbOriginalIdSet.has(originalId)) {
      ideasMatchedByOriginalId += 1;
    }
  }

  const statusBreakdown: Record<IdeaStatus, number> = {
    inbox: 0,
    considering: 0,
    writing: 0,
    published: 0,
    rejected: 0,
  };

  for (const idea of dbIdeas as Array<{ status: IdeaStatus }>) {
    statusBreakdown[idea.status] += 1;
  }

  const sourceTypeBreakdown = (dbSources as Array<{ type: string }>).reduce(
    (accumulator, source) => {
      accumulator[source.type] = (accumulator[source.type] ?? 0) + 1;
      return accumulator;
    },
    {} as Record<string, number>,
  );

  console.log("[verify] Migration summary");
  console.log(`[verify] Source candidates in files: ${sourceCandidatesCount}`);
  console.log(`[verify] Sources in Convex: ${(dbSources as unknown[]).length}`);
  console.log(`[verify] Source type breakdown: ${JSON.stringify(sourceTypeBreakdown)}`);
  console.log(`[verify] Idea rows in file: ${rawIdeaLines.length}`);
  console.log(`[verify] Ideas in Convex: ${(dbIdeas as unknown[]).length}`);
  console.log(`[verify] File idea rows matched by title: ${ideasMatchedByTitle}/${rawIdeaLines.length}`);
  console.log(`[verify] File idea IDs matched by Original ID notes: ${ideasMatchedByOriginalId}/${sourceIdSet.size}`);
  console.log(`[verify] Ideas status breakdown: ${JSON.stringify(statusBreakdown)}`);
}

void main().catch((error) => {
  console.error("[verify] Failed to verify migration results");
  console.error(error);
  process.exitCode = 1;
});
