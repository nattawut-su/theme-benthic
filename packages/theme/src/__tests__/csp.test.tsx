import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from '@mantine/core';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BenthicProvider } from '@/layout/context/layoutcontext';
import { BenthicColorSchemeScript } from '@/server';

function fixture(nonce?: string) {
  return (
    <BenthicProvider nonce={nonce}>
      <Box p={{ base: 4, sm: 8 }} />
    </BenthicProvider>
  );
}

describe('CSP', () => {
  it('passes a supplied nonce to all initial pre-hydration scripts', () => {
    const html = renderToStaticMarkup(<BenthicColorSchemeScript nonce="document" />);
    const container = document.createElement('div');
    container.innerHTML = html;
    const scripts = container.querySelectorAll('script');
    expect(scripts).toHaveLength(2);
    for (const script of scripts) {
      expect(script.getAttribute('nonce')).toBe('document');
    }

    const htmlNoNonce = renderToStaticMarkup(<BenthicColorSchemeScript />);
    const containerNoNonce = document.createElement('div');
    containerNoNonce.innerHTML = htmlNoNonce;
    expect(containerNoNonce.querySelector('script[nonce]')).toBeNull();
  });

  it('keeps the original document nonce when navigation supplies a new one', () => {
    const { container, rerender, unmount } = render(fixture('document'));
    const check = () => {
      const styles = container.querySelectorAll('style');
      expect(styles.length).toBeGreaterThan(1);
      for (const style of styles) expect(style.nonce).toBe('document');
    };
    check();
    rerender(fixture('navigation'));
    check();
    expect(Reflect.get(window, '__webpack_nonce__')).toBe('document');
    unmount();
    expect(Reflect.get(window, '__webpack_nonce__')).toBeUndefined();
  });

  it('keeps nonce optional', () => {
    const { container } = render(fixture());
    expect(container.querySelector('style')).not.toBeNull();
    expect(container.querySelector('style[nonce]')).toBeNull();
  });
});
