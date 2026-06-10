import { db } from "@/lib/db";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { LevelButtons } from "./_components/level-buttons";
import { maskBtgAccount } from "../usuarios/_columns/user-columns";

export const metadata = { title: "Liberar Robôs · Admin" };

export default async function LiberarRobosPage() {
  const users = await db.user.findMany({
    where: { role: "CLIENT" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      level: true,
      btgAccountId: true,
      _count: { select: { robots: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Liberar Robôs</h1>
        <p className="text-sm text-muted-foreground">
          Controle de acesso a tiers/níveis superiores, por usuário.
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Liberação nível a nível</AlertTitle>
        <AlertDescription>
          Por padrão, todos têm acesso apenas ao <strong>Básico (Nível 1)</strong>. Libere os
          níveis superiores individualmente — o reflexo é imediato na Loja do cliente.
        </AlertDescription>
      </Alert>

      <div className="rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead className="text-right">Nível atual</TableHead>
              <TableHead className="text-right">Robôs</TableHead>
              <TableHead>Conta BTG</TableHead>
              <TableHead className="text-right">Liberar nível</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  Nenhum cliente cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{u.name}</span>
                      <span className="text-xs text-muted-foreground">{u.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary">Nível {u.level}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{u._count.robots}</TableCell>
                  <TableCell className="font-mono text-sm">{maskBtgAccount(u.btgAccountId)}</TableCell>
                  <TableCell>
                    <LevelButtons userId={u.id} currentLevel={u.level} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
