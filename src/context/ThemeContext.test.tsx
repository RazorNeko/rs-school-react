import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider, useThemeContext } from './ThemeContext';

function ThemeProbe() {
  const { theme, toggleTheme } = useThemeContext();
  return (
    <button type="button" onClick={toggleTheme}>
      {theme}
    </button>
  );
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe('ThemeProvider', () => {
  it('starts in light mode, sets the html attribute and writes localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('ignores an invalid saved theme and falls back to light', () => {
    localStorage.setItem('theme', 'neon');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent('light');
  });
});

describe('ThemeProvider — toggling and restoration', () => {
  it('toggles to dark and updates the html attribute and localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('restores a saved dark theme on mount', () => {
    localStorage.setItem('theme', 'dark');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('ignores an invalid saved theme and falls back to light', () => {
    localStorage.setItem('theme', 'neon');

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent('light');
  });
});

describe('ThemeProvider — provider boundary', () => {
  it('throws when used outside ThemeProvider', () => {
    expect(() => render(<ThemeProbe />)).toThrow(
      'useThemeContext must be used within ThemeProvider',
    );
  });
});
