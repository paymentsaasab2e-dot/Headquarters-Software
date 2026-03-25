import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LeadFiltersState {
  industry: string;
  country: string;
  owner: string;
  leadSource: string;
  interestedModules: string[];
  dealValueMin: string;
  dealValueMax: string;
  dateStart: string;
  dateEnd: string;
}

export const defaultFilters: LeadFiltersState = {
  industry: "ALL",
  country: "ALL",
  owner: "ALL",
  leadSource: "ALL",
  interestedModules: [],
  dealValueMin: "",
  dealValueMax: "",
  dateStart: "",
  dateEnd: "",
};

interface LeadsFiltersProps {
  filters: LeadFiltersState;
  onChange: (filters: LeadFiltersState) => void;
  options: {
    industries: string[];
    countries: string[];
    owners: string[];
    sources: string[];
    modules: string[];
  };
}

export function LeadsFilters({ filters, onChange, options }: LeadsFiltersProps) {
  const updateFilter = (key: keyof LeadFiltersState, value: any) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleModule = (mod: string) => {
    const current = filters.interestedModules;
    if (current.includes(mod)) {
      updateFilter("interestedModules", current.filter((m) => m !== mod));
    } else {
      updateFilter("interestedModules", [...current, mod]);
    }
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Industry</label>
        <Select value={filters.industry} onValueChange={(v) => updateFilter("industry", v)}>
          <SelectTrigger><SelectValue placeholder="All Industries" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Industries</SelectItem>
            {options.industries.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Country</label>
        <Select value={filters.country} onValueChange={(v) => updateFilter("country", v)}>
          <SelectTrigger><SelectValue placeholder="All Countries" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Countries</SelectItem>
            {options.countries.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Owner</label>
        <Select value={filters.owner} onValueChange={(v) => updateFilter("owner", v)}>
          <SelectTrigger><SelectValue placeholder="All Owners" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Owners</SelectItem>
            {options.owners.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Lead Source</label>
        <Select value={filters.leadSource} onValueChange={(v) => updateFilter("leadSource", v)}>
          <SelectTrigger><SelectValue placeholder="All Sources" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Sources</SelectItem>
            {options.sources.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Modules</label>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full justify-start font-normal text-left h-10 px-3 bg-background"
            )}
          >
            {filters.interestedModules.length > 0 
              ? `${filters.interestedModules.length} selected` 
              : "Select Modules..."}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[280px]">
            {options.modules.map(m => (
              <DropdownMenuCheckboxItem
                key={m}
                checked={filters.interestedModules.includes(m)}
                onCheckedChange={() => toggleModule(m)}
              >
                {m}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Deal Value Range</label>
        <div className="flex items-center gap-2">
          <Input 
            type="number" 
            placeholder="Min" 
            className="h-10"
            value={filters.dealValueMin} 
            onChange={(e) => updateFilter("dealValueMin", e.target.value)} 
          />
          <span className="text-muted-foreground">-</span>
          <Input 
            type="number" 
            placeholder="Max" 
            className="h-10"
            value={filters.dealValueMax} 
            onChange={(e) => updateFilter("dealValueMax", e.target.value)} 
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Date Created</label>
        <div className="flex items-center gap-2">
          <Input 
            type="date" 
            value={filters.dateStart} 
            onChange={(e) => updateFilter("dateStart", e.target.value)} 
            className="h-10 w-full"
          />
          <span className="text-muted-foreground">-</span>
          <Input 
            type="date" 
            value={filters.dateEnd} 
            onChange={(e) => updateFilter("dateEnd", e.target.value)} 
            className="h-10 w-full"
          />
        </div>
      </div>
    </div>
  );
}
