<!--
	StatusChangeDialog «boundary» — class-UC-09; dialog konfirmasi perubahan status (clarify T-03),
	design.md §7.12 Dialog (Batal gaya Teks, Ya gaya Primer, rata kanan; pola LogoutDialog UC-04).
	Batal → SCD -> SCD : close(). Ya → SCD -> SCD : close() lalu SCD -> IDS : confirmStatusChange() (prop onConfirm).
	Layar detail ditinggalkan (mis. tombol Kembali Android saat dialog terbuka) → SCD -> SCD : close() juga, agar
	dialog tidak muncul sendiri saat detail berikutnya dibuka (FR-002a, FR-002; tasks T034).
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Button } from '#shared/ui';
	import {
		CANCEL_LABEL,
		CONFIRM_LABELS,
		DIALOG_BODIES,
		DIALOG_TITLES,
		type OfficerNextStatus
	} from '../config/messages';
	import {
		statusChangeDialog,
		statusChangeDialogState
	} from '../model/status-change-dialog.svelte';

	interface Props {
		onConfirm: () => void;
	}

	let { onConfirm }: Props = $props();

	const next = $derived(statusChangeDialogState.nextStatus as OfficerNextStatus | null);

	// T034: keadaan dialog berada di modul, jadi ditutup saat komponen dilepas bersama halaman detail
	onDestroy(() => statusChangeDialog.close());

	function confirm(): void {
		statusChangeDialog.close();
		onConfirm();
	}
</script>

{#if statusChangeDialogState.open && next && Object.hasOwn(DIALOG_TITLES, next)}
	<div class="redup">
		<div
			class="dialog"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="judul-ubah-status"
			aria-describedby="isi-ubah-status"
		>
			<h3 id="judul-ubah-status" class="judul">{DIALOG_TITLES[next]}</h3>
			<p id="isi-ubah-status" class="isi">{DIALOG_BODIES[next]}</p>
			<div class="aksi">
				<Button variant="teks" full={false} onclick={() => statusChangeDialog.close()}>
					{CANCEL_LABEL}
				</Button>
				<Button variant="primer" full={false} onclick={confirm}>{CONFIRM_LABELS[next]}</Button>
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
