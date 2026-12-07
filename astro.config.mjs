// @ts-check
import { defineConfig } from 'astro/config';

// Clean URLs: every page is served as /page-name/ (with a trailing slash).
export default defineConfig({
  site: 'https://doorstotherapy.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
});
