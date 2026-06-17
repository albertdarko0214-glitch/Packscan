import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/stripe";
import BillingClient from "@/components/billing/BillingClient";

export default async function BillingPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id! },
    include: { subscription: true },
  });

  const currentPlan = user?.plan ?? "FREE";
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const scansUsed = user && new Date(user.scansResetAt) < monthStart ? 0 : (user?.scansThisMonth ?? 0);
  const scansLimit = PLANS[currentPlan].scansPerMonth === Infinity ? null : PLANS[currentPlan].scansPerMonth;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-slate-900">Billing</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your plan and payment details.</p>
      </div>
      <BillingClient
        currentPlan={currentPlan}
        scansUsed={scansUsed}
        scansLimit={scansLimit}
        hasSubscription={!!user?.subscription}
        periodEnd={user?.subscription?.currentPeriodEnd?.toISOString() ?? null}
      />
    </div>
  );
}
