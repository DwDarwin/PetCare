import { vi } from 'vitest';

/**
 * Reemplaza `window.location` por un objeto controlado para poder
 * comprobar navegaciones sin que jsdom intente navegar de verdad.
 */
export function interceptarNavegacion({ pathname = '/prueba', search = '' } = {}) {
  const original = window.location;
  const assign = vi.fn();
  const destino = {
    pathname,
    search,
    href: '',
    assign,
    replace: vi.fn(),
    reload: vi.fn(),
  };

  Object.defineProperty(window, 'location', {
    configurable: true,
    value: destino,
  });

  return {
    assign,
    destino,
    restaurar() {
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: original,
      });
    },
  };
}
