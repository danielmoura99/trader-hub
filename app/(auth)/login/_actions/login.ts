"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";

type State = { error: string } | null;

export async function loginAction(prevState: State, formData: FormData): Promise<State> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/painel",
    });
    return null;
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-mail ou senha incorretos." };
    }
    throw error;
  }
}
