import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync } from 'node:fs';
import { resolve } from 'node:path';

const raiz = process.cwd();

/**
 * Copia las imágenes y logos de `assets/` a `dist/assets/` al compilar.
 * En desarrollo Vite ya sirve `assets/` desde la raíz, pero en producción
 * es necesario que esos archivos existan dentro de `dist/`.
 */
function copiarAssets() {
  return {
    name: 'petcare-copiar-assets',
    apply: 'build',
    closeBundle() {
      cpSync(resolve(raiz, 'assets'), resolve(raiz, 'dist/assets'), {
        recursive: true,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), copiarAssets()],
  server: {
    port: 5173,
    open: '/inicio.html',
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve(raiz, 'index.html'),
        inicio: resolve(raiz, 'inicio.html'),
        profesionales: resolve(raiz, 'profesionales.html'),
        servicio: resolve(raiz, 'servicio.html'),
        acceso: resolve(raiz, 'acceso.html'),
        panelFamilia: resolve(raiz, 'panel-familia.html'),
        panelProfesional: resolve(raiz, 'panel-profesional.html'),
      },
    },
  },
});
