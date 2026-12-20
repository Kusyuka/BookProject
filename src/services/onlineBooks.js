const API_URL = 'https://openlibrary.org/subjects/science_fiction.json?limit=30';
const TIMEOUT_MS = 10000;

/** @typedef {{ id: string, title: string, author: string, year: number | string }} OnlineBook */
/** @typedef {{ key: string, title: string, authors?: { name: string }[], first_publish_year?: number }} ApiBook */

/** @param {AbortSignal} [signal] */
export async function getOnlineBooks(signal) {
  const controller = new AbortController();
  let timedOut = false;
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel);
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);

  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`Помилка сервера (${response.status}). Спробуйте пізніше.`);
    /** @type {{ works: ApiBook[] }} */
    const data = await response.json();
    if (!Array.isArray(data.works)) throw new Error('Сервер повернув некоректні дані.');
    return data.works
      .filter((book) => book && typeof book.key === 'string' && typeof book.title === 'string')
      .map((book) => ({
        id: book.key,
        title: book.title,
        author: book.authors?.map((author) => author.name).filter(Boolean).join(', ') || 'Автор невідомий',
        year: book.first_publish_year || 'Рік невідомий',
      }));
  } catch (error) {
    if (timedOut) throw new Error('Час очікування минув. Перевірте з’єднання та спробуйте ще раз.');
    if (signal?.aborted) throw error;
    if (error instanceof TypeError) throw new Error('Не вдалося підключитися. Перевірте інтернет-з’єднання.');
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}