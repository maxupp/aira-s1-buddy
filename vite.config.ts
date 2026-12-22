import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative, so the build also works below a path such as GitHub Pages uses.
  base: './',
  plugins: [svelte()],
})
