import { anyApi } from "convex/server";

/**
 * Untyped handle to the canonical Convex API. The admin is a *satellite* repo and
 * will consume the published `@rebound/api` for full type-safety (Phase 4 finalize);
 * for the PoC it references functions by name against the shared deployment.
 */
export const api: any = anyApi;
