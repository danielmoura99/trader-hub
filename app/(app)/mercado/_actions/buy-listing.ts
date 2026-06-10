"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getConfigNum, SLOTS_BY_LEVEL } from "@/lib/config-server";

type Result = { error?: string; success?: boolean };

export async function buyListingAction(listingId: string): Promise<Result> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado." };
  const buyerId = session.user.id;

  const listing = await db.listing.findUnique({
    where: { id: listingId },
    select: {
      id: true,
      price: true,
      status: true,
      sellerId: true,
      robotId: true,
      robot: { select: { id: true, token: true, tier: true } },
    },
  });

  if (!listing || listing.status !== "ACTIVE") {
    return { error: "Anúncio indisponível." };
  }
  if (listing.sellerId === buyerId) {
    return { error: "Você não pode comprar o próprio robô." };
  }

  const [buyer, buyerFeePct, sellerFeePct, slotsByLevel] = await Promise.all([
    db.user.findUnique({
      where: { id: buyerId },
      select: { id: true, level: true, btgBalance: true, _count: { select: { robots: true } } },
    }),
    getConfigNum("secondary_buyer_fee_pct", 2),
    getConfigNum("secondary_seller_fee_pct", 2),
    SLOTS_BY_LEVEL(),
  ]);
  if (!buyer) return { error: "Comprador não encontrado." };

  // Slot disponível?
  const totalSlots = slotsByLevel[buyer.level] ?? 1;
  if (buyer._count.robots >= totalSlots) {
    return { error: "Sem slots disponíveis. Venda um robô para liberar espaço." };
  }

  const price = Number(listing.price);
  const buyerTotal = Math.round(price * (1 + buyerFeePct / 100));
  const sellerNet = Math.round(price * (1 - sellerFeePct / 100));

  if (Number(buyer.btgBalance) < buyerTotal) {
    return {
      error: `Saldo BTG insuficiente. Necessário: R$ ${buyerTotal.toLocaleString("pt-BR")} (inclui taxa ${buyerFeePct}%).`,
    };
  }

  await db.$transaction([
    // Transfere a propriedade do robô (pausa ao trocar de dono)
    db.robot.update({
      where: { id: listing.robotId },
      data: { ownerId: buyerId, isActive: false },
    }),
    // Encerra a listagem
    db.listing.update({
      where: { id: listing.id },
      data: { status: "SOLD" },
    }),
    // Débito do comprador
    db.user.update({
      where: { id: buyerId },
      data: { btgBalance: { decrement: buyerTotal } },
    }),
    db.ledgerEntry.create({
      data: {
        userId: buyerId,
        type: "DEBIT",
        category: "SECONDARY_MARKET_PURCHASE",
        amount: buyerTotal,
        description: `Compra de robô usado ${listing.robot.tier} — ${listing.robot.token} (inclui taxa ${buyerFeePct}%)`,
        referenceId: listing.id,
      },
    }),
    // Crédito do vendedor
    db.user.update({
      where: { id: listing.sellerId },
      data: { btgBalance: { increment: sellerNet } },
    }),
    db.ledgerEntry.create({
      data: {
        userId: listing.sellerId,
        type: "CREDIT",
        category: "SECONDARY_MARKET_SALE",
        amount: sellerNet,
        description: `Venda de robô usado ${listing.robot.tier} — ${listing.robot.token} (líquido de taxa ${sellerFeePct}%)`,
        referenceId: listing.id,
      },
    }),
  ]);

  revalidatePath("/mercado");
  revalidatePath("/painel");
  revalidatePath("/meus-robos");
  revalidatePath("/extrato");
  revalidatePath("/conta-btg");

  return { success: true };
}
