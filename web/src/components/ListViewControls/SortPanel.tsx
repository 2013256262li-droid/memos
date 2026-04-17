import { ArrowDownIcon, ArrowUpIcon, CheckCircleIcon, RotateCcwIcon, SortAscIcon, SortDescIcon } from "lucide-react";
import { SortBy, useMemoFilterContext } from "@/contexts/MemoFilterContext";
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

interface SortOption {
  sortBy: SortBy;
  labelKey: Translations;
}

const SORT_OPTIONS: SortOption[] = [
  { sortBy: "display_time", labelKey: "memo.display-time" },
  { sortBy: "create_time", labelKey: "common.created-at" },
  { sortBy: "update_time", labelKey: "common.last-updated-at" },
];

interface SortPanelProps {
  className?: string;
}

export function SortPanel({ className }: SortPanelProps) {
  const t = useTranslate();
  const { sortState, setSortBy, toggleSortOrder, resetSort } = useMemoFilterContext();

  const isDefaultSort = sortState.sortBy === "display_time" && sortState.sortOrder === "desc";
  const SortIcon = sortState.sortOrder === "asc" ? ArrowUpIcon : ArrowDownIcon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1.5",
            !isDefaultSort && "text-primary bg-primary/10",
            className,
          )}
        >
          {sortState.sortOrder === "asc" ? (
            <SortAscIcon className="w-4 h-4 shrink-0" />
          ) : (
            <SortDescIcon className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden sm:inline">{t("memo.order-by")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" alignOffset={-8} sideOffset={8} className="w-56">
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t("memo.order-by")}
        </div>

        {SORT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.sortBy}
            onClick={() => setSortBy(option.sortBy)}
            className="flex items-center justify-between cursor-pointer"
          >
            <span>{t(option.labelKey)}</span>
            {sortState.sortBy === option.sortBy && <CheckCircleIcon className="w-4 h-4 text-primary" />}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t("memo.direction")}
        </div>

        <DropdownMenuItem onClick={toggleSortOrder} className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2">
            <SortIcon className="w-4 h-4" />
            <span>{sortState.sortOrder === "asc" ? t("memo.direction-asc") : t("memo.direction-desc")}</span>
          </div>
        </DropdownMenuItem>

        {!isDefaultSort && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={resetSort} className="text-destructive focus:text-destructive cursor-pointer">
              <RotateCcwIcon className="w-4 h-4 mr-2" />
              <span>{t("common.reset")}</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
