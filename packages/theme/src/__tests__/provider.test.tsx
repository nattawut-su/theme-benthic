import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BenthicProvider, useLayout } from '@/layout/context/layoutcontext';
import type { BenthicConfigStorage, LayoutConfig } from '@/types/layout';

function createDeferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const TestConsumer = () => {
  const {
    layoutConfig,
    setLayoutConfig,
    resetLayoutConfig,
    saveLayoutConfig,
    discardLayoutConfig,
    reloadLayoutConfig,
    hasUnsavedConfig,
    isConfigLoading,
    isConfigSaving,
    configError,
    isConfigFullyLocked,
    layoutState,
    openConfigSidebar,
  } = useLayout();
  return (
    <div>
      <span data-testid="preset">{layoutConfig.theme}</span>
      <span data-testid="topbar">{layoutConfig.topbarStyle}</span>
      <span data-testid="mode">{layoutConfig.menuMode}</span>
      <span data-testid="radius">{layoutConfig.radius}</span>
      <span data-testid="scale">{layoutConfig.scale}</span>
      <span data-testid="scheme">{layoutConfig.colorScheme}</span>
      <span data-testid="unsaved">{String(hasUnsavedConfig)}</span>
      <span data-testid="loading">{String(isConfigLoading)}</span>
      <span data-testid="saving">{String(isConfigSaving)}</span>
      <span data-testid="locked">{String(isConfigFullyLocked)}</span>
      <span data-testid="sidebar-open">{String(layoutState.configSidebarVisible)}</span>
      <span data-testid="error">{configError instanceof Error ? configError.message : ''}</span>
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
      <button
        type="button"
        onClick={() =>
          setLayoutConfig((prev) => ({
            ...prev,
            colorScheme: prev.colorScheme === 'dark' ? 'light' : 'dark',
          }))
        }
      >
        Toggle Scheme
      </button>
      <button
        type="button"
        onClick={() => setLayoutConfig((prev) => ({ ...prev, scale: prev.scale + 1 }))}
      >
        Inc Scale
      </button>
      <button type="button" onClick={() => void saveLayoutConfig()}>
        Save Config
      </button>
      <button type="button" onClick={discardLayoutConfig}>
        Discard Config
      </button>
      <button type="button" onClick={() => void resetLayoutConfig()}>
        Reset Config
      </button>
      <button type="button" onClick={() => void reloadLayoutConfig()}>
        Reload Config
      </button>
      <button type="button" onClick={openConfigSidebar}>
        Open Sidebar
      </button>
    </div>
  );
};

describe('BenthicProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme-preset');
    document.documentElement.removeAttribute('data-topbar-style');
    document.documentElement.removeAttribute('data-mantine-color-scheme');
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

  it('does not overwrite pre-hydration attributes back to defaults before localStorage loads', async () => {
    window.localStorage.setItem(
      'benthic-layout-config',
      JSON.stringify({ theme: 'indigo', topbarStyle: 'surface' })
    );
    document.documentElement.setAttribute('data-theme-preset', 'indigo');
    document.documentElement.setAttribute('data-topbar-style', 'surface');

    const setAttrSpy = vi.spyOn(document.documentElement, 'setAttribute');

    render(
      <BenthicProvider>
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
      expect(screen.getByTestId('topbar')).toHaveTextContent('surface');
    });

    expect(setAttrSpy).not.toHaveBeenCalledWith('data-theme-preset', 'benthic');
    expect(setAttrSpy).not.toHaveBeenCalledWith('data-topbar-style', 'brand');
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('indigo');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');

    setAttrSpy.mockRestore();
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

  it('hydrates from async configStorage without firing onConfigChange and supports fallback reset', async () => {
    const loadDeferred = createDeferred<Partial<LayoutConfig> | null>();
    const onConfigChange = vi.fn();
    const onConfigReset = vi.fn();
    const save = vi.fn(async () => {});

    const storage: BenthicConfigStorage = {
      load: vi.fn(() => loadDeferred.promise),
      save,
    };

    render(
      <BenthicProvider
        configStorage={storage}
        onConfigChange={onConfigChange}
        onConfigReset={onConfigReset}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    expect(screen.getByTestId('loading')).toHaveTextContent('true');

    await act(async () => {
      loadDeferred.resolve({
        theme: 'indigo',
        menuMode: 'mini' as LayoutConfig['menuMode'],
        colorScheme: 'dark',
        scale: 15,
      });
      await loadDeferred.promise;
    });

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
      expect(screen.getByTestId('mode')).toHaveTextContent('slim');
      expect(screen.getByTestId('scheme')).toHaveTextContent('dark');
      expect(screen.getByTestId('scale')).toHaveTextContent('15');
    });
    expect(onConfigChange).not.toHaveBeenCalled();

    // Reset without remove() falls back to save(initialConfig)
    await act(async () => {
      fireEvent.click(screen.getByText('Reset Config'));
    });

    await waitFor(() => {
      expect(save).toHaveBeenCalledWith(
        expect.objectContaining({
          theme: 'benthic',
          menuMode: 'static',
          colorScheme: 'light',
          scale: 14,
        })
      );
      expect(onConfigReset).toHaveBeenCalledTimes(1);
    });
  });

  it('does not re-fetch on inline configStorage re-renders, but reloads when storageKey changes or reloadLayoutConfig is called', async () => {
    const load = vi
      .fn<() => Promise<Partial<LayoutConfig> | null>>()
      .mockResolvedValueOnce({ theme: 'indigo' })
      .mockResolvedValueOnce({ theme: 'green' })
      .mockResolvedValueOnce({ theme: 'orange' });
    const save = vi.fn();

    const { rerender } = render(
      <BenthicProvider storageKey="user-1" configStorage={{ load, save }}>
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    });
    expect(load).toHaveBeenCalledTimes(1);

    // Re-render with brand-new inline configStorage object & same storageKey
    rerender(
      <BenthicProvider storageKey="user-1" configStorage={{ load, save }}>
        <TestConsumer />
      </BenthicProvider>
    );
    expect(load).toHaveBeenCalledTimes(1);

    // Change storageKey (e.g. user switched after login)
    rerender(
      <BenthicProvider storageKey="user-2" configStorage={{ load, save }}>
        <TestConsumer />
      </BenthicProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('green');
    });
    expect(load).toHaveBeenCalledTimes(2);

    // Explicit reloadLayoutConfig()
    await act(async () => {
      fireEvent.click(screen.getByText('Reload Config'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('orange');
    });
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('coalesces rapid async saves in auto mode into a serial queue without out-of-order writes', async () => {
    const firstSave = createDeferred<void>();
    const secondSave = createDeferred<void>();
    const savedScales: number[] = [];
    const onConfigChange = vi.fn();

    const storage: BenthicConfigStorage = {
      load: () => null,
      save: vi.fn((cfg: LayoutConfig) => {
        savedScales.push(cfg.scale);
        if (savedScales.length === 1) return firstSave.promise;
        return secondSave.promise;
      }),
    };

    render(
      <BenthicProvider
        defaultConfig={{ scale: 12 }}
        configStorage={storage}
        onConfigChange={onConfigChange}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    const incBtn = screen.getByText('Inc Scale');

    fireEvent.click(incBtn); // 13 -> starts firstSave immediately
    fireEvent.click(incBtn); // 14 -> coalesced into pending
    fireEvent.click(incBtn); // 15 -> replaces pending with latest (15)

    expect(savedScales).toEqual([13]);

    await act(async () => {
      firstSave.resolve();
      await firstSave.promise;
    });

    await waitFor(() => {
      expect(savedScales).toEqual([13, 15]);
    });

    await act(async () => {
      secondSave.resolve();
      await secondSave.promise;
    });

    await waitFor(() => {
      expect(onConfigChange).toHaveBeenLastCalledWith(expect.objectContaining({ scale: 15 }));
    });
  });

  it('resets colorScheme to initialConfig when custom configStorage returns null (multi-user shared browser)', async () => {
    window.localStorage.setItem('benthic-color-scheme', 'dark');

    const storage: BenthicConfigStorage = {
      load: async () => null,
      save: async () => {},
    };

    render(
      <BenthicProvider defaultConfig={{ colorScheme: 'light' }} configStorage={storage}>
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('scheme')).toHaveTextContent('light');
      expect(window.localStorage.getItem('benthic-color-scheme')).toBe('light');
    });
  });

  it('supports configSaveMode="manual" with live preview, discard, committed-only colorScheme cache, and retry on save error', async () => {
    const save = vi
      .fn<(cfg: LayoutConfig) => Promise<void>>()
      .mockRejectedValueOnce(new Error('Backend 500'))
      .mockResolvedValueOnce(undefined);
    const onConfigChange = vi.fn();
    const onStorageError = vi.fn();

    const storage: BenthicConfigStorage = {
      load: () => null,
      save,
    };

    render(
      <BenthicProvider
        configStorage={storage}
        configSaveMode="manual"
        onConfigChange={onConfigChange}
        onStorageError={onStorageError}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    expect(screen.getByTestId('unsaved')).toHaveTextContent('false');

    // Edit preset & toggle dark scheme as draft preview
    fireEvent.click(screen.getByText('Update Config'));
    fireEvent.click(screen.getByText('Toggle Scheme'));

    expect(screen.getByTestId('preset')).toHaveTextContent('teal');
    expect(screen.getByTestId('scheme')).toHaveTextContent('dark');
    expect(screen.getByTestId('unsaved')).toHaveTextContent('true');
    expect(save).not.toHaveBeenCalled();
    expect(onConfigChange).not.toHaveBeenCalled();
    // Committed-only colorScheme cache: manual draft must not write 'dark' to localStorage yet
    expect(window.localStorage.getItem('benthic-color-scheme')).not.toBe('dark');

    // Discard reverts both layoutConfig and colorScheme
    fireEvent.click(screen.getByText('Discard Config'));
    expect(screen.getByTestId('preset')).toHaveTextContent('benthic');
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');
    expect(screen.getByTestId('unsaved')).toHaveTextContent('false');

    // Edit again and click Save (first attempt fails)
    fireEvent.click(screen.getByText('Update Config'));
    fireEvent.click(screen.getByText('Toggle Scheme'));
    await act(async () => {
      fireEvent.click(screen.getByText('Save Config'));
    });

    await waitFor(() => {
      expect(onStorageError).toHaveBeenCalledWith(expect.any(Error), 'save');
      expect(screen.getByTestId('error')).toHaveTextContent('Backend 500');
      expect(screen.getByTestId('unsaved')).toHaveTextContent('true');
      expect(onConfigChange).not.toHaveBeenCalled();
    });

    // Retry Save succeeds
    await act(async () => {
      fireEvent.click(screen.getByText('Save Config'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('unsaved')).toHaveTextContent('false');
      expect(screen.getByTestId('error')).toHaveTextContent('');
      expect(onConfigChange).toHaveBeenCalledTimes(1);
      expect(window.localStorage.getItem('benthic-color-scheme')).toBe('dark');
    });
  });

  it('keeps UI unchanged on pessimistic reset failure and reports error', async () => {
    const onConfigReset = vi.fn();
    const onStorageError = vi.fn();

    const storage: BenthicConfigStorage = {
      load: async () => ({ theme: 'indigo' }),
      save: async () => {},
      remove: async () => {
        throw new Error('Delete failed');
      },
    };

    render(
      <BenthicProvider
        configStorage={storage}
        onConfigReset={onConfigReset}
        onStorageError={onStorageError}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Reset Config'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
      expect(screen.getByTestId('error')).toHaveTextContent('Delete failed');
      expect(onStorageError).toHaveBeenCalledWith(expect.any(Error), 'remove');
      expect(onConfigReset).not.toHaveBeenCalled();
    });
  });

  it('disables all localStorage reads and writes when configStorage is null', async () => {
    window.localStorage.setItem('benthic-layout-config', JSON.stringify({ theme: 'pink' }));
    window.localStorage.setItem('benthic-color-scheme', 'dark');
    const onConfigChange = vi.fn();

    render(
      <BenthicProvider
        defaultConfig={{ theme: 'indigo', colorScheme: 'light' }}
        configStorage={null}
        onConfigChange={onConfigChange}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');

    fireEvent.click(screen.getByText('Update Config'));
    expect(screen.getByTestId('preset')).toHaveTextContent('teal');
    expect(onConfigChange).toHaveBeenCalledTimes(1);
    // Original localStorage untouched
    expect(JSON.parse(window.localStorage.getItem('benthic-layout-config') ?? '{}').theme).toBe(
      'pink'
    );
    expect(window.localStorage.getItem('benthic-color-scheme')).toBe('dark');
  });

  it('does not overwrite user edits if slow mount load resolves later', async () => {
    const loadDeferred = createDeferred<Partial<LayoutConfig> | null>();
    const storage: BenthicConfigStorage = {
      load: () => loadDeferred.promise,
      save: () => {},
    };

    render(
      <BenthicProvider configStorage={storage}>
        <TestConsumer />
      </BenthicProvider>
    );

    fireEvent.click(screen.getByText('Update Config'));
    expect(screen.getByTestId('preset')).toHaveTextContent('teal');

    await act(async () => {
      loadDeferred.resolve({ theme: 'orange' });
      await loadDeferred.promise;
    });

    expect(screen.getByTestId('preset')).toHaveTextContent('teal');
  });

  it('enforces full configLocked by ignoring storage, mutations, and sidebar open', async () => {
    window.localStorage.setItem('benthic-layout-config', JSON.stringify({ theme: 'pink' }));
    window.localStorage.setItem('benthic-color-scheme', 'dark');
    const load = vi.fn(async () => ({ theme: 'orange' as const }));
    const save = vi.fn();

    render(
      <BenthicProvider
        defaultConfig={{ theme: 'indigo', colorScheme: 'light', topbarStyle: 'brand' }}
        configStorage={{ load, save }}
        configLocked
      >
        <TestConsumer />
      </BenthicProvider>
    );

    expect(screen.getByTestId('locked')).toHaveTextContent('true');
    expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');
    expect(load).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Update Config'));
    fireEvent.click(screen.getByText('Toggle Scheme'));
    fireEvent.click(screen.getByText('Open Sidebar'));

    expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');
    expect(screen.getByTestId('sidebar-open')).toHaveTextContent('false');
    expect(save).not.toHaveBeenCalled();
  });

  it('enforces partial configLocked while allowing unlocked fields to change', async () => {
    const storage: BenthicConfigStorage = {
      load: async () => ({ theme: 'pink', topbarStyle: 'surface', menuMode: 'slim', radius: 'xl' }),
      save: vi.fn(),
    };

    render(
      <BenthicProvider
        defaultConfig={{ theme: 'indigo', topbarStyle: 'brand' }}
        configStorage={storage}
        configLocked={{ theme: true, topbarStyle: true }}
      >
        <TestConsumer />
      </BenthicProvider>
    );

    await waitFor(() => {
      // Locked fields pinned to defaultConfig despite storage returning pink/surface
      expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
      expect(screen.getByTestId('topbar')).toHaveTextContent('brand');
      // Unlocked fields hydrated from storage
      expect(screen.getByTestId('mode')).toHaveTextContent('slim');
      expect(screen.getByTestId('radius')).toHaveTextContent('xl');
    });

    fireEvent.click(screen.getByText('Update Config'));
    expect(screen.getByTestId('preset')).toHaveTextContent('indigo');
    expect(screen.getByTestId('topbar')).toHaveTextContent('brand');
    expect(screen.getByTestId('radius')).toHaveTextContent('lg');
  });
});
