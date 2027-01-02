import { cacheLife } from "next/cache";
import { getGameUrl } from "@/lib/env";

export interface LadderRow {
  rank: number;
  name: string;
  level: number;
  section: number;
  points: number;
  tankId: number | null;
}

export interface Ladder {
  /** yyyymm */
  season: number;
  seasonNumber: number;
  total: number;
  rows: LadderRow[];
}

/** name, level and section are null for an anonymous review. */
export interface Review {
  id: number;
  stars: number;
  body: string;
  at: string;
  name: string | null;
  level: number | null;
  section: number | null;
}

export interface Reviews {
  average: number | null;
  count: number;
  /** How many gave 1 to 5 stars, in that order; missing from a game server older than this field. */
  byStar?: number[];
  /** Only the newest ones with a text, so never count from them. */
  rows: Review[];
}

/** How many bugs of a player were approved, and how far the fixes are. */
export interface BugHunter {
  rank: number;
  name: string;
  level: number;
  total: number;
  waiting: number;
  fixing: number;
  fixed: number;
}

export interface PrizeOdds {
  key: string;
  name: string;
  percent: number;
}

/** Null, never an error: a build or a page must not fail because the game server is down. */
async function read<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getGameUrl()}/api/site/${path}`, {
      signal: AbortSignal.timeout(5000),
    });
    const data = res.ok ? await res.json() : null;
    return data?.ok && Array.isArray(data.rows) ? data : null;
  } catch {
    return null;
  }
}

// The null is cached like an answer, so a failure also clears itself on the next refresh, a minute later.
export async function getLadder(): Promise<Ladder | null> {
  "use cache";
  cacheLife("minutes");
  return read<Ladder>("ladder");
}

export async function getReviews(): Promise<Reviews | null> {
  "use cache";
  cacheLife("minutes");
  return read<Reviews>("reviews");
}

export async function getBugHunters(): Promise<{ rows: BugHunter[] } | null> {
  "use cache";
  cacheLife("minutes");
  return read<{ rows: BugHunter[] }>("bug-hunters");
}

export async function getWheelOdds(): Promise<{ rows: PrizeOdds[] } | null> {
  "use cache";
  cacheLife("minutes");
  return read<{ rows: PrizeOdds[] }>("wheel");
}
