<!--
	ReportSentPage «boundary» — class-UC-03; layar S5 Laporan Terkirim (langkah 9).
	Kembali ke Beranda → SP -> CH : open().
-->
<script lang="ts">
	import { StatusBadge } from '#entities/incident';
	import { Button } from '#shared/ui';
	import { HOME_LABEL, REPORT_NUMBER_LABEL, SENT_TITLE } from '../config/messages';
	import { reportSentView } from '../model/report-sent-page.svelte';
	import ResultLayout from './ResultLayout.svelte';

	interface Props {
		onHome: () => void;
	}

	let { onHome }: Props = $props();
</script>

<ResultLayout icon="cek" title={SENT_TITLE}>
	{#if reportSentView.report?.reportNumber && reportSentView.report.incident}
		<p class="label">{REPORT_NUMBER_LABEL}</p>
		<p class="nomor">{reportSentView.report.reportNumber}</p>
		<StatusBadge status={reportSentView.report.incident.status} />
	{/if}
	{#snippet actions()}
		<Button onclick={onHome}>{HOME_LABEL}</Button>
	{/snippet}
</ResultLayout>

<style>
	.label {
		margin: 0;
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
