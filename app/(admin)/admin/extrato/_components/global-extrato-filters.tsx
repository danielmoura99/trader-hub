"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEDGER_CATEGORY_LABELS } from "@/lib/ledger";
import { Search } from "lucide-react";

const PERIODS = [
  { value: "7", label: "Últimos 7 dias" },
  { value: "30", label: "Últimos 30 dias" },
  { value: "90", label: "Últimos 90 dias" },
  { value: "all", label: "Todo o período" },
];

export function GlobalExtratoFilters({
  period,
  type,
  user,
}: {
  period: string;
  type: string;
  user: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [userQuery, setUserQuery] = useState(user);

  const pushParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if ((value === "all" && key !== "period") || value === "") params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(`/admin/extrato?${params.toString()}`);
  };

  // Debounce da busca por usuário
  useEffect(() => {
    if (userQuery === user) return;
    const t = setTimeout(() => pushParam("user", userQuery.trim()), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userQuery]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-48 flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar usuário (nome ou e-mail)..."
          className="pl-9"
          value={userQuery}
          onChange={(e) => setUserQuery(e.target.value)}
        />
      </div>
      <Select value={period} onValueChange={(v) => pushParam("period", v)}>
        <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
        <SelectContent>
          {PERIODS.map((p) => (
            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={type} onValueChange={(v) => pushParam("type", v)}>
        <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os tipos</SelectItem>
          {Object.entries(LEDGER_CATEGORY_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
