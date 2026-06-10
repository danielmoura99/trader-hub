import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/format";
import { ledgerCategoryLabel, formatDateTime } from "@/lib/ledger";

export type LedgerItem = {
  id: string;
  type: "CREDIT" | "DEBIT";
  category: string;
  amount: number;
  description: string;
  createdAt: Date;
};

export type LedgerColumn = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  cell: (item: LedgerItem) => ReactNode;
};

export const ledgerColumns: LedgerColumn[] = [
  {
    key: "date",
    header: "Data",
    align: "left",
    className: "tabular-nums text-muted-foreground whitespace-nowrap",
    cell: (i) => formatDateTime(i.createdAt),
  },
  {
    key: "description",
    header: "Descrição",
    align: "left",
    cell: (i) => (
      <div className="flex flex-col">
        <span className="font-medium">{ledgerCategoryLabel(i.category)}</span>
        <span className="text-xs text-muted-foreground">{i.description}</span>
      </div>
    ),
  },
  {
    key: "type",
    header: "Tipo",
    align: "left",
    cell: (i) => (
      <Badge variant="outline" className={i.type === "CREDIT" ? "text-up" : "text-down"}>
        {i.type === "CREDIT" ? "Crédito" : "Débito"}
      </Badge>
    ),
  },
  {
    key: "amount",
    header: "Valor",
    align: "right",
    className: "tabular-nums font-medium whitespace-nowrap",
    cell: (i) => (
      <span className={i.type === "CREDIT" ? "text-up" : "text-down"}>
        {i.type === "CREDIT" ? "+" : "-"} {formatBRL(i.amount)}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    align: "right",
    cell: () => (
      <Badge className="bg-up/15 text-up hover:bg-up/15">Concluído</Badge>
    ),
  },
];
