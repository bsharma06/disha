// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://disha.example.in', // TODO: replace with real domain before launch
  integrations: [react()],
  i18n: {
    locales: ['hi', 'en'],
    defaultLocale: 'hi',
    routing: { prefixDefaultLocale: true },
  },
  vite: { plugins: [tailwindcss()] },
});
