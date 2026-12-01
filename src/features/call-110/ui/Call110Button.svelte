<!--
	Call110Button «boundary» — class-UC-06 (design D-1); komponen bersama tombol 110 di S3 Beranda Warga
	dan S5b Di Luar Wilayah. Robustness: "Buka aplikasi telepon 110" dan "2a Tampilkan nomor 110".
	Langkah 1: Warga menekan tombol → langsung langkah 2, tanpa dialog dan tanpa izin (FR-005).
	Langkah 2: CB -> PD : open(PHONE_NUMBER) — aplikasi telepon terbuka berisi "110" (FR-003, FR-004).
	2a: open() = false → CB -> CB : showFallback(); teks + nomor 110 di bawah tombol, tanpa dialog dan
	tanpa tombol tutup (FR-008, clarify T-02). Teks hilang saat layar ditinggalkan (komponen dibuang; D-5).
	Konstruktor Call110Button(label) = prop `label` (CH -> CB / OA -> CB). `variant` hanya tampilan (P-2).
-->
<script lang="ts" module>
	/** + {static} {readOnly} PHONE_NUMBER: string = "110" */
	export const PHONE_NUMBER = '110';
</script>

<script lang="ts">
	import { phoneDialer } from '#shared/lib';
	import { Button, Icon } from '#shared/ui';
	import { CALL_FALLBACK_MESSAGE } from '../config/messages';

	interface Props {
		/** - label: string — CH -> CB : Call110Button("Hubungi Call Center 110"); OA -> CB : Call110Button("Telepon 110") */
		label: string;
		variant?: 'primer' | 'garis';
	}

	let { label, variant = 'primer' }: Props = $props();

	/** - fallbackVisible: boolean — hanya berubah false → true selama layar tampil (data-model.md). */
	let fallbackVisible = $state(false);

	/** CB -> CB : showFallback() — 2a; idempoten sehingga teks tidak berganda (US3-5). */
	function showFallback(): void {
		fallbackVisible = true;
	}

	/** A -> CB : tekan tombol 110; CB -> PD : open(PHONE_NUMBER); PD --> CB : opened */
	async function handlePress(): Promise<void> {
		const opened = await phoneDialer.open(PHONE_NUMBER);
		if (!opened) showFallback();
	}
</script>

<div class="panggil-110">
	<Button {variant} onclick={handlePress}>
		<Icon name="telepon" />
		{label}
	</Button>
	{#if fallbackVisible}
		<div class="cadangan" role="status">
			<p class="pesan">{CALL_FALLBACK_MESSAGE}</p>
			<p class="nomor">{PHONE_NUMBER}</p>
		</div>
	{/if}
</div>

<style>
	.panggil-110 {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}

	.cadangan {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-2);
		text-align: center;
	}

	.pesan {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	.nomor {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--h1-ukuran);
		line-height: var(--h1-tinggi);
		font-weight: var(--h1-tebal);
		letter-spacing: var(--h1-jarak);
	}
</style>
