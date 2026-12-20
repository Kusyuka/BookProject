# BookProject

Мобільний застосунок на Expo SDK 58 для ведення колекції книг. Екран «Можливості пристрою» демонструє отримання координат, знімання фото та вибір зображення з галереї.

## Запуск

```bash
npm install
npx expo start
```

Відкрийте застосунок на пристрої або в сумісному development build. Для перевірки камери потрібен фізичний пристрій; геолокацію також можна перевірити в емуляторі з увімкненим сервісом Location.

## Створення Android APK

Профіль `preview` створює внутрішню збірку APK, яку можна встановити на Android-пристрої:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

Після завершення збірки відкрийте посилання на APK з результату EAS Build на Android-пристрої. Для публікації в Google Play використовуйте профіль `production` — він створює Android App Bundle:

```bash
npx eas-cli@latest build --platform android --profile production
```

## Перевірки

```bash
npm test
npx expo lint
npx tsc --noEmit
```