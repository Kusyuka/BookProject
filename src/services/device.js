import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

const DEVICE_FEATURE_ERROR = 'DeviceFeatureError';

/** @param {string} message */
function permissionError(message) {
  const error = new Error(message);
  error.name = DEVICE_FEATURE_ERROR;
  return error;
}

/**
 * @template T
 * @param {() => Promise<T>} action
 * @param {string} fallbackMessage
 * @returns {Promise<T>}
 */
async function withFriendlyError(action, fallbackMessage) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof Error && error.name === DEVICE_FEATURE_ERROR) throw error;
    throw new Error(fallbackMessage);
  }
}

/** @returns {Promise<{ latitude: number, longitude: number }>} */
export function getCurrentCoordinates() {
  return withFriendlyError(async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      throw permissionError('Для отримання координат потрібен дозвіл на місцезнаходження.');
    }

    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new Error('Location returned invalid coordinates.');
    }
    return { latitude, longitude };
  }, 'Не вдалося отримати місцезнаходження. Перевірте налаштування геолокації та спробуйте ще раз.');
}

/**
 * @param {'camera' | 'library'} source
 * @returns {Promise<{ uri: string, width?: number, height?: number } | null>}
 */
async function pickPhoto(source) {
  const camera = source === 'camera';
  const permissionMessage = camera
    ? 'Для знімання фото потрібен дозвіл на використання камери.'
    : 'Для вибору фото потрібен дозвіл на доступ до медіатеки.';
  const failureMessage = camera
    ? 'Не вдалося зробити фото. Перевірте камеру та спробуйте ще раз.'
    : 'Не вдалося вибрати фото. Спробуйте ще раз.';

  return withFriendlyError(async () => {
    const permission = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) throw permissionError(permissionMessage);

    /** @type {import('expo-image-picker').ImagePickerOptions} */
    const options = { mediaTypes: ['images'], quality: 0.8 };
    const result = camera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (result.canceled) return null;

    const asset = result.assets?.[0];
    if (!asset?.uri) throw new Error('The image picker returned no image.');
    return asset;
  }, failureMessage);
}

export function capturePhoto() {
  return pickPhoto('camera');
}

export function choosePhoto() {
  return pickPhoto('library');
}