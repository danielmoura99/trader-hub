"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

type Result = { error?: string; success?: boolean };

// Chaves editáveis nesta tela (fonte de verdade das configs)
const ALLOWED_KEYS = new Set([
  // Preços / escassez
  "price_BASIC", "price_PRO", "price_ELITE", "price_QUANT", "price_NEXUS",
  "scarcity_total",
  // Mercado secundário
  "secondary_seller_fee_pct", "secondary_buyer_fee_pct", "secondary_min_days",
  "secondary_min_price_pct", "secondary_max_price_pct",
  // Indicações
  "referral_acquisition_pct", "referral_result_pct", "referral_result_months",
  // BTG
  "btg_seed_balance",
]);

export async function saveParametrosAction(
  entries: { key: string; value: string }[],
): Promise<Result> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "Acesso negado." };

  const valid = entries.filter((e) => ALLOWED_KEYS.has(e.key));
  if (valid.length === 0) return { error: "Nenhum parâmetro válido para salvar." };

  for (const e of valid) {
    const n = Number(e.value);
    if (!Number.isFinite(n) || n < 0) {
      return { error: `Valor inválido para ${e.key}.` };
    }
  }

  await db.$transaction(
    valid.map((e) =>
      db.config.upsert({
        where: { key: e.key },
        update: { value: e.value },
        create: e,
      }),
    ),
  );

  // Reflete nas páginas que consomem essas configs
  revalidatePath("/admin/parametros");
  revalidatePath("/loja");
  revalidatePath("/mercado");
  revalidatePath("/indicacoes");
  revalidatePath("/conta-btg");
  return { success: true };
}
