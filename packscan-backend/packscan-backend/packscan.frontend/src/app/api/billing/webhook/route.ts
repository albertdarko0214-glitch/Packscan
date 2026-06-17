import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import type { Plan } from "@prisma/client";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as { metadata?: { userId?: string; plan?: string }; subscription?: string };
    const { userId, plan } = session.metadata ?? {};
    if (userId && plan) {
      await prisma.user.update({
        where: { id: userId },
        data: { plan: plan as Plan },
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as { metadata?: { userId?: string } };
    const userId = sub.metadata?.userId;
    if (userId) {
      await prisma.user.update({ where: { id: userId }, data: { plan: "FREE" } });
    }
  }

  return NextResponse.json({ received: true });
}
