"use server";

import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { z } from "zod/v4";

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.email("E-mail inválido"),
  password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres"),
  referralCode: z.string().optional(),
});

type State = { error: string } | null;

export async function registerAction(prevState: State, formData: FormData): Promise<State> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    referralCode: formData.get("referralCode") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { name, email, password, referralCode } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "E-mail já cadastrado." };

  let referredById: string | undefined;
  if (referralCode) {
    const referrer = await db.user.findUnique({ where: { referralCode } });
    if (referrer) referredById = referrer.id;
  }

  const passwordHash = await hash(password, 12);

  await db.user.create({
    data: { name, email, passwordHash, referredById, level: 1 },
  });

  try {
    await signIn("credentials", { email, password, redirectTo: "/painel" });
    return null;
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Conta criada. Faça login para continuar." };
    }
    throw error;
  }
}
