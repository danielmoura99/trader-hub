import { db } from "@/lib/db";
import { UsersTable } from "./_components/users-table";
import type { AdminUser } from "./_columns/user-columns";

export const metadata = { title: "Usuários · Admin" };

export default async function AdminUsuariosPage() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      level: true,
      btgAccountId: true,
      btgBalance: true,
      isActive: true,
      role: true,
      _count: { select: { robots: true } },
    },
  });

  const rows: AdminUser[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    level: u.level,
    robotCount: u._count.robots,
    btgAccount: u.btgAccountId,
    btgBalance: Number(u.btgBalance),
    isActive: u.isActive,
    role: u.role,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usuários</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} conta{users.length !== 1 ? "s" : ""} · gerenciamento e moderação
        </p>
      </div>

      <UsersTable users={rows} />
    </div>
  );
}
