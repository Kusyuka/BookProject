import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { capturePhoto, choosePhoto, getCurrentCoordinates } from '../src/services/device';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

describe('device services', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCurrentCoordinates', () => {
    test('returns latitude and longitude after foreground permission is granted', async () => {
      Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
      Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 50.4501, longitude: 30.5234 } });

      await expect(getCurrentCoordinates()).resolves.toEqual({ latitude: 50.4501, longitude: 30.5234 });
      expect(Location.getCurrentPositionAsync).toHaveBeenCalledWith({});
    });

    test('does not request coordinates when permission is denied', async () => {
      Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

      await expect(getCurrentCoordinates()).rejects.toThrow('Для отримання координат потрібен дозвіл на місцезнаходження.');
      expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
    });

    test('returns a readable error when the location service fails', async () => {
      Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
      Location.getCurrentPositionAsync.mockRejectedValue(new Error('GPS unavailable'));

      await expect(getCurrentCoordinates()).rejects.toThrow('Не вдалося отримати місцезнаходження. Перевірте налаштування геолокації та спробуйте ще раз.');
    });
  });

  describe('capturePhoto', () => {
    test('returns the captured photo after camera permission is granted', async () => {
      const photo = { uri: 'file:///camera/photo.jpg', width: 1200, height: 900 };
      ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
      ImagePicker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [photo] });

      await expect(capturePhoto()).resolves.toEqual(photo);
      expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith({ mediaTypes: ['images'], quality: 0.8 });
    });

    test('does not open the camera when permission is denied', async () => {
      ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });

      await expect(capturePhoto()).rejects.toThrow('Для знімання фото потрібен дозвіл на використання камери.');
      expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    });

    test('returns a readable error when camera capture fails', async () => {
      ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
      ImagePicker.launchCameraAsync.mockRejectedValue(new Error('Camera unavailable'));

      await expect(capturePhoto()).rejects.toThrow('Не вдалося зробити фото. Перевірте камеру та спробуйте ще раз.');
    });
  });

  describe('choosePhoto', () => {
    test('returns the selected photo after media-library permission is granted', async () => {
      const photo = { uri: 'file:///library/photo.jpg', width: 1200, height: 900 };
      ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
      ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [photo] });

      await expect(choosePhoto()).resolves.toEqual(photo);
      expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith({ mediaTypes: ['images'], quality: 0.8 });
    });

    test('returns null when the user cancels the photo picker', async () => {
      ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
      ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });

      await expect(choosePhoto()).resolves.toBeNull();
    });

    test('does not open the photo picker when permission is denied', async () => {
      ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });

      await expect(choosePhoto()).rejects.toThrow('Для вибору фото потрібен дозвіл на доступ до медіатеки.');
      expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    });

    test('returns a readable error when selecting a photo fails', async () => {
      ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
      ImagePicker.launchImageLibraryAsync.mockRejectedValue(new Error('Picker unavailable'));

      await expect(choosePhoto()).rejects.toThrow('Не вдалося вибрати фото. Спробуйте ще раз.');
    });
  });
});