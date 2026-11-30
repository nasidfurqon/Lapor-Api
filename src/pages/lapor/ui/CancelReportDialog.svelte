<!--
	CancelReportDialog «boundary» — class-UC-03; S4c Konfirmasi Batal (spec 4a), design.md §7.12.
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
			<Button onclick={confirm}>{YES_LABEL}</Button>
			<Button variant="garis" onclick={() => reportFormPage.resumeEditing()}>{NO_LABEL}</Button>
		</div>
	</div>
</div>

<style>
	.redup {
		position: fixed;
		inset: 0;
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
		gap: var(--ruang-4);
		padding: var(--layar-padding);
		border-radius: var(--sudut-xl);
		background: var(--latar-permukaan);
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
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
