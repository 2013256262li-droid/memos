import { BookmarkIcon, CheckCircleIcon, CodeIcon, FilterIcon, LinkIcon, RotateCcwIcon } from "lucide-react";
import { useCallback, useMemo } from "react";
import { FilterFactor, MemoFilter, useMemoFilterContext } from "@/contexts/MemoFilterContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Translations, useTranslate } from "@/utils/i18n";

interface PropertyFilterOption {
  factor: FilterFactor;
  icon: typeof LinkIcon;
  labelKey: Translations;
}

const PROPERTY_FILTERS: PropertyFilterOption[] = [
  { factor: "property.hasLink", icon: LinkIcon, labelKey: "memo.filters.has-link" },
  { factor: "property.hasTaskList", icon: CheckCircleIcon, labelKey: "memo.filters.has-task-list" },
  { factor: "property.hasCode", icon: CodeIcon, labelKey: "memo.filters.has-code" },
];

interface FilterPanelProps {
  className?: string;
}

export function FilterPanel({ className }: FilterPanelProps) {
  const t = useTranslate();
  const { filters, hasFilter, addFilter, removeFilter, clearAllFilters, hasActiveFilters } = useMemoFilterContext();

  const propertyFilterStates = useMemo(() => {
    return PROPERTY_FILTERS.map((option) => ({
      ...option,
      isActive: hasFilter({ factor: option.factor, value: "" }),
    }));
  }, [hasFilter]);

  const hasPinnedFilter = hasFilter({ factor: "pinned", value: "" });

  const togglePropertyFilter = useCallback(
    (factor: FilterFactor) => {
      const filter: MemoFilter = { factor, value: "" };
      if (hasFilter(filter)) {
        removeFilter((f) => f.factor === factor);
      } else {
        addFilter(filter);
      }
    },
    [hasFilter, addFilter, removeFilter],
  );

  const togglePinnedFilter = useCallback(() => {
    const filter: MemoFilter = { factor: "pinned", value: "" };
    if (hasFilter(filter)) {
      removeFilter((f) => f.factor === "pinned");
    } else {
      addFilter(filter);
    }
  }, [hasFilter, addFilter, removeFilter]);

  const activeFilterCount = filters.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1.5",
            hasActiveFilters && "text-primary bg-primary/10",
            className,
          )}
        >
          <FilterIcon className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{t("common.filter")}</span>
          {activeFilterCount > 0 && (
            <span className="ml-0.5 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" alignOffset={-8} sideOffset={8} className="w-56">
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t("memo.filters.label")}
        </div>

        <DropdownMenuItem onClick={togglePinnedFilter} className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2">
            <BookmarkIcon className="w-4 h-4" />
            <span>{t("common.pinned")}</span>
          </div>
          {hasPinnedFilter && <CheckCircleIcon className="w-4 h-4 text-primary" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t("common.properties")}
        </div>

        {propertyFilterStates.map((option) => {
          const Icon = option.icon;
          return (
            <DropdownMenuItem
              key={option.factor}
              onClick={() => togglePropertyFilter(option.factor)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                <span>{t(option.labelKey)}</span>
              </div>
              {option.isActive && <CheckCircleIcon className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          );
        })}

        {hasActiveFilters && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={clearAllFilters} className="text-destructive focus:text-destructive cursor-pointer">
              <RotateCcwIcon className="w-4 h-4 mr-2" />
              <span>{t("common.reset")}</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
