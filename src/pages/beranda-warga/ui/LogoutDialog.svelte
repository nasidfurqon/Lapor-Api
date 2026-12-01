<!--
	LogoutDialog «boundary» — class-UC-04; S3c Keluar dari Akun (FR-004b), design.md §7.12 Dialog.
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
				<Button onclick={confirm}>{YES_LABEL}</Button>
				<Button variant="garis" onclick={() => logoutDialog.close()}>{NO_LABEL}</Button>
			</div>
		</div>
	</div>
{/if}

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
