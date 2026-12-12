<!--
	LogoutDialog «boundary» — class-UC-11 (semula class-UC-04), dibuka dari AccountPage (UC-11 FR-004; semula UC-02 FR-014, D-13); S3c Keluar dari Akun, design.md §7.12 Dialog (DS Mobile v0.7: tombol Tidak gaya Teks, Ya gaya Bahaya, rata kanan).
	Ya → onConfirm (LD -> AS : logout()) lalu close(); Tidak → LD -> LD : close().
-->
<script lang="ts">
	import { Button } from '#shared/ui';
	import { LOGOUT_TITLE, NO_LABEL, YES_LABEL } from '../config/messages';
	import { logoutDialog, logoutDialogView } from '../model/logout-dialog.svelte';

	interface Props {
		onConfirm: () => void;
	}

	let { onConfirm }: Props = $props();

	function confirm(): void {
		onConfirm();
		logoutDialog.close();
	}
</script>

{#if logoutDialogView.open}
	<div class="redup">
		<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="judul-keluar">
			<h3 id="judul-keluar" class="judul">{LOGOUT_TITLE}</h3>
			<div class="aksi">
				<Button variant="teks" full={false} onclick={() => logoutDialog.close()}>{NO_LABEL}</Button>
				<Button variant="bahaya" full={false} onclick={confirm}>{YES_LABEL}</Button>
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

	.aksi {
		display: flex;
		justify-content: flex-end;
		gap: var(--ruang-2);
	}
</style>
