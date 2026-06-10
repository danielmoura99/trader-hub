"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatBRL } from "@/lib/format";
import { buyRobotAction } from "../_actions/buy-robot";
import { toast } from "sonner";
import { CheckCircle2, Lock, Loader2 } from "lucide-react";

const TIER_FEATURES: Record<string, string[]> = {
  BASIC: ["Opera WIN e WDO", "1 slot incluído", "Nível mínimo: 1", "Fee 20% sobre lucro"],
  PRO: ["Opera WIN e WDO", "2 slots incluídos", "Nível mínimo: 2", "Fee 18% sobre lucro", "Maturidade acelerada"],
  ELITE: ["Opera WIN e WDO", "3 slots incluídos", "Nível mínimo: 3", "Fee 15% sobre lucro", "Otimização de entrada"],
  QUANT: ["Opera WIN e WDO", "4 slots incluídos", "Nível mínimo: 4", "Fee 12% sobre lucro", "Algoritmo quantitativo"],
  NEXUS: ["Opera WIN e WDO", "5 slots incluídos", "Nível mínimo: 5", "Fee 10% sobre lucro", "IA adaptativa", "Suporte prioritário"],
};

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico", PRO: "Pro", ELITE: "Elite", QUANT: "Quant", NEXUS: "Nexus",
};

const TIER_LEVEL: Record<string, number> = {
  BASIC: 1, PRO: 2, ELITE: 3, QUANT: 4, NEXUS: 5,
};

export function TierCard({
  tier,
  price,
  feePct,
  userLevel,
  hasSlot,
  btgBalance,
}: {
  tier: string;
  price: number;
  feePct: number;
  userLevel: number;
  hasSlot: boolean;
  btgBalance: number;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const requiredLevel = TIER_LEVEL[tier] ?? 1;
  const isAvailable = userLevel >= requiredLevel;
  const canBuy = isAvailable && hasSlot && btgBalance >= price;

  const features = TIER_FEATURES[tier] ?? [];
  const label = TIER_LABELS[tier] ?? tier;

  const handleBuy = () => {
    startTransition(async () => {
      const result = await buyRobotAction(tier, price);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Robô ${label} adquirido!`, {
          description: `Token: ${result.token}`,
        });
        setOpen(false);
      }
    });
  };

  if (!isAvailable) return null;

  return (
    <>
      <div className="flex flex-col rounded-xl border border-border/60 bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold">{label}</h3>
          <Badge variant={tier === "NEXUS" ? "default" : "secondary"} className="text-xs">
            Nível {requiredLevel}+
          </Badge>
        </div>

        <p className="mb-4 text-2xl font-bold tabular-nums">{formatBRL(price)}</p>

        <ul className="mb-5 flex-1 space-y-2">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-up" />
              {f}
            </li>
          ))}
        </ul>

        {!hasSlot ? (
          <Button disabled variant="outline" className="w-full gap-2">
            <Lock className="h-4 w-4" /> Sem slots disponíveis
          </Button>
        ) : btgBalance < price ? (
          <Button disabled variant="outline" className="w-full">
            Saldo insuficiente
          </Button>
        ) : (
          <Button className="w-full" onClick={() => setOpen(true)}>
            Adquirir robô
          </Button>
        )}
      </div>

      {/* Confirm dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar aquisição — {label}</DialogTitle>
            <DialogDescription>
              Débito direto na conta BTG Pactual (simulado)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            {[
              { label: "Robô", value: label },
              { label: "Mercados", value: "WIN · WDO · B3" },
              { label: "Performance fee", value: `${feePct}% sobre lucro` },
              { label: "Sessão", value: "09h00–17h55 BRT, dias úteis" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium">{row.value}</span>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between text-sm font-semibold">
              <span>Total debitado</span>
              <span className="text-down">{formatBRL(price)}</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button onClick={handleBuy} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? "Processando..." : "Confirmar · Débito BTG"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
