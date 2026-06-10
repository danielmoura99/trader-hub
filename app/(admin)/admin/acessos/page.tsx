import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { AccessManager, type Operator } from "./_components/access-manager";
import { AREA_KEYS } from "./_columns/access-config";

export const metadata = { title: "Acessos · Admin" };

export default async function AcessosPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [admins, accessConfigs] = await Promise.all([
    db.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, isActive: true },
    }),
    db.config.findMany({ where: { key: { startsWith: "operator_access_" } } }),
  ]);

  const accessMap = new Map(
    accessConfigs.map((c) => [c.key.replace("operator_access_", ""), c.value]),
  );

  const operators: Operator[] = admins.map((a) => {
    let profile = "SUPER_ADMIN";
    let areas: string[] = AREA_KEYS;
    const raw = accessMap.get(a.id);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { profile?: string; areas?: string[] };
        if (parsed.profile) profile = parsed.profile;
        if (Array.isArray(parsed.areas)) areas = parsed.areas;
      } catch {
        /* mantém defaults */
      }
    }
    return {
      id: a.id,
      name: a.name,
      email: a.email,
      profile,
      areas,
      isActive: a.isActive,
      isSelf: a.id === session.user!.id,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Controle de Acessos</h1>
        <p className="text-sm text-muted-foreground">
          Operadores do painel administrativo e suas permissões por área.
        </p>
      </div>

      <AccessManager operators={operators} />
    </div>
  );
}
