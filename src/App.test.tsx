import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { mockFetchWeather } from './services/mockWeather';

vi.mock('./services/mockWeather', () => ({
  mockFetchWeather: vi.fn(),
}));

const mockFetch = vi.mocked(mockFetchWeather);

async function searchFor(
  user: ReturnType<typeof userEvent.setup>,
  city: string,
  units: 'metric' | 'imperial' = 'metric',
) {
  await user.clear(screen.getByPlaceholderText('City'));
  await user.type(screen.getByPlaceholderText('City'), city);
  await user.selectOptions(screen.getByRole('combobox'), units);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}

describe('App — search', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    window.localStorage.clear();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows loading then weather result on submit', async () => {
    let resolveFetch!: (value: { tempC: number; code: number; fetchedAt: number }) => void;
    mockFetch.mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'Paris', 'imperial');

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    resolveFetch({ tempC: 54.5, code: 2, fetchedAt: 1000 });
    expect(await screen.findByText('Temperature: 54.5F')).toBeInTheDocument();
    expect(screen.getByText('City: Paris, Units: imperial')).toBeInTheDocument();
  });

  it('shows an error message when fetch fails', async () => {
    mockFetch.mockRejectedValue(new Error('Could not load weather for "error".'));
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'error');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load weather for "error".',
    );
  });
});

describe('App — saved locations add', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    window.localStorage.clear();
  });

  it('adds a location and prevents duplicates', async () => {
    mockFetch.mockResolvedValue({ tempC: 12.5, code: 2, fetchedAt: 1000 });
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'Paris');
    await screen.findByText('Temperature: 12.5C');
    await user.click(screen.getByRole('button', { name: 'Add to saved' }));
    await user.click(screen.getByRole('button', { name: 'Add to saved' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});

describe('App — saved locations actions', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    window.localStorage.clear();
  });

  it('refetches a saved location', async () => {
    mockFetch.mockResolvedValue({ tempC: 12.5, code: 2, fetchedAt: 1000 });
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'Paris');
    await screen.findByText('Temperature: 12.5C');
    await user.click(screen.getByRole('button', { name: 'Add to saved' }));

    mockFetch.mockResolvedValue({ tempC: 20, code: 1, fetchedAt: 2000 });
    await user.click(screen.getByRole('button', { name: 'Refetch' }));
    expect(await screen.findByText('20C')).toBeInTheDocument();
  });

  it('removes a saved location', async () => {
    mockFetch.mockResolvedValue({ tempC: 12.5, code: 2, fetchedAt: 1000 });
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'Paris');
    await screen.findByText('Temperature: 12.5C');
    await user.click(screen.getByRole('button', { name: 'Add to saved' }));

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.queryByRole('heading', { name: 'Saved Locations' })).not.toBeInTheDocument();
  });

  it('shows an error on refetch failure', async () => {
    mockFetch.mockResolvedValue({ tempC: 12.5, code: 2, fetchedAt: 1000 });
    const user = userEvent.setup();
    render(<App />);

    await searchFor(user, 'Paris');
    await screen.findByText('Temperature: 12.5C');
    await user.click(screen.getByRole('button', { name: 'Add to saved' }));

    mockFetch.mockRejectedValue(new Error('Network down'));
    await user.click(screen.getByRole('button', { name: 'Refetch' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
  });
});
