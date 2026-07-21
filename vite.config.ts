import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env vars (works locally with .env files AND on Vercel with dashboard env vars)
  const env = loadEnv(mode, process.cwd(), '');

  // Priority: Vercel/CI env var (GEMINI_API_KEY or API_KEY) -> fallback to embedded key
  const geminiApiKey =
    env.GEMINI_API_KEY ||
    env.API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    'AIzaSyDbnrYWosK0-XxeyC0YbwV1rfWQ-iGHPyo';

  return {
    plugins: [react()],
    build: {
      outDir: 'dist',
      sourcemap: false,
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
            'vendor-ai': ['@google/genai']
          }
        }
      }
    },
    define: {
      // Defines process.env.API_KEY globally.
      // We target the specific key to avoid overwriting the 'process.env' object which might break other libraries.
      'process.env.API_KEY': JSON.stringify(geminiApiKey)
    }
  };
});
