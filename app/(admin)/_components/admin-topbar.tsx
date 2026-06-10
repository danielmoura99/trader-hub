"use client";

import Link from "next/link";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function AdminTopbar() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-4" />
      <span className="text-sm font-medium text-muted-foreground">
        Painel Admin
      </span>
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/painel">
            <ArrowLeft className="mr-1 h-3.5 w-3.5" />
            Voltar ao App
          </Link>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
