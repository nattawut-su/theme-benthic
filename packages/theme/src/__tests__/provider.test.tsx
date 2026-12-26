import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BenthicProvider, useLayout } from '@/layout/context/layoutcontext';

const TestConsumer = () => {
  const { layoutConfig, setLayoutConfig, resetLayoutConfig } = useLayout();
  return (
    <div>
      <span data-testid="preset">{layoutConfig.theme}</span>
      <span data-testid="topbar">{layoutConfig.topbarStyle}</span>
      <span data-testid="mode">{layoutConfig.menuMode}</span>
      <span data-testid="radius">{layoutConfig.radius}</span>
      <button
        type="button"
        onClick={() =>
          setLayoutConfig((prev) => ({
            ...prev,
            theme: 'teal',
            topbarStyle: 'surface',
            menuMode: 'slim',
            radius: 'lg',
          }))
        }
      >
        Update Config
      </button>
      <button type="button" onClick={resetLayoutConfig}>
        Reset Config
      </button>
    </div>
  );
};

describe('BenthicProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme-preset');
    document.documentElement.removeAttribute('data-topbar-style');
  });

  it('applies defaultConfig and syncs DOM attributes', async () => {
    render(
      <BenthicProvider defaultConfig={{ theme: 'indigo', topbarStyle: 'surface' }}>
        <TestConsumer />
      </BenthicProvider>
    );

    expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    expect(screen.getByTestId('topbar')).toHaveTextContent('surface');

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-theme-preset')).toBe('indigo');
      expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');
    });
  });

  it('persists layoutConfig updates to localStorage and supports reset', async () => {
    const storageKey = 'test-benthic-config';
    render(
      <BenthicProvider storageKey={storageKey}>
        <TestConsumer />
      </BenthicProvider>
    );

    fireEvent.click(screen.getByText('Update Config'));

    expect(screen.getByTestId('preset')).toHaveTextContent('teal');
    expect(screen.getByTestId('topbar')).toHaveTextContent('surface');
    expect(screen.getByTestId('mode')).toHaveTextContent('slim');
    expect(screen.getByTestId('radius')).toHaveTextContent('lg');

    const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}');
    expect(stored.theme).toBe('teal');
    expect(stored.menuMode).toBe('slim');

    fireEvent.click(screen.getByText('Reset Config'));
    expect(screen.getByTestId('preset')).toHaveTextContent('benthic');
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('migrates legacy mini menuMode from localStorage to slim', async () => {
    const storageKey = 'test-benthic-legacy-mini';
    window.localStorage.setItem(storageKey, JSON.stringify({ menuMode: 'mini' }));

    render(
      <BenthicProvider storageKey={storageKey}>
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('mode')).toHaveTextContent('slim');
    });
  });
});
