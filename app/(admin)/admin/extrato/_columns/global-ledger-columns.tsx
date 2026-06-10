import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/format";
import { ledgerCategoryLabel, formatDateTime } from "@/lib/ledger";

export type GlobalLedgerItem = {
  id: string;
  userName: string;
  userEmail: string;
  type: "CREDIT" | "DEBIT";
  category: string;
  amount: number;
  description: string;
  createdAt: Date;
};

export type GlobalLedgerColumn = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  cell: (item: GlobalLedgerItem) => ReactNode;
};

export const globalLedgerColumns: GlobalLedgerColumn[] = [
  {
    key: "date",
    header: "Data",
    align: "left",
    className: "tabular-nums text-muted-foreground whitespace-nowrap",
    cell: (i) => formatDateTime(i.createdAt),
  },
  {
    key: "user",
    header: "Usuário",
    align: "left",
    cell: (i) => (
      <div className="flex flex-col">
        <span className="font-medium">{i.userName}</span>
        <span className="text-xs text-muted-foreground">{i.userEmail}</span>
      </div>
    ),
  },
  {
    key: "event",
    header: "Evento",
    align: "left",
    cell: (i) => (
      <div className="flex flex-col">
        <span>{ledgerCategoryLabel(i.category)}</span>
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
];
