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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Bot, ExternalLink } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  BASIC: "Básico",
  PRO: "Pro",
  ELITE: "Elite",
  QUANT: "Quant",
  NEXUS: "Nexus",
};

const MATURITY_LABEL = (m: number) =>
  m < 30 ? "Novo" : m < 70 ? "Crescendo" : "Maduro";

export type RobotCardData = {
  id: string;
  token: string;
  tier: string;
  isActive: boolean;
  maturity: number;
  accumulatedResult: number;
  todayResult: number;
};

export function RobotCard({ robot }: { robot: RobotCardData }) {
  const [active, setActive] = useState(robot.isActive);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const resultColor = robot.accumulatedResult >= 0 ? "text-up" : "text-down";

  return (
    <>
      <div
        className={cn(
          "rounded-xl border border-border/60 bg-card p-4 transition-opacity",
          !active && "opacity-60"
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">{TIER_LABELS[robot.tier] ?? robot.tier}</p>
              <p className="font-mono text-[10px] text-muted-foreground">{robot.token}</p>
            </div>
          </div>
          <Switch
            checked={active}
            onCheckedChange={setActive}
            aria-label={active ? "Pausar robô" : "Ativar robô"}
          />
        </div>

        <Separator className="my-3" />

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Hoje</p>
            <p className={cn("font-semibold tabular-nums", robot.todayResult >= 0 ? "text-up" : "text-down")}>
              {formatBRL(robot.todayResult)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className={cn("font-semibold tabular-nums", resultColor)}>
              {formatBRL(robot.accumulatedResult)}
            </p>
          </div>
        </div>

        {/* Maturity */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>Maturidade</span>
            <Badge variant="secondary" className="text-[10px]">
              {MATURITY_LABEL(robot.maturity)}
            </Badge>
          </div>
          <Progress value={robot.maturity} className="h-1.5" />
        </div>

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs"
            onClick={() => setDrawerOpen(true)}
          >
            <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
            Detalhes
          </Button>
          <Button size="sm" variant="ghost" className="flex-1 text-xs">
            Vender
          </Button>
        </div>
      </div>

      {/* Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              {TIER_LABELS[robot.tier] ?? robot.tier}
            </SheetTitle>
            <p className="font-mono text-xs text-muted-foreground">{robot.token}</p>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Resultado hoje", value: formatBRL(robot.todayResult), color: robot.todayResult >= 0 },
                { label: "Resultado total", value: formatBRL(robot.accumulatedResult), color: robot.accumulatedResult >= 0 },
                { label: "Maturidade", value: `${robot.maturity}%`, color: null },
                { label: "Status", value: active ? "Ativo" : "Pausado", color: active },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border/40 p-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      item.color === true && "text-up",
                      item.color === false && "text-down"
                    )}
                  >
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <Separator />

            <div>
              <p className="mb-2 text-sm font-medium">Histórico de trades do pregão</p>
              <p className="text-sm text-muted-foreground">
                Nenhum trade registrado para hoje.
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function EmptySlot({ onClick }: { onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-[180px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/60 bg-muted/20 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
    >
      <Bot className="h-6 w-6" />
      <span className="font-medium">+ Adquirir robô</span>
    </button>
  );
}

export function LockedSlot({ requiredLevel }: { requiredLevel: number }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex min-h-[180px] w-full cursor-not-allowed flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/40 bg-muted/10 text-sm text-muted-foreground/40">
          <Bot className="h-6 w-6" />
          <span>Bloqueado</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>Requer Nível {requiredLevel}</TooltipContent>
    </Tooltip>
  );
}
