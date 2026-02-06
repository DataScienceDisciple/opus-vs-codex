import { v } from "convex/values";

import { query } from "./_generated/server";

type IdeaStatus = "inbox" | "considering" | "writing" | "published" | "rejected";

const EMPTY_STATUS_COUNTS: Record<IdeaStatus, number> = {
  inbox: 0,
  considering: 0,
  writing: 0,
  published: 0,
  rejected: 0,
};

export const getDashboardStats = query({
  args: {
    weekStart: v.number(),
    monthStart: v.number(),
  },
  handler: async (ctx, args) => {
    const db = ctx.db as any;
    const ideas: any[] = await db.query("ideas").collect();

    const ideasByStatus: Record<IdeaStatus, number> = { ...EMPTY_STATUS_COUNTS };
    let ideasAddedThisWeek = 0;

    for (const idea of ideas) {
      ideasByStatus[idea.status as IdeaStatus] += 1;

      if (idea._creationTime >= args.weekStart) {
        ideasAddedThisWeek += 1;
      }
    }

    const publishedThisMonth = (
      await db
        .query("published")
        .withIndex("by_publishedAt", (q: any) => q.gte("publishedAt", args.monthStart))
        .collect()
    ).length;

    return {
      totalIdeas: ideas.length,
      ideasByStatus,
      ideasAddedThisWeek,
      publishedThisMonth,
    };
  },
});
