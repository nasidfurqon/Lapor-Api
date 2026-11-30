<!--
	CitizenHomePage «boundary» — class-UC-02; layar storyboard S3 Beranda Warga.
	Kerangka saja: UC-02 hanya membuka layar ini (research R-11). Isi layar milik UC-03.
-->
<script lang="ts">
	import { AppBar } from '#shared/ui';
</script>

<main class="layar">
	<AppBar title="Beranda Warga" />
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		padding: 0 var(--layar-padding) var(--layar-padding);
	}
</style>
