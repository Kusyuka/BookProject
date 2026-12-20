import { describe, expect, jest, test } from '@jest/globals';
import {
  DEFAULT_SORT_PREFERENCES,
  SORT_PREFERENCES_KEY,
  loadSortPreferences,
  normalizeSortPreferences,
  saveSortPreferences,
} from '../src/services/preferences';

describe('sort preferences', () => {
  test('loads valid preferences and falls back safely for invalid stored values', async () => {
    const storage = { getItem: jest.fn().mockResolvedValue('{"sortBy":"year","sortDirection":"desc"}') };
    await expect(loadSortPreferences(storage)).resolves.toEqual({ sortBy: 'year', sortDirection: 'desc' });
    storage.getItem.mockResolvedValueOnce('not json');
    await expect(loadSortPreferences(storage)).resolves.toEqual(DEFAULT_SORT_PREFERENCES);
    storage.getItem.mockRejectedValueOnce(new Error('unavailable'));
    await expect(loadSortPreferences(storage)).resolves.toEqual(DEFAULT_SORT_PREFERENCES);
  });

  test('saves only supported preference values for restoration on next launch', async () => {
    const storage = {
      getItem: jest.fn().mockResolvedValue(null),
      setItem: jest.fn().mockResolvedValue(undefined),
    };
    await saveSortPreferences(storage, { sortBy: 'year', sortDirection: 'desc', extra: 'ignored' });
    expect(storage.setItem).toHaveBeenCalledWith(SORT_PREFERENCES_KEY, '{"sortBy":"year","sortDirection":"desc"}');
    storage.getItem.mockResolvedValue(storage.setItem.mock.calls[0][1]);
    await expect(loadSortPreferences(storage)).resolves.toEqual({ sortBy: 'year', sortDirection: 'desc' });
  });

  test('normalizes unsupported values to defaults', () => {
    expect(normalizeSortPreferences({ sortBy: 'unsupported', sortDirection: 'up' })).toEqual(DEFAULT_SORT_PREFERENCES);
  });
});