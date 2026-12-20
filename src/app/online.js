import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getOnlineBooks } from '../services/onlineBooks';

export default function OnlineCatalogScreen() {
  const [books, setBooks] = useState(/** @type {import('../services/onlineBooks').OnlineBook[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(/** @type {AbortController | null} */ (null));

  const loadBooks = useCallback(async (refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const result = await getOnlineBooks(controller.signal);
      if (!controller.signal.aborted) setBooks(result);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Не вдалося завантажити книги.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    getOnlineBooks(controller.signal)
      .then((result) => { if (!controller.signal.aborted) setBooks(result); })
      .catch((err) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Не вдалося завантажити книги.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => request.current?.abort();
  }, []);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={() => router.back()}><Text style={styles.back}>← Назад</Text></Pressable>
        <Text style={styles.heading}>Онлайн-каталог</Text>
        <Text style={styles.subtitle}>Наукова фантастика · Open Library</Text>
      </View>
      {error ? (
        <View style={styles.errorBanner}>
          <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={() => loadBooks(true)}><Text style={styles.retry}>Повторити</Text></Pressable>
        </View>
      ) : null}
      {loading ? <View style={styles.loading}><ActivityIndicator color="#594B3C" /><Text style={styles.subtitle}>Завантаження книг...</Text></View> : (
        <FlatList
          contentContainerStyle={styles.list}
          data={books}
          keyExtractor={(book) => book.id}
          ListEmptyComponent={<Text style={styles.empty}>{error ? 'Не вдалося отримати каталог.' : 'Книг не знайдено.'}</Text>}
          onRefresh={() => loadBooks(true)}
          refreshing={refreshing}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.author}>{item.author}</Text>
              <Text style={styles.year}>{item.year}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F8F6F1', flex: 1 },
  header: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 20 },
  back: { color: '#76583D', fontSize: 14, fontWeight: '700', marginBottom: 20 },
  heading: { color: '#29251F', fontSize: 29, fontWeight: '800' },
  subtitle: { color: '#81786D', fontSize: 13, marginTop: 6 },
  loading: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  list: { flexGrow: 1, paddingHorizontal: 22, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderColor: '#EEE8DF', borderRadius: 18, borderWidth: 1, marginBottom: 12, padding: 18 },
  title: { color: '#29251F', fontSize: 16, fontWeight: '700' },
  author: { color: '#81796E', fontSize: 13, marginTop: 6 },
  year: { color: '#9A7351', fontSize: 12, marginTop: 10 },
  empty: { color: '#81786D', marginTop: 40, textAlign: 'center' },
  errorBanner: { backgroundColor: '#FCE9E6', borderRadius: 10, marginHorizontal: 22, marginBottom: 12, padding: 12 },
  errorText: { color: '#8C3025', fontSize: 13 },
  retry: { color: '#8C3025', fontSize: 13, fontWeight: '700', marginTop: 8 },
});