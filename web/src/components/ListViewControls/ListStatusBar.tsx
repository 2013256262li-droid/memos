import { RotateCcwIcon, XIcon } from "lucide-react";
import { useMemo } from "react";
import { SortBy, SortOrder, useMemoFilterContext } from "@/contexts/MemoFilterContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslate } from "@/utils/i18n";

interface ListStatusBarProps {
  memoCount: number;
  isLoading: boolean;
  hasNextPage?: boolean;
  className?: string;
}

const getSortByLabel = (sortBy: SortBy, t: ReturnType<typeof useTranslate>): string => {
  switch (sortBy) {
    case "display_time":
      return t("memo.display-time");
    case "created_time":
      return t("common.created-at");
    case "updated_time":
      return t("common.last-updated-at");
    default:
      return sortBy;
  }
};

const getSortOrderLabel = (sortOrder: SortOrder, t: ReturnType<typeof useTranslate>): string => {
  return sortOrder === "asc" ? t("memo.direction-asc") : t("memo.direction-desc");
};

export function ListStatusBar({ memoCount, isLoading, hasNextPage, className }: ListStatusBarProps) {
  const t = useTranslate();
  const { hasActiveFilters, clearAllFilters, sortState, resetSort } = useMemoFilterContext();

  const isDefaultSort = sortState.sortBy === "display_time" && sortState.sortOrder === "desc";
  const hasActiveSettings = hasActiveFilters || !isDefaultSort;

  const statusMessage = useMemo(() => {
    if (isLoading) {
      return t("resource.fetching-data");
    }

    if (memoCount === 0) {
      return hasActiveFilters ? t("message.no-data") : t("memo.no-memos");
    }

    if (hasNextPage) {
      return t("memo.load-more");
    }

    return null;
  }, [isLoading, memoCount, hasNextPage, hasActiveFilters, t]);

  if (!hasActiveSettings && !statusMessage) {
    return null;
  }

  return (
    <div
      className={cn(
        "w-full flex flex-row items-center justify-between gap-2 px-2 py-1.5 mb-2 text-sm text-muted-foreground bg-muted/30 rounded-lg border border-border/50",
        className,
      )}
    >
      <div className="flex flex-row items-center gap-3 flex-wrap">
        {memoCount > 0 && (
          <span className="font-medium text-foreground/80">
            {memoCount} {memoCount === 1 ? t("common.memo") : t("common.memos")}
          </span>
        )}

        {!isDefaultSort && (
          <span className="text-xs">
            · {getSortByLabel(sortState.sortBy, t)} · {getSortOrderLabel(sortState.sortOrder, t)}
          </span>
        )}

        {statusMessage && <span className="text-xs italic">{statusMessage}</span>}
      </div>

      {hasActiveSettings && (
        <div className="flex flex-row items-center gap-1">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-6 px-2 text-xs gap-1 hover:text-destructive"
            >
              <XIcon className="w-3 h-3" />
              <span className="hidden sm:inline">{t("common.clear")}</span>
            </Button>
          )}
          {!isDefaultSort && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetSort}
              className="h-6 px-2 text-xs gap-1 hover:text-destructive"
            >
              <RotateCcwIcon className="w-3 h-3" />
              <span className="hidden sm:inline">{t("common.reset")}</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
