import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { ConfigCard } from "./_components/config-card";

export const metadata = { title: "Parâmetros · Admin" };

export default async function ParametrosPage() {
  const configs = await db.config.findMany();
  const map = new Map(configs.map((c) => [c.key, c.value]));
  const num = (key: string, fallback = 0) => Number(map.get(key) ?? fallback);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Parâmetros do Sistema</h1>
        <p className="text-sm text-muted-foreground">
          Fonte de verdade das configurações usadas em toda a plataforma.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ConfigCard
          title="Preços dos robôs"
          description="Preço de tabela por tier e total emitido (escassez)."
          fields={[
            { key: "price_BASIC", label: "Básico", value: num("price_BASIC"), suffix: "R$" },
            { key: "price_PRO", label: "Pro", value: num("price_PRO"), suffix: "R$" },
            { key: "price_ELITE", label: "Elite", value: num("price_ELITE"), suffix: "R$" },
            { key: "price_QUANT", label: "Quant", value: num("price_QUANT"), suffix: "R$" },
            { key: "price_NEXUS", label: "Nexus", value: num("price_NEXUS"), suffix: "R$" },
            { key: "scarcity_total", label: "Total emitidos", value: num("scarcity_total") },
          ]}
        />

        <ConfigCard
          title="Mercado secundário"
          description="Taxas e regras de revenda entre usuários."
          fields={[
            { key: "secondary_seller_fee_pct", label: "Taxa vendedor", value: num("secondary_seller_fee_pct"), suffix: "%" },
            { key: "secondary_buyer_fee_pct", label: "Taxa comprador", value: num("secondary_buyer_fee_pct"), suffix: "%" },
            { key: "secondary_min_days", label: "Tempo mínimo p/ vender", value: num("secondary_min_days"), suffix: "dias" },
            { key: "secondary_min_price_pct", label: "Preço mín. (% tabela)", value: num("secondary_min_price_pct"), suffix: "%" },
            { key: "secondary_max_price_pct", label: "Preço máx. (% tabela)", value: num("secondary_max_price_pct"), suffix: "%" },
          ]}
        />

        <ConfigCard
          title="Indicações"
          description="Comissões do programa de afiliados."
          fields={[
            { key: "referral_acquisition_pct", label: "Comissão aquisição", value: num("referral_acquisition_pct"), suffix: "%" },
            { key: "referral_result_pct", label: "% sobre resultado/mês", value: num("referral_result_pct"), suffix: "%" },
            { key: "referral_result_months", label: "Duração", value: num("referral_result_months"), suffix: "meses" },
          ]}
        />

        <ConfigCard
          title="Conta BTG"
          description="Saldo inicial concedido ao vincular a conta."
          fields={[
            { key: "btg_seed_balance", label: "Saldo seed inicial", value: num("btg_seed_balance"), suffix: "R$" },
          ]}
        />
      </div>

      {/* Integração BTG (read-only) */}
      <div className="rounded-xl border border-border/60 bg-card p-5">
        <h3 className="mb-3 font-semibold">Integração BTG</h3>
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Modo:</span>
            <Badge variant="secondary">SIMULADO</Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Ambiente:</span>
            <Badge variant="outline">Sandbox</Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Status API:</span>
            <Badge variant="outline" className="text-amber-600 dark:text-amber-400">
              Pendente homologação
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
