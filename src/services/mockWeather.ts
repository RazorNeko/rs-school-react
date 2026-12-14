import type { CurrentWeather, SubmittedSearch } from '../types';

const MOCK_DELAY_MS = 500;

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
}

/**
 * TEMPORARY mock geocoding (no network).
 *
 * Mirrors the first Open-Meteo step (city name -> coordinates).
 * Rejects with "City not found" for Atlantis to demonstrate the not-found path.
 */
export function mockGeocode(city: string): Promise<GeocodingResult> {
  const normalized = city.trim().toLowerCase();

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (normalized === 'atlantis' || normalized === 'атлантида') {
        reject(new Error(`City "${city.trim()}" not found.`));
        return;
      }

      resolve({
        name: city.trim(),
        latitude: 48.8534,
        longitude: 2.3488,
      });
    }, MOCK_DELAY_MS);
  });
}

/**
 * TEMPORARY mock weather service (no network).
 *
 * Step 1: geocode city name -> coordinates (mockGeocode).
 * Step 2: resolve current weather shape.
 *
 * Deterministically rejects for the city "error" to demonstrate a generic fetch error.
 */
export async function mockFetchWeather(search: SubmittedSearch): Promise<CurrentWeather> {
  const city = search.city.trim();

  await mockGeocode(city);

  if (city.toLowerCase() === 'error') {
    throw new Error(`Could not load weather for "${city}".`);
  }

  return {
    tempC: search.units === 'imperial' ? 54.5 : 12.5,
    code: 2,
    fetchedAt: Date.now(),
  };
}
