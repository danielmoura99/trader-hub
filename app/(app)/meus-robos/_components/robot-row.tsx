"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Bot } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico",
  PRO: "Pro",
  ELITE: "Elite",
  QUANT: "Quant",
  NEXUS: "Nexus",
};

const MATURITY_LABEL = (m: number) =>
  m < 30 ? "Novo" : m < 70 ? "Crescendo" : "Maduro";
const MATURITY_VARIANT = (m: number): "secondary" | "outline" =>
  m >= 70 ? "secondary" : "outline";

export type RobotRow = {
  id: string;
  token: string;
  tier: string;
  isActive: boolean;
  maturity: number;
  accumulatedResult: number;
  feePaid: number;
};

export function RobotListRow({ robot }: { robot: RobotRow }) {
  const [active, setActive] = useState(robot.isActive);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-4 rounded-xl border border-border/60 bg-card p-4 sm:flex-row sm:items-center sm:gap-6",
          !active && "opacity-60"
        )}
      >
        {/* Icon + info */}
        <div className="flex items-center gap-3 sm:w-52">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-semibold">{TIER_LABELS[robot.tier] ?? robot.tier}</p>
            <p className="font-mono text-[11px] text-muted-foreground">{robot.token}</p>
          </div>
        </div>

        {/* Toggle */}
        <div className="flex items-center gap-2 text-sm">
          <Switch checked={active} onCheckedChange={setActive} aria-label="Ativar/pausar" />
          <span className={active ? "text-up" : "text-muted-foreground"}>
            {active ? "Ativo" : "Pausado"}
          </span>
        </div>

        {/* Metrics */}
        <div className="flex flex-1 flex-wrap gap-6 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Resultado total</p>
            <p className={cn("font-semibold tabular-nums", robot.accumulatedResult >= 0 ? "text-up" : "text-down")}>
              {formatBRL(robot.accumulatedResult)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Fee pago</p>
            <p className="font-semibold tabular-nums text-muted-foreground">
              {formatBRL(robot.feePaid)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Maturidade</p>
            <Badge variant={MATURITY_VARIANT(robot.maturity)} className="text-[10px]">
              {MATURITY_LABEL(robot.maturity)} · {robot.maturity}%
            </Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setDrawerOpen(true)}>
            Detalhes
          </Button>
          <Button size="sm" variant="ghost">
            Vender
          </Button>
        </div>
      </div>

      {/* Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{TIER_LABELS[robot.tier] ?? robot.tier}</SheetTitle>
            <p className="font-mono text-xs text-muted-foreground">{robot.token}</p>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Resultado total", value: formatBRL(robot.accumulatedResult), color: robot.accumulatedResult >= 0 },
                { label: "Fee pago", value: formatBRL(robot.feePaid), color: null },
                { label: "Maturidade", value: `${robot.maturity}%`, color: null },
                { label: "Status", value: active ? "Ativo" : "Pausado", color: active },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border/40 p-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className={cn("mt-1 text-sm font-semibold", item.color === true && "text-up", item.color === false && "text-down")}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">Barra de maturidade</p>
              <Progress value={robot.maturity} className="h-2" />
            </div>
            <Separator />
            <div>
              <p className="mb-2 text-sm font-medium">Histórico de trades do pregão</p>
              <p className="text-sm text-muted-foreground">Nenhum trade registrado.</p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
