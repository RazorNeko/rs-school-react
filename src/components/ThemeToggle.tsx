import { useThemeContext } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeContext();

  return (
    <button type="button" onClick={toggleTheme}>
      {theme === 'light' ? 'Dark theme' : 'Light theme'}
    </button>
  );
}
