import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { capturePhoto, choosePhoto, getCurrentCoordinates } from '../services/device';

export default function DeviceScreen() {
  const [coordinates, setCoordinates] = useState(/** @type {{ latitude: number, longitude: number } | null} */ (null));
  const [photo, setPhoto] = useState(/** @type {{ uri: string, width?: number, height?: number } | null} */ (null));
  const [busyAction, setBusyAction] = useState(/** @type {'location' | 'camera' | 'library' | null} */ (null));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  /**
   * @template T
   * @param {'location' | 'camera' | 'library'} action
   * @param {() => Promise<T>} operation
   * @param {(value: T) => void} onSuccess
   * @param {string} successMessage
   */
  const runAction = async (action, operation, onSuccess, successMessage) => {
    setBusyAction(action);
    setError('');
    setNotice('');
    try {
      const result = await operation();
      if (result === null) {
        setNotice('Дію скасовано. Попередній результат збережено.');
        return;
      }
      onSuccess(result);
      setNotice(successMessage);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Не вдалося виконати дію. Спробуйте ще раз.');
    } finally {
      setBusyAction(null);
    }
  };

  /** @param {'location' | 'camera' | 'library'} action @param {string} label */
  const renderActionLabel = (action, label) => (
    busyAction === action
      ? <ActivityIndicator color="#FFFFFF" />
      : <Text style={styles.primaryButtonText}>{label}</Text>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← До книжкової полиці</Text>
        </Pressable>

        <View style={styles.headingBlock}>
          <Text style={styles.eyebrow}>МОЖЛИВОСТІ ПРИСТРОЮ</Text>
          <Text style={styles.heading}>Мить і місце</Text>
          <Text style={styles.subtitle}>Отримайте координати або додайте фото з камери чи галереї.</Text>
        </View>

        {error ? <Text accessibilityRole="alert" style={styles.errorMessage}>{error}</Text> : null}
        {notice ? <Text accessibilityLiveRegion="polite" style={styles.noticeMessage}>{notice}</Text> : null}

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.locationMark}>
              <View style={styles.locationMarkCore} />
            </View>
            <View style={styles.cardHeadingCopy}>
              <Text style={styles.cardTitle}>Моє місцезнаходження</Text>
              <Text style={styles.cardSubtitle}>Доступ лише під час використання застосунку</Text>
            </View>
          </View>

          <View style={styles.coordinateBox}>
            {coordinates ? (
              <>
                <Text style={styles.coordinateLabel}>ШИРОТА</Text>
                <Text style={styles.coordinateValue}>{coordinates.latitude.toFixed(5)}</Text>
                <Text style={[styles.coordinateLabel, styles.longitudeLabel]}>ДОВГОТА</Text>
                <Text style={styles.coordinateValue}>{coordinates.longitude.toFixed(5)}</Text>
              </>
            ) : (
              <Text style={styles.emptyMessage}>Координати з’являться тут після запиту.</Text>
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(busyAction) }}
            disabled={Boolean(busyAction)}
            onPress={() => runAction('location', getCurrentCoordinates, setCoordinates, 'Координати оновлено.')}
            style={[styles.primaryButton, Boolean(busyAction) && styles.disabledButton]}
          >
            {renderActionLabel('location', 'Знайти мене')}
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.cameraMark}>
              <View style={styles.cameraLens} />
            </View>
            <View style={styles.cardHeadingCopy}>
              <Text style={styles.cardTitle}>Фото моменту</Text>
              <Text style={styles.cardSubtitle}>Зробіть знімок або виберіть зображення</Text>
            </View>
          </View>

          <View style={styles.photoFrame}>
            {photo ? (
              <Image accessibilityLabel="Вибране фото" resizeMode="cover" source={{ uri: photo.uri }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <View style={styles.placeholderSun} />
                <View style={styles.placeholderHorizon} />
                <Text style={styles.placeholderLabel}>ТУТ БУДЕ ВАШЕ ФОТО</Text>
              </View>
            )}
          </View>

          <View style={styles.photoActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: Boolean(busyAction) }}
              disabled={Boolean(busyAction)}
              onPress={() => runAction('camera', capturePhoto, setPhoto, 'Фото з камери готове.')}
              style={[styles.primaryButton, styles.photoButton, Boolean(busyAction) && styles.disabledButton]}
            >
              {renderActionLabel('camera', 'Зробити фото')}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: Boolean(busyAction) }}
              disabled={Boolean(busyAction)}
              onPress={() => runAction('library', choosePhoto, setPhoto, 'Фото з галереї вибрано.')}
              style={[styles.secondaryButton, styles.photoButton, Boolean(busyAction) && styles.disabledSecondaryButton]}
            >
              {busyAction === 'library'
                ? <ActivityIndicator color="#594B3C" />
                : <Text style={styles.secondaryButtonText}>Обрати з галереї</Text>}
            </Pressable>
          </View>
          <Text style={styles.privacyNote}>Фото показується лише на цьому екрані й не надсилається.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F8F6F1', flex: 1 },
  content: { paddingBottom: 28, paddingHorizontal: 22 },
  backButton: { alignSelf: 'flex-start', paddingTop: 16, paddingBottom: 18 },
  backText: { color: '#76583D', fontSize: 14, fontWeight: '700' },
  headingBlock: { marginBottom: 18 },
  eyebrow: { color: '#9A7351', fontSize: 10, fontWeight: '800', letterSpacing: 1.7, marginBottom: 8 },
  heading: { color: '#29251F', fontSize: 30, fontWeight: '800' },
  subtitle: { color: '#81786D', fontSize: 13, lineHeight: 20, marginTop: 7 },
  card: { backgroundColor: '#FFFFFF', borderColor: '#EEE8DF', borderRadius: 20, borderWidth: 1, marginBottom: 14, padding: 17 },
  cardHeading: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  cardHeadingCopy: { flex: 1 },
  cardTitle: { color: '#39342D', fontSize: 16, fontWeight: '700' },
  cardSubtitle: { color: '#81786D', fontSize: 12, lineHeight: 17, marginTop: 4 },
  locationMark: { alignItems: 'center', backgroundColor: '#EDE5D9', borderColor: '#C8AA8D', borderRadius: 22, borderWidth: 2, height: 44, justifyContent: 'center', width: 44 },
  locationMarkCore: { backgroundColor: '#9A7351', borderRadius: 8, height: 14, width: 14 },
  cameraMark: { alignItems: 'center', backgroundColor: '#EDE5D9', borderRadius: 15, height: 44, justifyContent: 'center', width: 44 },
  cameraLens: { backgroundColor: '#F8F6F1', borderColor: '#9A7351', borderRadius: 10, borderWidth: 2, height: 19, width: 19 },
  coordinateBox: { backgroundColor: '#F8F6F1', borderRadius: 14, marginTop: 16, minHeight: 84, paddingHorizontal: 14, paddingVertical: 11 },
  coordinateLabel: { color: '#9A7351', fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  longitudeLabel: { marginTop: 9 },
  coordinateValue: { color: '#39342D', fontSize: 17, fontVariant: ['tabular-nums'], fontWeight: '700', marginTop: 2 },
  emptyMessage: { color: '#81786D', fontSize: 13, lineHeight: 20, paddingVertical: 17 },
  primaryButton: { alignItems: 'center', backgroundColor: '#594B3C', borderRadius: 13, justifyContent: 'center', minHeight: 48, paddingHorizontal: 16, paddingVertical: 12 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  disabledButton: { opacity: 0.6 },
  photoFrame: { backgroundColor: '#F8F6F1', borderRadius: 15, height: 190, marginTop: 16, overflow: 'hidden' },
  photo: { height: '100%', width: '100%' },
  photoPlaceholder: { alignItems: 'center', flex: 1, justifyContent: 'center', overflow: 'hidden' },
  placeholderSun: { backgroundColor: '#E9C99A', borderRadius: 25, height: 50, position: 'absolute', right: '22%', top: 28, width: 50 },
  placeholderHorizon: { backgroundColor: '#EDE5D9', borderTopLeftRadius: 80, borderTopRightRadius: 80, bottom: -34, height: 115, left: -20, position: 'absolute', right: -20 },
  placeholderLabel: { color: '#76583D', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginTop: 44 },
  photoActions: { gap: 9, marginTop: 12 },
  photoButton: { minHeight: 46 },
  secondaryButton: { alignItems: 'center', backgroundColor: '#EDE5D9', borderRadius: 13, justifyContent: 'center', minHeight: 48, paddingHorizontal: 16, paddingVertical: 12 },
  secondaryButtonText: { color: '#594B3C', fontSize: 14, fontWeight: '700' },
  disabledSecondaryButton: { opacity: 0.65 },
  privacyNote: { color: '#978D81', fontSize: 11, lineHeight: 16, marginTop: 12, textAlign: 'center' },
  errorMessage: { backgroundColor: '#FCE9E6', borderRadius: 12, color: '#8C3025', fontSize: 13, lineHeight: 19, marginBottom: 12, padding: 12 },
  noticeMessage: { backgroundColor: '#E9F1E8', borderRadius: 12, color: '#405A3D', fontSize: 13, lineHeight: 19, marginBottom: 12, padding: 12 },
});