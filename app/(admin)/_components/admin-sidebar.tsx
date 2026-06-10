"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Bot,
  Percent,
  FileText,
  Settings,
  Shield,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/liberar-robos", label: "Liberar Robôs", icon: Bot },
  { href: "/admin/performance-fee", label: "Performance Fee", icon: Percent },
  { href: "/admin/extrato", label: "Extrato Global", icon: FileText },
  { href: "/admin/parametros", label: "Parâmetros", icon: Settings },
  { href: "/admin/acessos", label: "Acessos", icon: Shield },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-3">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="text-base font-bold tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            TraderHub
          </span>
          <Badge
            variant="destructive"
            className="text-[10px] group-data-[collapsible=icon]:hidden"
          >
            Admin
          </Badge>
          <span className="hidden text-base font-bold tracking-tight text-primary group-data-[collapsible=icon]:block">
            TH
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Administração</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminNavItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href + "/") || pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
