import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Teste nunca lê nem grava a trava de cota real da máquina.
  test: { env: { INEMA_COTA_DB: '/tmp/inemaccbot-teste-sem-trava/state.sqlite' }, include: ['src/**/*.test.ts'], passWithNoTests: true },
});
