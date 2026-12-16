import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv, Plugin } from 'vite';

const currentDir = import.meta.dirname || path.dirname(fileURLToPath(import.meta.url));

function seoAppUrlPlugin(appUrl: string): Plugin {
  const normalizedUrl = appUrl.trim().replace(/\/+$/, '') || 'http://localhost:3000';
  return {
    name: 'sonikra-seo-app-url',
    transformIndexHtml(html) {
      return html.replace(/__APP_URL__/g, normalizedUrl);
    },
    closeBundle() {
      const distDir = path.resolve(currentDir, 'dist');
      for (const fileName of ['robots.txt', 'sitemap.xml']) {
        const targetFile = path.join(distDir, fileName);
        if (fs.existsSync(targetFile)) {
          const content = fs.readFileSync(targetFile, 'utf-8');
          fs.writeFileSync(targetFile, content.replace(/__APP_URL__/g, normalizedUrl), 'utf-8');
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, currentDir, '');
  const vercelProdUrl = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  const appUrl =
    process.env.APP_URL ||
    env.APP_URL ||
    (vercelProdUrl ? `https://${vercelProdUrl}` : '') ||
    'http://localhost:3000';

  // Suporta automaticamente variáveis da integração Vercel + Supabase (VITE_*, NEXT_PUBLIC_*, SUPABASE_*)
  // Apenas URL pública e chave pública anon/publishable são injetadas no bundle cliente.
  const supabasePublicUrl = (
    process.env.VITE_SUPABASE_URL ||
    env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    env.SUPABASE_URL ||
    ''
  ).trim();

  const supabasePublicAnonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  return {
    plugins: [react(), tailwindcss(), seoAppUrlPlugin(appUrl)],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabasePublicUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabasePublicAnonKey),
    },
    resolve: {
      alias: {
        '@': path.resolve(currentDir, '.'),
        'react-is': path.resolve(currentDir, 'src/shims/react-is.ts'),
        'tone': path.resolve(currentDir, 'src/shims/tone.ts'),
      },
    },
    build: {
      target: 'es2022',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react/') || id.includes('react-dom/')) {
                return 'vendor-react';
              }
              if (id.includes('recharts') || id.includes('d3-')) {
                return 'vendor-charts';
              }
              if (id.includes('jspdf') || id.includes('html2canvas')) {
                return 'vendor-pdf';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('@supabase')) {
                return 'vendor-supabase';
              }
              if (id.includes('motion')) {
                return 'vendor-motion';
              }
              return 'vendor-common';
            }
          },
        },
      },
      chunkSizeWarningLimit: 800,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Bloqueio rigoroso contra vazamento de arquivos confidenciais pelo servidor de desenvolvimento (CWE-200)
      fs: {
        deny: [
          '.env*',
          '*.sql',
          '*.zip',
          '*.bak',
          'backups/**',
          'backup_pre_execucao/**',
          'server.ts',
          'server.js',
        ],
      },
    },
  };
});
