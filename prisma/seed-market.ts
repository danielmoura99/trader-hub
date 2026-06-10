import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hash } from "bcryptjs";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

const TIER_PREFIX: Record<string, string> = {
  BASIC: "BSC", PRO: "PRO", ELITE: "ELT", QUANT: "QNT", NEXUS: "NXS",
};
const TIER_LEVEL: Record<string, number> = {
  BASIC: 1, PRO: 2, ELITE: 3, QUANT: 4, NEXUS: 5,
};

function token(tier: string): string {
  const suffix = Math.random().toString(16).slice(2, 8).toUpperCase();
  return `TKN-${TIER_PREFIX[tier] ?? "TKN"}-${suffix}`;
}

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 86_400_000);
}

// Vendedores fictícios (domínio @demo.traderhub.com) com seus anúncios.
type ListingSpec = { tier: string; maturity: number; valuationPct: number; result: number };
const SELLERS: { name: string; email: string; ageDays: number; listings: ListingSpec[] }[] = [
  {
    name: "Ana Carolina Lima",
    email: "ana.lima@demo.traderhub.com",
    ageDays: 180,
    listings: [
      { tier: "ELITE", maturity: 78, valuationPct: 42, result: 8430 },
      { tier: "PRO", maturity: 55, valuationPct: 18, result: 2110 },
    ],
  },
  {
    name: "Carlos Eduardo Souza",
    email: "carlos.souza@demo.traderhub.com",
    ageDays: 210,
    listings: [{ tier: "NEXUS", maturity: 91, valuationPct: 63, result: 41200 }],
  },
  {
    name: "Mariana Ferreira",
    email: "mariana.ferreira@demo.traderhub.com",
    ageDays: 95,
    listings: [
      { tier: "BASIC", maturity: 34, valuationPct: 12, result: 320 },
      { tier: "QUANT", maturity: 67, valuationPct: 28, result: 9800 },
    ],
  },
  {
    name: "Rafael Almeida",
    email: "rafael.almeida@demo.traderhub.com",
    ageDays: 150,
    listings: [{ tier: "PRO", maturity: 88, valuationPct: 51, result: 6240 }],
  },
  {
    name: "Juliana Costa",
    email: "juliana.costa@demo.traderhub.com",
    ageDays: 70,
    listings: [{ tier: "ELITE", maturity: 45, valuationPct: -8, result: -1450 }],
  },
  {
    name: "Bruno Oliveira",
    email: "bruno.oliveira@demo.traderhub.com",
    ageDays: 200,
    listings: [
      { tier: "BASIC", maturity: 72, valuationPct: 34, result: 740 },
      { tier: "NEXUS", maturity: 60, valuationPct: 22, result: 18900 },
    ],
  },
];

async function main() {
  // Preços de tabela e limites do mercado secundário (vindos do Config)
  const cfg = await db.config.findMany();
  const map = new Map(cfg.map((c) => [c.key, c.value]));
  const num = (k: string, fb: number) => Number(map.get(k) ?? fb);

  const basePrices: Record<string, number> = {
    BASIC: num("price_BASIC", 1000),
    PRO: num("price_PRO", 5000),
    ELITE: num("price_ELITE", 15000),
    QUANT: num("price_QUANT", 35000),
    NEXUS: num("price_NEXUS", 100000),
  };
  const minPct = num("secondary_min_price_pct", 70);
  const maxPct = num("secondary_max_price_pct", 200);

  const tempHash = await hash("Demo@1234", 12);
  let createdSellers = 0;
  let createdListings = 0;

  for (const seller of SELLERS) {
    // Upsert do vendedor (idempotente por e-mail)
    const maxLevel = Math.max(...seller.listings.map((l) => TIER_LEVEL[l.tier] ?? 1));
    const user = await db.user.upsert({
      where: { email: seller.email },
      update: {},
      create: {
        name: seller.name,
        email: seller.email,
        passwordHash: tempHash,
        role: "CLIENT",
        level: maxLevel,
        isActive: true,
        btgAccountId: `${Math.floor(1_000_000 + Math.random() * 9_000_000)}-0`,
        btgBalance: 25_000,
        createdAt: daysAgo(seller.ageDays),
      },
    });

    // Já tem anúncios ativos? Então pula (evita duplicar ao re-rodar)
    const existing = await db.listing.count({
      where: { sellerId: user.id, status: "ACTIVE" },
    });
    if (existing > 0) continue;
    createdSellers++;

    for (const spec of seller.listings) {
      const base = basePrices[spec.tier] ?? 0;
      const min = Math.round((base * minPct) / 100);
      const max = Math.round((base * maxPct) / 100);
      const rawPrice = Math.round(base * (1 + spec.valuationPct / 100));
      const price = Math.min(Math.max(rawPrice, min), max);
      const valuation = Number((((price - base) / base) * 100).toFixed(2));

      const robot = await db.robot.create({
        data: {
          token: token(spec.tier),
          tier: spec.tier as never,
          ownerId: user.id,
          isActive: false,
          maturity: spec.maturity,
          accumulatedResult: spec.result,
          createdAt: daysAgo(seller.ageDays),
        },
      });

      await db.listing.create({
        data: {
          robotId: robot.id,
          sellerId: user.id,
          price,
          valuation,
          status: "ACTIVE",
          listedAt: daysAgo(Math.floor(Math.random() * 14) + 1),
        },
      });
      createdListings++;
    }
  }

  // Atualiza a métrica "à venda agora" para refletir o total de anúncios ativos
  const activeTotal = await db.listing.count({ where: { status: "ACTIVE" } });
  await db.config.upsert({
    where: { key: "stat_secondary_listings" },
    update: { value: String(activeTotal) },
    create: { key: "stat_secondary_listings", value: String(activeTotal) },
  });

  console.log(
    `✅ Mercado secundário: ${createdListings} anúncio(s) em ${createdSellers} novo(s) vendedor(es). Ativos no total: ${activeTotal}.`,
  );
  if (createdSellers === 0) {
    console.log("ℹ️  Vendedores demo já tinham anúncios — nada criado (idempotente).");
  }
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed de mercado:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
