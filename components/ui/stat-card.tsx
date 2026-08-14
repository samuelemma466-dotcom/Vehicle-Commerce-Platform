import React from "react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  description?: string;
  icon?: React.ReactNode | React.ElementType;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtext,
  description,
  icon,
  trend,
  change,
  changeType,
  className,
}: StatCardProps) {
  const isComponentIcon = typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon && !("props" in icon));
  const IconComponent = typeof icon === "function" ? (icon as React.ElementType) : null;

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-slate-300",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-700 border border-slate-100">
            {IconComponent ? <IconComponent className="w-5 h-5" /> : (icon as React.ReactNode)}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "text-xs font-semibold",
              trend.isPositive ? "text-emerald-600" : "text-rose-600"
            )}
          >
            {trend.isPositive ? "+" : ""}
            {trend.value}
          </span>
        )}
        {change && (
          <span
            className={cn(
              "text-xs font-semibold",
              changeType === "positive"
                ? "text-emerald-600"
                : changeType === "negative"
                ? "text-rose-600"
                : "text-slate-500"
            )}
          >
            {change}
          </span>
        )}
      </div>

      {(description || subtext) && (
        <p className="mt-1 text-xs text-slate-500">{description || subtext}</p>
      )}
    </div>
  );
}
