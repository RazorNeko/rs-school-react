/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { mockFetchWeather } from './services/mockWeather';
import { useSavedLocations } from './hooks/useSavedLocations';
import type { SavedLocationAction } from './state/savedLocations';
import type { CurrentWeather, SavedLocation, Status, SubmittedSearch, Units } from './types';

type SearchBarProps = {
  onSubmit: (search: SubmittedSearch) => void;
};

function SearchBar({ onSubmit }: SearchBarProps) {
  const [userInput, setUserInput] = useState<string>('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit() {
    const city = userInput.trim();
    if (city === '') {
      return;
    }
    onSubmit({ city, units });
  }

  return (
    <div>
      <input
        type="text"
        placeholder="City"
        value={userInput}
        onChange={(e) => setUserInput(e.target.value)}
      />
      <select value={units} onChange={(e) => setUnits(e.target.value as Units)}>
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>
      <button onClick={handleSubmit}>Search</button>
    </div>
  );
}

function ErrorTriggerButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test render error');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger render error
    </button>
  );
}

function WeatherResultView({
  search,
  weather,
  onAdd,
}: {
  search: SubmittedSearch;
  weather: CurrentWeather;
  onAdd: (search: SubmittedSearch, weather: CurrentWeather) => void;
}) {
  const unitSymbol = search.units === 'imperial' ? 'F' : 'C';

  return (
    <div>
      <h2>Weather Result</h2>
      <p>
        City: {search.city}, Units: {search.units}
      </p>
      <p>
        Temperature: {weather.tempC}
        {unitSymbol}
      </p>
      <p>Weather code: {weather.code}</p>
      <button type="button" onClick={() => onAdd(search, weather)}>
        Add to saved
      </button>
    </div>
  );
}

function WeatherResult({
  search,
  onAdd,
}: {
  search: SubmittedSearch;
  onAdd: (search: SubmittedSearch, weather: CurrentWeather) => void;
}) {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    mockFetchWeather(search)
      .then((data) => {
        if (ignore) return;
        setWeather(data);
        setStatus('success');
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setError(err instanceof Error ? err.message : 'Failed to load weather');
        setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [search]);

  if (status === 'loading') return <p>Loading...</p>;
  if (status === 'error') return <p role="alert">Error: {error}</p>;
  if (status !== 'success' || weather === null) return null;

  return <WeatherResultView search={search} weather={weather} onAdd={onAdd} />;
}

function SavedLocationItem({
  location,
  dispatch,
}: {
  location: SavedLocation;
  dispatch: React.Dispatch<SavedLocationAction>;
}) {
  useEffect(() => {
    if (location.status !== 'loading') return;

    let ignore = false;
    mockFetchWeather({ city: location.name, units: location.units })
      .then((weather) => {
        if (ignore) return;
        dispatch({ type: 'success', id: location.id, weather });
      })
      .catch((err: unknown) => {
        if (ignore) return;
        dispatch({
          type: 'error',
          id: location.id,
          error: err instanceof Error ? err.message : 'Failed to load weather',
        });
      });

    return () => {
      ignore = true;
    };
  }, [location.id, location.name, location.status, location.units, dispatch]);

  return (
    <li>
      <span>{location.name}</span>
      <span>{location.status}</span>
      {location.weather && (
        <span>
          {location.weather.tempC}
          {location.units === 'imperial' ? 'F' : 'C'}
        </span>
      )}
      {location.error && <span role="alert">{location.error}</span>}
      <button type="button" onClick={() => dispatch({ type: 'loading', id: location.id })}>
        Refetch
      </button>
      <button type="button" onClick={() => dispatch({ type: 'remove', id: location.id })}>
        Remove
      </button>
    </li>
  );
}

function SavedLocations({
  locations,
  dispatch,
}: {
  locations: SavedLocation[];
  dispatch: React.Dispatch<SavedLocationAction>;
}) {
  if (locations.length === 0) return null;

  return (
    <section>
      <h2>Saved Locations</h2>
      <ul>
        {locations.map((location) => (
          <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
        ))}
      </ul>
    </section>
  );
}

export function App() {
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const [locations, dispatch] = useSavedLocations();

  function addLocation(search: SubmittedSearch, weather: CurrentWeather): void {
    dispatch({
      type: 'add',
      location: {
        id: crypto.randomUUID(),
        name: search.city,
        latitude: 0,
        longitude: 0,
        units: search.units,
        weather,
        status: 'success',
      },
    });
  }

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSubmit={setSubmittedSearch} />
      {submittedSearch && (
        <WeatherResult
          key={submittedSearch.city + submittedSearch.units}
          search={submittedSearch}
          onAdd={addLocation}
        />
      )}
      <SavedLocations locations={locations} dispatch={dispatch} />
      <ErrorBoundary>
        <ErrorTriggerButton />
      </ErrorBoundary>
    </main>
  );
}
