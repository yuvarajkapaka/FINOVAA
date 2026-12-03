import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    // During development, calls to /api go to the backend on port 5000.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
