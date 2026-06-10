"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { isMarketOpen, brtTime } from "@/lib/pregao";
import { TrendingUp, TrendingDown } from "lucide-react";

type Quote = { price: number; change: number; pct: number };
const BASE = { WIN: 132_450, WDO: 5_847 };

function tick(prev: Quote, base: number, step: number): Quote {
  const delta = (Math.random() - 0.49) * step;
  const price = Math.max(base * 0.97, Math.min(base * 1.03, prev.price + delta));
  return { price, change: price - base, pct: ((price - base) / base) * 100 };
}

export function B3SessionBar() {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState("--:--:--");
  const [win, setWin] = useState<Quote>({ price: BASE.WIN, change: 0, pct: 0 });
  const [wdo, setWdo] = useState<Quote>({ price: BASE.WDO, change: 0, pct: 0 });

  useEffect(() => {
    const update = () => {
      const o = isMarketOpen();
      setOpen(o);
      setTime(brtTime());
      if (o) {
        setWin((p) => tick(p, BASE.WIN, 25));
        setWdo((p) => tick(p, BASE.WDO, 1.5));
      }
    };
    update();
    const id = setInterval(update, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border/60 bg-muted/30 px-4 py-3">
      {/* Status */}
      <div className="flex items-center gap-2 text-sm">
        <span className={`h-2 w-2 rounded-full ${open ? "animate-pulse bg-up" : "bg-muted-foreground"}`} />
        <span className={`font-medium ${open ? "text-up" : "text-muted-foreground"}`}>
          {open ? "Pregão aberto" : "Pregão fechado"}
        </span>
        <span className="font-mono text-xs text-muted-foreground">{time} BRT</span>
      </div>

      <div className="hidden h-4 w-px bg-border sm:block" />

      {/* Quotes */}
      {[
        { label: "WIN", q: win, dec: 0 },
        { label: "WDO", q: wdo, dec: 2 },
      ].map(({ label, q, dec }) => {
        const pos = q.pct >= 0;
        return (
          <div key={label} className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-bold">{label}</Badge>
            <span className="font-mono text-sm font-semibold tabular-nums">
              {q.price.toFixed(dec)}
            </span>
            <span className={`flex items-center gap-0.5 text-xs tabular-nums ${pos ? "text-up" : "text-down"}`}>
              {pos ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {pos ? "+" : ""}{q.pct.toFixed(2)}%
            </span>
          </div>
        );
      })}

      <p className="ml-auto hidden text-[10px] text-muted-foreground lg:block">
        Cotações simuladas
      </p>
    </div>
  );
}
