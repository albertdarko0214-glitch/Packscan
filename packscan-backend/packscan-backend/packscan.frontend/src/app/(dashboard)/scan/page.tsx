import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/stripe";
import ScanClient from "@/components/scan/ScanClient";

export default async function ScanPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({ where: { id: session!.user!.id! } });
  const plan = PLANS[user?.plan ?? "FREE"];

  // Reset monthly count if new month
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const scansUsed = user && new Date(user.scansResetAt) < monthStart ? 0 : (user?.scansThisMonth ?? 0);
  const scansLimit = plan.scansPerMonth === Infinity ? null : plan.scansPerMonth;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-slate-900">New scan</h1>
        <p className="text-slate-500 text-sm mt-1">
          Upload a product image to extract structured data.
          {scansLimit && (
            <span className="ml-2 text-slate-400">
              {scansUsed} / {scansLimit} scans this month
            </span>
          )}
        </p>
      </div>
      <ScanClient scansUsed={scansUsed} scansLimit={scansLimit} planName={plan.name} />
    </div>
  );
}
