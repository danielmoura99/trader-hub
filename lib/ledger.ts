export const LEDGER_CATEGORY_LABELS: Record<string, string> = {
  ROBOT_PURCHASE: "Compra de robô",
  PERFORMANCE_FEE: "Performance fee",
  REFERRAL_COMMISSION: "Comissão de indicação",
  SECONDARY_MARKET_SALE: "Venda (mercado secundário)",
  SECONDARY_MARKET_PURCHASE: "Compra (mercado secundário)",
  ADJUSTMENT: "Ajuste",
};

export function ledgerCategoryLabel(category: string): string {
  return LEDGER_CATEGORY_LABELS[category] ?? category;
}

const DATE_FMT = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const DATETIME_FMT = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(date: Date): string {
  return DATE_FMT.format(date);
}

export function formatDateTime(date: Date): string {
  return DATETIME_FMT.format(date);
}
