import { db } from "@/lib/db";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { FeeConfigForm } from "./_components/fee-config-form";

export const metadata = { title: "Performance Fee · Admin" };

const TIERS = ["BASIC", "PRO", "ELITE", "QUANT", "NEXUS"] as const;

export default async function PerformanceFeePage() {
  const configs = await db.config.findMany({ where: { key: { startsWith: "fee_" } } });
  const map = new Map(configs.map((c) => [c.key, c.value]));

  const initialTiers = TIERS.map((tier) => ({
    tier,
    active: (map.get(`fee_active_${tier}`) ?? "true") === "true",
    pct: Number(map.get(`fee_pct_${tier}`) ?? 0),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Performance Fee</h1>
        <p className="text-sm text-muted-foreground">
          Configuração da cobrança de performance fee por tipo de robô.
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Cobrança sobre resultado positivo</AlertTitle>
        <AlertDescription>
          A fee é cobrada apenas sobre resultado positivo — em dia negativo, nada é cobrado.
          O débito é automático na conta BTG ao fim do pregão.
        </AlertDescription>
      </Alert>

      <FeeConfigForm
        initialTiers={initialTiers}
        initialMin={Number(map.get("fee_min") ?? 0)}
        initialMax={Number(map.get("fee_max") ?? 0)}
        initialHighwater={(map.get("fee_highwater") ?? "true") === "true"}
      />
    </div>
  );
}
