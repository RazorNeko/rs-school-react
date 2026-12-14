import { useCallback, useEffect, useReducer } from 'react';
import { savedLocationsReducer, type SavedLocationAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'saved-locations';

export function useSavedLocations(): [SavedLocation[], React.Dispatch<SavedLocationAction>] {
  const [stored, setStored] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(savedLocationsReducer, stored);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

  const stableDispatch = useCallback((action: SavedLocationAction) => {
    dispatch(action);
  }, []);

  return [locations, stableDispatch];
}
