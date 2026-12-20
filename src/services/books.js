import { BOOKS } from '../data/books';

const SEED_KEY = 'initial_books_seeded';

/** @param {import('expo-sqlite').SQLiteDatabase} db */
export async function initializeBooksDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      legacyId TEXT UNIQUE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      genre TEXT NOT NULL,
      year INTEGER NOT NULL,
      pages INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      coverColor TEXT NOT NULL DEFAULT '#9B573A'
    );
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS books_title_idx ON books(title);
  `);

  const seeded = await db.getFirstAsync('SELECT value FROM app_meta WHERE key = ?', SEED_KEY);
  if (seeded) return;

  for (const book of BOOKS) {
    await db.runAsync(
      `INSERT OR IGNORE INTO books (legacyId, title, author, genre, year, pages, description, coverColor)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      book.id,
      book.title,
      book.author,
      book.genre,
      book.year,
      book.pages,
      book.description,
      book.coverColor,
    );
  }
  await db.runAsync('INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)', SEED_KEY, 'true');
}

/** @param {import('expo-sqlite').SQLiteDatabase} db @returns {Promise<import('../data/books').Book[]>} */
export async function getBooks(db) {
  return /** @type {Promise<import('../data/books').Book[]>} */ (
    db.getAllAsync('SELECT id, title, author, genre, year, pages, description, coverColor FROM books ORDER BY id DESC')
  );
}

/** @param {import('expo-sqlite').SQLiteDatabase} db @param {Omit<import('../data/books').Book, 'id'>} book */
export async function createBook(db, book) {
  const result = await db.runAsync(
    `INSERT INTO books (title, author, genre, year, pages, description, coverColor)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    book.title,
    book.author,
    book.genre,
    book.year,
    book.pages,
    book.description,
    book.coverColor,
  );
  return result.lastInsertRowId;
}

/** @param {import('expo-sqlite').SQLiteDatabase} db @param {number|string} id @param {Omit<import('../data/books').Book, 'id'>} book */
export async function updateBook(db, id, book) {
  const result = await db.runAsync(
    `UPDATE books SET title = ?, author = ?, genre = ?, year = ?, pages = ?, description = ?, coverColor = ?
     WHERE id = ?`,
    book.title,
    book.author,
    book.genre,
    book.year,
    book.pages,
    book.description,
    book.coverColor,
    Number(id),
  );
  return result.changes > 0;
}

/** @param {import('expo-sqlite').SQLiteDatabase} db @param {number|string} id */
export async function deleteBook(db, id) {
  const result = await db.runAsync('DELETE FROM books WHERE id = ?', Number(id));
  return result.changes > 0;
}