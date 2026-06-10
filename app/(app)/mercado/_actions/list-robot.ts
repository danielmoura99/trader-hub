"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getConfigNum, TIER_PRICES } from "@/lib/config-server";

type Result = { error?: string; success?: boolean; net?: number };

export async function listRobotAction(robotId: string, price: number): Promise<Result> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado." };

  const robot = await db.robot.findUnique({
    where: { id: robotId },
    select: { id: true, tier: true, ownerId: true, maturity: true, createdAt: true },
  });
  if (!robot || robot.ownerId !== session.user.id) {
    return { error: "Robô não encontrado na sua carteira." };
  }

  // Já listado?
  const existing = await db.listing.findFirst({
    where: { robotId, status: "ACTIVE" },
    select: { id: true },
  });
  if (existing) return { error: "Este robô já está à venda." };

  const [prices, minPct, maxPct, sellerFeePct, minDays] = await Promise.all([
    TIER_PRICES(),
    getConfigNum("secondary_min_price_pct", 70),
    getConfigNum("secondary_max_price_pct", 200),
    getConfigNum("secondary_seller_fee_pct", 2),
    getConfigNum("secondary_min_days", 30),
  ]);

  // Tempo mínimo de posse
  const ageDays = (Date.now() - robot.createdAt.getTime()) / 86_400_000;
  if (ageDays < minDays) {
    return { error: `Tempo mínimo de ${minDays} dias para revenda ainda não cumprido.` };
  }

  // Faixa de preço permitida
  const base = prices[robot.tier] ?? 0;
  const min = Math.round((base * minPct) / 100);
  const max = Math.round((base * maxPct) / 100);
  if (price < min || price > max) {
    return {
      error: `Preço fora da faixa permitida (R$ ${min.toLocaleString("pt-BR")} – R$ ${max.toLocaleString("pt-BR")}).`,
    };
  }

  // Valorização frente ao preço de tabela
  const valuation = base > 0 ? Number((((price - base) / base) * 100).toFixed(2)) : 0;
  const net = Math.round(price * (1 - sellerFeePct / 100));

  await db.listing.create({
    data: {
      robotId: robot.id,
      sellerId: session.user.id,
      price,
      valuation,
      status: "ACTIVE",
    },
  });

  revalidatePath("/mercado");
  revalidatePath("/meus-robos");
  revalidatePath("/painel");

  return { success: true, net };
}
