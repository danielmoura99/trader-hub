import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BtgConnectionCard } from "./_components/btg-connection-card";
import { getConfigNum } from "@/lib/config-server";
import { formatBRL } from "@/lib/format";
import { ledgerCategoryLabel, formatDate } from "@/lib/ledger";
import { Wallet, Shield, TrendingUp, Info, ArrowUpRight } from "lucide-react";

export const metadata = { title: "Conta BTG" };

export default async function ContaBtgPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, activeRobots, resultAgg, recent, marginPerRobot] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, btgAccountId: true, btgBalance: true },
    }),
    db.robot.count({ where: { ownerId: session.user.id, isActive: true } }),
    db.robot.aggregate({
      where: { ownerId: session.user.id },
      _sum: { accumulatedResult: true },
    }),
    db.ledgerEntry.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        type: true,
        category: true,
        amount: true,
        description: true,
        createdAt: true,
      },
    }),
    getConfigNum("btg_margin_per_robot", 500),
  ]);

  if (!user) redirect("/login");

  const connected = !!user.btgAccountId;
  const balance = Number(user.btgBalance);
  const margin = activeRobots * marginPerRobot;
  const netResult = Number(resultAgg._sum.accumulatedResult ?? 0);

  const metrics = [
    { label: "Saldo disponível", value: formatBRL(balance), icon: Wallet },
    {
      label: "Margem utilizada",
      value: formatBRL(margin),
      icon: Shield,
      hint: `${activeRobots} robô(s) ativo(s) · garantia WIN/WDO`,
    },
    {
      label: "Resultado líquido",
      value: formatBRL(netResult),
      icon: TrendingUp,
      accent: netResult >= 0 ? "up" : "down",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Conta BTG</h1>
        <p className="text-sm text-muted-foreground">
          Vínculo com o BTG Pactual e visão financeira da sua conta.
        </p>
      </div>

      <BtgConnectionCard
        connected={connected}
        holderName={user.name}
        accountId={user.btgAccountId}
      />

      {/* Métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border/60 bg-card p-4">
            <div className="mb-2 flex items-center gap-2">
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{m.label}</span>
            </div>
            <p
              className={`text-2xl font-bold tabular-nums ${
                "accent" in m && m.accent === "up"
                  ? "text-up"
                  : "accent" in m && m.accent === "down"
                    ? "text-down"
                    : ""
              }`}
            >
              {m.value}
            </p>
            {"hint" in m && m.hint && (
              <p className="mt-1 text-xs text-muted-foreground">{m.hint}</p>
            )}
          </div>
        ))}
      </div>

      {/* Aviso modo simulado */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Modo simulado</AlertTitle>
        <AlertDescription>
          A integração com o BTG Pactual é simulada. Débitos e créditos ocorrem em ambiente
          de teste — a conexão real será habilitada após homologação.
        </AlertDescription>
      </Alert>

      {/* Resumo do extrato */}
      <div className="rounded-xl border border-border/60">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <h2 className="text-sm font-semibold">Últimas movimentações</h2>
          <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
            <Link href="/extrato">
              Ver extrato completo <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Nenhuma movimentação ainda.
                </TableCell>
              </TableRow>
            ) : (
              recent.map((e) => {
                const credit = e.type === "CREDIT";
                return (
                  <TableRow key={e.id}>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {formatDate(e.createdAt)}
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{ledgerCategoryLabel(e.category)}</span>
                      <span className="block text-xs text-muted-foreground">{e.description}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={credit ? "text-up" : "text-down"}>
                        {credit ? "Crédito" : "Débito"}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right tabular-nums font-medium ${credit ? "text-up" : "text-down"}`}>
                      {credit ? "+" : "-"} {formatBRL(Number(e.amount))}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
