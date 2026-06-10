import { db } from "@/lib/db";
import { cache } from "react";

export const getConfig = cache(async (key: string): Promise<string | null> => {
  const row = await db.config.findUnique({ where: { key } });
  return row?.value ?? null;
});

export const getConfigNum = cache(
  async (key: string, fallback = 0): Promise<number> => {
    const v = await getConfig(key);
    return v !== null ? Number(v) : fallback;
  }
);

export const SLOTS_BY_LEVEL = async (): Promise<Record<number, number>> => {
  const entries = await db.config.findMany({
    where: { key: { startsWith: "slots_level_" } },
  });
  const map: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
  for (const e of entries) {
    const level = Number(e.key.replace("slots_level_", ""));
    map[level] = Number(e.value);
  }
  return map;
};

export const TIER_PRICES = async (): Promise<Record<string, number>> => {
  const entries = await db.config.findMany({
    where: { key: { startsWith: "price_" } },
  });
  const map: Record<string, number> = {};
  for (const e of entries) {
    map[e.key.replace("price_", "")] = Number(e.value);
  }
  return map;
};

export const TIER_FEES = async (): Promise<Record<string, number>> => {
  const entries = await db.config.findMany({
    where: { key: { startsWith: "fee_pct_" } },
  });
  const map: Record<string, number> = {};
  for (const e of entries) {
    map[e.key.replace("fee_pct_", "")] = Number(e.value);
  }
  return map;
};
