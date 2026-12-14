import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// UPDATE `site` to your final custom domain (e.g. 'https://jaydip.dev') before deploying.
export default defineConfig({
  site: 'https://jaydip-pawar.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/resume-print'),
    }),
  ],
  build: {
    inlineStylesheets: 'always',
  },
  devToolbar: {
    enabled: false,
  },
});
