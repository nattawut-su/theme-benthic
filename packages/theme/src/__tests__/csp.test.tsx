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
  it('passes a supplied nonce to the initial color scheme script', () => {
    const html = renderToStaticMarkup(<BenthicColorSchemeScript nonce="document" />);
    expect(html).toContain('nonce="document"');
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
