"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RobotListRow, type RobotRow } from "./robot-row";
import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Status = "all" | "active" | "paused";
type Sort = "tier" | "result" | "maturity";

export function RobotFilters({ robots }: { robots: RobotRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [sort, setSort] = useState<Sort>("tier");

  const filtered = useMemo(() => {
    return robots
      .filter((r) => {
        const q = query.toLowerCase();
        if (q && !r.tier.toLowerCase().includes(q) && !r.token.toLowerCase().includes(q)) return false;
        if (status === "active" && !r.isActive) return false;
        if (status === "paused" && r.isActive) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === "result") return b.accumulatedResult - a.accumulatedResult;
        if (sort === "maturity") return b.maturity - a.maturity;
        return a.tier.localeCompare(b.tier);
      });
  }, [robots, query, status, sort]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou token..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Ativos</SelectItem>
            <SelectItem value="paused">Pausados</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tier">Tier</SelectItem>
            <SelectItem value="result">Resultado</SelectItem>
            <SelectItem value="maturity">Maturidade</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border/60 py-16 text-center">
          <p className="text-muted-foreground">
            {robots.length === 0
              ? "Você ainda não tem robôs."
              : "Nenhum robô encontrado com esse filtro."}
          </p>
          {robots.length === 0 && (
            <Button asChild>
              <Link href="/loja">Adquirir meu primeiro robô</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <RobotListRow key={r.id} robot={r} />
          ))}
        </div>
      )}
    </div>
  );
}
