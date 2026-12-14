import type { CurrentWeather, SavedLocation } from '../types';

export type SavedLocationAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'loading'; id: string }
  | { type: 'success'; id: string; weather: CurrentWeather }
  | { type: 'error'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add':
      if (
        state.some((location) => location.name.toLowerCase() === action.location.name.toLowerCase())
      ) {
        return state;
      }
      return [...state, action.location];
    case 'remove':
      return state.filter((location) => location.id !== action.id);
    case 'loading':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );
    case 'success':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'success', weather: action.weather, error: undefined }
          : location,
      );
    case 'error':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
  }
}
