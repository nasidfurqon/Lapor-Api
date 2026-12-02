<!--
	PhotoCarousel — foto laporan di bagian Data Laporan (UC-05 FR-007a) dan detail kejadian (UC-08 FR-005).
	Satu laporan berisi satu foto (UC-03 rincian langkah 2; API web menyimpan satu foto per laporan),
	jadi hanya satu foto yang ditampilkan, tanpa geser dan tanpa penanda "1 / N" (clarify 2026-12-02).
	Foto API diambil dengan token lewat apiPhoto (docs/03-api/kesesuaian-api-web.md B.6).
-->
<script lang="ts">
	import { apiPhoto } from '#shared/api';
	import { PHOTO_ALT } from '../config/messages';

	interface Props {
		url: string;
	}

	let { url }: Props = $props();
</script>

<img class="foto" use:apiPhoto={url} alt={PHOTO_ALT} />

<style>
	.foto {
		display: block;
		width: 100%;
		height: var(--foto-detail-tinggi);
		object-fit: cover;
		border-radius: var(--sudut-m);
		background: var(--latar-lembut);
	}
</style>
