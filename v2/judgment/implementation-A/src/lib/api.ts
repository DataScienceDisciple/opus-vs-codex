import { makeFunctionReference } from "convex/server";

export const api = {
  ideas: {
    listIdeas: makeFunctionReference<"query">("ideas:listIdeas"),
    createIdea: makeFunctionReference<"mutation">("ideas:createIdea"),
    updateIdea: makeFunctionReference<"mutation">("ideas:updateIdea"),
    moveIdeaStatus: makeFunctionReference<"mutation">("ideas:moveIdeaStatus"),
    deleteIdea: makeFunctionReference<"mutation">("ideas:deleteIdea"),
  },
  sources: {
    listSources: makeFunctionReference<"query">("sources:listSources"),
    createSource: makeFunctionReference<"mutation">("sources:createSource"),
    updateSource: makeFunctionReference<"mutation">("sources:updateSource"),
    toggleSourceActive: makeFunctionReference<"mutation">("sources:toggleSourceActive"),
    deleteSource: makeFunctionReference<"mutation">("sources:deleteSource"),
  },
  stats: {
    getDashboardStats: makeFunctionReference<"query">("stats:getDashboardStats"),
  },
};
