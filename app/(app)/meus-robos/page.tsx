import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { RobotFilters } from "./_components/robot-filters";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, Clock } from "lucide-react";

export const metadata = { title: "Meus Robôs" };

export default async function MeusRobosPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const robots = await db.robot.findMany({
    where: { ownerId: session.user.id },
    select: {
      id: true,
      token: true,
      tier: true,
      isActive: true,
      maturity: true,
      accumulatedResult: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const robotRows = robots.map((r) => ({
    id: r.id,
    token: r.token,
    tier: r.tier,
    isActive: r.isActive,
    maturity: r.maturity,
    accumulatedResult: Number(r.accumulatedResult),
    feePaid: 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meus Robôs</h1>
          <p className="text-sm text-muted-foreground">
            {robots.length} robô{robots.length !== 1 ? "s" : ""} na carteira
          </p>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
              <HelpCircle className="h-4 w-4" />
              Mercados
            </button>
          </TooltipTrigger>
          <TooltipContent side="left" className="max-w-xs space-y-2 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Badge variant="outline" className="text-[10px]">WIN</Badge>
              <Badge variant="outline" className="text-[10px]">WDO</Badge>
              B3 — Mini Índice e Mini Dólar
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Pregão: seg–sex, 09h00–17h55 BRT
            </div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>· Robô pausado não envia ordens</li>
              <li>· Operação automática na conta BTG</li>
              <li>· Resultado creditado/debitado na BTG</li>
            </ul>
          </TooltipContent>
        </Tooltip>
      </div>

      <RobotFilters robots={robotRows} />
    </div>
  );
}
