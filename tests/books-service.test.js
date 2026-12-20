import { describe, expect, jest, test } from '@jest/globals';
import { BOOKS } from '../src/data/books';
import { createBook, deleteBook, getBooks, initializeBooksDatabase, updateBook } from '../src/services/books';

describe('SQLite book service', () => {
  test('creates the schema and seeds initial records only once', async () => {
    let seeded = false;
    const runCalls = [];
    const db = {
      execAsync: jest.fn().mockResolvedValue(undefined),
      getFirstAsync: jest.fn(async () => (seeded ? { value: 'true' } : null)),
      runAsync: jest.fn(async (sql, ...params) => {
        runCalls.push({ sql, params });
        if (sql.includes('INSERT OR IGNORE INTO app_meta')) seeded = true;
        return { changes: 1 };
      }),
    };

    await initializeBooksDatabase(db);
    await initializeBooksDatabase(db);

    expect(db.execAsync).toHaveBeenCalledWith(expect.stringContaining('CREATE TABLE IF NOT EXISTS books'));
    expect(runCalls.filter(({ sql }) => sql.includes('INSERT OR IGNORE INTO books'))).toHaveLength(BOOKS.length);
    expect(runCalls.at(-1).sql).toContain('app_meta');
  });

  test('reads books and performs parameterized create, update, and delete operations', async () => {
    const book = { title: 'Книга', author: 'Автор', genre: 'Роман', year: 2024, pages: 150, description: 'Опис', coverColor: '#123456' };
    const db = {
      getAllAsync: jest.fn().mockResolvedValue([{ id: 8, ...book }]),
      runAsync: jest.fn()
        .mockResolvedValueOnce({ lastInsertRowId: 8, changes: 1 })
        .mockResolvedValueOnce({ changes: 1 })
        .mockResolvedValueOnce({ changes: 1 }),
    };

    await expect(getBooks(db)).resolves.toEqual([{ id: 8, ...book }]);
    await expect(createBook(db, book)).resolves.toBe(8);
    await expect(updateBook(db, '8', book)).resolves.toBe(true);
    await expect(deleteBook(db, '8')).resolves.toBe(true);

    expect(db.runAsync).toHaveBeenNthCalledWith(1, expect.stringContaining('INSERT INTO books'), ...Object.values(book));
    expect(db.runAsync).toHaveBeenNthCalledWith(2, expect.stringContaining('UPDATE books'), ...Object.values(book), 8);
    expect(db.runAsync).toHaveBeenNthCalledWith(3, 'DELETE FROM books WHERE id = ?', 8);
  });
});