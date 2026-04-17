import { timestampDate } from "@bufbuild/protobuf/wkt";
import dayjs from "dayjs";
import { useMemo } from "react";
import { SortBy, useMemoFilterContext } from "@/contexts/MemoFilterContext";
import { useView } from "@/contexts/ViewContext";
import { State } from "@/types/proto/api/v1/common_pb";
import { Memo } from "@/types/proto/api/v1/memo_service_pb";

export interface UseMemoSortingOptions {
  pinnedFirst?: boolean;
  state?: State;
}

export interface UseMemoSortingResult {
  listSort: (memos: Memo[]) => Memo[];
  orderBy: string;
}

const getSortField = (sortBy: SortBy): string => {
  switch (sortBy) {
    case "created_time":
      return "created_ts";
    case "updated_time":
      return "updated_ts";
    case "display_time":
    default:
      return "display_time";
  }
};

const getMemoTime = (memo: Memo, sortBy: SortBy): Date | undefined => {
  switch (sortBy) {
    case "created_time":
      return memo.createTime ? timestampDate(memo.createTime) : undefined;
    case "updated_time":
      return memo.updateTime ? timestampDate(memo.updateTime) : undefined;
    case "display_time":
    default:
      return memo.displayTime ? timestampDate(memo.displayTime) : undefined;
  }
};

export const useMemoSorting = (options: UseMemoSortingOptions = {}): UseMemoSortingResult => {
  const { pinnedFirst = false, state = State.NORMAL } = options;
  const { sortState } = useMemoFilterContext();

  const sortOrder = sortState.sortOrder === "asc" ? "asc" : "desc";
  const isAscending = sortOrder === "asc";

  const orderBy = useMemo(() => {
    const sortField = getSortField(sortState.sortBy);
    const timeOrder = `${sortField} ${sortOrder}`;
    return pinnedFirst ? `pinned desc, ${timeOrder}` : timeOrder;
  }, [pinnedFirst, sortState.sortBy, sortOrder]);

  const listSort = useMemo(() => {
    return (memos: Memo[]): Memo[] => {
      return memos
        .filter((memo) => memo.state === state)
        .sort((a, b) => {
          if (pinnedFirst && a.pinned !== b.pinned) {
            return b.pinned ? 1 : -1;
          }

          const aTime = getMemoTime(a, sortState.sortBy);
          const bTime = getMemoTime(b, sortState.sortBy);
          return isAscending ? dayjs(aTime).unix() - dayjs(bTime).unix() : dayjs(bTime).unix() - dayjs(aTime).unix();
        });
    };
  }, [pinnedFirst, state, sortState.sortBy, isAscending]);

  return { listSort, orderBy };
};
