import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter } from "lucide-react";

interface FilterBarProps {
    placeholder?: string;
    onSearch?: (term: string) => void;
    showFilterBtn?: boolean;
}

export function FilterBar({ placeholder = "Search...", onSearch, showFilterBtn = true }: FilterBarProps) {
    return (
        <div className="flex items-center gap-2 mb-6">
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder={placeholder}
                    className="pl-8 bg-background"
                    onChange={(e) => onSearch?.(e.target.value)}
                />
            </div>
            {showFilterBtn && (
                <Button variant="outline" size="icon" className="shrink-0">
                    <Filter className="h-4 w-4" />
                    <span className="sr-only">Filter</span>
                </Button>
            )}
        </div>
    );
}
