import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const rootDir = import.meta.dirname;

/**
 * CSP chặt (Hồ sơ 01 §7: "CSP chặt; không tải tài nguyên ngoài").
 * Chỉ chèn khi build; chế độ dev cần HMR (inline/eval) nên không áp dụng.
 * connect-src 'self' cho phép REST và SSE cùng gốc; mọi gốc khác bị chặn.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, rootDir, 'VITE_');
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080';

  return {
    plugins: [
      react(),
      tailwindcss(),
      cspPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'audio/alert-level-1.wav',
          'audio/alert-level-2.wav',
          'audio/alert-level-3.wav',
          'audio/alert-level-4.wav',
        ],
        manifest: {
          id: '/',
          name: 'Hệ thống Giám sát An toàn Trường học',
          short_name: 'AnToanTH',
          description: 'UI Shell vận hành, xác minh cảnh báo và quản lý giám sát an toàn trường học.',
          theme_color: '#0F172A',
          background_color: '#090D16',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          lang: 'vi',
          icons: [
            {src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
            {src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
            {src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,wav}'],
          // feature-status.json PHẢI luôn lấy mới từ mạng (Hồ sơ 00 §5.3 quy tắc 5): không precache.
          globIgnores: ['**/feature-status.json', '**/assets/aistudio/**'],
        },
        devOptions: {enabled: false},
      }),
      // Chép src/assets vào dist/ để các URL gốc kiểu "/src/assets/..." còn hoạt động khi build.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {alias: {'@': path.resolve(rootDir, '.')}},
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Nối dịch vụ thật khi chạy dev: REST và SSE cùng đi qua /api (cookie cùng gốc, không cần CORS).
      proxy: {
        '/api': {target: apiTarget, changeOrigin: false, ws: false},
      },
    },
  };
});
