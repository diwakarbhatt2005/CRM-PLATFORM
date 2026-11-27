"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { DealCardDTO } from "@/server/deal-dto";
import { STAGE_LABELS } from "@/lib/constants";
import { cn, formatCurrency, formatDateShort, isOverdue } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Table, TableScroll, TableShell, Td, Th, Tr } from "@/components/ui/table";

const columnHelper = createColumnHelper<DealCardDTO>();

export function DealsTable({ deals }: { deals: DealCardDTO[] }) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "nextStepDate", desc: false }]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: "Deal",
        cell: (info) => (
          <div className="min-w-[180px]">
            <p className="font-medium text-ink">{info.row.original.name}</p>
            <p className="text-[12px] text-muted-foreground">{info.row.original.product}</p>
          </div>
        ),
      }),
      columnHelper.accessor("accountName", {
        header: "Account",
        cell: (info) => (
          <Link href={`/accounts/${info.row.original.accountId}`} className="text-foreground hover:underline">
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor("stage", {
        header: "Stage",
        cell: (info) => {
          const stage = info.getValue();
          return (
            <Chip
              size="sm"
              tone={stage === "WON" ? "success" : stage === "LOST" ? "danger" : "outline"}
            >
              {STAGE_LABELS[stage]}
            </Chip>
          );
        },
      }),
      columnHelper.accessor("value", {
        header: "Value",
        cell: (info) => <span className="nums font-mono text-[12.5px]">{formatCurrency(info.getValue(), "USD", true)}</span>,
      }),
      columnHelper.accessor("nextStepDate", {
        header: "Next step",
        cell: (info) => (
          <div>
            <p className="max-w-[220px] truncate text-[13px] text-foreground">{info.row.original.nextStep}</p>
            <p className={cn("text-[11.5px]", isOverdue(info.getValue()) ? "text-warning" : "text-muted-foreground")}>
              {formatDateShort(info.getValue())}
            </p>
          </div>
        ),
      }),
      columnHelper.accessor("ownerName", {
        header: "Owner",
        cell: (info) => (
          <span className="inline-flex items-center gap-2">
            <Avatar name={info.getValue()} size="xs" />
            <span className="text-[12.5px]">{info.getValue()}</span>
          </span>
        ),
      }),
      columnHelper.accessor("daysInStage", {
        header: "In stage",
        cell: (info) => (
          <span
            className={cn(
              "nums text-[12.5px]",
              info.getValue() >= 21 ? "text-danger" : info.getValue() >= 14 ? "text-warning" : "text-muted-foreground",
            )}
          >
            {info.getValue()}d
          </span>
        ),
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: deals,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (deals.length === 0) {
    return (
      <div className="px-5 pb-8 sm:px-8 lg:px-10">
        <div className="rounded-[16px] border border-dashed border-border-strong px-6 py-14 text-center text-[13px] text-muted-foreground">
          No deals match these filters.
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 sm:px-8 lg:px-10">
      <TableShell>
        <TableScroll className="max-h-[calc(100dvh-220px)]">
          <Table>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <Th key={header.id}>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 uppercase tracking-[0.06em] hover:text-foreground"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === "asc" ? (
                          <ArrowUp className="size-3" />
                        ) : header.column.getIsSorted() === "desc" ? (
                          <ArrowDown className="size-3" />
                        ) : (
                          <ChevronsUpDown className="size-3 opacity-50" />
                        )}
                      </button>
                    </Th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <Tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <Td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</Td>
                  ))}
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      </TableShell>
    </div>
  );
}
