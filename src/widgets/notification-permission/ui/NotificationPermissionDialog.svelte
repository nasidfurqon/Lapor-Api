<!--
	NotificationPermissionDialog «boundary» — class-UC-07; Dialog Izin Notifikasi (FR-009a, clarify T-05).
	Penjelasan singkat + tombol Lanjutkan → onContinue (PD -> NPS : continueRequest()), lalu dialog izin
	sistem. Ditampilkan di atas Beranda Warga dan Daftar Tugas; design.md §7.12 Dialog.
-->
<script lang="ts">
	import { Button } from '#shared/ui';
	import { CONTINUE_LABEL, PERMISSION_EXPLANATION } from '../config/messages';
	import { notificationPermissionDialogView } from '../model/notification-permission-dialog.svelte';

	interface Props {
		onContinue: () => void;
	}

	let { onContinue }: Props = $props();
</script>

{#if notificationPermissionDialogView.visible}
	<div class="redup">
		<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="penjelasan-izin">
			<p id="penjelasan-izin" class="penjelasan">{PERMISSION_EXPLANATION}</p>
			<div class="aksi">
				<Button variant="primer" full={false} onclick={onContinue}>{CONTINUE_LABEL}</Button>
			</div>
		</div>
	</div>
{/if}

<style>
	.redup {
		position: fixed;
		inset: 0;
		z-index: 3;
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

	.penjelasan {
		margin: 0;
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		color: var(--teks-utama);
	}

	.aksi {
		display: flex;
		justify-content: flex-end;
	}
</style>
