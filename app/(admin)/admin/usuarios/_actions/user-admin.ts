"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

type Result = { error?: string; success?: boolean };

async function requireAdmin(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;
  return session.user.id;
}

export async function toggleBlockAction(userId: string): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };

  const user = await db.user.findUnique({ where: { id: userId }, select: { isActive: true, role: true } });
  if (!user) return { error: "Usuário não encontrado." };
  if (user.role === "ADMIN") return { error: "Não é possível bloquear um administrador." };

  await db.user.update({ where: { id: userId }, data: { isActive: !user.isActive } });
  revalidatePath("/admin/usuarios");
  return { success: true };
}

export async function adjustBalanceAction(
  userId: string,
  amount: number,
  type: "CREDIT" | "DEBIT",
): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Valor inválido." };

  const user = await db.user.findUnique({ where: { id: userId }, select: { btgBalance: true } });
  if (!user) return { error: "Usuário não encontrado." };

  if (type === "DEBIT" && Number(user.btgBalance) < amount) {
    return { error: "Saldo insuficiente para débito." };
  }

  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: { btgBalance: type === "CREDIT" ? { increment: amount } : { decrement: amount } },
    }),
    db.ledgerEntry.create({
      data: {
        userId,
        type,
        category: "ADJUSTMENT",
        amount,
        description: `Ajuste manual (admin) — ${type === "CREDIT" ? "crédito" : "débito"}`,
      },
    }),
  ]);

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin/extrato");
  return { success: true };
}

export async function setLevelAction(userId: string, level: number): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };
  if (!Number.isInteger(level) || level < 1 || level > 5) return { error: "Nível inválido (1–5)." };

  await db.user.update({ where: { id: userId }, data: { level } });
  revalidatePath("/admin/usuarios");
  revalidatePath("/admin/liberar-robos");
  return { success: true };
}
