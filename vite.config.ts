import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function resolvePublicSiteUrl(): string {
  const custom = process.env.VITE_SITE_URL?.trim();
  if (custom) {
    return custom.replace(/\/+$/, '');
  }
  const netlifyUrl = process.env.URL?.trim();
  if (netlifyUrl && netlifyUrl.startsWith('http')) {
    return netlifyUrl.replace(/\/+$/, '');
  }
  const ghRepo = process.env.GITHUB_REPOSITORY?.trim();
  if (ghRepo && ghRepo.includes('/')) {
    const [owner, repo] = ghRepo.split('/');
    if (owner && repo) {
      if (repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) {
        return `https://${owner}.github.io`;
      }
      return `https://${owner}.github.io/${repo}`;
    }
  }
  return 'https://official-ikmedia.github.io/aqiqah-atharrazza';
}

export default defineConfig(() => {
  const siteOrigin = resolvePublicSiteUrl();

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resolve-social-preview-urls',
        transformIndexHtml(html) {
          if (!siteOrigin) {
            return html;
          }
          const absolutePreviewUrl = `${siteOrigin}/assets/aistudio/Azza_d24cc410.jpeg`;
          const updatedHtml = html
            .replace(/\.\/assets\/aistudio\/Azza_d24cc410\.jpeg/g, absolutePreviewUrl)
            .replace(
              /<meta property="og:type" content="website" \/>/,
              `<meta property="og:type" content="website" />\n    <meta property="og:url" content="${siteOrigin}/" />\n    <link rel="canonical" href="${siteOrigin}/" />`
            );
          return updatedHtml;
        },
      },
      // Copies src/assets into dist/ and mirrors build output into docs/
      // so GitHub Pages works both via GitHub Actions (dist/) and Branch (/docs).
      {
        name: 'copy-unbundled-src-assets-and-docs',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const docsDir = path.resolve(__dirname, 'docs');
          if (fs.existsSync(distDir)) {
            fs.rmSync(docsDir, {recursive: true, force: true});
            fs.cpSync(distDir, docsDir, {recursive: true, force: true});
            const indexHtml = path.join(docsDir, 'index.html');
            const notFoundHtml = path.join(docsDir, '404.html');
            if (fs.existsSync(indexHtml)) {
              fs.copyFileSync(indexHtml, notFoundHtml);
            }
            fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'qrcode'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
