import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { ListingsTable } from "./_components/listings-table";
import { SellDialog, type SellableRobot } from "./_components/sell-dialog";
import type { ListingItem } from "./_columns/listing-columns";
import { getConfigNum, TIER_PRICES } from "@/lib/config-server";
import { formatBRL, formatPct } from "@/lib/format";
import { TrendingUp, Store, Tag } from "lucide-react";

export const metadata = { title: "Mercado Secundário" };

function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .map((p, i) => (i === 0 ? p : `${p[0] ?? ""}.`))
    .join(" ");
}

export default async function MercadoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [
    activeListings,
    myRobots,
    prices,
    buyerFeePct,
    sellerFeePct,
    minPct,
    maxPct,
    minDays,
    avgPrice,
    listingsCount,
    avgValuation,
  ] = await Promise.all([
    db.listing.findMany({
      where: { status: "ACTIVE", sellerId: { not: userId } },
      select: {
        id: true,
        price: true,
        valuation: true,
        seller: { select: { name: true } },
        robot: { select: { id: true, token: true, tier: true, maturity: true } },
      },
      orderBy: { listedAt: "desc" },
    }),
    db.robot.findMany({
      where: { ownerId: userId },
      select: {
        id: true,
        token: true,
        tier: true,
        maturity: true,
        createdAt: true,
        listings: { where: { status: "ACTIVE" }, select: { id: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    TIER_PRICES(),
    getConfigNum("secondary_buyer_fee_pct", 2),
    getConfigNum("secondary_seller_fee_pct", 2),
    getConfigNum("secondary_min_price_pct", 70),
    getConfigNum("secondary_max_price_pct", 200),
    getConfigNum("secondary_min_days", 30),
    getConfigNum("stat_secondary_avg_price", 1340),
    getConfigNum("stat_secondary_listings", 847),
    getConfigNum("stat_secondary_avg_valuation", 34),
  ]);

  const listings: ListingItem[] = activeListings.map((l) => ({
    id: l.id,
    robotId: l.robot.id,
    robotToken: l.robot.token,
    tier: l.robot.tier,
    maturity: l.robot.maturity,
    price: Number(l.price),
    valuation: Number(l.valuation),
    sellerName: maskName(l.seller.name),
  }));

  const sellable: SellableRobot[] = myRobots.map((r) => {
    const base = prices[r.tier] ?? 0;
    const ageDays = (Date.now() - r.createdAt.getTime()) / 86_400_000;
    const isListed = r.listings.length > 0;
    const meetsTime = ageDays >= minDays;
    return {
      id: r.id,
      token: r.token,
      tier: r.tier,
      maturity: r.maturity,
      basePrice: base,
      minPrice: Math.round((base * minPct) / 100),
      maxPrice: Math.round((base * maxPct) / 100),
      eligible: !isListed && meetsTime,
      reason: isListed ? "Já anunciado" : !meetsTime ? "Tempo mínimo não cumprido" : undefined,
    };
  });

  const metrics = [
    { label: "Preço médio", value: formatBRL(avgPrice), icon: Tag },
    { label: "À venda agora", value: listingsCount.toLocaleString("pt-BR"), icon: Store },
    { label: "Valorização média", value: formatPct(avgValuation), icon: TrendingUp, accent: true },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mercado Secundário</h1>
          <p className="text-sm text-muted-foreground">
            Compre e venda robôs usados. Maturidade valoriza o ativo ao longo do tempo.
          </p>
        </div>
        <SellDialog robots={sellable} sellerFeePct={sellerFeePct} />
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="flex items-center gap-4 rounded-xl border border-border/60 bg-card p-4"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <m.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{m.label}</p>
              <p className={`text-xl font-bold tabular-nums ${m.accent ? "text-up" : ""}`}>
                {m.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabela de robôs à venda */}
      <ListingsTable listings={listings} buyerFeePct={buyerFeePct} />
    </div>
  );
}
