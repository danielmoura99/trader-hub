"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { generateRobotToken } from "@/lib/tokens";

const SLOTS_BY_LEVEL: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };

export async function buyRobotAction(tier: string, price: number) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado." };

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, level: true, btgBalance: true, _count: { select: { robots: true } } },
  });
  if (!user) return { error: "Usuário não encontrado." };

  const totalSlots = SLOTS_BY_LEVEL[user.level] ?? 1;
  if (user._count.robots >= totalSlots) {
    return { error: "Sem slots disponíveis. Venda um robô para liberar espaço." };
  }

  if (Number(user.btgBalance) < price) {
    return { error: `Saldo BTG insuficiente. Necessário: R$ ${price.toLocaleString("pt-BR")}.` };
  }

  const token = generateRobotToken(tier);

  await db.$transaction([
    db.robot.create({
      data: { token, tier: tier as never, ownerId: user.id },
    }),
    db.user.update({
      where: { id: user.id },
      data: { btgBalance: { decrement: price } },
    }),
    db.ledgerEntry.create({
      data: {
        userId: user.id,
        type: "DEBIT",
        category: "ROBOT_PURCHASE",
        amount: price,
        description: `Aquisição de robô ${tier} — ${token}`,
      },
    }),
  ]);

  revalidatePath("/loja");
  revalidatePath("/painel");
  revalidatePath("/meus-robos");
  revalidatePath("/extrato");

  return { success: true, token };
}
