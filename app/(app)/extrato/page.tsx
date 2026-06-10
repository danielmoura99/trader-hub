import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExtratoFilters } from "./_components/extrato-filters";
import { ledgerColumns, type LedgerItem } from "./_columns/ledger-columns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Prisma } from "@/lib/generated/prisma/client";

export const metadata = { title: "Extrato" };

const PAGE_SIZE = 15;
const VALID_CATEGORIES = new Set([
  "ROBOT_PURCHASE",
  "PERFORMANCE_FEE",
  "REFERRAL_COMMISSION",
  "SECONDARY_MARKET_SALE",
  "SECONDARY_MARKET_PURCHASE",
  "ADJUSTMENT",
]);

type Props = {
  searchParams: Promise<{ period?: string; type?: string; page?: string }>;
};

export default async function ExtratoPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const sp = await searchParams;
  const period = ["7", "30", "90", "all"].includes(sp.period ?? "") ? sp.period! : "30";
  const type = sp.type && VALID_CATEGORIES.has(sp.type) ? sp.type : "all";
  const page = Math.max(1, Number(sp.page) || 1);

  // WHERE dinâmico
  const where: Prisma.LedgerEntryWhereInput = { userId: session.user.id };
  if (type !== "all") where.category = type as Prisma.EnumLedgerCategoryFilter["equals"];
  if (period !== "all") {
    const days = Number(period);
    const from = new Date();
    from.setDate(from.getDate() - days);
    where.createdAt = { gte: from };
  }

  const [total, entries] = await Promise.all([
    db.ledgerEntry.count({ where }),
    db.ledgerEntry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        type: true,
        category: true,
        amount: true,
        description: true,
        createdAt: true,
      },
    }),
  ]);

  const rows: LedgerItem[] = entries.map((e) => ({
    id: e.id,
    type: e.type,
    category: e.category,
    amount: Number(e.amount),
    description: e.description,
    createdAt: e.createdAt,
  }));

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (period !== "30") params.set("period", period);
    if (type !== "all") params.set("type", type);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/extrato?${qs}` : "/extrato";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Extrato</h1>
        <p className="text-sm text-muted-foreground">
          Todas as movimentações · Débito/crédito na conta BTG
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExtratoFilters period={period} type={type} />
        <span className="text-sm text-muted-foreground">
          {total} registro{total !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Tabela */}
      <div className="rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              {ledgerColumns.map((col) => (
                <TableHead key={col.key} className={col.align === "right" ? "text-right" : undefined}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={ledgerColumns.length}
                  className="py-12 text-center text-muted-foreground"
                >
                  Nenhuma movimentação encontrada para esse filtro.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((item) => (
                <TableRow key={item.id}>
                  {ledgerColumns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={[col.align === "right" ? "text-right" : "", col.className ?? ""].join(" ")}
                    >
                      {col.cell(item)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              asChild={page > 1}
              variant="outline"
              size="sm"
              disabled={page <= 1}
              className="gap-1"
            >
              {page > 1 ? (
                <Link href={buildHref(page - 1)}>
                  <ChevronLeft className="h-4 w-4" /> Anterior
                </Link>
              ) : (
                <span>
                  <ChevronLeft className="h-4 w-4" /> Anterior
                </span>
              )}
            </Button>
            <Button
              asChild={page < totalPages}
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              className="gap-1"
            >
              {page < totalPages ? (
                <Link href={buildHref(page + 1)}>
                  Próxima <ChevronRight className="h-4 w-4" />
                </Link>
              ) : (
                <span>
                  Próxima <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
