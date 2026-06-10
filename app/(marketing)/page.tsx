import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { B3Panel } from "./_components/b3-panel";
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="flex flex-col">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Grid background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.4)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.4)_1px,transparent_1px)] bg-[size:48px_48px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background"
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-32">
          {/* Left */}
          <div className="flex flex-col items-start gap-6">
            <Badge variant="secondary" className="gap-1.5 text-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-up" />
              Robôs operando na B3 agora
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              Robôs que operam{" "}
              <span className="text-primary">na bolsa por você</span>
            </h1>

            <p className="max-w-lg text-lg text-muted-foreground">
              Robôs de IA operam Mini Índice (WIN) e Mini Dólar (WDO) na sua
              conta BTG Pactual — de forma automática, sem interferência
              emocional, durante o pregão.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {session ? (
                <Button size="lg" asChild>
                  <Link href="/painel">
                    Ir para o painel <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button size="lg" asChild>
                    <Link href="/cadastro">
                      Adquirir meu robô <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="ghost" asChild>
                    <a href="#como-funciona">Como funciona</a>
                  </Button>
                </>
              )}
            </div>

            {/* Social proof */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-up" />
                Integração BTG Pactual
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-up" />
                WIN · WDO · B3
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-up" />
                Performance fee só no lucro
              </span>
            </div>
          </div>

          {/* Right — B3 Panel */}
          <div className="w-full lg:max-w-md lg:justify-self-end">
            <B3Panel />
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      <section className="border-y border-border/40 bg-muted/20 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4">
          {[
            { label: "Robôs ativos", value: "4.827", icon: Bot },
            { label: "Trades realizados", value: "1.284.932", icon: Zap },
            { label: "Mercados", value: "WIN · WDO", icon: TrendingUp },
            { label: "Integração", value: "BTG Pactual", icon: Building2 },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
              <stat.icon className="mb-1 h-5 w-5 text-primary" />
              <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Como funciona ────────────────────────────────────── */}
      <section id="como-funciona" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Como funciona</h2>
            <p className="mt-3 text-muted-foreground">
              Do cadastro ao primeiro resultado em 4 passos simples
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: Bot,
                title: "Escolha seu robô",
                description:
                  "Selecione o tier ideal para o seu perfil — do Básico ao Nexus. Cada robô tem um token único e rastreável.",
              },
              {
                step: "02",
                icon: Building2,
                title: "Vincule a conta BTG",
                description:
                  "Conecte sua conta BTG Pactual em poucos cliques. Saldo e resultados ficam diretamente na sua conta.",
              },
              {
                step: "03",
                icon: Zap,
                title: "O robô opera",
                description:
                  "Durante o pregão (09h–17h55 BRT), o robô opera WIN/WDO de forma autônoma e sem emoção.",
              },
              {
                step: "04",
                icon: Wallet,
                title: "Resultado na conta",
                description:
                  "Créditos e débitos direto na BTG. Performance fee só sobre resultado positivo, ao fim do pregão.",
              },
            ].map((item, i) => (
              <div key={item.step} className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
                    <item.icon className="h-4 w-4 text-primary" />
                  </div>
                  {i < 3 && (
                    <ChevronRight className="hidden h-4 w-4 text-muted-foreground/40 lg:block" />
                  )}
                </div>
                <p className="text-xs font-semibold tracking-widest text-muted-foreground">
                  PASSO {item.step}
                </p>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="border-t border-border/40 bg-muted/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Tudo que você precisa para operar
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Bot,
                title: "5 tiers de robôs",
                description:
                  "Básico, Pro, Elite, Quant e Nexus. Evolua de nível para desbloquear robôs mais poderosos e mais slots.",
              },
              {
                icon: TrendingUp,
                title: "Mercado secundário",
                description:
                  "Venda seus robôs com valorização. Robôs maduros valem mais — crie uma carteira e gerencie ativos.",
              },
              {
                icon: Wallet,
                title: "Indicações com comissão",
                description:
                  "Cada amigo que você indicar gera comissão automática. Código único e rastreamento em tempo real.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-5"
              >
                <f.icon className="h-6 w-6 text-primary" />
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ────────────────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">
            Pronto para operar com inteligência?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Crie sua conta gratuitamente e adquira seu primeiro robô hoje.
            Sem mensalidade — performance fee só no lucro.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/cadastro">
                Criar conta grátis <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Já tenho conta</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Disclaimer ───────────────────────────────────────── */}
      <div className="border-t border-border/40 bg-muted/20 px-4 py-6 sm:px-6">
        <p className="mx-auto max-w-4xl text-center text-[11px] leading-relaxed text-muted-foreground">
          <strong className="text-foreground/70">Aviso de risco:</strong> operações em mercado
          futuro (WIN/WDO) envolvem risco significativo de perda e não são adequadas para todos
          os investidores. Resultados passados não garantem resultados futuros. A integração com
          a BTG Pactual está pendente de homologação; os resultados exibidos são simulados.
          Investir em derivativos requer experiência e capacidade financeira para suportar perdas.
        </p>
      </div>
    </div>
  );
}
