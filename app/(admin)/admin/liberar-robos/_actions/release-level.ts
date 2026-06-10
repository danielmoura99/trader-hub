"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

type Result = { error?: string; success?: boolean };

export async function setUserLevelAction(userId: string, level: number): Promise<Result> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "Acesso negado." };
  if (!Number.isInteger(level) || level < 1 || level > 5) return { error: "Nível inválido (1–5)." };

  await db.user.update({ where: { id: userId }, data: { level } });

  revalidatePath("/admin/liberar-robos");
  revalidatePath("/admin/usuarios");
  return { success: true };
}
