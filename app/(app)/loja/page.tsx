import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { ScarcityBar } from "./_components/scarcity-bar";
import { TierCard } from "./_components/tier-card";
import { SLOTS_BY_LEVEL, TIER_PRICES, TIER_FEES, getConfigNum } from "@/lib/config-server";

export const metadata = { title: "Loja" };

const TIERS = ["BASIC", "PRO", "ELITE", "QUANT", "NEXUS"] as const;
const TIER_MIN_LEVEL: Record<string, number> = {
  BASIC: 1, PRO: 2, ELITE: 3, QUANT: 4, NEXUS: 5,
};

export default async function LojaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, prices, fees, slotsByLevel, sold, total] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { level: true, btgBalance: true, _count: { select: { robots: true } } },
    }),
    TIER_PRICES(),
    TIER_FEES(),
    SLOTS_BY_LEVEL(),
    getConfigNum("stat_robots_active"),
    getConfigNum("scarcity_total"),
  ]);

  if (!user) redirect("/login");

  const totalSlots = slotsByLevel[user.level] ?? 1;
  const usedSlots = user._count.robots;
  const hasSlot = usedSlots < totalSlots;
  const btgBalance = Number(user.btgBalance);
  const availableTiers = TIERS.filter((t) => user.level >= TIER_MIN_LEVEL[t]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Loja de Robôs</h1>
        <p className="text-sm text-muted-foreground">
          Adquira robôs algotraders para operar na B3. Débito automático na conta BTG.
        </p>
      </div>

      <ScarcityBar sold={sold} total={total} />

      <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-muted/30 px-4 py-2.5 text-sm">
        <span className="text-muted-foreground">Slots utilizados:</span>
        <span className="font-semibold">{usedSlots} / {totalSlots}</span>
        <span className="ml-auto text-muted-foreground">
          Nível {user.level} · Saldo BTG:{" "}
          <span className="font-medium text-foreground">
            {btgBalance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </span>
        </span>
      </div>

      {availableTiers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/60 py-16 text-center text-muted-foreground">
          Nenhum robô disponível para o nível atual.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {TIERS.map((tier) => (
            <TierCard
              key={tier}
              tier={tier}
              price={prices[tier] ?? 0}
              feePct={fees[tier] ?? 0}
              userLevel={user.level}
              hasSlot={hasSlot}
              btgBalance={btgBalance}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        * Operações simuladas. Resultados passados não garantem ganhos futuros.
        Performance fee cobrada apenas sobre lucro mensal apurado.
      </p>
    </div>
  );
}
