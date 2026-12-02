import { apiClient } from './client';

/**
 * Aksi Svelte `use:apiPhoto={url}` untuk <img> foto laporan (docs/03-api/kesesuaian-api-web.md B.6).
 * Foto API tim web butuh header Authorization, jadi diambil lewat ApiClient.loadPhoto() lalu
 * dipasang sebagai object URL. URL lain (mock, blob:) dipasang apa adanya.
 */
export function apiPhoto(node: HTMLImageElement, url: string) {
	let current = url;

	function load(target: string): void {
		current = target;
		node.removeAttribute('src');
		if (target === '') return;
		void apiClient.loadPhoto(target).then((src) => {
			if (current === target && src !== '') node.src = src;
		});
	}

	load(url);
	return {
		update(next: string): void {
			if (next !== current) load(next);
		}
	};
}
