import React from "react";
import type { PaymentMethod } from "@/lib/schema";
import { getPaymentVisual } from "./payment-visuals";

const PAPER = "#FFFFFF";

interface PaymentMethodIconProps {
  method: PaymentMethod;
  className?: string;
}

function PaymentIllustration({
  method,
  ink,
  accent,
}: {
  method: PaymentMethod;
  ink: string;
  accent: string;
}) {
  switch (method) {
    case "QRIS":
      return (
        <>
          <rect
            x="6"
            y="6"
            width="8.2"
            height="8.2"
            rx="1.9"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <rect
            x="8.4"
            y="8.4"
            width="3.4"
            height="3.4"
            rx="0.8"
            fill={ink}
          />
          <rect
            x="17.8"
            y="6"
            width="8.2"
            height="8.2"
            rx="1.9"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <rect
            x="20.2"
            y="8.4"
            width="3.4"
            height="3.4"
            rx="0.8"
            fill={ink}
          />
          <rect
            x="6"
            y="17.8"
            width="8.2"
            height="8.2"
            rx="1.9"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <rect
            x="8.4"
            y="20.2"
            width="3.4"
            height="3.4"
            rx="0.8"
            fill={accent}
            stroke={ink}
            strokeWidth="1.1"
          />
          <rect
            x="17.8"
            y="17.8"
            width="3.2"
            height="3.2"
            rx="0.9"
            fill={ink}
          />
          <rect
            x="22.7"
            y="17.8"
            width="3.2"
            height="3.2"
            rx="0.9"
            fill={accent}
            stroke={ink}
            strokeWidth="1.1"
          />
          <rect
            x="17.8"
            y="22.7"
            width="3.2"
            height="3.2"
            rx="0.9"
            fill={accent}
            stroke={ink}
            strokeWidth="1.1"
          />
          <rect
            x="22.7"
            y="22.7"
            width="3.2"
            height="3.2"
            rx="0.9"
            fill={ink}
          />
        </>
      );
    case "E-Wallet":
      return (
        <>
          <rect
            x="6.4"
            y="10.6"
            width="18.4"
            height="14"
            rx="3.2"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path
            d="M11.4 10.6V9.2A2.2 2.2 0 0 1 13.6 7h4.8a2.2 2.2 0 0 1 2.2 2.2v1.4"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M24.8 15.4h-4a2.2 2.2 0 0 0 0 4.4h4"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle
            cx="20.8"
            cy="17.6"
            r="1.05"
            fill={accent}
            stroke={ink}
            strokeWidth="1.1"
          />
          <path
            d="M9.6 14.5h4"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      );
    case "Transfer":
      return (
        <>
          <path
            d="M6.8 12.2h18.4"
            stroke={ink}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="m21.2 8.2 4 4-4 4"
            stroke={ink}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.2 19.8H6.8"
            stroke={ink}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="m10.8 15.8-4 4 4 4"
            stroke={ink}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="16"
            cy="16"
            r="2.2"
            fill={accent}
            stroke={ink}
            strokeWidth="1.4"
          />
        </>
      );
    case "Debit":
      return (
        <>
          <rect
            x="5"
            y="9"
            width="22"
            height="14"
            rx="3.2"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path d="M5.2 13h21.6" stroke={ink} strokeWidth="2.2" />
          <path
            d="M8.5 17h4.8"
            stroke={ink}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M8.5 19.7h2.8"
            stroke={accent}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle
            cx="21.5"
            cy="18.7"
            r="1.9"
            fill={accent}
            stroke={ink}
            strokeWidth="1.2"
          />
          <circle
            cx="23.7"
            cy="18.7"
            r="1.9"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.2"
          />
        </>
      );
    case "Tunai":
      return (
        <>
          <rect
            x="4.6"
            y="9.6"
            width="18.8"
            height="12.2"
            rx="2.6"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <circle
            cx="14"
            cy="15.7"
            r="3"
            fill={accent}
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M14 14.1v3.2"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M7.4 12.8v.1M7.4 18.6v.1M20.6 12.8v.1M20.6 18.6v.1"
            stroke={ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx="24"
            cy="20.8"
            r="4.1"
            fill={accent}
            stroke={ink}
            strokeWidth="1.7"
          />
          <path
            d="M24 18.9v3.8M22.7 20.1h2.6"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      );
    case "Kartu Kredit":
      return (
        <>
          <rect
            x="5"
            y="8.4"
            width="22"
            height="15.2"
            rx="3.2"
            fill={PAPER}
            stroke={ink}
            strokeWidth="1.8"
          />
          <path d="M5.2 12.4h21.6" stroke={ink} strokeWidth="1.8" />
          <rect
            x="8.2"
            y="14.8"
            width="5.2"
            height="3.9"
            rx="1.2"
            fill={accent}
            stroke={ink}
            strokeWidth="1.4"
          />
          <path
            d="M8.4 16.75h4.8M10.8 15.2v3.1"
            stroke={ink}
            strokeWidth="0.9"
          />
          <path
            d="M16.6 18.7h7"
            stroke={ink}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M16.6 21.1h4.4"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      );
    default:
      return null;
  }
}

export function PaymentMethodIcon({
  method,
  className = "",
}: PaymentMethodIconProps) {
  if (method === "Tidak diketahui") {
    return (
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-dashed border-line-strong bg-transparent text-muted ${className}`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
          <path
            d="M12.7 12.7a3.4 3.4 0 1 1 5.5 2.7c-1.2.9-2.2 1.6-2.2 3.1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="22.2" r="1.05" fill="currentColor" />
        </svg>
      </span>
    );
  }

  const visual = getPaymentVisual(method);
  return (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] ${className}`}
      style={{ backgroundColor: visual.iconBg }}
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
        <PaymentIllustration
          method={method}
          ink={visual.iconInk}
          accent={visual.iconAccent}
        />
      </svg>
    </span>
  );
}
