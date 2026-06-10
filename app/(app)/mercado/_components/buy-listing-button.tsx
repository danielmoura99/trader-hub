"use client";

import { useState, useTransition } from "react";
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
import { buyListingAction } from "../_actions/buy-listing";
import type { ListingItem } from "../_columns/listing-columns";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico", PRO: "Pro", ELITE: "Elite", QUANT: "Quant", NEXUS: "Nexus",
};

export function BuyListingButton({
  item,
  buyerFeePct,
  disabled,
}: {
  item: ListingItem;
  buyerFeePct: number;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fee = Math.round((item.price * buyerFeePct) / 100);
  const total = item.price + fee;
  const label = TIER_LABELS[item.tier] ?? item.tier;

  const handleBuy = () => {
    startTransition(async () => {
      const result = await buyListingAction(item.id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Robô adquirido no mercado secundário!", {
          description: `${label} · ${item.robotToken}`,
        });
        setOpen(false);
      }
    });
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)} disabled={disabled}>
        Comprar
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Comprar robô usado</DialogTitle>
            <DialogDescription>
              {label} · <span className="font-mono">{item.robotToken}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Preço do anúncio</span>
              <span className="font-medium tabular-nums">{formatBRL(item.price)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Taxa comprador ({buyerFeePct}%)</span>
              <span className="font-medium tabular-nums">{formatBRL(fee)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Maturidade</span>
              <span className="font-medium tabular-nums">{item.maturity}%</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm font-semibold">
              <span>Total debitado (BTG)</span>
              <span className="text-down tabular-nums">{formatBRL(total)}</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button onClick={handleBuy} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? "Processando..." : "Confirmar compra"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
