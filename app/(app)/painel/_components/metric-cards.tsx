import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, TrendingUp, Percent, Activity, Wallet } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";

type Metric = {
  label: string;
  value: string;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down" | "neutral";
};

export function MetricCards({
  activeRobots,
  totalSlots,
  totalResult,
  todayResult,
  performanceFee,
  tradesCount,
  btgBalance,
}: {
  activeRobots: number;
  totalSlots: number;
  totalResult: number;
  todayResult: number;
  performanceFee: number;
  tradesCount: number;
  btgBalance: number;
}) {
  const metrics: Metric[] = [
    {
      label: "Robôs ativos",
      value: `${activeRobots} / ${totalSlots}`,
      sub: `${totalSlots - activeRobots} slot${totalSlots - activeRobots !== 1 ? "s" : ""} disponível`,
      icon: Bot,
      trend: "neutral",
    },
    {
      label: "Resultado acumulado",
      value: formatBRL(totalResult),
      sub: `Hoje: ${formatBRL(todayResult)}`,
      icon: TrendingUp,
      trend: totalResult >= 0 ? "up" : "down",
    },
    {
      label: "Performance fee",
      value: formatBRL(performanceFee),
      sub: "Cobrado sobre lucro",
      icon: Percent,
      trend: "neutral",
    },
    {
      label: "Trades hoje",
      value: String(tradesCount),
      sub: "WIN + WDO",
      icon: Activity,
      trend: "neutral",
    },
    {
      label: "Saldo BTG",
      value: formatBRL(btgBalance),
      sub: btgBalance > 0 ? "Conta conectada" : "Não conectado",
      icon: Wallet,
      trend: "neutral",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {metrics.map((m) => (
        <Card key={m.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {m.label}
            </CardTitle>
            <m.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p
              className={cn(
                "text-xl font-bold tabular-nums",
                m.trend === "up" && "text-up",
                m.trend === "down" && "text-down"
              )}
            >
              {m.value}
            </p>
            {m.sub && (
              <p className="mt-0.5 text-xs text-muted-foreground">{m.sub}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
