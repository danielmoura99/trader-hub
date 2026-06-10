"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { connectBtgAction, disconnectBtgAction } from "../_actions/btg-connection";
import { toast } from "sonner";
import { Loader2, Link2, Link2Off, CheckCircle2 } from "lucide-react";

function maskAccount(accountId: string): string {
  const digits = accountId.replace(/\D/g, "");
  if (digits.length < 4) return `••••${accountId}`;
  return `••••${digits.slice(-4)}`;
}

export function BtgConnectionCard({
  connected,
  holderName,
  accountId,
}: {
  connected: boolean;
  holderName: string;
  accountId: string | null;
}) {
  const [isPending, startTransition] = useTransition();

  const handleConnect = () => {
    startTransition(async () => {
      const r = await connectBtgAction();
      if (r.error) toast.error(r.error);
      else toast.success("Conta BTG vinculada (simulado).");
    });
  };

  const handleDisconnect = () => {
    startTransition(async () => {
      const r = await disconnectBtgAction();
      if (r.error) toast.error(r.error);
      else toast.success("Conta BTG desvinculada.");
    });
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00184f] text-sm font-bold text-white">
            BTG
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">BTG Pactual</span>
              {connected ? (
                <Badge className="gap-1 bg-up/15 text-up hover:bg-up/15">
                  <CheckCircle2 className="h-3 w-3" /> Vinculada
                </Badge>
              ) : (
                <Badge variant="outline">Não vinculada</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {connected ? "Conta vinculada (simulado)" : "Vincule para operar e movimentar saldo"}
            </p>
          </div>
        </div>

        {connected ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="gap-2" disabled={isPending}>
                <Link2Off className="h-4 w-4" />
                Desvincular
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Desvincular conta BTG?</AlertDialogTitle>
                <AlertDialogDescription>
                  Os robôs deixam de operar enquanto não houver conta vinculada. O saldo é
                  preservado e restaurado ao reconectar.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDisconnect}>Desvincular</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button className="gap-2" onClick={handleConnect} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Conectar BTG
          </Button>
        )}
      </div>

      {connected && accountId && (
        <>
          <Separator className="my-4" />
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Titular</p>
              <p className="font-medium">{holderName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Conta</p>
              <p className="font-mono font-medium">{maskAccount(accountId)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Agência</p>
              <p className="font-mono font-medium">0001</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
