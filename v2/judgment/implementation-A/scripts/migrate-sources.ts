import { readFileSync } from "node:fs";

import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

import { loadLocalEnv, requireEnv } from "./lib/env";

const SOURCE_FILE_PATH = "/Users/lukeskyward/Personal/openclaw/content/sources.json";

type SourceType = "x" | "youtube" | "hn";
type SourcePriority = "high" | "medium" | "low";
type SourceCategory = "quick_scan" | "deep_dive";

interface SourceCandidate {
  name: string;
  type: SourceType;
  handle: string;
  priority: SourcePriority;
  active: boolean;
  url?: string;
  category?: SourceCategory;
}

interface RawSourcesData {
  x_accounts?: Array<{
    handle?: string;
    priority?: string;
  }>;
  youtube?: {
    quick_scan?: Array<{
      name?: string;
      handle?: string;
      url?: string;
      channel_id?: string;
    }>;
    deep_dive?: Array<{
      name?: string;
      handle?: string;
      url?: string;
      channel_id?: string;
    }>;
  };
  hacker_news?: {
    feeds?: Array<{
      name?: string;
      url?: string;
    }>;
  };
}

const listSourcesRef = makeFunctionReference<"query">("sources:listSources");
const createSourceRef = makeFunctionReference<"mutation">("sources:createSource");

function parsePriority(input: string | undefined, fallback: SourcePriority = "medium"): SourcePriority {
  if (input === "high" || input === "medium" || input === "low") {
    return input;
  }

  return fallback;
}

function normalizeHandle(handle: string) {
  return handle.trim().replace(/^@+/, "");
}

function sourceKey(source: Pick<SourceCandidate, "type" | "handle">) {
  return `${source.type}:${source.handle.toLowerCase()}`;
}

function normalizeUrl(url: string | undefined) {
  return url?.trim().toLowerCase();
}

function buildSourceCandidates(input: RawSourcesData) {
  const results: SourceCandidate[] = [];

  for (const account of input.x_accounts ?? []) {
    const rawHandle = account.handle?.trim();
    if (!rawHandle) {
      continue;
    }

    const normalized = normalizeHandle(rawHandle);
    if (!normalized) {
      continue;
    }

    results.push({
      name: normalized,
      type: "x",
      handle: `@${normalized}`,
      priority: parsePriority(account.priority),
      active: true,
      url: `https://x.com/${normalized}`,
    });
  }

  const youtubeQuickScan = input.youtube?.quick_scan ?? [];
  const youtubeDeepDive = input.youtube?.deep_dive ?? [];

  for (const channel of youtubeQuickScan) {
    const handle = channel.channel_id?.trim() || channel.handle?.trim();
    const name = channel.name?.trim() || channel.handle?.trim();
    if (!handle || !name) {
      continue;
    }

    results.push({
      name,
      type: "youtube",
      handle,
      priority: "medium",
      category: "quick_scan",
      active: true,
      ...(channel.url?.trim() ? { url: channel.url.trim() } : {}),
    });
  }

  for (const channel of youtubeDeepDive) {
    const handle = channel.channel_id?.trim() || channel.handle?.trim();
    const name = channel.name?.trim() || channel.handle?.trim();
    if (!handle || !name) {
      continue;
    }

    results.push({
      name,
      type: "youtube",
      handle,
      priority: "high",
      category: "deep_dive",
      active: true,
      ...(channel.url?.trim() ? { url: channel.url.trim() } : {}),
    });
  }

  for (const feed of input.hacker_news?.feeds ?? []) {
    const handle = feed.name?.trim();
    const url = feed.url?.trim();
    if (!handle || !url) {
      continue;
    }

    results.push({
      name: `HN ${handle}`,
      type: "hn",
      handle,
      priority: "medium",
      active: true,
      url,
    });
  }

  return results;
}

async function main() {
  loadLocalEnv();

  const convexUrl = requireEnv("VITE_CONVEX_URL");
  const client = new ConvexHttpClient(convexUrl);

  console.log(`[sources] Reading source data from ${SOURCE_FILE_PATH}`);
  const raw = readFileSync(SOURCE_FILE_PATH, "utf8");
  const parsed = JSON.parse(raw) as RawSourcesData;
  const candidates = buildSourceCandidates(parsed);

  console.log(`[sources] Found ${candidates.length} source candidates`);
  const existing = (await client.query(listSourcesRef, {})) as SourceCandidate[];

  const seenKeys = new Set(existing.map((source) => sourceKey(source)));
  const seenUrls = new Set(
    existing
      .map((source) => normalizeUrl(source.url))
      .filter((url): url is string => Boolean(url)),
  );

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (const candidate of candidates) {
    const key = sourceKey(candidate);
    const url = normalizeUrl(candidate.url);

    if (seenKeys.has(key) || (url && seenUrls.has(url))) {
      skipped += 1;
      continue;
    }

    try {
      await client.mutation(createSourceRef, {
        name: candidate.name,
        type: candidate.type,
        handle: candidate.handle,
        priority: candidate.priority,
        active: candidate.active,
        ...(candidate.url ? { url: candidate.url } : {}),
        ...(candidate.category ? { category: candidate.category } : {}),
      });

      seenKeys.add(key);
      if (url) {
        seenUrls.add(url);
      }

      imported += 1;
      if (imported % 20 === 0) {
        console.log(`[sources] Imported ${imported} sources so far...`);
      }
    } catch (error) {
      errors += 1;
      console.error(`[sources] Failed to import: ${candidate.name} (${candidate.type})`);
      console.error(error);
    }
  }

  const finalCount = ((await client.query(listSourcesRef, {})) as SourceCandidate[]).length;

  console.log("\n[sources] Migration complete");
  console.log(`[sources] Imported: ${imported}`);
  console.log(`[sources] Skipped duplicates: ${skipped}`);
  console.log(`[sources] Errors: ${errors}`);
  console.log(`[sources] Final table count: ${finalCount}`);
}

void main().catch((error) => {
  console.error("[sources] Migration failed");
  console.error(error);
  process.exitCode = 1;
});
