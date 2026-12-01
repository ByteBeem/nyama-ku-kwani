
import Link from "next/link";
import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "outline";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
};

export default function Button({
  children,
  href,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
  className = "",
}: Props) {
  const styles =
    variant === "primary"
      ? "bg-[#E32932] hover:bg-[#B91924] text-white"
      : "border border-white/20 hover:border-[#E32932] text-white";

  const classes = `inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
