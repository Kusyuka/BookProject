import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBooks } from '../../state/BooksContext';

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams();
  const bookId = Array.isArray(id) ? id[0] : id;
  const { books, loading, removeBook } = useBooks();
  const book = books.find((item) => String(item.id) === String(bookId));

  const deleteBookRecord = async () => {
    if (!book) return;
    try {
      await removeBook(book.id);
      router.replace('/');
    } catch {
      Alert.alert('Помилка', 'Книгу не вдалося видалити. Спробуйте ще раз.');
    }
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('Видалити цю книгу з каталогу?')) deleteBookRecord();
      return;
    }
    Alert.alert('Видалити книгу?', 'Цю дію не можна скасувати.', [
      { text: 'Скасувати', style: 'cancel' },
      { text: 'Видалити', style: 'destructive', onPress: deleteBookRecord },
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: book?.title ?? 'Книгу не знайдено' }} />
      {loading ? (
        <View style={styles.loading}><ActivityIndicator color="#594B3C" /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Link asChild href="/">
            <Pressable accessibilityRole="button" style={styles.backButton}>
              <Text style={styles.backArrow}>‹</Text>
              <Text style={styles.backLabel}>До каталогу</Text>
            </Pressable>
          </Link>

          {book ? (
            <>
              <View style={[styles.cover, { backgroundColor: book.coverColor }]}>
                <Text style={styles.coverInitials}>{book.title.split(/\s+/).slice(0, 2).map((word) => word[0]).join('')}</Text>
                <Text style={styles.coverTitle}>{book.title}</Text>
                <Text style={styles.coverAuthor}>{book.author}</Text>
              </View>
              <View style={styles.bookInfo}>
                <Text style={styles.genre}>{book.genre}</Text>
                <Text style={styles.title}>{book.title}</Text>
                <Text style={styles.author}>{book.author}</Text>
                <View style={styles.facts}>
                  <View style={styles.fact}>
                    <Text style={styles.factLabel}>РІК ВИДАННЯ</Text>
                    <Text style={styles.factValue}>{book.year}</Text>
                  </View>
                  <View style={styles.factDivider} />
                  <View style={styles.fact}>
                    <Text style={styles.factLabel}>СТОРІНОК</Text>
                    <Text style={styles.factValue}>{book.pages}</Text>
                  </View>
                </View>
                <Text style={styles.descriptionHeading}>Про книгу</Text>
                <Text style={styles.description}>{book.description || 'Опис не додано.'}</Text>
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/book/form', params: { id: String(book.id) } })}
                    style={styles.editButton}
                  >
                    <Text style={styles.editButtonText}>Редагувати</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>Видалити</Text>
                  </Pressable>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.notFound}>
              <Text style={styles.notFoundTitle}>Книгу не знайдено</Text>
              <Text style={styles.notFoundMessage}>Можливо, її вже видалено. Поверніться до каталогу, щоб вибрати іншу книгу.</Text>
              <Link asChild href="/">
                <Pressable accessibilityRole="button" style={styles.catalogButton}>
                  <Text style={styles.catalogButtonText}>Відкрити каталог</Text>
                </Pressable>
              </Link>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F8F6F1', flex: 1 },
  content: { paddingBottom: 36, paddingHorizontal: 22 },
  loading: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  backButton: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', marginBottom: 24, minHeight: 40 },
  backArrow: { color: '#594B3C', fontSize: 30, lineHeight: 32, marginRight: 7 },
  backLabel: { color: '#594B3C', fontSize: 14, fontWeight: '600' },
  cover: { alignItems: 'center', alignSelf: 'center', borderRadius: 18, height: 245, justifyContent: 'space-between', marginBottom: 26, paddingHorizontal: 24, paddingVertical: 25, width: 174 },
  coverInitials: { color: '#FFFFFF', fontSize: 38, fontWeight: '800' },
  coverTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  coverAuthor: { color: '#FFFFFF', fontSize: 11, opacity: 0.86, textAlign: 'center' },
  bookInfo: { alignItems: 'center' },
  genre: { backgroundColor: '#EDE5D9', borderRadius: 20, color: '#6E5B45', fontSize: 12, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 6 },
  title: { color: '#29251F', fontSize: 27, fontWeight: '800', lineHeight: 34, marginTop: 15, textAlign: 'center' },
  author: { color: '#81796E', fontSize: 15, marginTop: 8, textAlign: 'center' },
  facts: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#EEE8DF', borderRadius: 16, borderWidth: 1, flexDirection: 'row', justifyContent: 'center', marginTop: 25, paddingVertical: 16, width: '100%' },
  fact: { alignItems: 'center', flex: 1 },
  factDivider: { backgroundColor: '#E8E1D8', height: 34, width: 1 },
  factLabel: { color: '#988E82', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  factValue: { color: '#39342D', fontSize: 17, fontWeight: '700', marginTop: 5 },
  descriptionHeading: { alignSelf: 'flex-start', color: '#39342D', fontSize: 17, fontWeight: '700', marginTop: 27 },
  description: { alignSelf: 'stretch', color: '#756D62', fontSize: 15, lineHeight: 24, marginTop: 9 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 26, width: '100%' },
  editButton: { alignItems: 'center', backgroundColor: '#594B3C', borderRadius: 12, flex: 1, paddingVertical: 13 },
  editButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  deleteButton: { alignItems: 'center', borderColor: '#C17C69', borderRadius: 12, borderWidth: 1, flex: 1, paddingVertical: 13 },
  deleteButtonText: { color: '#9B4532', fontSize: 14, fontWeight: '700' },
  notFound: { alignItems: 'center', paddingHorizontal: 8, paddingTop: 80 },
  notFoundTitle: { color: '#29251F', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  notFoundMessage: { color: '#756D62', fontSize: 14, lineHeight: 22, marginTop: 10, textAlign: 'center' },
  catalogButton: { backgroundColor: '#594B3C', borderRadius: 12, marginTop: 22, paddingHorizontal: 18, paddingVertical: 12 },
  catalogButtonText: { color: '#FFFFFF', fontWeight: '700' },
});