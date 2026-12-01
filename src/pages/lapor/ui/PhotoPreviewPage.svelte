<!--
	PhotoPreviewPage «boundary» — class-UC-03; layar S3b Pratinjau Foto (rincian langkah 2).
	Ulangi → PV -> RS : retakePhoto(); Lanjutkan → PV -> RS : acceptPhoto().
-->
<script lang="ts">
	import { AppBar, Button } from '#shared/ui';
	import { CONTINUE_LABEL, PREVIEW_TITLE, RETAKE_LABEL } from '../config/messages';
	import { photoPreviewView } from '../model/photo-preview-page.svelte';

	interface Props {
		onRetake: () => void;
		onAccept: () => void;
	}

	let { onRetake, onAccept }: Props = $props();
</script>

<main class="layar">
	<AppBar title={PREVIEW_TITLE} />
	{#if photoPreviewView.photoUrl}
		<img class="foto" src={photoPreviewView.photoUrl} alt="Foto titik api" />
	{/if}
	<div class="aksi">
		<Button onclick={onAccept}>{CONTINUE_LABEL}</Button>
		<Button variant="garis" onclick={onRetake}>{RETAKE_LABEL}</Button>
	</div>
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.foto {
		width: 100%;
		height: auto;
		border-radius: var(--sudut-l);
		object-fit: contain;
		background: var(--latar-gelap);
	}

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
