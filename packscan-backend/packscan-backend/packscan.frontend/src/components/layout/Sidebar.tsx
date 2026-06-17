"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scan, History, CreditCard, Settings, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import clsx from "clsx";

const nav = [
  { href: "/scan", label: "New scan", icon: Scan },
  { href: "/history", label: "History", icon: History },
  { href: "/billing", label: "Billing", icon: CreditCard },
];

interface SidebarProps {
  user: { name?: string | null; email?: string | null; image?: string | null };
}

export default function Sidebar({ user }: SidebarProps) {
  const path = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 bg-[#0f1117] flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#1a1d27] border border-white/10 flex items-center justify-center text-[#7ee8a2] text-base leading-none">⬡</div>
          <span className="text-white font-semibold text-sm tracking-tight">PackScan AI</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors",
              path === href
                ? "bg-[#7ee8a2]/10 text-[#7ee8a2]"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 border-t border-white/5 pt-4 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
        <div className="flex items-center gap-3 px-3 py-3 mt-2">
          {user.image ? (
            <img src={user.image} alt="" className="w-7 h-7 rounded-full" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#7ee8a2]/20 flex items-center justify-center text-[#7ee8a2] text-xs font-medium">
              {user.name?.[0] ?? user.email?.[0] ?? "U"}
            </div>
          )}
          <div className="overflow-hidden">
            <p className="text-white text-xs font-medium truncate">{user.name ?? "User"}</p>
            <p className="text-slate-500 text-xs truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
