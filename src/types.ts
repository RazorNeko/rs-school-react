export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface CurrentWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export type SubmittedSearch = {
  city: string;
  units: Units;
};

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: CurrentWeather;
  status: Status;
  error?: string;
}
