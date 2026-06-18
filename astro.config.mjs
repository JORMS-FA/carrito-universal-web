import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'http://localhost:4321',
  integrations: [react(), tailwind()],
  devToolbar: { enabled: true },
  server: { host: true, port: 4321 },
  vite: { optimizeDeps: { include: ['@supabase/supabase-js'] } },
});