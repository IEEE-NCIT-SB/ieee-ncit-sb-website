"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  align?: "left" | "right" | "center";
  width?: string;
  render?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  caption?: ReactNode;
  striped?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
}

const alignMap = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

/** Token-driven data table. Used across public + admin surfaces. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  striped,
  loading,
  empty = "No records found.",
  onRowClick,
  className,
}: DataTableProps<T>) {
  const content = loading ? (
    <tr>
      <td colSpan={columns.length} className="px-[var(--table-pad-x)] py-8 text-center text-site-muted">
        Loading…
      </td>
    </tr>
  ) : rows.length === 0 ? (
    <tr>
      <td colSpan={columns.length} className="px-[var(--table-pad-x)] py-8 text-center text-site-muted">
        {empty}
      </td>
    </tr>
  ) : (
    rows.map((row, i) => (
      <tr
        key={rowKey(row, i)}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        className={cn(
          "border-t border-site-line transition-colors",
          striped && i % 2 === 1 && "bg-site-tint/40",
          onRowClick && "cursor-pointer hover:bg-site-tint",
        )}
      >
        {columns.map((col) => (
          <td key={col.key} style={{ width: col.width }} className={cn("px-[var(--table-pad-x)] py-[var(--table-pad-y)] text-base text-site-ink", alignMap[col.align ?? "left"])}>
            {col.render ? col.render(row) : (row as Record<string, ReactNode>)[col.key]}
          </td>
        ))}
      </tr>
    ))
  );

  return (
    <div className={cn("overflow-x-auto rounded-[var(--radius-lg)] border border-site-line bg-white", className)}>
      <table className="w-full border-collapse">
        {caption ? (
          <caption className="px-4 pt-3 text-left text-sm text-site-muted">{caption}</caption>
        ) : null}
        <thead>
          <tr className="bg-site-tint/60">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={{ width: col.width }}
                className={cn("px-[var(--table-pad-x)] py-3 text-[var(--table-label-size)] font-semibold uppercase tracking-wide text-site-muted", alignMap[col.align ?? "left"])}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{content}</tbody>
      </table>
    </div>
  );
}
