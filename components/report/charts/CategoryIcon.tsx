import React from "react";
import type { TransactionCategory } from "@/lib/schema";
import { getCategoryVisual } from "./category-visuals";

interface CategoryIconProps {
  category: TransactionCategory;
  size?: "sm" | "md";
  className?: string;
}

const PAPER = "#FFFFFF";

function CategoryIllustration({
  category,
  ink,
  accent,
}: {
  category: TransactionCategory;
  ink: string;
  accent: string;
}) {
  switch (category) {
    case "Tagihan & Kos":
      return (
        <>
          <path
            d="M5.5 15.2 16 6.8l10.5 8.4"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.3 14.4v8.4A2.2 2.2 0 0 0 10.5 25h11a2.2 2.2 0 0 0 2.2-2.2v-8.4"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 19.4h3.4M12.2 22.2h2.4"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M18.2 25v-4.5a1.2 1.2 0 0 1 1.2-1.2h1.4a1.2 1.2 0 0 1 1.2 1.2V25"
            fill={accent}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      );
    case "Belanja":
      return (
        <>
          <path
            d="M9.8 11.5h12.4l1.3 11.4a2 2 0 0 1-2 2.2H8.5a2 2 0 0 1-2-2.2l1.3-11.4Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.8 17.7h14.4" stroke={accent} strokeWidth="2.4" />
          <path
            d="M12.4 12.5V10.8a3.6 3.6 0 0 1 7.2 0v1.7"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M12.6 21.2h6.8"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      );
    case "Kesehatan":
      return (
        <>
          <path
            d="M16 25.2s-8.3-4.8-8.3-11A4.8 4.8 0 0 1 16 11.1a4.8 4.8 0 0 1 8.3 3.1c0 6.2-8.3 11-8.3 11Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M11.2 17.6h2.4l1.1-2.2 1.8 4.4 1.1-2.2h3.2"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.6" cy="8.2" r="2.2" fill={accent} />
        </>
      );
    case "Transportasi":
      return (
        <>
          <path
            d="M8.2 14.2A2.6 2.6 0 0 1 10.7 12h8.9a2.6 2.6 0 0 1 2.4 1.6l1.5 3.6H6.7l1.5-3Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 13.1h3.1v3.4h-4.7l1.6-3.4ZM16.7 13.1h2.9l1.9 3.4h-4.8v-3.4Z"
            fill={accent}
            stroke={ink}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect
            x="6.2"
            y="17"
            width="19.6"
            height="6"
            rx="2.4"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <circle cx="10.4" cy="23" r="2" fill={ink} />
          <circle cx="21.6" cy="23" r="2" fill={ink} />
          <circle cx="10.4" cy="23" r="0.7" fill={PAPER} />
          <circle cx="21.6" cy="23" r="0.7" fill={PAPER} />
        </>
      );
    case "Makanan & Minuman":
      return (
        <>
          <path
            d="M8.8 13.5h12.4v7.7a4.6 4.6 0 0 1-4.6 4.6h-3.2a4.6 4.6 0 0 1-4.6-4.6v-7.7Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M21.2 15.2h1.7a3.1 3.1 0 0 1 0 6.2h-1.7"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M8.8 17.8h12.4" stroke={accent} strokeWidth="2.4" />
          <path
            d="M12.4 10.8c0-1.6 1.4-1.6 1.4-3.2M16.2 10.8c0-1.6 1.4-1.6 1.4-3.2"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M10.4 27h8.6"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      );
    case "Hiburan":
      return (
        <>
          <path
            d="M6 11.2h20a2 2 0 0 1 2 2v1.6a2.6 2.6 0 0 0 0 5.2v1.6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.6a2.6 2.6 0 0 0 0-5.2v-1.6a2 2 0 0 1 2-2Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M18 12.7v12.6"
            stroke={ink}
            strokeWidth="1.4"
            strokeDasharray="1.8 2.2"
            strokeLinecap="round"
          />
          <path
            d="m10.4 14.4 4.6 3.1-4.6 3.1v-6.2Z"
            fill={accent}
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </>
      );
    case "Pendidikan":
      return (
        <>
          <path
            d="m4.8 14.2 11.2-4.7 11.2 4.7L16 18.9 4.8 14.2Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9.4 16.4v4.2c0 1.5 3 3 6.6 3s6.6-1.5 6.6-3v-4.2"
            fill={accent}
            stroke={ink}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M25.2 18.4v3.4"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      );
    case "Gaji & Bonus":
      return (
        <>
          <rect
            x="6"
            y="9.8"
            width="20"
            height="14.4"
            rx="3.2"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path d="M6 14.2h20" stroke={accent} strokeWidth="2.4" />
          <path
            d="M9.5 18h5M9.5 21h3"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M18.8 17.4h7.2v4.4h-7.2a2.2 2.2 0 0 1 0-4.4Z"
            fill={accent}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      );
    default:
      return (
        <>
          <rect
            x="6"
            y="8.8"
            width="20"
            height="6"
            rx="2"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path
            d="M8.4 14.8h15.2v8.4a2 2 0 0 1-2 2H10.4a2 2 0 0 1-2-2v-8.4Z"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12.4 11.8h7.2"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12.8 18.4h6.4"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
  }
}

export function CategoryIcon({
  category,
  size = "md",
  className = "",
}: CategoryIconProps) {
  const visual = getCategoryVisual(category);
  const tileClass =
    size === "sm"
      ? "h-6 w-6 rounded-[8px]"
      : "h-9 w-9 rounded-[12px]";

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center ${tileClass} ${className}`}
      style={{ backgroundColor: visual.iconBg }}
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
        <CategoryIllustration
          category={category}
          ink={visual.iconInk}
          accent={visual.iconAccent}
        />
      </svg>
    </span>
  );
}
