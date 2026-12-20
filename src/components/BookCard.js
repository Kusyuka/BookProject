import { Pressable, StyleSheet, Text, View } from 'react-native';

/** @param {{ book: import('../data/books').Book, onPress: () => void }} props */
export default function BookCard({ book, onPress }) {
  const initials = book.title.split(/\s+/).slice(0, 2).map((word) => word[0]).join('');

  return (
    <Pressable
      accessibilityLabel={`${book.title}, ${book.author}, ${book.genre}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.cover, { backgroundColor: book.coverColor }]}>
        <Text style={styles.coverInitials}>{initials}</Text>
        <Text numberOfLines={2} style={styles.coverTitle}>{book.title}</Text>
      </View>
      <View style={styles.details}>
        <Text numberOfLines={2} style={styles.title}>{book.title}</Text>
        <Text numberOfLines={1} style={styles.author}>{book.author}</Text>
        <View style={styles.meta}>
          <Text style={styles.genre}>{book.genre}</Text>
          <Text style={styles.year}>{book.year}</Text>
        </View>
      </View>
      <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#EEE8DF',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    minHeight: 126,
    padding: 14,
  },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  cover: {
    alignItems: 'center',
    borderRadius: 10,
    height: 96,
    justifyContent: 'space-between',
    paddingHorizontal: 7,
    paddingVertical: 9,
    width: 68,
  },
  coverInitials: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  coverTitle: { color: '#FFFFFF', fontSize: 8, fontWeight: '700', textAlign: 'center' },
  details: { flex: 1, justifyContent: 'center', marginLeft: 14, minWidth: 0 },
  title: { color: '#29251F', fontSize: 16, fontWeight: '700', lineHeight: 21 },
  author: { color: '#81796E', fontSize: 13, marginTop: 5 },
  meta: { alignItems: 'center', flexDirection: 'row', marginTop: 10 },
  genre: {
    backgroundColor: '#F3EFE8',
    borderRadius: 20,
    color: '#6E5B45',
    fontSize: 11,
    fontWeight: '600',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  year: { color: '#81796E', fontSize: 12, marginLeft: 9 },
  chevron: { color: '#B3AA9E', fontSize: 27, marginLeft: 8 },
});