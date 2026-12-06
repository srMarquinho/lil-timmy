import type { ReactNode } from "react";

export interface IconProps {
  size?: number;
  className?: string;
}

interface IconBaseProps extends IconProps {
  children: ReactNode;
}

// Shared monochrome stroke icon wrapper — inherits text color cleanly.
export function IconBase({ size = 15, className = "ui-icon", children }: IconBaseProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
