"use client"

import * as React from "react"
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { DataTablePagination } from "./data-table-pagination"
import { FilterBar } from "@/components/shared/filter-bar"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    searchPlaceholder?: string
    enableSearch?: boolean
    loading?: boolean
    toolbarActions?: (table: import("@tanstack/react-table").Table<TData>) => React.ReactNode
    advancedFilters?: React.ReactNode
    quickFilters?: React.ReactNode
    activeFilterCount?: number
    onResetFilters?: () => void
    emptyTitle?: string
    emptyDescription?: string
    noResultsTitle?: string
    noResultsDescription?: string
}

export function DataTable<TData, TValue>({
    columns,
    data,
    searchPlaceholder,
    enableSearch = true,
    loading = false,
    toolbarActions,
    advancedFilters,
    quickFilters,
    activeFilterCount = 0,
    onResetFilters,
    emptyTitle = "No records yet",
    emptyDescription = "This list is empty right now. Once records exist, they will appear here.",
    noResultsTitle = "No matching results",
    noResultsDescription = "Adjust your search or filters to find what you need."
}: DataTableProps<TData, TValue>) {
    const [rowSelection, setRowSelection] = React.useState({})
    const [columnVisibility, setColumnVisibility] =
        React.useState<VisibilityState>({})
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
        []
    )
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [globalFilter, setGlobalFilter] = React.useState("")

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnVisibility,
            rowSelection,
            columnFilters,
            globalFilter,
        },
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
    })

    const hasActiveFilters = globalFilter.length > 0 || columnFilters.length > 0 || activeFilterCount > 0
    const isNoResults = hasActiveFilters && data.length > 0 && table.getFilteredRowModel().rows.length === 0

    return (
        <div className="space-y-4">
            <FilterBar 
                searchPlaceholder={searchPlaceholder} 
                searchValue={enableSearch ? globalFilter : ""}
                onSearchChange={enableSearch ? setGlobalFilter : undefined}
                actions={toolbarActions ? toolbarActions(table) : null}
                advancedFilters={advancedFilters}
                activeFilterCount={activeFilterCount}
                onReset={onResetFilters}
            >
                {quickFilters}
            </FilterBar>
            <div className="rounded-md border border-border shadow-sm bg-card overflow-hidden">
                <Table>
                    <TableHeader className="bg-muted/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b-border">
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} colSpan={header.colSpan} className="h-10">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <TableRow key={index} className="border-b-border">
                                    {columns.map((_, colIndex) => (
                                        <TableCell key={colIndex} className="py-3">
                                            <Skeleton className="h-5 w-full max-w-[150px]" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className="transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted border-b-border"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-2.5">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-32 text-center"
                                >
                                    <div className="p-6">
                                        <EmptyState
                                            title={isNoResults ? noResultsTitle : emptyTitle}
                                            description={isNoResults ? noResultsDescription : emptyDescription}
                                        />
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <DataTablePagination table={table} />
        </div>
    )
}
