<!--
	DuplicateReportPage «boundary» — class-UC-03; layar S5c Laporan Ganda (spec 8b, FR-015).
	Nomor laporan Warga, nomor laporan utama, dan status kejadian yang diikuti (clarify Q5).
	Kembali ke Beranda → DP -> CH : open().
-->
<script lang="ts">
	import { StatusBadge } from '#entities/incident';
	import { Button } from '#shared/ui';
	import {
		DUPLICATE_MESSAGE,
		HOME_LABEL,
		MAIN_REPORT_NUMBER_LABEL,
		YOUR_REPORT_NUMBER_LABEL
	} from '../config/messages';
	import { duplicateReportView } from '../model/duplicate-report-page.svelte';
	import ResultLayout from './ResultLayout.svelte';

	interface Props {
		onHome: () => void;
	}

	let { onHome }: Props = $props();
</script>

<ResultLayout icon="laporan" tone="info">
	<p class="isi">{DUPLICATE_MESSAGE}</p>
	{#if duplicateReportView.report?.reportNumber && duplicateReportView.report.incident}
		<dl class="nomor-daftar">
			<dt class="label">{YOUR_REPORT_NUMBER_LABEL}</dt>
			<dd class="nomor">{duplicateReportView.report.reportNumber}</dd>
			<dt class="label">{MAIN_REPORT_NUMBER_LABEL}</dt>
			<dd class="nomor">{duplicateReportView.report.incident.mainReportNumber}</dd>
		</dl>
		<StatusBadge status={duplicateReportView.report.incident.status} />
	{/if}
	{#snippet actions()}
		<Button onclick={onHome}>{HOME_LABEL}</Button>
	{/snippet}
</ResultLayout>

<style>
	.isi {
		margin: 0;
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	.nomor-daftar {
		display: grid;
		grid-template-columns: auto auto;
		gap: var(--ruang-1) var(--ruang-3);
		margin: 0;
		text-align: left;
	}

	.label {
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.nomor {
		margin: 0;
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--brand-teks);
	}
</style>
