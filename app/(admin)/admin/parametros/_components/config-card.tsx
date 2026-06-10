"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveParametrosAction } from "../_actions/save-parametros";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export type ConfigField = {
  key: string;
  label: string;
  value: number;
  suffix?: string;
};

export function ConfigCard({
  title,
  description,
  fields,
}: {
  title: string;
  description?: string;
  fields: ConfigField[];
}) {
  const [state, setState] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.key, String(f.value)])),
  );
  const [isPending, startTransition] = useTransition();

  const save = () => {
    const entries = fields.map((f) => ({ key: f.key, value: state[f.key] ?? "" }));
    startTransition(async () => {
      const r = await saveParametrosAction(entries);
      if (r.error) toast.error(r.error);
      else toast.success(`${title} salvo.`);
    });
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <div className="mb-4">
        <h3 className="font-semibold">{title}</h3>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">{f.label}</Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                value={state[f.key] ?? ""}
                onChange={(e) => setState((s) => ({ ...s, [f.key]: e.target.value }))}
                className={f.suffix ? "pr-10" : undefined}
              />
              {f.suffix && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  {f.suffix}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <Button size="sm" onClick={save} disabled={isPending} className="gap-2">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Salvar
        </Button>
      </div>
    </div>
  );
}
