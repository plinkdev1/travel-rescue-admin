import { ConvexReactClient } from "convex/react";

/** Connects to the canonical Travel Rescue Convex backend (local anonymous deploy in dev). */
export const convex = new ConvexReactClient(
  process.env.NEXT_PUBLIC_CONVEX_URL ?? "http://127.0.0.1:3210",
);
