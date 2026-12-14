import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocations';
import type { CurrentWeather, SavedLocation } from '../types';

const weather: CurrentWeather = { tempC: 12.5, code: 2, fetchedAt: 1000 };

function location(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '1',
    name: 'Paris',
    latitude: 0,
    longitude: 0,
    units: 'metric',
    weather,
    status: 'success',
    ...overrides,
  };
}

describe('savedLocationsReducer — collection', () => {
  it('adds a new location', () => {
    const initial = location();
    const result = savedLocationsReducer([], { type: 'add', location: initial });

    expect(result).toEqual([initial]);
  });

  it('ignores duplicate city names case-insensitively', () => {
    const state = [location()];
    const result = savedLocationsReducer(state, {
      type: 'add',
      location: location({ id: '2', name: 'paris' }),
    });

    expect(result).toBe(state);
  });

  it('removes by id', () => {
    const state = [location(), location({ id: '2', name: 'Rome' })];
    const result = savedLocationsReducer(state, { type: 'remove', id: '1' });

    expect(result).toEqual([state[1]]);
  });
});

describe('savedLocationsReducer — lifecycle', () => {
  it('sets loading and clears the previous error', () => {
    const state = [location({ status: 'error', error: 'old error' })];
    const result = savedLocationsReducer(state, { type: 'loading', id: '1' });

    expect(result[0]).toMatchObject({ status: 'loading' });
    expect(result[0].error).toBeUndefined();
  });

  it('sets success with new weather', () => {
    const nextWeather: CurrentWeather = { tempC: 20, code: 1, fetchedAt: 2000 };
    const result = savedLocationsReducer([location({ status: 'loading' })], {
      type: 'success',
      id: '1',
      weather: nextWeather,
    });

    expect(result[0]).toMatchObject({ status: 'success', weather: nextWeather });
  });

  it('sets error with a readable message', () => {
    const result = savedLocationsReducer([location({ status: 'loading' })], {
      type: 'error',
      id: '1',
      error: 'Failed',
    });

    expect(result[0]).toMatchObject({ status: 'error', error: 'Failed' });
  });
});
