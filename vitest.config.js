import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['pruebas/unitarias/**/*.test.{js,jsx}', 'pruebas/integracion/**/*.test.{js,jsx}'],
    setupFiles: ['pruebas/configuracion/setup.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['js/**/*.js', 'src/**/*.{js,jsx}'],
      exclude: [
        'js/paginas/**',
        'js/main.js',
        'src/entradas/**',
        'js/datos/semilla/**',
      ],
      thresholds: {
        statements: 85,
        branches: 85,
        functions: 85,
        lines: 85,
      },
    },
  },
});
