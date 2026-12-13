import { useMemo, useState, useCallback } from "react";

export interface PaginationState {
  /** Current page (1-based) */
  page: number;
  /** Items per page */
  pageSize: number;
  /** Total number of items */
  totalItems: number;
  /** Total number of pages */
  totalPages: number;
  /** Whether there is a previous page */
  hasPrevious: boolean;
  /** Whether there is a next page */
  hasNext: boolean;
  /** Zero-based start index for slicing */
  startIndex: number;
  /** Zero-based end index (exclusive) for slicing */
  endIndex: number;
}

export interface UsePaginationOptions {
  /** Total number of items to paginate */
  totalItems: number;
  /** Number of items per page (default: 10) */
  pageSize?: number;
  /** Initial page (1-based, default: 1) */
  initialPage?: number;
}

export interface UsePaginationResult extends PaginationState {
  /** Go to a specific page (clamped to valid range) */
  setPage: (page: number) => void;
  /** Go to the next page */
  nextPage: () => void;
  /** Go to the previous page */
  previousPage: () => void;
  /** Change the page size (resets to page 1) */
  setPageSize: (size: number) => void;
  /** Slice an array for the current page */
  slice: <T>(items: readonly T[]) => T[];
}

/**
 * Client-side pagination hook.
 *
 * @example
 * const pagination = usePagination({ totalItems: items.length, pageSize: 20 });
 * const pageItems = pagination.slice(items);
 */
export function usePagination({
  totalItems,
  pageSize: initialPageSize = 10,
  initialPage = 1,
}: UsePaginationOptions): UsePaginationResult {
  const [page, setPageState] = useState(() => Math.max(1, initialPage));
  const [pageSize, setPageSizeState] = useState(() => Math.max(1, initialPageSize));

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Clamp page when totalPages or pageSize changes
  const safePage = Math.min(Math.max(1, page), totalPages);

  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const setPage = useCallback(
    (newPage: number) => {
      const clamped = Math.min(Math.max(1, Math.floor(newPage)), totalPages);
      setPageState(clamped);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setPage(safePage + 1);
  }, [safePage, setPage]);

  const previousPage = useCallback(() => {
    setPage(safePage - 1);
  }, [safePage, setPage]);

  const setPageSize = useCallback((size: number) => {
    const nextSize = Math.max(1, Math.floor(size));
    setPageSizeState(nextSize);
    setPageState(1); // reset to first page
  }, []);

  const slice = useCallback(
    <T,>(items: readonly T[]): T[] => {
      return items.slice(startIndex, endIndex) as T[];
    },
    [startIndex, endIndex]
  );

  return useMemo(
    () => ({
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
      hasPrevious: safePage > 1,
      hasNext: safePage < totalPages,
      startIndex,
      endIndex,
      setPage,
      nextPage,
      previousPage,
      setPageSize,
      slice,
    }),
    [
      safePage,
      pageSize,
      totalItems,
      totalPages,
      startIndex,
      endIndex,
      setPage,
      nextPage,
      previousPage,
      setPageSize,
      slice,
    ]
  );
}

// Usage example (React component)
/*
function ProductList({ products }: { products: Product[] }) {
  const pagination = usePagination({
    totalItems: products.length,
    pageSize: 12,
  });

  const pageProducts = pagination.slice(products);

  return (
    <div>
      <ul>
        {pageProducts.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      <button disabled={!pagination.hasPrevious} onClick={pagination.previousPage}>
        Previous
      </button>
      <span>
        Page {pagination.page} of {pagination.totalPages}
      </span>
      <button disabled={!pagination.hasNext} onClick={pagination.nextPage}>
        Next
      </button>
    </div>
  );
}
*/
