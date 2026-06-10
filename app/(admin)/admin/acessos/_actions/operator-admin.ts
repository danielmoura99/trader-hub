"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { AREA_KEYS, PROFILE_PRESETS } from "../_columns/access-config";

type Result = { error?: string; success?: boolean; tempPassword?: string };

function genTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 12; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function requireAdmin(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;
  return session.user.id;
}

export async function inviteOperatorAction(
  name: string,
  email: string,
  profile: string,
): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) return { error: "Nome inválido." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return { error: "E-mail inválido." };
  if (!PROFILE_PRESETS[profile]) return { error: "Perfil inválido." };

  const existing = await db.user.findUnique({ where: { email: cleanEmail } });
  if (existing) return { error: "Já existe um usuário com esse e-mail." };

  const tempPassword = genTempPassword();
  const created = await db.user.create({
    data: {
      name: cleanName,
      email: cleanEmail,
      passwordHash: await hash(tempPassword, 12),
      role: "ADMIN",
      level: 5,
    },
  });

  await db.config.upsert({
    where: { key: `operator_access_${created.id}` },
    update: { value: JSON.stringify({ profile, areas: PROFILE_PRESETS[profile] }) },
    create: {
      key: `operator_access_${created.id}`,
      value: JSON.stringify({ profile, areas: PROFILE_PRESETS[profile] }),
    },
  });

  revalidatePath("/admin/acessos");
  return { success: true, tempPassword };
}

export async function saveOperatorAccessAction(
  userId: string,
  profile: string,
  areas: string[],
): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };

  const validAreas = areas.filter((a) => AREA_KEYS.includes(a));

  await db.config.upsert({
    where: { key: `operator_access_${userId}` },
    update: { value: JSON.stringify({ profile, areas: validAreas }) },
    create: { key: `operator_access_${userId}`, value: JSON.stringify({ profile, areas: validAreas }) },
  });

  revalidatePath("/admin/acessos");
  return { success: true };
}

export async function toggleOperatorStatusAction(userId: string): Promise<Result> {
  const adminId = await requireAdmin();
  if (!adminId) return { error: "Acesso negado." };
  if (userId === adminId) return { error: "Você não pode desativar a si mesmo." };

  const op = await db.user.findUnique({ where: { id: userId }, select: { isActive: true, role: true } });
  if (!op || op.role !== "ADMIN") return { error: "Operador não encontrado." };

  await db.user.update({ where: { id: userId }, data: { isActive: !op.isActive } });
  revalidatePath("/admin/acessos");
  return { success: true };
}
