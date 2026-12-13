<!--
	OutOfAreaDialog «boundary» — class-UC-03 revisi; Popup Di Luar Wilayah (usulan S3d; FR-021, clarify
	2026-12-02). Teks sama dengan layar 10a; Hubungi 110 memakai Call110Button (UC-06); Tutup → close().
	Laporan tidak dimulai. Pola Dialog design.md §7.12.
-->
<script lang="ts">
	import { Call110Button } from '#features/call-110';
	import { Button } from '#shared/ui';
	import { CALL_110_SHORT_LABEL, CLOSE_LABEL, OUT_OF_AREA_MESSAGE } from '../config/messages';
	import { outOfAreaDialog, outOfAreaDialogView } from '../model/home-location.svelte';
</script>

{#if outOfAreaDialogView.open}
	<div class="redup">
		<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="pesan-luar-wilayah">
			<p id="pesan-luar-wilayah" class="pesan">{OUT_OF_AREA_MESSAGE}</p>
			<div class="aksi">
				<Call110Button label={CALL_110_SHORT_LABEL} />
				<Button variant="teks" onclick={() => outOfAreaDialog.close()}>{CLOSE_LABEL}</Button>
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
		gap: var(--ruang-4);
		padding: var(--ruang-6);
		border-radius: var(--sudut-xl);
		background: var(--latar-permukaan);
		box-shadow: var(--bayangan-lembar);
	}

	.pesan {
		margin: 0;
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal-kuat);
		color: var(--teks-utama);
	}

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-2);
	}
</style>
