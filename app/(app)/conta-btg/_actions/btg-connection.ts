"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getConfigNum } from "@/lib/config-server";

type Result = { error?: string; success?: boolean };

function generateBtgAccountId(): string {
  // 7 dígitos + DV (simulado)
  const base = Math.floor(1_000_000 + Math.random() * 9_000_000);
  const dv = base % 10;
  return `${base}-${dv}`;
}

export async function connectBtgAction(): Promise<Result> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado." };

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { btgAccountId: true, btgBalance: true },
  });
  if (!user) return { error: "Usuário não encontrado." };
  if (user.btgAccountId) return { error: "Conta BTG já vinculada." };

  const seedBalance = await getConfigNum("btg_seed_balance", 50000);

  await db.user.update({
    where: { id: session.user.id },
    data: {
      btgAccountId: generateBtgAccountId(),
      // Saldo seed apenas no primeiro vínculo (preserva saldo já movimentado)
      btgBalance: Number(user.btgBalance) > 0 ? user.btgBalance : seedBalance,
    },
  });

  revalidatePath("/conta-btg");
  revalidatePath("/painel");
  return { success: true };
}

export async function disconnectBtgAction(): Promise<Result> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado." };

  await db.user.update({
    where: { id: session.user.id },
    data: { btgAccountId: null },
  });

  revalidatePath("/conta-btg");
  revalidatePath("/painel");
  return { success: true };
}
