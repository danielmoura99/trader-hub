import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hash } from "bcryptjs";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  // ── Admin ──────────────────────────────────────────────────
  const adminEmail = "admin@traderhub.com";
  const adminExists = await db.user.findUnique({ where: { email: adminEmail } });

  if (!adminExists) {
    await db.user.create({
      data: {
        name: "Admin TraderHub",
        email: adminEmail,
        passwordHash: await hash("Admin@1234", 12),
        role: "ADMIN",
        level: 5,
      },
    });
    console.log("✅ Admin criado — admin@traderhub.com / Admin@1234");
  } else {
    console.log("ℹ️  Admin já existe — pulando");
  }

  // ── Config (parâmetros do sistema) ─────────────────────────
  const configs: { key: string; value: string }[] = [
    // Preços dos tiers (R$)
    { key: "price_BASIC", value: "1000" },
    { key: "price_PRO", value: "5000" },
    { key: "price_ELITE", value: "15000" },
    { key: "price_QUANT", value: "35000" },
    { key: "price_NEXUS", value: "100000" },

    // Performance fee por tier (%)
    { key: "fee_pct_BASIC", value: "20" },
    { key: "fee_pct_PRO", value: "18" },
    { key: "fee_pct_ELITE", value: "15" },
    { key: "fee_pct_QUANT", value: "12" },
    { key: "fee_pct_NEXUS", value: "10" },

    // Performance fee — ativação por tier (cobra só sobre resultado positivo)
    { key: "fee_active_BASIC", value: "true" },
    { key: "fee_active_PRO", value: "true" },
    { key: "fee_active_ELITE", value: "true" },
    { key: "fee_active_QUANT", value: "true" },
    { key: "fee_active_NEXUS", value: "true" },

    // Performance fee — parâmetros globais
    { key: "fee_min", value: "0" }, // fee mínima (R$)
    { key: "fee_max", value: "0" }, // fee máxima (R$; 0 = sem limite)
    { key: "fee_highwater", value: "true" }, // highwater mark

    // Escassez
    { key: "scarcity_total", value: "10000" },
    { key: "scarcity_sold", value: "4827" },

    // Slots por nível
    { key: "slots_level_1", value: "1" },
    { key: "slots_level_2", value: "2" },
    { key: "slots_level_3", value: "3" },
    { key: "slots_level_4", value: "4" },
    { key: "slots_level_5", value: "5" },

    // Indicação
    { key: "referral_acquisition_pct", value: "3" }, // % sobre a aquisição do indicado
    { key: "referral_result_pct", value: "1" }, // %/mês sobre o resultado do indicado
    { key: "referral_result_months", value: "6" }, // duração (meses) da comissão sobre resultado

    // Conta BTG
    { key: "btg_seed_balance", value: "50000" }, // saldo inicial ao vincular
    { key: "btg_margin_per_robot", value: "500" }, // margem (garantia) por robô ativo

    // Mercado secundário
    { key: "secondary_buyer_fee_pct", value: "2" },
    { key: "secondary_seller_fee_pct", value: "2" },
    { key: "secondary_min_price_pct", value: "70" }, // % mín. do preço de tabela do tier
    { key: "secondary_max_price_pct", value: "200" }, // % máx. do preço de tabela do tier
    { key: "secondary_min_days", value: "30" }, // tempo mínimo (dias) para revender

    // Métricas landing
    { key: "stat_robots_active", value: "4827" },
    { key: "stat_trades_total", value: "1284932" },

    // Métricas mercado secundário (simuladas)
    { key: "stat_secondary_avg_price", value: "1340" },
    { key: "stat_secondary_listings", value: "847" },
    { key: "stat_secondary_avg_valuation", value: "34" },
  ];

  for (const cfg of configs) {
    await db.config.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value },
      create: cfg,
    });
  }
  console.log(`✅ ${configs.length} parâmetros de configuração aplicados`);
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
