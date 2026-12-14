import { describe, expect, it, vi } from 'vitest';
import { mockFetchWeather, mockGeocode } from './mockWeather';

describe('mockGeocode', () => {
  it('returns coordinates for a known city', async () => {
    vi.useFakeTimers();

    const promise = mockGeocode('Paris');
    await vi.advanceTimersByTimeAsync(500);

    await expect(promise).resolves.toEqual({
      name: 'Paris',
      latitude: 48.8534,
      longitude: 2.3488,
    });
    vi.useRealTimers();
  });

  it('rejects with not found for Atlantis', async () => {
    vi.useFakeTimers();

    const promise = mockGeocode('Atlantis');
    const rejection = expect(promise).rejects.toThrow('City "Atlantis" not found.');
    await vi.advanceTimersByTimeAsync(500);
    await rejection;

    vi.useRealTimers();
  });
});

describe('mockFetchWeather', () => {
  it('resolves with metric weather data after geocoding', async () => {
    vi.useFakeTimers();

    const promise = mockFetchWeather({ city: 'Paris', units: 'metric' });
    await vi.advanceTimersByTimeAsync(500);

    await expect(promise).resolves.toMatchObject({ tempC: 12.5, code: 2 });
    vi.useRealTimers();
  });

  it('resolves with imperial weather data', async () => {
    vi.useFakeTimers();

    const promise = mockFetchWeather({ city: 'Paris', units: 'imperial' });
    await vi.advanceTimersByTimeAsync(500);

    await expect(promise).resolves.toMatchObject({ tempC: 54.5, code: 2 });
    vi.useRealTimers();
  });

  it('rejects for the error city', async () => {
    vi.useFakeTimers();

    const promise = mockFetchWeather({ city: 'error', units: 'metric' });
    const rejection = expect(promise).rejects.toThrow('Could not load weather for "error".');
    await vi.advanceTimersByTimeAsync(500);
    await rejection;

    vi.useRealTimers();
  });

  it('rejects with not found for Atlantis', async () => {
    vi.useFakeTimers();

    const promise = mockFetchWeather({ city: 'Atlantis', units: 'metric' });
    const rejection = expect(promise).rejects.toThrow('City "Atlantis" not found.');
    await vi.advanceTimersByTimeAsync(500);
    await rejection;

    vi.useRealTimers();
  });
});
