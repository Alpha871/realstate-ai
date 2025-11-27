"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  TrendingUp,
  Map,
  DollarSign,
  Wrench,
  BarChart3,
  Shield,
} from "lucide-react";

const navItems = [
  {
    href: "/",
    label: "Price Prediction (AVM)",
    icon: TrendingUp,
    disabled: false, // ✅ Enabled
  },
  {
    href: "/rental-yield",
    label: "Rental Yield Map",
    icon: Map,
    disabled: true, // ❌ Disabled
  },
  {
    href: "/investment-roi",
    label: "Investment ROI",
    icon: DollarSign,
    disabled: true, // ❌ Disabled
  },
  {
    href: "/renovation",
    label: "Renovation Planner",
    icon: Wrench,
    disabled: false, // ✅ Enabled
  },
  {
    href: "/market-trends",
    label: "Market Trends",
    icon: BarChart3,
    disabled: true, // ❌ Disabled
  },
  {
    href: "/risk-regulation",
    label: "Risk & Regulation",
    icon: Shield,
    disabled: true, // ❌ Disabled
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-col bg-background-dark p-4 border-r border-border-dark/30">
      <div className="flex items-center gap-3 px-3 py-4">
        <div className="size-6 text-primary">
          <svg
            fill="none"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              clipRule="evenodd"
              d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z"
              fill="currentColor"
              fillRule="evenodd"
            />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-text-primary-dark">
          RealEstate PT
        </h1>
      </div>

      <nav className="mt-8 flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          // Render disabled items
          if (item.disabled) {
            return (
              <div
                key={item.href}
                className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-text-secondary-dark/40 cursor-not-allowed opacity-50"
                title="Coming soon"
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
                <span className="ml-auto text-xs text-text-secondary-dark/60">
                  Soon
                </span>
              </div>
            );
          }

          // Render active links
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-surface-dark text-text-primary-dark"
                  : "text-text-secondary-dark hover:bg-surface-dark/80"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-border-dark/30 pt-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=João" />
          <AvatarFallback>JS</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <p className="text-sm font-semibold text-text-primary-dark">
            João Silva
          </p>
          <p className="text-xs text-text-secondary-dark">Premium Investor</p>
        </div>
      </div>
    </aside>
  );
}
