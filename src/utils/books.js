/** @typedef {typeof import('../data/books').BOOKS[number]} Book */

/** @param {Book[]} books */
export function getGenres(books) {
  return [...new Set(books.map((book) => book.genre))].sort((a, b) => a.localeCompare(b, 'uk'));
}

/**
 * @param {Book[]} books
 * @param {string} query
 * @param {string} genre
 */
export function filterBooks(books, query = '', genre = '') {
  const searchTerm = query.trim().toLowerCase();
  return books.filter((book) => {
    const matchesGenre = !genre || book.genre === genre;
    const text = `${book.title} ${book.author} ${book.genre} ${book.description}`.toLowerCase();
    return matchesGenre && text.includes(searchTerm);
  });
}

/**
 * @param {Book[]} books
 * @param {string} sortBy
 * @param {string} direction
 */
export function sortBooks(books, sortBy = 'title', direction = 'asc') {
  const multiplier = direction === 'desc' ? -1 : 1;
  return [...books].sort((a, b) => multiplier * (sortBy === 'year'
    ? a.year - b.year
    : a.title.localeCompare(b.title, 'uk')));
}

/** @param {{ title: string, author: string, genre: string, year: string|number, pages: string|number }} values */
export function validateBookForm(values) {
  /** @type {Record<string, string>} */
  const errors = {};
  const title = String(values.title ?? '').trim();
  const author = String(values.author ?? '').trim();
  const genre = String(values.genre ?? '').trim();
  const yearText = String(values.year ?? '').trim();
  const pagesText = String(values.pages ?? '').trim();
  const year = Number(yearText);
  const pages = Number(pagesText);

  if (!title) errors.title = 'Вкажіть назву книги.';
  if (!author) errors.author = 'Вкажіть автора.';
  if (!genre) errors.genre = 'Вкажіть жанр.';
  if (!/^\d+$/.test(yearText) || !Number.isInteger(year) || year > 9999) {
    errors.year = 'Вкажіть коректний рік видання.';
  }
  if (!/^\d+$/.test(pagesText) || !Number.isInteger(pages) || pages < 1) {
    errors.pages = 'Кількість сторінок має бути додатним числом.';
  }

  return errors;
}

/** @param {{ title: string, author: string, genre: string, year: string|number, pages: string|number, description?: string }} values @param {string} coverColor */
export function toBookRecord(values, coverColor) {
  return {
    title: values.title.trim(),
    author: values.author.trim(),
    genre: values.genre.trim(),
    year: Number(values.year),
    pages: Number(values.pages),
    description: String(values.description ?? '').trim(),
    coverColor,
  };
}