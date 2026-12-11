import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCATION } from './config';

export type Place = { lat: number; lon: number; isDefault: boolean; label: string };

/**
 * Native GPS location. If permission is denied or GPS fails we fall back to
 * a default city and say so clearly (isDefault) — never pretend it is the
 * farmer's own location.
 */
export function useLocation() {
  const [place, setPlace] = useState<Place | null>(null);

  const locate = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('denied');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setPlace({ lat: pos.coords.latitude, lon: pos.coords.longitude, isDefault: false, label: '' });
    } catch {
      setPlace({ ...DEFAULT_LOCATION, isDefault: true });
    }
  }, []);

  useEffect(() => { locate(); }, [locate]);
  return { place, locate };
}
