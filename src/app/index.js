import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookCard from '../components/BookCard';
import { useBooks } from '../state/BooksContext';
import { filterBooks, getGenres, sortBooks } from '../utils/books';

export default function CatalogScreen() {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const {
    books,
    loading,
    error,
    refreshBooks,
    sortPreferences,
    updateSortPreferences,
  } = useBooks();
  const genres = useMemo(() => getGenres(books), [books]);
  const filteredBooks = useMemo(
    () => sortBooks(
      filterBooks(books, query, selectedGenre),
      sortPreferences.sortBy,
      sortPreferences.sortDirection,
    ),
    [books, query, selectedGenre, sortPreferences],
  );

  /** @param {Partial<import('../state/BooksContext').SortPreferences>} preferences */
  const changeSort = (preferences) => {
    updateSortPreferences({ ...sortPreferences, ...preferences }).catch(() => undefined);
  };

  /** @param {string} genre @param {string} label */
  const renderGenre = (genre, label) => {
    const selected = selectedGenre === genre;
    return (
      <Pressable
        key={genre || 'all'}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => setSelectedGenre(genre)}
        style={[styles.genreChip, selected && styles.selectedGenreChip]}
      >
        <Text style={[styles.genreChipText, selected && styles.selectedGenreChipText]}>{label}</Text>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>⌕</Text>
      <Text style={styles.emptyTitle}>{books.length ? 'Нічого не знайдено' : 'Полиця поки порожня'}</Text>
      <Text style={styles.emptyMessage}>
        {books.length ? 'Змініть запит або виберіть інший жанр.' : 'Додайте першу книгу до своєї колекції.'}
      </Text>
      {!books.length && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/book/form')} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Додати книгу</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>ВАША КНИЖКОВА ПОЛИЦЯ</Text>
          <Text style={styles.heading}>Знайди свою{'\n'}наступну історію</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.count}>{books.length}</Text>
          <Text style={styles.countLabel}>книг</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <View style={styles.searchBox}>
          <Text accessibilityElementsHidden style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Пошук за назвою, автором або жанром"
            autoCapitalize="none"
            onChangeText={setQuery}
            placeholder="Назва, автор або жанр"
            placeholderTextColor="#A59C90"
            returnKeyType="search"
            style={styles.searchInput}
            value={query}
          />
          {query.length > 0 && (
            <Pressable accessibilityLabel="Очистити пошук" onPress={() => setQuery('')}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityLabel="Додати книгу"
          accessibilityRole="button"
          onPress={() => router.push('/book/form')}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>＋</Text>
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/online')} style={styles.onlineButton}>
        <Text style={styles.onlineButtonText}>Відкрити онлайн-каталог →</Text>
      </Pressable>

      <Pressable accessibilityRole="button" onPress={() => router.push('/device')} style={styles.onlineButton}>
        <Text style={styles.onlineButtonText}>Можливості пристрою →</Text>
      </Pressable>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Жанр</Text>
        <Text style={styles.resultCount}>{filteredBooks.length} з {books.length}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreList}>
        {renderGenre('', 'Усі')}
        {genres.map((genre) => renderGenre(genre, genre))}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Сортувати:</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: sortPreferences.sortBy === 'title' }}
          onPress={() => changeSort({ sortBy: 'title' })}
          style={[styles.sortChip, sortPreferences.sortBy === 'title' && styles.activeSortChip]}
        >
          <Text style={[styles.sortChipText, sortPreferences.sortBy === 'title' && styles.activeSortChipText]}>Назва</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: sortPreferences.sortBy === 'year' }}
          onPress={() => changeSort({ sortBy: 'year' })}
          style={[styles.sortChip, sortPreferences.sortBy === 'year' && styles.activeSortChip]}
        >
          <Text style={[styles.sortChipText, sortPreferences.sortBy === 'year' && styles.activeSortChipText]}>Рік</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`Змінити напрям сортування на ${sortPreferences.sortDirection === 'asc' ? 'спадання' : 'зростання'}`}
          accessibilityRole="button"
          onPress={() => changeSort({ sortDirection: sortPreferences.sortDirection === 'asc' ? 'desc' : 'asc' })}
          style={styles.directionButton}
        >
          <Text style={styles.directionText}>{sortPreferences.sortDirection === 'asc' ? '↑' : '↓'}</Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={() => refreshBooks().catch(() => undefined)}>
            <Text style={styles.retryText}>Ще раз</Text>
          </Pressable>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingState}><ActivityIndicator color="#594B3C" /></View>
      ) : (
        <FlatList
          contentContainerStyle={[styles.listContent, filteredBooks.length === 0 && styles.emptyListContent]}
          data={filteredBooks}
          initialNumToRender={8}
          keyExtractor={(book) => String(book.id)}
          ListEmptyComponent={renderEmptyState}
          renderItem={({ item }) => <BookCard book={item} onPress={() => router.push(`/book/${item.id}`)} />}
          showsVerticalScrollIndicator={false}
          windowSize={5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F8F6F1', flex: 1 },
  header: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 18 },
  headingCopy: { flexShrink: 1 },
  eyebrow: { color: '#9A7351', fontSize: 10, fontWeight: '800', letterSpacing: 1.7, marginBottom: 9 },
  heading: { color: '#29251F', fontSize: 29, fontWeight: '800', lineHeight: 34 },
  countBadge: { alignItems: 'center', backgroundColor: '#EDE5D9', borderRadius: 15, height: 54, justifyContent: 'center', marginBottom: 3, width: 58 },
  count: { color: '#5E4B38', fontSize: 18, fontWeight: '800' },
  countLabel: { color: '#756553', fontSize: 10 },
  actionRow: { alignItems: 'center', flexDirection: 'row', gap: 9, marginHorizontal: 22, marginTop: 22 },
  searchBox: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#EEE8DF', borderRadius: 14, borderWidth: 1, flex: 1, flexDirection: 'row', height: 52, paddingHorizontal: 14 },
  searchIcon: { color: '#988A78', fontSize: 25, marginRight: 9 },
  searchInput: { color: '#29251F', flex: 1, fontSize: 14, minWidth: 0, paddingVertical: 0 },
  clearSearch: { color: '#8E8376', fontSize: 23, paddingHorizontal: 3 },
  addButton: { alignItems: 'center', backgroundColor: '#594B3C', borderRadius: 14, height: 52, justifyContent: 'center', width: 52 },
  addButtonText: { color: '#FFFFFF', fontSize: 28, lineHeight: 32 },
  onlineButton: { alignSelf: 'flex-start', marginHorizontal: 22, marginTop: 16 },
  onlineButtonText: { color: '#76583D', fontSize: 14, fontWeight: '700' },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, marginHorizontal: 22, marginTop: 22 },
  sectionTitle: { color: '#39342D', fontSize: 15, fontWeight: '700' },
  resultCount: { color: '#978D81', fontSize: 12 },
  genreList: { gap: 8, paddingHorizontal: 22 },
  genreChip: { backgroundColor: '#EFEAE2', borderRadius: 18, paddingHorizontal: 13, paddingVertical: 8 },
  selectedGenreChip: { backgroundColor: '#594B3C' },
  genreChipText: { color: '#716657', fontSize: 12, fontWeight: '600' },
  selectedGenreChipText: { color: '#FFFFFF' },
  sortRow: { alignItems: 'center', flexDirection: 'row', gap: 8, marginBottom: 11, marginHorizontal: 22, marginTop: 18 },
  sortLabel: { color: '#81786D', fontSize: 12, marginRight: 2 },
  sortChip: { borderColor: '#E3DCD2', borderRadius: 14, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 6 },
  activeSortChip: { backgroundColor: '#EDE5D9', borderColor: '#EDE5D9' },
  sortChipText: { color: '#81786D', fontSize: 11, fontWeight: '600' },
  activeSortChipText: { color: '#594B3C' },
  directionButton: { alignItems: 'center', backgroundColor: '#EDE5D9', borderRadius: 12, height: 29, justifyContent: 'center', marginLeft: 'auto', width: 34 },
  directionText: { color: '#594B3C', fontSize: 18, fontWeight: '700' },
  listContent: { paddingBottom: 24, paddingHorizontal: 22, paddingTop: 2 },
  emptyListContent: { flexGrow: 1 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 56 },
  emptyIcon: { color: '#B8A997', fontSize: 45 },
  emptyTitle: { color: '#39342D', fontSize: 17, fontWeight: '700', marginTop: 12 },
  emptyMessage: { color: '#81786D', fontSize: 13, lineHeight: 20, marginTop: 6, textAlign: 'center' },
  primaryButton: { backgroundColor: '#594B3C', borderRadius: 12, marginTop: 20, paddingHorizontal: 18, paddingVertical: 12 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  errorBanner: { alignItems: 'center', backgroundColor: '#FCE9E6', borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 22, marginBottom: 8, padding: 11 },
  errorText: { color: '#8C3025', flex: 1, fontSize: 12, marginRight: 8 },
  retryText: { color: '#8C3025', fontSize: 12, fontWeight: '700' },
  loadingState: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});