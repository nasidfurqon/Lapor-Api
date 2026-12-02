<!--
	Icon — design.md §6 (Design System 2.0 · 04 Ikon). Komponen bersama.
	Ikon garis 24 px, goresan 1,8, ujung membulat; warna mengikuti currentColor.
	Ikon "api" hanya untuk hal yang berkaitan dengan laporan kebakaran.
	Tanpa label → dekoratif (aria-hidden). Dengan label → role="img" + aria-label.
-->
<script lang="ts" module>
	export type IconName =
		| 'beranda'
		| 'laporan'
		| 'peta'
		| 'instansi'
		| 'riwayat'
		| 'notifikasi'
		| 'akun'
		| 'cari'
		| 'pengaturan'
		| 'lokasi'
		| 'kamera'
		| 'telepon'
		| 'cek'
		| 'silang'
		| 'panah'
		| 'kembali'
		| 'api'
		| 'ekspor'
		| 'kirim'
		| 'tambah'
		| 'filter'
		| 'peringatan';

	// Isi SVG statis (viewBox 0 0 24 24), digambar ulang mengikuti bentuk ikon Figma.
	const PATHS: Readonly<Record<IconName, string>> = {
		beranda: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
		laporan:
			'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
		peta: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
		instansi:
			'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.8.7 3 2.6 3.4 5.2"/>',
		riwayat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		notifikasi: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/>',
		akun: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
		cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
		pengaturan:
			'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
		lokasi:
			'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
		kamera:
			'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',
		telepon:
			'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 12l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 4a1 1 0 0 1 1-1z"/>',
		cek: '<path d="M4.5 12 9 16.5 18.5 7"/>',
		silang: '<path d="M6 6l12 12M18 6 6 18"/>',
		panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
		kembali: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
		api: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
		ekspor: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
		kirim: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
		tambah: '<path d="M12 5v14M5 12h14"/>',
		filter: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>',
		// UC-08: lencana Prioritas Darurat (design.md §7.4a, §4)
		peringatan: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>'
	};
</script>

<script lang="ts">
	interface Props {
		name: IconName;
		/** Ukuran CSS, mis. 'var(--ikon-ukuran-s)'. Bawaan: var(--ikon-ukuran) = 24 px. */
		size?: string;
		/** Isi bila ikon berdiri tanpa teks pendamping (design.md §10). */
		label?: string;
	}

	let { name, size = 'var(--ikon-ukuran)', label }: Props = $props();
</script>

<svg
	class="ikon"
	viewBox="0 0 24 24"
	style:width={size}
	style:height={size}
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- konstanta statis di atas, bukan masukan pengguna -->
	{@html PATHS[name]}
</svg>

<style>
	.ikon {
		flex-shrink: 0;
		fill: none;
		stroke: currentColor;
		stroke-width: var(--ikon-goresan);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
