import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { B3SessionBar } from "./_components/b3-session-bar";
import { MetricCards } from "./_components/metric-cards";
import { RobotCard, EmptySlot, LockedSlot } from "./_components/robot-card";
import type { RobotCardData } from "./_components/robot-card";
import { ShoppingBag } from "lucide-react";
import { Suspense } from "react";

// Slots por nível (conforme plano)
const SLOTS_BY_LEVEL: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };

export const metadata = { title: "Painel" };

export default async function PainelPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      level: true,
      btgBalance: true,
      robots: {
        select: {
          id: true,
          token: true,
          tier: true,
          isActive: true,
          maturity: true,
          accumulatedResult: true,
        },
      },
    },
  });

  if (!user) redirect("/login");

  const totalSlots = SLOTS_BY_LEVEL[user.level] ?? 1;
  const activeRobots = user.robots.filter((r) => r.isActive).length;

  // Simulated today result per robot (0 until real trading is live)
  const robots: RobotCardData[] = user.robots.map((r) => ({
    id: r.id,
    token: r.token,
    tier: r.tier,
    isActive: r.isActive,
    maturity: r.maturity,
    accumulatedResult: Number(r.accumulatedResult),
    todayResult: 0,
  }));

  const totalResult = robots.reduce((s, r) => s + r.accumulatedResult, 0);
  const todayResult = 0;
  const performanceFee = 0;
  const tradesCount = 0;
  const btgBalance = Number(user.btgBalance);

  const emptySlots = Math.max(0, totalSlots - user.robots.length);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Bom dia, {user.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-muted-foreground">
          Nível {user.level} · {totalSlots} slot{totalSlots !== 1 ? "s" : ""} disponível
        </p>
      </div>

      {/* B3 Session */}
      <Suspense fallback={<Skeleton className="h-12 w-full rounded-lg" />}>
        <B3SessionBar />
      </Suspense>

      {/* Metrics */}
      <MetricCards
        activeRobots={activeRobots}
        totalSlots={totalSlots}
        totalResult={totalResult}
        todayResult={todayResult}
        performanceFee={performanceFee}
        tradesCount={tradesCount}
        btgBalance={btgBalance}
      />

      {/* Robot Grid */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Meus Robôs</h2>
          <Button size="sm" variant="outline" asChild>
            <Link href="/loja">
              <ShoppingBag className="mr-1.5 h-4 w-4" />
              Marketplace
            </Link>
          </Button>
        </div>

        {user.robots.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border/60 py-16 text-center">
            <p className="text-muted-foreground">Você ainda não tem robôs</p>
            <Button asChild>
              <Link href="/loja">Adquirir meu primeiro robô</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {robots.map((r) => (
              <RobotCard key={r.id} robot={r} />
            ))}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <EmptySlot key={`empty-${i}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
