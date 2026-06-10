import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/format";

export type ReferredUser = {
  id: string;
  maskedName: string;
  robotCount: number;
  acquisitionCommission: number;
  resultCommission: number;
  active: boolean;
};

export type ReferralColumn = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  cell: (item: ReferredUser) => ReactNode;
};

export const referralColumns: ReferralColumn[] = [
  {
    key: "user",
    header: "Usuário",
    align: "left",
    cell: (i) => <span className="font-medium">{i.maskedName}</span>,
  },
  {
    key: "robots",
    header: "Robôs",
    align: "right",
    className: "tabular-nums",
    cell: (i) => i.robotCount,
  },
  {
    key: "acquisition",
    header: "Comissão aquisição",
    align: "right",
    className: "tabular-nums",
    cell: (i) => formatBRL(i.acquisitionCommission),
  },
  {
    key: "result",
    header: "% Resultado",
    align: "right",
    className: "tabular-nums",
    cell: (i) => (
      <span className={i.resultCommission >= 0 ? "text-up" : "text-down"}>
        {formatBRL(i.resultCommission)}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    align: "right",
    cell: (i) =>
      i.active ? (
        <Badge className="bg-up/15 text-up hover:bg-up/15">Ativo</Badge>
      ) : (
        <Badge variant="outline" className="text-muted-foreground">Inativo</Badge>
      ),
  },
];
