<!--
	Dialog penjelasan izin lokasi — UC-03 revisi FR-019 (clarify 2026-12-02); pola NotificationPermissionDialog
	(design.md §7.12). Lanjutkan → onContinue (CH -> HLS : continueRequest()), lalu dialog izin sistem.
-->
<script lang="ts">
	import { Button } from '#shared/ui';
	import { CONTINUE_LABEL, LOCATION_PERMISSION_EXPLANATION } from '../config/messages';
	import { homeLocationView } from '../model/home-location.svelte';

	interface Props {
		onContinue: () => void;
	}

	let { onContinue }: Props = $props();
</script>

{#if homeLocationView.prompt}
	<div class="redup">
		<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="penjelasan-lokasi">
			<p id="penjelasan-lokasi" class="penjelasan">{LOCATION_PERMISSION_EXPLANATION}</p>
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
