import { db } from "@/lib/db";
import { getConfigNum } from "@/lib/config-server";
import { formatBRL, formatNumber } from "@/lib/format";
import { Users, Bot, ShoppingCart, Percent } from "lucide-react";

export const metadata = { title: "Dashboard · Admin" };

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function AdminDashboardPage() {
  const today = startOfToday();

  const [
    activeUsers,
    activeRobots,
    totalRobots,
    acquisitionAgg,
    feeAgg,
    winTrades,
    wdoTrades,
    tradeResultAgg,
    todayFeeAgg,
    soldToday,
    secondaryVolumeAgg,
    avgSecondaryPrice,
  ] = await Promise.all([
    db.user.count({ where: { role: "CLIENT", isActive: true } }),
    db.robot.count({ where: { isActive: true } }),
    db.robot.count(),
    db.ledgerEntry.aggregate({ where: { category: "ROBOT_PURCHASE" }, _sum: { amount: true } }),
    db.ledgerEntry.aggregate({ where: { category: "PERFORMANCE_FEE" }, _sum: { amount: true } }),
    db.trade.count({ where: { market: "WIN", createdAt: { gte: today } } }),
    db.trade.count({ where: { market: "WDO", createdAt: { gte: today } } }),
    db.trade.aggregate({ where: { createdAt: { gte: today } }, _sum: { result: true } }),
    db.ledgerEntry.aggregate({
      where: { category: "PERFORMANCE_FEE", createdAt: { gte: today } },
      _sum: { amount: true },
    }),
    db.listing.count({ where: { status: "SOLD", updatedAt: { gte: today } } }),
    db.listing.aggregate({
      where: { status: "SOLD", updatedAt: { gte: today } },
      _sum: { price: true },
    }),
    getConfigNum("stat_secondary_avg_price", 1340),
  ]);

  const metrics = [
    { label: "Usuários ativos", value: formatNumber(activeUsers), icon: Users },
    {
      label: "Robôs ativos",
      value: formatNumber(activeRobots),
      hint: `de ${formatNumber(totalRobots)} emitidos`,
      icon: Bot,
    },
    {
      label: "Volume de aquisições",
      value: formatBRL(Number(acquisitionAgg._sum.amount ?? 0)),
      icon: ShoppingCart,
    },
    {
      label: "Performance fees",
      value: formatBRL(Number(feeAgg._sum.amount ?? 0)),
      icon: Percent,
    },
  ];

  const grossResult = Number(tradeResultAgg._sum.result ?? 0);

  const pregao = [
    { label: "Trades WIN", value: formatNumber(winTrades) },
    { label: "Trades WDO", value: formatNumber(wdoTrades) },
    {
      label: "Resultado bruto",
      value: formatBRL(grossResult),
      accent: grossResult >= 0 ? "up" : "down",
    },
    { label: "Perf. fee gerado", value: formatBRL(Number(todayFeeAgg._sum.amount ?? 0)) },
  ] as const;

  const secondary = [
    { label: "Transações hoje", value: formatNumber(soldToday) },
    { label: "Volume", value: formatBRL(Number(secondaryVolumeAgg._sum.price ?? 0)) },
    { label: "Taxa da plataforma", value: "2% + 2%" },
    { label: "Preço médio", value: formatBRL(avgSecondaryPrice) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral da plataforma TraderHub</p>
      </div>

      {/* Métricas agregadas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border/60 bg-card p-4">
            <div className="mb-2 flex items-center gap-2">
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{m.label}</span>
            </div>
            <p className="text-2xl font-bold tabular-nums">{m.value}</p>
            {"hint" in m && m.hint && (
              <p className="mt-0.5 text-xs text-muted-foreground">{m.hint}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Pregão de hoje */}
        <Panel title="Pregão de hoje" items={pregao} />
        {/* Mercado secundário */}
        <Panel title="Mercado secundário" items={secondary} />
      </div>
    </div>
  );
}

function Panel({
  title,
  items,
}: {
  title: string;
  items: readonly { label: string; value: string; accent?: "up" | "down" }[];
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-4">
        {items.map((it) => (
          <div key={it.label}>
            <p className="text-xs text-muted-foreground">{it.label}</p>
            <p
              className={`text-lg font-bold tabular-nums ${
                it.accent === "up" ? "text-up" : it.accent === "down" ? "text-down" : ""
              }`}
            >
              {it.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
