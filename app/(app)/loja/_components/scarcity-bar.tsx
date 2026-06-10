import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/format";
import { Zap } from "lucide-react";

export function ScarcityBar({ sold, total }: { sold: number; total: number }) {
  const remaining = total - sold;
  const pct = (sold / total) * 100;

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400">
          <Zap className="h-4 w-4" />
          Oferta limitada — preço sobe ao esgotar
        </div>
        <span className="text-sm font-semibold tabular-nums">
          {formatNumber(remaining)}&nbsp;/&nbsp;{formatNumber(total)} disponíveis
        </span>
      </div>
      <Progress value={pct} className="mt-2 h-1.5 bg-amber-500/20 [&>div]:bg-amber-500" />
    </div>
  );
}
