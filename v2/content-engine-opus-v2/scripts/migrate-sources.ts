import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import { readFileSync } from "fs";

const CONVEX_URL = process.env.VITE_CONVEX_URL;
if (!CONVEX_URL) {
  console.error("Missing VITE_CONVEX_URL. Set it or source .env.local");
  process.exit(1);
}

const client = new ConvexHttpClient(CONVEX_URL);

interface XAccount {
  handle: string;
  focus: string;
  priority: "high" | "medium" | "low";
}

interface YouTubeChannel {
  name: string;
  handle: string;
  url: string;
  channel_id: string;
}

interface HNFeed {
  name: string;
  url: string;
}

interface SourcesData {
  x_accounts: XAccount[];
  youtube: {
    quick_scan: YouTubeChannel[];
    deep_dive: YouTubeChannel[];
  };
  hacker_news: {
    feeds: HNFeed[];
  };
}

async function main() {
  console.log("=== Source Migration ===\n");

  const raw = readFileSync(
    "/Users/lukeskyward/Personal/openclaw/content/sources.json",
    "utf-8",
  );
  const data: SourcesData = JSON.parse(raw);

  type Source = {
    name: string;
    type: "x" | "youtube" | "hn" | "podcast";
    handle: string;
    url?: string;
    priority: "high" | "medium" | "low";
    category?: "quick_scan" | "deep_dive";
    active: boolean;
  };

  const sources: Source[] = [];

  // X accounts
  for (const acct of data.x_accounts) {
    sources.push({
      name: acct.handle,
      type: "x",
      handle: `@${acct.handle}`,
      priority: acct.priority,
      active: true,
    });
  }
  console.log(`X accounts: ${data.x_accounts.length}`);

  // YouTube - quick_scan
  for (const ch of data.youtube.quick_scan) {
    sources.push({
      name: ch.name,
      type: "youtube",
      handle: ch.channel_id,
      url: ch.url,
      priority: "medium",
      category: "quick_scan",
      active: true,
    });
  }
  console.log(`YouTube quick_scan: ${data.youtube.quick_scan.length}`);

  // YouTube - deep_dive
  for (const ch of data.youtube.deep_dive) {
    sources.push({
      name: ch.name,
      type: "youtube",
      handle: ch.channel_id,
      url: ch.url,
      priority: "high",
      category: "deep_dive",
      active: true,
    });
  }
  console.log(`YouTube deep_dive: ${data.youtube.deep_dive.length}`);

  // Hacker News feeds
  for (const feed of data.hacker_news.feeds) {
    sources.push({
      name: `HN: ${feed.name}`,
      type: "hn",
      handle: feed.name,
      url: feed.url,
      priority: "medium",
      active: true,
    });
  }
  console.log(`HN feeds: ${data.hacker_news.feeds.length}`);

  console.log(`\nTotal sources to import: ${sources.length}`);

  const result = await client.mutation(api.migrate.bulkInsertSources, {
    sources,
  });

  console.log(`\n=== Results ===`);
  console.log(`Inserted: ${result.inserted}`);
  console.log(`Skipped (duplicates): ${result.skipped}`);
  console.log(`Total: ${result.inserted + result.skipped}`);
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
