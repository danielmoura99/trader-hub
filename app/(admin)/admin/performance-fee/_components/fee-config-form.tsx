"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { savePerformanceFeeAction, type FeePayload } from "../_actions/save-performance-fee";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico", PRO: "Pro", ELITE: "Elite", QUANT: "Quant", NEXUS: "Nexus",
};

type TierState = { tier: string; active: boolean; pct: number };

export function FeeConfigForm({
  initialTiers,
  initialMin,
  initialMax,
  initialHighwater,
}: {
  initialTiers: TierState[];
  initialMin: number;
  initialMax: number;
  initialHighwater: boolean;
}) {
  const [tiers, setTiers] = useState<TierState[]>(initialTiers);
  const [min, setMin] = useState(String(initialMin));
  const [max, setMax] = useState(String(initialMax));
  const [highwater, setHighwater] = useState(initialHighwater);
  const [isPending, startTransition] = useTransition();

  const updateTier = (tier: string, patch: Partial<TierState>) => {
    setTiers((prev) => prev.map((t) => (t.tier === tier ? { ...t, ...patch } : t)));
  };

  const save = () => {
    const payload: FeePayload = {
      tiers,
      min: Number(min) || 0,
      max: Number(max) || 0,
      highwater,
    };
    startTransition(async () => {
      const r = await savePerformanceFeeAction(payload);
      if (r.error) toast.error(r.error);
      else toast.success("Performance fee atualizada.");
    });
  };

  return (
    <div className="space-y-6">
      {/* Cards por tier */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.tier} className="rounded-xl border border-border/60 bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold">{TIER_LABELS[t.tier] ?? t.tier}</h3>
              <Switch
                checked={t.active}
                onCheckedChange={(v) => updateTier(t.tier, { active: v })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Percentual (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={t.pct}
                disabled={!t.active}
                onChange={(e) => updateTier(t.tier, { pct: Number(e.target.value) })}
              />
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <p>Base: resultado bruto positivo</p>
              <p>Momento: fim do pregão</p>
            </div>
          </div>
        ))}
      </div>

      {/* Parâmetros globais */}
      <div className="rounded-xl border border-border/60 bg-card p-5">
        <h3 className="mb-4 font-semibold">Parâmetros globais</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Fee mínima (R$)</Label>
            <Input type="number" min={0} value={min} onChange={(e) => setMin(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Fee máxima (R$ · 0 = sem limite)</Label>
            <Input type="number" min={0} value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
        </div>
        <Separator className="my-4" />
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium">Highwater mark</Label>
            <p className="text-xs text-muted-foreground">
              Cobra apenas sobre novo máximo de resultado.
            </p>
          </div>
          <Switch checked={highwater} onCheckedChange={setHighwater} />
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={save} disabled={isPending} className="gap-2">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Salvar alterações
        </Button>
      </div>
    </div>
  );
}
