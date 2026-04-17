import { uniqBy } from "lodash-es";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

export type FilterFactor =
  | "tagSearch"
  | "visibility"
  | "contentSearch"
  | "displayTime"
  | "pinned"
  | "property.hasLink"
  | "property.hasTaskList"
  | "property.hasCode";

export interface MemoFilter {
  factor: FilterFactor;
  value: string;
}

export type SortBy = "display_time" | "create_time" | "update_time";
export type SortOrder = "asc" | "desc";

export interface SortState {
  sortBy: SortBy;
  sortOrder: SortOrder;
}

const SORT_STORAGE_KEY = "memos-sort-setting";
const DEFAULT_SORT_STATE: SortState = {
  sortBy: "display_time",
  sortOrder: "desc",
};

export const getMemoFilterKey = (filter: MemoFilter): string => `${filter.factor}:${filter.value}`;

export const parseFilterQuery = (query: string | null): MemoFilter[] => {
  if (!query) return [];
  try {
    return query.split(",").map((filterStr) => {
      const [factor, value] = filterStr.split(":");
      return {
        factor: factor as FilterFactor,
        value: decodeURIComponent(value || ""),
      };
    });
  } catch {
    return [];
  }
};

export const stringifyFilters = (filters: MemoFilter[]): string => {
  return filters.map((filter) => `${filter.factor}:${encodeURIComponent(filter.value)}`).join(",");
};

const isValidSortBy = (value: unknown): value is SortBy => {
  return value === "display_time" || value === "created_time" || value === "updated_time";
};

const isValidSortOrder = (value: unknown): value is SortOrder => {
  return value === "asc" || value === "desc";
};

const getStoredSortState = (): SortState => {
  try {
    const stored = localStorage.getItem(SORT_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      const sortBy = isValidSortBy(data.sortBy) ? data.sortBy : DEFAULT_SORT_STATE.sortBy;
      const sortOrder = isValidSortOrder(data.sortOrder) ? data.sortOrder : DEFAULT_SORT_STATE.sortOrder;
      return { sortBy, sortOrder };
    }
  } catch {
    // Ignore parse errors
  }
  return { ...DEFAULT_SORT_STATE };
};

const persistSortState = (state: SortState) => {
  try {
    localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
};

interface MemoFilterContextValue {
  filters: MemoFilter[];
  shortcut: string | undefined;
  hasActiveFilters: boolean;
  getFiltersByFactor: (factor: FilterFactor) => MemoFilter[];
  setFilters: (filters: MemoFilter[]) => void;
  addFilter: (filter: MemoFilter) => void;
  removeFilter: (predicate: (f: MemoFilter) => boolean) => void;
  removeFiltersByFactor: (factor: FilterFactor) => void;
  clearAllFilters: () => void;
  setShortcut: (shortcut?: string) => void;
  hasFilter: (filter: MemoFilter) => boolean;
  sortState: SortState;
  setSortBy: (sortBy: SortBy) => void;
  setSortOrder: (sortOrder: SortOrder) => void;
  toggleSortOrder: () => void;
  resetSort: () => void;
}

const MemoFilterContext = createContext<MemoFilterContextValue | null>(null);

export function MemoFilterProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const lastSyncedUrlRef = useRef("");
  const lastSyncedStoreRef = useRef("");

  const [filters, setFiltersState] = useState<MemoFilter[]>(() => {
    return parseFilterQuery(searchParams.get("filter"));
  });
  const [shortcut, setShortcutState] = useState<string | undefined>(undefined);
  const [sortState, setSortState] = useState<SortState>(getStoredSortState);

  useEffect(() => {
    const filterParam = searchParams.get("filter") || "";
    if (filterParam !== lastSyncedUrlRef.current) {
      lastSyncedUrlRef.current = filterParam;
      const newFilters = parseFilterQuery(filterParam);
      setFiltersState(newFilters);
      lastSyncedStoreRef.current = stringifyFilters(newFilters);
    }
  }, [searchParams]);

  useEffect(() => {
    const storeString = stringifyFilters(filters);
    if (storeString !== lastSyncedStoreRef.current && storeString !== lastSyncedUrlRef.current) {
      lastSyncedStoreRef.current = storeString;
      const newParams = new URLSearchParams(searchParams);
      if (filters.length > 0) {
        newParams.set("filter", storeString);
      } else {
        newParams.delete("filter");
      }
      setSearchParams(newParams, { replace: true });
      lastSyncedUrlRef.current = filters.length > 0 ? storeString : "";
    }
  }, [filters, searchParams, setSearchParams]);

  const getFiltersByFactor = useCallback((factor: FilterFactor) => filters.filter((f) => f.factor === factor), [filters]);

  const setFilters = useCallback((newFilters: MemoFilter[]) => {
    setFiltersState(newFilters);
  }, []);

  const addFilter = useCallback((filter: MemoFilter) => {
    setFiltersState((prev) => uniqBy([...prev, filter], getMemoFilterKey));
  }, []);

  const removeFilter = useCallback((predicate: (f: MemoFilter) => boolean) => {
    setFiltersState((prev) => prev.filter((f) => !predicate(f)));
  }, []);

  const removeFiltersByFactor = useCallback((factor: FilterFactor) => {
    setFiltersState((prev) => prev.filter((f) => f.factor !== factor));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFiltersState([]);
    setShortcutState(undefined);
  }, []);

  const setShortcut = useCallback((newShortcut?: string) => {
    setShortcutState(newShortcut);
    if (newShortcut !== undefined) {
      setFiltersState((prev) => prev.filter((f) => f.factor !== "contentSearch"));
    }
  }, []);

  const hasFilter = useCallback((filter: MemoFilter) => filters.some((f) => getMemoFilterKey(f) === getMemoFilterKey(filter)), [filters]);

  const setSortBy = useCallback((newSortBy: SortBy) => {
    setSortState((prev) => {
      const newState = { ...prev, sortBy: newSortBy };
      persistSortState(newState);
      return newState;
    });
  }, []);

  const setSortOrder = useCallback((newSortOrder: SortOrder) => {
    setSortState((prev) => {
      const newState = { ...prev, sortOrder: newSortOrder };
      persistSortState(newState);
      return newState;
    });
  }, []);

  const toggleSortOrder = useCallback(() => {
    setSortState((prev) => {
      const newSortOrder: SortOrder = prev.sortOrder === "asc" ? "desc" : "asc";
      const newState = { ...prev, sortOrder: newSortOrder };
      persistSortState(newState);
      return newState;
    });
  }, []);

  const resetSort = useCallback(() => {
    setSortState(DEFAULT_SORT_STATE);
    persistSortState(DEFAULT_SORT_STATE);
  }, []);

  const hasActiveFilters = filters.length > 0 || shortcut !== undefined;

  return (
    <MemoFilterContext.Provider
      value={{
        filters,
        shortcut,
        hasActiveFilters,
        getFiltersByFactor,
        setFilters,
        addFilter,
        removeFilter,
        removeFiltersByFactor,
        clearAllFilters,
        setShortcut,
        hasFilter,
        sortState,
        setSortBy,
        setSortOrder,
        toggleSortOrder,
        resetSort,
      }}
    >
      {children}
    </MemoFilterContext.Provider>
  );
}

export function useMemoFilterContext() {
  const context = useContext(MemoFilterContext);
  if (!context) {
    throw new Error("useMemoFilterContext must be used within MemoFilterProvider");
  }
  return context;
}

export const useMemoFilter = useMemoFilterContext;
