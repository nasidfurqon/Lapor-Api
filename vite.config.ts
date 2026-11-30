import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Capacitor loads the static SPA from the webDir in capacitor.config.ts.
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				fallback: 'index.html',
				precompress: false
			}),

			// FSD: rute SvelteKit hanya di lapisan app (CLAUDE.md §4, research R-01).
			// Impor antar-lapisan memakai subpath imports di package.json (#pages/*, #shared/*, ...).
			files: {
				routes: 'src/app/routes'
			}
		})
	]
});
