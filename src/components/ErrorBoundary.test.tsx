import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Thrower({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('boom');
  }
  return <p>ok</p>;
}

function ThrowString(): never {
  // oxlint-disable-next-line no-throw-literal, unicorn/throw-new-error
  throw 'bad';
}

describe('ErrorBoundary', () => {
  it('shows fallback when child throws and resets', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const { rerender } = render(
      <ErrorBoundary>
        <Thrower shouldThrow={true} />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong: boom');
    expect(consoleError).toHaveBeenCalled();

    rerender(
      <ErrorBoundary>
        <Thrower shouldThrow={false} />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('ok')).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('shows unknown message for non-Error throws', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowString />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Unknown render error');
    consoleError.mockRestore();
  });
});
