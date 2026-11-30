<!--
	LogoSymbol — design.md §1a (Design System 2.0 · 01 Logo, master "Logo/Simbol").
	"Pohon A": cemara berbentuk huruf A, api sebagai ruang negatif, tetes air di dalam api.
	Path diambil dari master Figma (viewBox 48). Warna mengikuti currentColor:
	putih hanya di atas gradasi api atau foto gelap; merah (brand/primer) di atas latar terang.
	Ukuran minimum 24 px (--logo-simbol-min).
-->
<script lang="ts">
	interface Props {
		size?: string;
		label?: string;
	}

	let { size = 'var(--ruang-12)', label }: Props = $props();
</script>

<svg
	class="logo"
	viewBox="0 0 48 48"
	style:width="max({size}, var(--logo-simbol-min))"
	style:height="max({size}, var(--logo-simbol-min))"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	<path
		fill-rule="evenodd"
		clip-rule="evenodd"
		d="M33.94 43.88h7.09a1.5 1.5 0 0 0 1.3-2.25L32.16 24a.75.75 0 0 1 .65-1.13h.76a.97.97 0 0 0 .84-1.46L25.14 5.34a1.31 1.31 0 0 0-2.28 0l-9.27 16.07a.97.97 0 0 0 .84 1.46h.76a.75.75 0 0 1 .65 1.13L5.67 41.63a1.5 1.5 0 0 0 1.3 2.25h7.09c.63 0 .94-.32.94-.94 0-3-1.13-6 .37-9.19 1.13-2.44 3-4.13 3.38-7.13.94 1.88 1.88 2.81 3 3.38-.75-5.25.94-10.5 4.13-14.25.75 5.44 7.5 9.94 7.87 19.13.19 3-.75 5.44-.75 8.06 0 .62.31.94.94.94Z"
	/>
	<path
		d="M24.38 31.13c1.5 3.18 4.12 4.68 4.12 7.31a4.13 4.13 0 0 1-8.25 0c0-2.63 2.63-4.13 4.13-7.31Z"
	/>
</svg>

<style>
	.logo {
		flex-shrink: 0;
		fill: currentColor;
	}
</style>
