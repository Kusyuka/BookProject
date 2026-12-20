import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { BooksProvider } from '../state/BooksContext';
import { initializeBooksDatabase } from '../services/books';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="bookshelf.db" onInit={initializeBooksDatabase}>
      <BooksProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </BooksProvider>
    </SQLiteProvider>
  );
}