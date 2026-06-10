"use client";

import { useState, useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, UserPlus, Copy } from "lucide-react";
import {
  ACCESS_AREAS,
  PROFILE_PRESETS,
  PROFILE_LABELS,
} from "../_columns/access-config";
import {
  inviteOperatorAction,
  saveOperatorAccessAction,
  toggleOperatorStatusAction,
} from "../_actions/operator-admin";

export type Operator = {
  id: string;
  name: string;
  email: string;
  profile: string;
  areas: string[];
  isActive: boolean;
  isSelf: boolean;
};

export function AccessManager({ operators }: { operators: Operator[] }) {
  const [editing, setEditing] = useState<Operator | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggleStatus = (op: Operator) => {
    startTransition(async () => {
      const r = await toggleOperatorStatusAction(op.id);
      if (r.error) toast.error(r.error);
      else toast.success(op.isActive ? "Operador desativado." : "Operador ativado.");
    });
  };

  return (
    <>
      <div className="flex justify-end">
        <InviteDialog />
      </div>

      <div className="rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Operador</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Áreas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {operators.map((op) => (
              <TableRow key={op.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {op.name}
                      {op.isSelf && <span className="ml-2 text-xs text-muted-foreground">(você)</span>}
                    </span>
                    <span className="text-xs text-muted-foreground">{op.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={op.profile === "SUPER_ADMIN" ? "default" : "secondary"}>
                    {PROFILE_LABELS[op.profile] ?? op.profile}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {op.areas.length} / {ACCESS_AREAS.length}
                </TableCell>
                <TableCell>
                  {op.isActive ? (
                    <Badge className="bg-up/15 text-up hover:bg-up/15">Ativo</Badge>
                  ) : (
                    <Badge variant="destructive">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing(op)}>
                      Editar
                    </Button>
                    {!op.isSelf && (
                      <Switch
                        checked={op.isActive}
                        disabled={isPending}
                        onCheckedChange={() => toggleStatus(op)}
                        aria-label="Ativar/desativar operador"
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <EditAccessDialog
        operator={editing}
        open={!!editing}
        onOpenChange={(v) => !v && setEditing(null)}
      />
    </>
  );
}

function InviteDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState("FINANCEIRO");
  const [temp, setTemp] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submit = () => {
    startTransition(async () => {
      const r = await inviteOperatorAction(name, email, profile);
      if (r.error) toast.error(r.error);
      else {
        toast.success("Operador convidado.");
        setTemp(r.tempPassword ?? null);
        setName("");
        setEmail("");
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setTemp(null);
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" /> Convidar operador
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Convidar operador</DialogTitle>
          <DialogDescription>
            Cria um operador com perfil inicial. Modo simulado — a senha temporária é exibida aqui.
          </DialogDescription>
        </DialogHeader>

        {temp ? (
          <div className="space-y-3 py-2">
            <p className="text-sm">Operador criado. Senha temporária:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-md border border-border/60 bg-muted px-3 py-2 font-mono text-sm">
                {temp}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(temp);
                  toast.success("Senha copiada.");
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Compartilhe com segurança. O operador deve trocá-la no primeiro acesso.
            </p>
          </div>
        ) : (
          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do operador" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operador@traderhub.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Perfil</Label>
              <Select value={profile} onValueChange={setProfile}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PROFILE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <DialogFooter>
          {temp ? (
            <Button onClick={() => setOpen(false)}>Concluir</Button>
          ) : (
            <Button onClick={submit} disabled={isPending || !name || !email} className="gap-2">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Convidar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditAccessDialog({
  operator,
  open,
  onOpenChange,
}: {
  operator: Operator | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [profile, setProfile] = useState("FINANCEIRO");
  const [areas, setAreas] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  // Sincroniza estado ao abrir
  const opKey = operator?.id ?? "";
  const [syncedKey, setSyncedKey] = useState("");
  if (operator && opKey !== syncedKey) {
    setProfile(operator.profile);
    setAreas(operator.areas);
    setSyncedKey(opKey);
  }

  if (!operator) return null;

  const applyPreset = (p: string) => {
    setProfile(p);
    setAreas(PROFILE_PRESETS[p] ?? []);
  };

  const toggleArea = (key: string, on: boolean) => {
    setAreas((prev) => (on ? [...new Set([...prev, key])] : prev.filter((a) => a !== key)));
  };

  const save = () => {
    startTransition(async () => {
      const r = await saveOperatorAccessAction(operator.id, profile, areas);
      if (r.error) toast.error(r.error);
      else {
        toast.success("Permissões atualizadas.");
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Permissões — {operator.name}</DialogTitle>
          <DialogDescription>
            Escolha um perfil como preset e ajuste a matriz de áreas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-2">
            <Label>Perfil (preset)</Label>
            <Select value={profile} onValueChange={applyPreset}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(PROFILE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Áreas do painel</Label>
            {ACCESS_AREAS.map((area) => (
              <div key={area.key} className="flex items-center justify-between py-1.5">
                <span className="text-sm">{area.label}</span>
                <Switch
                  checked={areas.includes(area.key)}
                  onCheckedChange={(v) => toggleArea(area.key, v)}
                />
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={isPending} className="gap-2">
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
