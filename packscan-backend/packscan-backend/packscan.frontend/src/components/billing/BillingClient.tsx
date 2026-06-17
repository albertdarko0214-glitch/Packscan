"use client";

import { useState } from "react";
import { Check, Zap, ExternalLink } from "lucide-react";
import clsx from "clsx";
import { PLANS, type PlanKey } from "@/lib/stripe";
import { format } from "date-fns";

interface Props {
  currentPlan: PlanKey;
  scansUsed: number;
  scansLimit: number | null;
  hasSubscription: boolean;
  periodEnd: string | null;
}

export default function BillingClient({ currentPlan, scansUsed, scansLimit, hasSubscription, periodEnd }: Props) {
  const [loading, setLoading] = useState<string | null>(null);

  async function upgrade(plan: PlanKey) {
    setLoading(plan);
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(null);
  }

  async function manageSubscription() {
    setLoading("portal");
    const res = await fetch("/api/billing/portal", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(null);
  }

  const planKeys: PlanKey[] = ["FREE", "STARTER", "PRO", "ENTERPRISE"];

  return (
    <div className="space-y-8">
      {/* Current usage */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-slate-800">Current plan</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {PLANS[currentPlan].name}
              {periodEnd && ` · renews ${format(new Date(periodEnd), "MMM d, yyyy")}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#0f1117] text-[#7ee8a2]">
              {PLANS[currentPlan].name}
            </span>
            {hasSubscription && (
              <button
                onClick={manageSubscription}
                disabled={loading === "portal"}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                Manage
              </button>
            )}
          </div>
        </div>
        {/* Usage bar */}
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Scans this month</span>
            <span>{scansUsed} {scansLimit ? `/ ${scansLimit.toLocaleString()}` : "(unlimited)"}</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7ee8a2] rounded-full transition-all"
              style={{ width: scansLimit ? `${Math.min(100, (scansUsed / scansLimit) * 100)}%` : "100%" }}
            />
          </div>
        </div>
      </div>

      {/* Plan grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {planKeys.map((key) => {
          const plan = PLANS[key];
          const isCurrent = key === currentPlan;
          const isPro = key === "PRO";

          return (
            <div
              key={key}
              className={clsx(
                "bg-white rounded-xl border p-5 flex flex-col",
                isPro ? "border-[#0f1117]" : "border-slate-200"
              )}
            >
              {isPro && (
                <span className="inline-block text-xs font-medium bg-[#0f1117] text-[#7ee8a2] px-2 py-0.5 rounded-full mb-3 self-start">
                  Most popular
                </span>
              )}
              <p className="text-sm font-semibold text-slate-900">{plan.name}</p>
              <p className="mt-1 mb-4">
                {plan.price === null ? (
                  <span className="text-lg font-semibold text-slate-900">Custom</span>
                ) : plan.price === 0 ? (
                  <span className="text-lg font-semibold text-slate-900">Free</span>
                ) : (
                  <>
                    <span className="text-lg font-semibold text-slate-900">${plan.price}</span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </>
                )}
              </p>
              <ul className="space-y-2 flex-1 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                    <Check className="w-3.5 h-3.5 text-[#7ee8a2] flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className="text-center text-xs text-slate-400 py-2 border border-slate-100 rounded-lg">
                  Current plan
                </div>
              ) : key === "ENTERPRISE" ? (
                <a
                  href="mailto:sales@packscan.ai"
                  className="text-center text-sm font-medium px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Contact sales
                </a>
              ) : (
                <button
                  onClick={() => upgrade(key)}
                  disabled={!!loading}
                  className={clsx(
                    "text-sm font-medium px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2",
                    isPro
                      ? "bg-[#0f1117] text-[#7ee8a2] hover:opacity-90"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {loading === key ? (
                    <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      Upgrade
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
