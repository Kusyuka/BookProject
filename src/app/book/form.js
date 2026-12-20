import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBooks } from '../../state/BooksContext';
import { toBookRecord, validateBookForm } from '../../utils/books';

const COLORS = ['#9B573A', '#55766B', '#A77B3F', '#65804F', '#58718A', '#655A85', '#C08B4E', '#8C6E51'];

const EMPTY_FORM = { title: '', author: '', genre: '', year: '', pages: '', description: '' };

/** @param {import('react-native').TextInputProps & { label: string, error?: string, multiline?: boolean }} props */
function FormField({ label, error, multiline = false, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        multiline={multiline}
        placeholderTextColor="#A59C90"
        style={[styles.input, multiline && styles.multilineInput, error && styles.inputError]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export default function BookFormScreen() {
  const params = useLocalSearchParams();
  const bookId = Array.isArray(params.id) ? params.id[0] : params.id;
  const isEditing = Boolean(bookId);
  const { books, loading } = useBooks();
  const book = books.find((item) => String(item.id) === String(bookId));

  if (loading) {
    return <SafeAreaView style={styles.safeArea}><View style={styles.loading}><ActivityIndicator color="#594B3C" /></View></SafeAreaView>;
  }

  if (isEditing && !book) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Книгу не знайдено або вже видалено.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.backButton}>
            <Text style={styles.saveButtonText}>До каталогу</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return <BookEditor book={book} isEditing={isEditing} />;
}

/** @param {{ book: import('../../data/books').Book|undefined, isEditing: boolean }} props */
function BookEditor({ book, isEditing }) {
  const { addBook, editBook } = useBooks();
  const [values, setValues] = useState(() => (book ? {
    title: book.title,
    author: book.author,
    genre: book.genre,
    year: String(book.year),
    pages: String(book.pages),
    description: book.description,
  } : { ...EMPTY_FORM }));
  const [coverColor, setCoverColor] = useState(book?.coverColor ?? COLORS[0]);
  const [errors, setErrors] = useState(/** @type {Record<string, string|undefined>} */ ({}));
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  /** @param {keyof typeof EMPTY_FORM} field @param {string} value */
  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError('');
  };

  const submit = async () => {
    const validationErrors = validateBookForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSaving(true);
    setSubmitError('');
    try {
      const record = toBookRecord(values, coverColor);
      if (book) {
        await editBook(book.id, record);
        router.replace(`/book/${book.id}`);
      } else {
        const newId = await addBook(record);
        router.replace(`/book/${newId}`);
      }
    } catch {
      setSubmitError('Не вдалося зберегти книгу. Перевірте з’єднання та спробуйте ще раз.');
    } finally {
      setSaving(false);
    }
  };


  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: isEditing ? 'Редагувати книгу' : 'Нова книга' }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backLink}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backLabel}>Назад</Text>
          </Pressable>
          <Text style={styles.heading}>{isEditing ? 'Деталі книги' : 'Додати до полиці'}</Text>
          <Text style={styles.subtitle}>Заповніть інформацію про видання.</Text>

          <FormField
            autoCapitalize="sentences"
            error={errors.title}
            label="Назва *"
            onChangeText={(text) => updateField('title', text)}
            placeholder="Наприклад, Кобзар"
            value={values.title}
          />
          <FormField
            autoCapitalize="words"
            error={errors.author}
            label="Автор *"
            onChangeText={(text) => updateField('author', text)}
            placeholder="Ім’я автора"
            value={values.author}
          />
          <FormField
            autoCapitalize="words"
            error={errors.genre}
            label="Жанр *"
            onChangeText={(text) => updateField('genre', text)}
            placeholder="Наприклад, Роман"
            value={values.genre}
          />
          <View style={styles.numberRow}>
            <FormField
              error={errors.year}
              keyboardType="number-pad"
              label="Рік видання *"
              onChangeText={(text) => updateField('year', text)}
              placeholder="2024"
              value={values.year}
            />
            <FormField
              error={errors.pages}
              keyboardType="number-pad"
              label="Сторінок *"
              onChangeText={(text) => updateField('pages', text)}
              placeholder="200"
              value={values.pages}
            />
          </View>
          <FormField
            error={errors.description}
            label="Опис"
            multiline
            onChangeText={(text) => updateField('description', text)}
            placeholder="Коротко про книгу"
            textAlignVertical="top"
            value={values.description}
          />

          <Text style={styles.label}>Колір обкладинки</Text>
          <View style={styles.colorList}>
            {COLORS.map((color) => (
              <Pressable
                key={color}
                accessibilityLabel={`Вибрати колір ${color}`}
                accessibilityRole="button"
                accessibilityState={{ selected: coverColor === color }}
                onPress={() => setCoverColor(color)}
                style={[styles.colorOption, { backgroundColor: color }, coverColor === color && styles.selectedColor]}
              />
            ))}
          </View>

          {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={submit}
            style={[styles.saveButton, saving && styles.disabledButton]}
          >
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveButtonText}>{isEditing ? 'Зберегти зміни' : 'Додати книгу'}</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F8F6F1', flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 36, paddingHorizontal: 22 },
  loading: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  backLink: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', marginBottom: 12, minHeight: 38 },
  backArrow: { color: '#594B3C', fontSize: 30, lineHeight: 32, marginRight: 7 },
  backLabel: { color: '#594B3C', fontSize: 14, fontWeight: '600' },
  heading: { color: '#29251F', fontSize: 27, fontWeight: '800' },
  subtitle: { color: '#81796E', fontSize: 14, marginBottom: 22, marginTop: 6 },
  field: { flex: 1, marginBottom: 16 },
  label: { color: '#51483D', fontSize: 13, fontWeight: '700', marginBottom: 7 },
  input: { backgroundColor: '#FFFFFF', borderColor: '#E5DED4', borderRadius: 12, borderWidth: 1, color: '#29251F', fontSize: 15, minHeight: 48, paddingHorizontal: 13, paddingVertical: 11 },
  inputError: { borderColor: '#B64935' },
  multilineInput: { minHeight: 105 },
  fieldError: { color: '#A44130', fontSize: 12, marginTop: 5 },
  numberRow: { flexDirection: 'row', gap: 12 },
  colorList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 22, marginTop: 4 },
  colorOption: { borderColor: '#FFFFFF', borderRadius: 20, borderWidth: 3, height: 38, width: 38 },
  selectedColor: { borderColor: '#29251F' },
  submitError: { color: '#A44130', fontSize: 13, marginBottom: 12 },
  saveButton: { alignItems: 'center', backgroundColor: '#594B3C', borderRadius: 13, minHeight: 50, justifyContent: 'center' },
  disabledButton: { opacity: 0.7 },
  saveButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  notFound: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 24 },
  notFoundText: { color: '#51483D', fontSize: 16, marginBottom: 18, textAlign: 'center' },
  backButton: { backgroundColor: '#594B3C', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
});