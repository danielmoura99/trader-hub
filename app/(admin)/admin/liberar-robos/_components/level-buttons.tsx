"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setUserLevelAction } from "../_actions/release-level";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function LevelButtons({
  userId,
  currentLevel,
}: {
  userId: string;
  currentLevel: number;
}) {
  const [isPending, startTransition] = useTransition();

  const set = (level: number) => {
    if (level === currentLevel) return;
    startTransition(async () => {
      const r = await setUserLevelAction(userId, level);
      if (r.error) toast.error(r.error);
      else
        toast.success(
          level > currentLevel
            ? `Nível ${level} liberado.`
            : `Acesso reduzido para nível ${level}.`,
        );
    });
  };

  return (
    <div className="flex items-center justify-end gap-1">
      {isPending && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      {[1, 2, 3, 4, 5].map((l) => {
        const released = l <= currentLevel;
        return (
          <Button
            key={l}
            size="icon"
            variant={released ? "default" : "outline"}
            className="h-8 w-8 text-xs"
            disabled={isPending}
            onClick={() => set(l)}
            title={released ? `Nível ${l} liberado` : `Liberar nível ${l}`}
          >
            {l}
          </Button>
        );
      })}
    </div>
  );
}
