import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { createBook, deleteBook, getBooks, updateBook } from '../services/books';
import {
  DEFAULT_SORT_PREFERENCES,
  loadSortPreferences,
  normalizeSortPreferences,
  saveSortPreferences,
} from '../services/preferences';

/** @typedef {import('../data/books').Book} Book */
/** @typedef {{ sortBy: 'title'|'year', sortDirection: 'asc'|'desc' }} SortPreferences */
/** @typedef {{ books: Book[], loading: boolean, error: string, clearError: () => void, refreshBooks: () => Promise<void>, addBook: (book: Omit<Book, 'id'>) => Promise<number>, editBook: (id: number|string, book: Omit<Book, 'id'>) => Promise<boolean>, removeBook: (id: number|string) => Promise<boolean>, sortPreferences: SortPreferences, updateSortPreferences: (preferences: SortPreferences) => Promise<void> }} BooksContextValue */

/** @type {import('react').Context<BooksContextValue|null>} */
const BooksContext = createContext(/** @type {BooksContextValue|null} */ (null));

/** @param {{ children: import('react').ReactNode }} props */
export function BooksProvider({ children }) {
  const db = useSQLiteContext();
  const [books, setBooks] = useState(/** @type {Book[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortPreferences, setSortPreferences] = useState(/** @type {SortPreferences} */ ({ ...DEFAULT_SORT_PREFERENCES }));

  useEffect(() => {
    let active = true;
    async function load() {
      const [booksResult, preferencesResult] = await Promise.allSettled([
        getBooks(db),
        loadSortPreferences(AsyncStorage),
      ]);
      if (!active) return;
      if (booksResult.status === 'fulfilled') {
        setBooks(booksResult.value);
      } else {
        setError('Не вдалося завантажити книги. Спробуйте ще раз.');
      }
      if (preferencesResult.status === 'fulfilled') setSortPreferences(preferencesResult.value);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [db]);

  const refreshBooks = useCallback(async () => {
    setError('');
    try {
      setBooks(await getBooks(db));
    } catch (loadError) {
      setError('Не вдалося завантажити книги. Спробуйте ще раз.');
      throw loadError;
    }
  }, [db]);

  const runBookMutation = useCallback(
    /** @type {<T>(operation: (database: import('expo-sqlite').SQLiteDatabase) => Promise<T>) => Promise<T>} */
    (async (operation) => {
      setError('');
      try {
        const result = await operation(db);
        setBooks(await getBooks(db));
        return result;
      } catch (mutationError) {
        setError('Не вдалося зберегти зміни. Перевірте дані та спробуйте ще раз.');
        throw mutationError;
      }
    }),
    [db],
  );

  const addBook = useCallback(
    /** @type {BooksContextValue['addBook']} */
    ((book) => runBookMutation((database) => createBook(database, book))),
    [runBookMutation],
  );
  const editBook = useCallback(
    /** @type {BooksContextValue['editBook']} */
    ((id, book) => runBookMutation((database) => updateBook(database, id, book))),
    [runBookMutation],
  );
  const removeBook = useCallback(
    /** @type {BooksContextValue['removeBook']} */
    ((id) => runBookMutation((database) => deleteBook(database, id))),
    [runBookMutation],
  );

  const updateSortPreferences = useCallback(
    /** @type {BooksContextValue['updateSortPreferences']} */
    (async (preferences) => {
      const normalized = normalizeSortPreferences(preferences);
      setSortPreferences(normalized);
      try {
        await saveSortPreferences(AsyncStorage, normalized);
        setError('');
      } catch (saveError) {
        setError('Не вдалося зберегти налаштування сортування.');
        throw saveError;
      }
    }),
    [],
  );

  const value = useMemo(() => ({
    books,
    loading,
    error,
    clearError: () => setError(''),
    refreshBooks,
    addBook,
    editBook,
    removeBook,
    sortPreferences,
    updateSortPreferences,
  }), [books, loading, error, refreshBooks, addBook, editBook, removeBook, sortPreferences, updateSortPreferences]);

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks() {
  const context = useContext(BooksContext);
  if (!context) throw new Error('useBooks must be used within a BooksProvider');
  return context;
}