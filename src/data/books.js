/**
 * @typedef {Object} Book
 * @property {number|string} id
 * @property {string} title
 * @property {string} author
 * @property {string} genre
 * @property {number} year
 * @property {number} pages
 * @property {string} description
 * @property {string} coverColor
 */

/** @type {Book[]} */
export const BOOKS = [
  {
    id: 'kobzar', title: 'Кобзар', author: 'Тарас Шевченко', genre: 'Поезія',
    year: 1840, pages: 320, coverColor: '#9B573A',
    description: 'Збірка поезій, що стала знаковою для української літератури та культури. У віршах поєднуються особиста лірика, історична пам’ять і прагнення до свободи.',
  },
  {
    id: 'tini-zabutykh-predkiv', title: 'Тіні забутих предків', author: 'Михайло Коцюбинський', genre: 'Класика',
    year: 1911, pages: 224, coverColor: '#55766B',
    description: 'Поетична повість про кохання Івана й Марічки на тлі самобутнього життя гуцульської громади та карпатських легенд.',
  },
  {
    id: 'zahar-berkut', title: 'Захар Беркут', author: 'Іван Франко', genre: 'Історична проза',
    year: 1883, pages: 288, coverColor: '#A77B3F',
    description: 'Історична повість про громаду Тухлі, її мужнього ватажка Захара Беркута та боротьбу за свободу рідного краю.',
  },
  {
    id: 'lisova-pisnia', title: 'Лісова пісня', author: 'Леся Українка', genre: 'Драма',
    year: 1911, pages: 176, coverColor: '#65804F',
    description: 'Феєрична драма про Мавку й Лукаша, силу мистецтва, красу природи та вибір між буденністю і мрією.',
  },
  {
    id: 'misto', title: 'Місто', author: 'Валер’ян Підмогильний', genre: 'Роман',
    year: 1928, pages: 368, coverColor: '#58718A',
    description: 'Історія Степана Радченка, який приїздить до Києва й намагається знайти власне місце у великому місті.',
  },
  {
    id: 'harry-potter', title: 'Гаррі Поттер і філософський камінь', author: 'Джоан Ролінґ', genre: 'Фентезі',
    year: 1997, pages: 336, coverColor: '#655A85',
    description: 'Перша пригода Гаррі Поттера у школі чаклунства Гоґвортс, де на нього чекають друзі, магічні відкриття й велика таємниця.',
  },
  {
    id: 'malenkyi-prynts', title: 'Маленький принц', author: 'Антуан де Сент-Екзюпері', genre: 'Казка',
    year: 1943, pages: 112, coverColor: '#C08B4E',
    description: 'Філософська казка про мандрівку маленького принца, дружбу, відповідальність і те, що найважливіше не завжди видно очима.',
  },
  {
    id: 'tom-sawyer', title: 'Пригоди Тома Сойєра', author: 'Марк Твен', genre: 'Пригоди',
    year: 1876, pages: 272, coverColor: '#8C6E51',
    description: 'Веселі й небезпечні пригоди винахідливого Тома Сойєра та його друзів у маленькому містечку на березі Міссісіпі.',
  },
];