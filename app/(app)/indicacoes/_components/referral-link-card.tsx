"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Check, Copy, Share2 } from "lucide-react";

export function ReferralLinkCard({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copiado!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: "TraderHub",
          text: "Opere com robôs algotraders na B3. Use meu convite:",
          url,
        });
      } catch {
        /* cancelado */
      }
    } else {
      copy();
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <p className="mb-2 text-sm font-semibold">Seu link de indicação</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input readOnly value={url} className="font-mono text-sm" />
        <div className="flex gap-2">
          <Button onClick={copy} className="gap-2">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copiado" : "Copiar"}
          </Button>
          <Button onClick={share} variant="outline" size="icon" aria-label="Compartilhar">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Compartilhe e ganhe comissão quando seus indicados adquirirem e operarem robôs.
      </p>
    </div>
  );
}
