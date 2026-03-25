"use client";

import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FilterBarProps {
    searchPlaceholder?: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    // Quick filters placed inline next to search
    children?: ReactNode;
    // Advanced filters placed in the popover
    advancedFilters?: ReactNode;
    activeFilterCount?: number;
    onReset?: () => void;
    // Actions like toggle columns, export, etc.
    actions?: ReactNode;
}

export function FilterBar({
    searchPlaceholder = "Search...",
    searchValue,
    onSearchChange,
    children,
    advancedFilters,
    activeFilterCount = 0,
    onReset,
    actions
}: FilterBarProps) {
    const showReset = activeFilterCount > 0 || (searchValue && searchValue.length > 0);

    return (
        <div className="flex flex-col xl:flex-row gap-4 xl:items-center justify-between mb-6">
            <div className="flex flex-wrap items-center gap-3 flex-1 w-full">
                {/* Search */}
                {onSearchChange && (
                    <div className="relative w-full sm:w-[320px] group">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-brand transition-colors" />
                        <Input
                            placeholder={searchPlaceholder}
                            className="pl-9 h-10 w-full bg-background shadow-sm border-border focus-visible:ring-brand focus-visible:border-brand transition-all rounded-md"
                            value={searchValue || ""}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                )}

                {/* Quick Inline Filters (hidden on very small screens, wraps on med) */}
                <div className="hidden sm:flex items-center gap-2">
                    {children}
                </div>

                {/* Advanced Filters Popover */}
                {advancedFilters && (
                    <Popover>
                        <PopoverTrigger
                            className={cn(
                                buttonVariants({ variant: "outline" }),
                                "h-10 transition-colors bg-background shadow-sm px-4",
                                activeFilterCount > 0 && "border-brand text-brand bg-brand/5 hover:bg-brand/10 hover:text-brand"
                            )}
                        >
                            <SlidersHorizontal className="h-4 w-4 mr-2" />
                            Filters
                            {activeFilterCount > 0 && (
                                <Badge variant="secondary" className={cn(
                                    "ml-2 h-5 px-1.5 text-xs rounded-sm",
                                    activeFilterCount > 0 && "bg-brand/20 text-brand hover:bg-brand/30"
                                )}>
                                    {activeFilterCount}
                                </Badge>
                            )}
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[320px] p-4">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center border-b pb-2">
                                    <h4 className="font-semibold text-sm">Advanced Filters</h4>
                                    {activeFilterCount > 0 && onReset && (
                                        <Button variant="link" size="sm" onClick={onReset} className="h-auto p-0 text-muted-foreground hover:text-foreground">
                                            Clear All
                                        </Button>
                                    )}
                                </div>
                                {advancedFilters}
                            </div>
                        </PopoverContent>
                    </Popover>
                )}

                {showReset && onReset && (
                    <Button variant="ghost" className="h-10 px-3 text-muted-foreground hover:text-foreground" onClick={onReset}>
                        <X className="h-4 w-4 mr-2" /> Reset
                    </Button>
                )}
            </div>

            {/* Actions Area */}
            {actions && (
                <div className="flex items-center gap-2 w-full xl:w-auto xl:justify-end">
                    {actions}
                </div>
            )}
        </div>
    );
}
