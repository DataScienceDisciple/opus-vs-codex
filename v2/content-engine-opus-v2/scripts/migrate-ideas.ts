import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import { readFileSync } from "fs";

const CONVEX_URL = process.env.VITE_CONVEX_URL;
if (!CONVEX_URL) {
  console.error("Missing VITE_CONVEX_URL. Set it or source .env.local");
  process.exit(1);
}

const client = new ConvexHttpClient(CONVEX_URL);

const STATUS_MAP: Record<string, string> = {
  new: "inbox",
  considered: "considering",
  writing: "writing",
  published: "published",
  rejected: "rejected",
};

const VALID_SOURCE_TYPES = new Set(["x", "youtube", "hn", "manual"]);

interface RawIdea {
  id: string;
  title: string;
  source: { type: string; handle?: string; url?: string };
  captured_at: string;
  summary: string;
  angle?: string;
  content_type: string;
  score: number;
  tags: string[];
  status: string;
  stream: string;
}

async function main() {
  console.log("=== Ideas Migration ===\n");

  const raw = readFileSync(
    "/Users/lukeskyward/Personal/openclaw/content/ideas/inbox.jsonl",
    "utf-8",
  );
  const lines = raw.trim().split("\n");
  console.log(`Total lines in JSONL: ${lines.length}`);

  type Idea = {
    title: string;
    summary: string;
    sourceType: "x" | "youtube" | "hn" | "manual";
    sourceUrl?: string;
    status: "inbox" | "considering" | "writing" | "published" | "rejected";
    stream: "timely" | "evergreen";
    score: number;
    tags: string[];
    notes?: string;
  };

  const ideas: Idea[] = [];
  const errors: string[] = [];
  const statusCounts: Record<string, number> = {};

  for (let i = 0; i < lines.length; i++) {
    try {
      const d: RawIdea = JSON.parse(lines[i]);

      // Map status
      const status = STATUS_MAP[d.status] || "inbox";
      statusCounts[status] = (statusCounts[status] || 0) + 1;

      // Map source type
      let sourceType: "x" | "youtube" | "hn" | "manual" = "manual";
      if (VALID_SOURCE_TYPES.has(d.source.type)) {
        sourceType = d.source.type as typeof sourceType;
      }

      // Map stream (default to evergreen if unknown)
      const stream: "timely" | "evergreen" =
        d.stream === "timely" ? "timely" : "evergreen";

      // Clamp score to 1-10
      const score = Math.max(1, Math.min(10, d.score));

      // Build notes from angle + content_type
      const notesParts: string[] = [];
      if (d.angle) notesParts.push(d.angle);
      if (d.content_type) notesParts.push(`Type: ${d.content_type}`);
      const notes = notesParts.length > 0 ? notesParts.join("\n") : undefined;

      ideas.push({
        title: d.title,
        summary: d.summary || "",
        sourceType,
        sourceUrl: d.source.url || undefined,
        status: status as Idea["status"],
        stream,
        score,
        tags: d.tags || [],
        notes,
      });
    } catch (err) {
      errors.push(`Line ${i + 1}: ${err}`);
    }
  }

  console.log(`Parsed: ${ideas.length} ideas`);
  console.log(`Parse errors: ${errors.length}`);
  if (errors.length > 0) {
    errors.forEach((e) => console.warn(`  ${e}`));
  }
  console.log(`\nStatus breakdown:`);
  for (const [status, count] of Object.entries(statusCounts)) {
    console.log(`  ${status}: ${count}`);
  }

  // Insert in batches of 50 (Convex mutation size limits)
  const BATCH_SIZE = 50;
  let totalInserted = 0;
  let totalSkipped = 0;

  for (let i = 0; i < ideas.length; i += BATCH_SIZE) {
    const batch = ideas.slice(i, i + BATCH_SIZE);
    const result = await client.mutation(api.migrate.bulkInsertIdeas, {
      ideas: batch,
    });
    totalInserted += result.inserted;
    totalSkipped += result.skipped;
    console.log(
      `Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(ideas.length / BATCH_SIZE)}: +${result.inserted} inserted, ${result.skipped} skipped`,
    );
  }

  console.log(`\n=== Results ===`);
  console.log(`Inserted: ${totalInserted}`);
  console.log(`Skipped (duplicates): ${totalSkipped}`);
  console.log(`Errors: ${errors.length}`);
  console.log(`Total processed: ${totalInserted + totalSkipped + errors.length}`);
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
