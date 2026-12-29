"use client";

import React from "react";
import { BarChart3 } from "lucide-react";

interface ChartEmptyStateProps {
  title: string;
  hint?: string;
  className?: string;
}

export function ChartEmptyState({
  title,
  hint,
  className = "",
}: ChartEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-4 py-6 text-center ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-muted"
      >
        <BarChart3 className="h-4 w-4" />
      </span>
      <p className="mt-2 text-label font-medium text-ink">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-caption text-muted">{hint}</p>}
    </div>
  );
}
