"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bot,
  Store,
  ArrowLeftRight,
  Building2,
  Users,
  FileText,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const navItems = [
  { href: "/painel", label: "Painel", icon: LayoutDashboard },
  { href: "/meus-robos", label: "Meus Robôs", icon: Bot },
  { href: "/loja", label: "Marketplace", icon: Store },
  { href: "/mercado", label: "Mercado Secundário", icon: ArrowLeftRight },
  { href: "/conta-btg", label: "Conta BTG", icon: Building2 },
  { href: "/indicacoes", label: "Indicações", icon: Users },
  { href: "/extrato", label: "Extrato", icon: FileText },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-3">
        <Link href="/painel" className="flex items-center gap-2">
          <span className="text-base font-bold tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            TraderHub
          </span>
          <span className="hidden text-base font-bold tracking-tight text-primary group-data-[collapsible=icon]:block">
            TH
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || pathname.startsWith(item.href + "/")}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Level block */}
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Nível</SidebarGroupLabel>
          <SidebarGroupContent className="px-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Nível 1</span>
              <Badge variant="secondary" className="text-[10px]">Básico</Badge>
            </div>
            <Progress value={20} className="h-1.5" />
            <p className="mt-1 text-[10px] text-muted-foreground">
              20% para o Nível 2
            </p>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* BTG balance */}
      <SidebarFooter className="group-data-[collapsible=icon]:hidden px-4 py-3">
        <div className="rounded-lg border border-border bg-muted/50 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Saldo BTG
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums">R$ 0,00</p>
          <p className="text-[10px] text-muted-foreground">Não conectado</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
