<!--
	CloseConfirmationDialog «boundary» — class-UC-10; layar storyboard S15d (FR-003), design.md §7.12 Dialog
	(Batal gaya Teks, Ya gaya Primer, rata kanan; pola StatusChangeDialog UC-09).
	Batal → CD -> CD : close() (5a); tetap aktif selama mengirim (research R-08).
	Ya → CD -> RHS : confirmClose() (prop onConfirm). Dialog tidak menutup sendiri: tetap terbuka dengan Ya
	memuat/nonaktif sampai jawaban API (FR-005a; design D-4), lalu ditutup ReportHistoryService.
	Layar detail ditinggalkan saat dialog terbuka → CD -> CD : close() (pelajaran UC-09 T034).
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Button } from '#shared/ui';
	import { CANCEL_LABEL, CONFIRM_LABEL, DIALOG_BODY, DIALOG_TITLE } from '../config/messages';
	import {
		closeConfirmationDialog,
		closeConfirmationDialogState
	} from '../model/close-confirmation-dialog.svelte';

	interface Props {
		onConfirm: () => void;
	}

	let { onConfirm }: Props = $props();

	onDestroy(() => closeConfirmationDialog.close());
</script>

{#if closeConfirmationDialogState.open}
	<div class="redup">
		<div
			class="dialog"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="judul-tutup-laporan"
			aria-describedby="isi-tutup-laporan"
		>
			<h3 id="judul-tutup-laporan" class="judul">{DIALOG_TITLE}</h3>
			<p id="isi-tutup-laporan" class="isi">{DIALOG_BODY}</p>
			<div class="aksi">
				<Button variant="teks" full={false} onclick={() => closeConfirmationDialog.close()}>
					{CANCEL_LABEL}
				</Button>
				<Button
					variant="primer"
					full={false}
					loading={closeConfirmationDialogState.submitting}
					onclick={() => onConfirm()}
				>
					{CONFIRM_LABEL}
				</Button>
			</div>
		</div>
	</div>
{/if}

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

	.isi {
		margin: 0;
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		color: var(--teks-sekunder);
	}

	.aksi {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--ruang-2);
	}
</style>
