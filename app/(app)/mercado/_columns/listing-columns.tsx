import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatBRL, formatPct } from "@/lib/format";

export type ListingItem = {
  id: string;
  robotId: string;
  robotToken: string;
  tier: string;
  maturity: number;
  price: number;
  valuation: number;
  sellerName: string;
};

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico", PRO: "Pro", ELITE: "Elite", QUANT: "Quant", NEXUS: "Nexus",
};

export type ListingColumn = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  cell: (item: ListingItem) => ReactNode;
};

export const listingColumns: ListingColumn[] = [
  {
    key: "robot",
    header: "Robô / Token",
    align: "left",
    cell: (i) => (
      <div className="flex flex-col">
        <span className="font-medium">{TIER_LABELS[i.tier] ?? i.tier}</span>
        <span className="font-mono text-xs text-muted-foreground">{i.robotToken}</span>
      </div>
    ),
  },
  {
    key: "price",
    header: "Preço",
    align: "right",
    className: "tabular-nums font-semibold",
    cell: (i) => formatBRL(i.price),
  },
  {
    key: "tier",
    header: "Tipo",
    align: "left",
    cell: (i) => (
      <Badge variant="secondary" className="text-xs">
        {TIER_LABELS[i.tier] ?? i.tier}
      </Badge>
    ),
  },
  {
    key: "maturity",
    header: "Maturidade",
    align: "right",
    className: "tabular-nums",
    cell: (i) => `${i.maturity}%`,
  },
  {
    key: "valuation",
    header: "Valorização",
    align: "right",
    className: "tabular-nums",
    cell: (i) => (
      <span className={i.valuation >= 0 ? "text-up font-medium" : "text-down font-medium"}>
        {formatPct(i.valuation)}
      </span>
    ),
  },
];
