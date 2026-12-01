<!--
	Kartu draf di Riwayat Laporan (UC-04 FR-012; UC-05 research R-11; tasks T043).
	Foto mini, lencana "Draf", waktu lapor; tanpa nomor laporan, status, maupun tombol.
	Seluruh kartu dapat diketuk (≥ 44 dp) → Daftar Draf (onOpenDrafts).
	Gaya: Kartu Laporan varian Draf (design.md §7.6): garis putus-putus garis/kuat.
-->
<script lang="ts">
	import type { ReportDraft } from '#entities/draft';
	import { StatusBadge } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';
	import { Icon } from '#shared/ui';

	interface Props {
		draft: ReportDraft;
		onOpenDrafts: () => void;
	}

	let { draft, onOpenDrafts }: Props = $props();

	let photoUrl = $state('');
	$effect(() => {
		const url = URL.createObjectURL(draft.photo.blob);
		photoUrl = url;
		return () => URL.revokeObjectURL(url);
	});
</script>

<button class="kartu" type="button" onclick={onOpenDrafts}>
	<img class="foto" src={photoUrl} alt="" />
	<span class="isi">
		<StatusBadge status="draft" />
		<span class="waktu">
			<Icon name="riwayat" size="var(--ikon-ukuran-s)" />
			{formatReportDateTime(draft.photo.takenAt)}
		</span>
	</span>
</button>

<style>
	.kartu {
		display: flex;
		align-items: center;
		gap: var(--ruang-3);
		width: 100%;
		min-height: var(--tinggi-sentuh);
		box-sizing: border-box;
		padding: var(--ruang-4);
		border: var(--tebal-garis) dashed var(--garis-kuat);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
		box-shadow: var(--elevasi-1);
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		text-align: left;
		cursor: pointer;
	}

	.kartu:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: var(--tebal-garis);
	}

	.foto {
		flex: none;
		width: var(--kartu-foto-mini);
		height: var(--kartu-foto-mini);
		border-radius: var(--sudut-m);
		object-fit: cover;
		background: var(--latar-lembut);
	}

	.isi {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ruang-2);
	}

	.waktu {
		display: flex;
		align-items: center;
		gap: var(--isian-jarak);
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
