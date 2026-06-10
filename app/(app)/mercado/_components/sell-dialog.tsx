"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatBRL } from "@/lib/format";
import { listRobotAction } from "../_actions/list-robot";
import { toast } from "sonner";
import { Loader2, Store, Info } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico", PRO: "Pro", ELITE: "Elite", QUANT: "Quant", NEXUS: "Nexus",
};

export type SellableRobot = {
  id: string;
  token: string;
  tier: string;
  maturity: number;
  basePrice: number; // preço de tabela do tier
  minPrice: number;
  maxPrice: number;
  eligible: boolean; // cumpriu tempo mínimo e não está listado
  reason?: string;
};

export function SellDialog({
  robots,
  sellerFeePct,
}: {
  robots: SellableRobot[];
  sellerFeePct: number;
}) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [priceStr, setPriceStr] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const selected = robots.find((r) => r.id === selectedId);
  const eligible = robots.filter((r) => r.eligible);

  const price = Number(priceStr.replace(/\D/g, "")) || 0;
  const outOfRange = !!selected && (price < selected.minPrice || price > selected.maxPrice);
  const net = useMemo(() => Math.round(price * (1 - sellerFeePct / 100)), [price, sellerFeePct]);
  const profit = selected ? net - selected.basePrice : 0;

  const reset = () => {
    setSelectedId("");
    setPriceStr("");
  };

  const handleSell = () => {
    if (!selected || price <= 0 || outOfRange) return;
    startTransition(async () => {
      const result = await listRobotAction(selected.id, price);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Robô colocado à venda!", {
          description: `Crédito líquido estimado: ${formatBRL(result.net ?? net)}`,
        });
        setOpen(false);
        reset();
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Store className="h-4 w-4" />
          Vender meu robô
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Vender robô no mercado secundário</DialogTitle>
          <DialogDescription>
            Defina o preço dentro da faixa permitida. Crédito na conta BTG ao vender.
          </DialogDescription>
        </DialogHeader>

        {eligible.length === 0 ? (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Você não tem robôs elegíveis para venda no momento (tempo mínimo de posse
              não cumprido ou já anunciados).
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4 py-1">
            {/* Seleção do robô */}
            <div className="space-y-2">
              <Label>Robô</Label>
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um robô" />
                </SelectTrigger>
                <SelectContent>
                  {eligible.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {TIER_LABELS[r.tier] ?? r.tier} · {r.token} · {r.maturity}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selected && (
              <>
                {/* Preço */}
                <div className="space-y-2">
                  <Label>Preço de revenda</Label>
                  <Input
                    inputMode="numeric"
                    placeholder="0"
                    value={priceStr}
                    onChange={(e) => setPriceStr(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Faixa permitida: {formatBRL(selected.minPrice)} – {formatBRL(selected.maxPrice)}
                    {" · "}Tabela: {formatBRL(selected.basePrice)}
                  </p>
                  {outOfRange && price > 0 && (
                    <p className="text-xs text-down">Preço fora da faixa permitida.</p>
                  )}
                </div>

                {/* Resumo */}
                <div className="space-y-2 rounded-lg border border-border/50 bg-muted/30 p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Preço de venda</span>
                    <span className="tabular-nums font-medium">{formatBRL(price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxa vendedor ({sellerFeePct}%)</span>
                    <span className="tabular-nums">- {formatBRL(Math.round((price * sellerFeePct) / 100))}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Crédito líquido (BTG)</span>
                    <span className="tabular-nums text-up">{formatBRL(net)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Resultado vs. tabela</span>
                    <span className={profit >= 0 ? "text-up" : "text-down"}>
                      {profit >= 0 ? "+" : ""}{formatBRL(profit)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            onClick={handleSell}
            disabled={isPending || !selected || price <= 0 || outOfRange || eligible.length === 0}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending ? "Anunciando..." : "Confirmar venda"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
