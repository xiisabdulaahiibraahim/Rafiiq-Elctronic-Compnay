import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, mode }) => {
  // The API port comes from the same .env file the server reads. Only the dev server may load it:
  // its NODE_ENV=development would otherwise put the slow development React in the build.
  const { PORT = '4100' } = command === 'serve' ? loadEnv(mode, '..', 'PORT') : {};
  const target = `http://localhost:${PORT}`;
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, strictPort: true, proxy: { '/api': target, '/uploads': target } },
  };
});
