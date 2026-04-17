import { BirdIcon, FilterXIcon, PlusIcon } from "lucide-react";
import { useMemoFilterContext } from "@/contexts/MemoFilterContext";
import { Button } from "@/components/ui/button";
import { useTranslate } from "@/utils/i18n";

interface ListEmptyStateProps {
  showCreateButton?: boolean;
  onCreateClick?: () => void;
}

export function ListEmptyState({ showCreateButton = false, onCreateClick }: ListEmptyStateProps) {
  const t = useTranslate();
  const { hasActiveFilters, clearAllFilters } = useMemoFilterContext();

  if (hasActiveFilters) {
    return (
      <div className="w-full mt-12 mb-8 flex flex-col justify-center items-center">
        <div className="relative">
          <FilterXIcon className="w-24 h-24 text-muted-foreground/50" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-foreground">{t("message.no-data")}</h3>
        <p className="mt-1 text-sm text-muted-foreground max-w-xs text-center">
          {t("memo.filters.no-results") || "No memos match your current filters."}
        </p>
        <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={clearAllFilters}>
          <FilterXIcon className="w-4 h-4" />
          {t("common.clear")} {t("common.filter")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full mt-12 mb-8 flex flex-col justify-center items-center">
      <div className="relative">
        <BirdIcon strokeWidth={0.5} absoluteStrokeWidth={true} className="w-24 h-auto text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-foreground">{t("memo.no-memos")}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {showCreateButton ? (t("memo.start-writing") || "Start writing your first memo!") : t("message.no-data")}
      </p>
      {showCreateButton && onCreateClick && (
        <Button variant="default" size="sm" className="mt-4 gap-2" onClick={onCreateClick}>
          <PlusIcon className="w-4 h-4" />
          {t("common.create")} {t("common.memo")}
        </Button>
      )}
    </div>
  );
}
