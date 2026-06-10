"use client";

import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { listingColumns, type ListingItem } from "../_columns/listing-columns";
import { BuyListingButton } from "./buy-listing-button";

type Sort = "price_asc" | "price_desc" | "valuation_desc" | "maturity_desc";

export function ListingsTable({
  listings,
  buyerFeePct,
}: {
  listings: ListingItem[];
  buyerFeePct: number;
}) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("valuation_desc");

  const rows = useMemo(() => {
    return listings
      .filter((l) => {
        const q = query.toLowerCase();
        if (q && !l.robotToken.toLowerCase().includes(q) && !l.tier.toLowerCase().includes(q))
          return false;
        if (tier !== "all" && l.tier !== tier) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sort) {
          case "price_asc": return a.price - b.price;
          case "price_desc": return b.price - a.price;
          case "maturity_desc": return b.maturity - a.maturity;
          default: return b.valuation - a.valuation;
        }
      });
  }, [listings, query, tier, sort]);

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por tipo ou token..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={tier} onValueChange={setTier}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="BASIC">Básico</SelectItem>
            <SelectItem value="PRO">Pro</SelectItem>
            <SelectItem value="ELITE">Elite</SelectItem>
            <SelectItem value="QUANT">Quant</SelectItem>
            <SelectItem value="NEXUS">Nexus</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="valuation_desc">Maior valorização</SelectItem>
            <SelectItem value="price_asc">Menor preço</SelectItem>
            <SelectItem value="price_desc">Maior preço</SelectItem>
            <SelectItem value="maturity_desc">Maior maturidade</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabela */}
      <div className="rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              {listingColumns.map((col) => (
                <TableHead
                  key={col.key}
                  className={col.align === "right" ? "text-right" : undefined}
                >
                  {col.header}
                </TableHead>
              ))}
              <TableHead className="text-right">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={listingColumns.length + 1}
                  className="py-12 text-center text-muted-foreground"
                >
                  {listings.length === 0
                    ? "Nenhum robô à venda no momento."
                    : "Nenhum robô encontrado com esse filtro."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((item) => (
                <TableRow key={item.id}>
                  {listingColumns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={[
                        col.align === "right" ? "text-right" : "",
                        col.className ?? "",
                      ].join(" ")}
                    >
                      {col.cell(item)}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <BuyListingButton item={item} buyerFeePct={buyerFeePct} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-xs text-muted-foreground">
        Compra de usado inclui taxa comprador de {buyerFeePct}%. A propriedade do robô é
        transferida e ele inicia pausado na sua carteira.
      </p>
    </div>
  );
}
