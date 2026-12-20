/** @typedef {{ sortBy: 'title'|'year', sortDirection: 'asc'|'desc' }} SortPreferences */
/** @typedef {{ getItem: (key: string) => Promise<string|null>, setItem: (key: string, value: string) => Promise<void> }} AsyncKeyValueStorage */

/** @type {SortPreferences} */
export const DEFAULT_SORT_PREFERENCES = Object.freeze({ sortBy: 'title', sortDirection: 'asc' });
export const SORT_PREFERENCES_KEY = 'bookshelf:sort-preferences';

/** @param {unknown} value @returns {SortPreferences} */
export function normalizeSortPreferences(value) {
  /** @type {Partial<SortPreferences>} */
  let preferences = {};
  if (typeof value === 'string') {
    try {
      preferences = JSON.parse(value);
    } catch {
      preferences = {};
    }
  } else if (typeof value === 'object' && value !== null) {
    preferences = /** @type {Partial<SortPreferences>} */ (value);
  }

  return {
    sortBy: preferences?.sortBy === 'year' ? 'year' : 'title',
    sortDirection: preferences?.sortDirection === 'desc' ? 'desc' : 'asc',
  };
}

/** @param {AsyncKeyValueStorage} storage */
export async function loadSortPreferences(storage) {
  try {
    return normalizeSortPreferences(await storage.getItem(SORT_PREFERENCES_KEY));
  } catch {
    return { ...DEFAULT_SORT_PREFERENCES };
  }
}

/** @param {AsyncKeyValueStorage} storage @param {SortPreferences} preferences */
export async function saveSortPreferences(storage, preferences) {
  const normalized = normalizeSortPreferences(preferences);
  await storage.setItem(SORT_PREFERENCES_KEY, JSON.stringify(normalized));
}