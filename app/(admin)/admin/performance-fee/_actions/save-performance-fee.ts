"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

type Result = { error?: string; success?: boolean };

export type FeePayload = {
  tiers: { tier: string; active: boolean; pct: number }[];
  min: number;
  max: number;
  highwater: boolean;
};

const TIERS = new Set(["BASIC", "PRO", "ELITE", "QUANT", "NEXUS"]);

export async function savePerformanceFeeAction(payload: FeePayload): Promise<Result> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "Acesso negado." };

  const entries: { key: string; value: string }[] = [];

  for (const t of payload.tiers) {
    if (!TIERS.has(t.tier)) continue;
    if (!Number.isFinite(t.pct) || t.pct < 0 || t.pct > 100) {
      return { error: `Percentual inválido para ${t.tier}.` };
    }
    entries.push({ key: `fee_pct_${t.tier}`, value: String(t.pct) });
    entries.push({ key: `fee_active_${t.tier}`, value: String(t.active) });
  }

  if (payload.min < 0 || payload.max < 0) return { error: "Limites não podem ser negativos." };
  if (payload.max > 0 && payload.max < payload.min) {
    return { error: "Fee máxima deve ser maior ou igual à mínima." };
  }

  entries.push({ key: "fee_min", value: String(payload.min) });
  entries.push({ key: "fee_max", value: String(payload.max) });
  entries.push({ key: "fee_highwater", value: String(payload.highwater) });

  await db.$transaction(
    entries.map((e) =>
      db.config.upsert({
        where: { key: e.key },
        update: { value: e.value },
        create: e,
      }),
    ),
  );

  revalidatePath("/admin/performance-fee");
  return { success: true };
}
