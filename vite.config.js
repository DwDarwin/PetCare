import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const raiz = process.cwd();

export default defineConfig({
  plugins: [react()],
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
