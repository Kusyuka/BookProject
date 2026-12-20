import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { getOnlineBooks } from '../src/services/onlineBooks';

describe('Open Library service', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('converts the JSON response into catalog books', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => ({ works: [
      { key: '/works/1', title: 'Book', authors: [{ name: 'Author' }], first_publish_year: 2020 },
      { key: '/works/2', title: 'Unknown' }, null,
    ] }) });
    await expect(getOnlineBooks()).resolves.toEqual([
      { id: '/works/1', title: 'Book', author: 'Author', year: 2020 },
      { id: '/works/2', title: 'Unknown', author: 'Автор невідомий', year: 'Рік невідомий' },
    ]);
  });

  test('reports HTTP errors', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 500 });
    await expect(getOnlineBooks()).rejects.toThrow('Помилка сервера (500)');
  });

  test('reports network errors', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
    await expect(getOnlineBooks()).rejects.toThrow('інтернет-з’єднання');
  });

  test('reports a timeout and aborts the request', async () => {
    jest.useFakeTimers();
    jest.spyOn(global, 'fetch').mockImplementation((url, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error('Aborted')));
    }));
    const result = expect(getOnlineBooks()).rejects.toThrow('Час очікування минув');
    await jest.advanceTimersByTimeAsync(10000);
    await result;
  });

  test('rejects invalid responses', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => ({}) });
    await expect(getOnlineBooks()).rejects.toThrow('некоректні дані');
  });
});