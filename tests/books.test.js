import { describe, expect, test } from '@jest/globals';
import { BOOKS } from '../src/data/books';
import { filterBooks, getGenres, sortBooks, toBookRecord, validateBookForm } from '../src/utils/books';

describe('book collection', () => {
  test('contains unique identifiers and sorted unique genres', () => {
    const ids = BOOKS.map((book) => book.id);
    const genres = getGenres(BOOKS);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(genres).size).toBe(genres.length);
    expect(genres).toEqual([...genres].sort((a, b) => a.localeCompare(b, 'uk')));
  });
});

describe('filterBooks', () => {
  test('searches without case sensitivity and trims spaces', () => {
    expect(filterBooks(BOOKS, '  ШЕВЧЕНКО  ').map((book) => book.id)).toEqual(['kobzar']);
  });

  test('combines the genre and text filters', () => {
    expect(filterBooks(BOOKS, '', 'Фентезі').map((book) => book.id)).toEqual(['harry-potter']);
    expect(filterBooks(BOOKS, 'Гаррі', 'Фентезі').map((book) => book.id)).toEqual(['harry-potter']);
    expect(filterBooks(BOOKS, 'Шевченко', 'Фентезі')).toEqual([]);
  });

  test('returns no matches for an unknown query', () => {
    expect(filterBooks(BOOKS, 'неіснуюча книга')).toEqual([]);
  });
});

describe('sortBooks', () => {
  test('sorts titles and years in either direction', () => {
    const ascending = sortBooks(BOOKS, 'title', 'asc');
    const descending = sortBooks(BOOKS, 'title', 'desc');
    expect(ascending[0].title.localeCompare(ascending[1].title, 'uk')).toBeLessThanOrEqual(0);
    expect(descending.map((book) => book.id)).toEqual(ascending.map((book) => book.id).reverse());
    expect(sortBooks(BOOKS, 'year', 'asc').map((book) => book.year)).toEqual([1840, 1876, 1883, 1911, 1911, 1928, 1943, 1997]);
    expect(sortBooks(BOOKS, 'year', 'desc').map((book) => book.year)).toEqual([1997, 1943, 1928, 1911, 1911, 1883, 1876, 1840]);
  });

  test('leaves the source array unchanged', () => {
    const input = [...BOOKS].reverse();
    const originalOrder = input.map((book) => book.id);
    expect(sortBooks(input, 'year', 'asc')).not.toBe(input);
    expect(input.map((book) => book.id)).toEqual(originalOrder);
  });
});

describe('book form', () => {
  test('requires text fields and positive integer metadata', () => {
    expect(validateBookForm({ title: ' ', author: '', genre: '', year: '20x', pages: '0' })).toMatchObject({
      title: expect.any(String),
      author: expect.any(String),
      genre: expect.any(String),
      year: expect.any(String),
      pages: expect.any(String),
    });
    expect(validateBookForm({ title: 'Книга', author: 'Автор', genre: 'Роман', year: '2024', pages: '150' })).toEqual({});
  });

  test('normalizes valid form data before saving', () => {
    expect(toBookRecord({ title: ' Книга ', author: ' Автор ', genre: ' Роман ', year: '2024', pages: '150', description: ' Опис ' }, '#123456'))
      .toEqual({ title: 'Книга', author: 'Автор', genre: 'Роман', year: 2024, pages: 150, description: 'Опис', coverColor: '#123456' });
  });
});