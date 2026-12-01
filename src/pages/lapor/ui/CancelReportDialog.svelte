<!--
	CancelReportDialog «boundary» — class-UC-03; S4c Konfirmasi Batal (spec 4a), design.md §7.12 (DS Mobile v0.7: tombol Tidak gaya Teks, Ya gaya Bahaya, rata kanan).
	Ya → CD -> RS : discardReport() lalu CD -> CH : open() (P-1d); Tidak → CD -> RF : resumeEditing().
-->
<script lang="ts">
	import { Button } from '#shared/ui';
	import { CANCEL_TITLE, NO_LABEL, YES_LABEL } from '../config/messages';
	import { reportFormPage } from '../model/report-form-page.svelte';

	interface Props {
		onDiscard: () => void;
		onHome: () => void;
	}

	let { onDiscard, onHome }: Props = $props();

	function confirm(): void {
		onDiscard();
		onHome();
	}
</script>

<div class="redup">
	<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="judul-batal">
		<h3 id="judul-batal" class="judul">{CANCEL_TITLE}</h3>
		<div class="aksi">
			<Button variant="teks" full={false} onclick={() => reportFormPage.resumeEditing()}
				>{NO_LABEL}</Button
			>
			<Button variant="bahaya" full={false} onclick={confirm}>{YES_LABEL}</Button>
		</div>
	</div>
</div>

<style>
	.redup {
		position: fixed;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--layar-padding);
		background: var(--latar-redup);
	}

	.dialog {
		box-sizing: border-box;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		padding: var(--ruang-6);
		border-radius: var(--sudut-xl);
		background: var(--latar-permukaan);
		box-shadow: var(--bayangan-lembar);
	}

	.judul {
		margin: 0;
		font-family: var(--huruf-isi);
		font-size: var(--h3-ukuran);
		line-height: var(--h3-tinggi);
		font-weight: var(--h3-tebal);
		color: var(--teks-utama);
	}

	.aksi {
		display: flex;
		justify-content: flex-end;
		gap: var(--ruang-2);
	}
</style>
