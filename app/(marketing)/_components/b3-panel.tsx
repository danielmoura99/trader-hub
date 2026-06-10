"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";
import { isMarketOpen, brtTime } from "@/lib/pregao";
import { formatNumber } from "@/lib/format";

type Quote = { price: number; change: number; pct: number };

const BASE = { WIN: 132_450, WDO: 5_847 };

function randomTick(prev: Quote, base: number, step: number): Quote {
  const delta = (Math.random() - 0.49) * step;
  const price = Math.max(base * 0.97, Math.min(base * 1.03, prev.price + delta));
  const change = price - base;
  const pct = (change / base) * 100;
  return { price, change, pct };
}

export function B3Panel() {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState("--:--:--");
  const [win, setWin] = useState<Quote>({ price: BASE.WIN, change: 0, pct: 0 });
  const [wdo, setWdo] = useState<Quote>({ price: BASE.WDO, change: 0, pct: 0 });

  useEffect(() => {
    setOpen(isMarketOpen());
    setTime(brtTime());
    const tick = setInterval(() => {
      setOpen(isMarketOpen());
      setTime(brtTime());
      if (isMarketOpen()) {
        setWin((p) => randomTick(p, BASE.WIN, 25));
        setWdo((p) => randomTick(p, BASE.WDO, 1.5));
      }
    }, 3000);
    return () => clearInterval(tick);
  }, []);

  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-4 backdrop-blur-sm sm:p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span
            className={`h-2 w-2 rounded-full ${open ? "animate-pulse bg-up" : "bg-muted-foreground"}`}
          />
          <span className={open ? "text-up" : "text-muted-foreground"}>
            {open ? "Pregão aberto" : "Pregão fechado"}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">{time} BRT</span>
      </div>

      {/* Quotes */}
      <div className="grid grid-cols-2 gap-3">
        <QuoteCard label="WIN" quote={win} decimals={0} />
        <QuoteCard label="WDO" quote={wdo} decimals={2} />
      </div>

      <p className="mt-3 text-center text-[10px] text-muted-foreground">
        Cotações simuladas · integração BTG Pactual pendente de homologação
      </p>
    </div>
  );
}

function QuoteCard({
  label,
  quote,
  decimals,
}: {
  label: string;
  quote: Quote;
  decimals: number;
}) {
  const positive = quote.pct >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  const colorClass = positive ? "text-up" : "text-down";

  return (
    <div className="rounded-lg border border-border/40 bg-background/60 px-3 py-2.5">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-[10px] font-semibold">
          {label}
        </Badge>
        <Icon className={`h-3.5 w-3.5 ${colorClass}`} />
      </div>
      <p className="mt-1.5 font-mono text-lg font-bold tabular-nums">
        {quote.price.toFixed(decimals)}
      </p>
      <p className={`text-xs tabular-nums ${colorClass}`}>
        {quote.pct >= 0 ? "+" : ""}
        {quote.pct.toFixed(2)}%
      </p>
    </div>
  );
}
