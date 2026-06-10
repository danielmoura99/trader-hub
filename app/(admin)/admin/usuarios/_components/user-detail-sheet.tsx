"use client";

import { useState, useTransition } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatBRL } from "@/lib/format";
import { maskBtgAccount, type AdminUser } from "../_columns/user-columns";
import { adjustBalanceAction, setLevelAction, toggleBlockAction } from "../_actions/user-admin";
import { toast } from "sonner";
import { Loader2, Plus, Minus, Ban, ShieldCheck } from "lucide-react";

export function UserDetailSheet({
  user,
  open,
  onOpenChange,
}: {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [amount, setAmount] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!user) return null;

  const value = Number(amount.replace(/\D/g, "")) || 0;

  const adjust = (type: "CREDIT" | "DEBIT") => {
    if (value <= 0) return;
    startTransition(async () => {
      const r = await adjustBalanceAction(user.id, value, type);
      if (r.error) toast.error(r.error);
      else {
        toast.success(`Saldo ${type === "CREDIT" ? "creditado" : "debitado"}.`);
        setAmount("");
      }
    });
  };

  const changeLevel = (lvl: string) => {
    startTransition(async () => {
      const r = await setLevelAction(user.id, Number(lvl));
      if (r.error) toast.error(r.error);
      else toast.success(`Nível ajustado para ${lvl}.`);
    });
  };

  const toggleBlock = () => {
    startTransition(async () => {
      const r = await toggleBlockAction(user.id);
      if (r.error) toast.error(r.error);
      else toast.success(user.isActive ? "Usuário bloqueado." : "Usuário desbloqueado.");
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{user.name}</SheetTitle>
          <SheetDescription>{user.email}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          {/* Resumo */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Nível" value={`Nível ${user.level}`} />
            <Info label="Robôs" value={String(user.robotCount)} />
            <Info label="Conta BTG" value={maskBtgAccount(user.btgAccount)} mono />
            <Info label="Saldo BTG" value={formatBRL(user.btgBalance)} />
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              {user.isActive ? (
                <Badge className="bg-up/15 text-up hover:bg-up/15">Ativo</Badge>
              ) : (
                <Badge variant="destructive">Bloqueado</Badge>
              )}
            </div>
          </div>

          <Separator />

          {/* God mode: saldo */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-semibold">Ajuste de saldo (god mode)</Label>
              <p className="text-xs text-muted-foreground">Modo simulado — gera lançamento no extrato.</p>
            </div>
            <Input
              inputMode="numeric"
              placeholder="Valor em R$"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-1 text-up"
                onClick={() => adjust("CREDIT")}
                disabled={isPending || value <= 0}
              >
                <Plus className="h-4 w-4" /> Creditar
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-1 text-down"
                onClick={() => adjust("DEBIT")}
                disabled={isPending || value <= 0}
              >
                <Minus className="h-4 w-4" /> Debitar
              </Button>
            </div>
          </div>

          <Separator />

          {/* God mode: nível */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Nível liberado</Label>
            <Select value={String(user.level)} onValueChange={changeLevel} disabled={isPending}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((l) => (
                  <SelectItem key={l} value={String(l)}>Nível {l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Bloqueio */}
          {user.role !== "ADMIN" && (
            <Button
              variant={user.isActive ? "destructive" : "default"}
              className="w-full gap-2"
              onClick={toggleBlock}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : user.isActive ? (
                <Ban className="h-4 w-4" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {user.isActive ? "Bloquear usuário" : "Desbloquear usuário"}
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`font-medium ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
