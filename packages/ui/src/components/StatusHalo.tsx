import clsx from "clsx";
import type { ReactNode } from "react";
import type { TableStatus } from "@vanta/shared";

interface StatusHaloProps {
  status: TableStatus;
  children: ReactNode;
  className?: string;
}

const statusColors: Record<TableStatus, string> = {
  FREE: "rgba(143, 197, 255, 0.35)",
  OCCUPIED: "rgba(241, 192, 107, 0.4)",
  SENT_TO_KITCHEN: "rgba(199, 169, 124, 0.45)",
  READY: "rgba(125, 211, 166, 0.4)",
  BILLING: "rgba(242, 139, 130, 0.4)"
};

export function StatusHalo({ status, children, className }: StatusHaloProps): JSX.Element {
  return (
    <div
      className={clsx("vanta-halo rounded-[28px]", className)}
      style={{ boxShadow: `0 0 16px ${statusColors[status]}` }}
    >
      {children}
    </div>
  );
}
