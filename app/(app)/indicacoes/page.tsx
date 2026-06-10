import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReferralLinkCard } from "./_components/referral-link-card";
import { referralColumns, type ReferredUser } from "./_columns/referral-columns";
import { getConfigNum, TIER_PRICES } from "@/lib/config-server";
import { formatBRL } from "@/lib/format";
import { Coins, TrendingUp, Users } from "lucide-react";

export const metadata = { title: "Indicações" };

function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const visible = first.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(first.length - 2, 2))} ${parts[1]?.[0] ?? ""}.`.trim();
}

export default async function IndicacoesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [me, referred, prices, acqPct, resultPct, resultMonths] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { referralCode: true },
    }),
    db.user.findMany({
      where: { referredById: session.user.id },
      select: {
        id: true,
        name: true,
        isActive: true,
        robots: { select: { tier: true, accumulatedResult: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    TIER_PRICES(),
    getConfigNum("referral_acquisition_pct", 3),
    getConfigNum("referral_result_pct", 1),
    getConfigNum("referral_result_months", 6),
  ]);

  if (!me) redirect("/login");

  const baseUrl = process.env.AUTH_URL ?? "http://localhost:3000";
  const referralUrl = `${baseUrl}/cadastro?ref=${me.referralCode}`;

  const rows: ReferredUser[] = referred.map((u) => {
    const acquisitionCommission = u.robots.reduce(
      (sum, r) => sum + ((prices[r.tier] ?? 0) * acqPct) / 100,
      0,
    );
    const resultCommission = u.robots.reduce(
      (sum, r) => sum + (Math.max(Number(r.accumulatedResult), 0) * resultPct) / 100,
      0,
    );
    return {
      id: u.id,
      maskedName: maskName(u.name),
      robotCount: u.robots.length,
      acquisitionCommission: Math.round(acquisitionCommission),
      resultCommission: Math.round(resultCommission),
      active: u.isActive && u.robots.length > 0,
    };
  });

  const totalAcquisition = rows.reduce((s, r) => s + r.acquisitionCommission, 0);
  const totalResult = rows.reduce((s, r) => s + r.resultCommission, 0);
  const activeCount = rows.filter((r) => r.active).length;

  const metrics = [
    { label: "Comissões de aquisição", value: formatBRL(totalAcquisition), icon: Coins },
    { label: "Comissões sobre resultado", value: formatBRL(totalResult), icon: TrendingUp, accent: true },
    { label: "Indicados ativos", value: String(activeCount), icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Indicações</h1>
        <p className="text-sm text-muted-foreground">
          Ganhe <span className="font-medium text-foreground">{acqPct}% na aquisição</span> +{" "}
          <span className="font-medium text-foreground">
            {resultPct}%/mês por {resultMonths} meses
          </span>{" "}
          sobre o resultado dos indicados.
        </p>
      </div>

      <ReferralLinkCard url={referralUrl} />

      {/* Métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border/60 bg-card p-4">
            <div className="mb-2 flex items-center gap-2">
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{m.label}</span>
            </div>
            <p className={`text-2xl font-bold tabular-nums ${m.accent ? "text-up" : ""}`}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabela de indicados */}
      <div className="rounded-xl border border-border/60">
        <div className="border-b border-border/60 px-4 py-3">
          <h2 className="text-sm font-semibold">Seus indicados</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {referralColumns.map((col) => (
                <TableHead key={col.key} className={col.align === "right" ? "text-right" : undefined}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={referralColumns.length}
                  className="py-12 text-center text-muted-foreground"
                >
                  Você ainda não tem indicados. Compartilhe seu link para começar a ganhar.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((item) => (
                <TableRow key={item.id}>
                  {referralColumns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={[col.align === "right" ? "text-right" : "", col.className ?? ""].join(" ")}
                    >
                      {col.cell(item)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
