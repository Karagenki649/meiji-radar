import { useCallback, useEffect, useMemo, useState } from "react";

const DEFAULT_STORAGE_KEY = "meiji-radar:favorite-funds";

function readStoredIds(storageKey: string): string[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((value): value is string => typeof value === "string"))]
      : [];
  } catch {
    return [];
  }
}

export interface UseFundFavoritesResult {
  favoriteIds: ReadonlySet<string>;
  isFavorite: (fundId: string) => boolean;
  toggleFavorite: (fundId: string) => void;
  clearFavorites: () => void;
}

/**
 * Persists favorites in this browser and keeps multiple tabs in sync.
 */
export function useFundFavorites(storageKey = DEFAULT_STORAGE_KEY): UseFundFavoritesResult {
  const [ids, setIds] = useState<string[]>(() => readStoredIds(storageKey));

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey) setIds(readStoredIds(storageKey));
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKey]);

  const update = useCallback(
    (nextIds: string[]) => {
      const uniqueIds = [...new Set(nextIds)];
      setIds(uniqueIds);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(uniqueIds));
      } catch {
        // The UI stays usable when storage is disabled or full.
      }
    },
    [storageKey],
  );

  const toggleFavorite = useCallback(
    (fundId: string) => {
      update(ids.includes(fundId) ? ids.filter((id) => id !== fundId) : [...ids, fundId]);
    },
    [ids, update],
  );

  const favoriteIds = useMemo(() => new Set(ids), [ids]);
  const isFavorite = useCallback((fundId: string) => favoriteIds.has(fundId), [favoriteIds]);
  const clearFavorites = useCallback(() => update([]), [update]);

  return { favoriteIds, isFavorite, toggleFavorite, clearFavorites };
}
