<!--
	ReportFormPage «boundary» — class-UC-03; layar S4 Isi Laporan dan S4b Isian Belum Lengkap.
	Keadaan dari reportFormView (diubah ReportService lewat reportFormPage). Tindakan pengguna
	diteruskan ke rute: RF -> RS : updateDescription(), locate(), submit(); 4a lewat dialog.
	Tanpa pilihan kategori (FR-005); keterangan tanpa batas panjang di isian (clarify Q5).
-->
<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { DESCRIPTION_MAX_LENGTH, ReportField } from '#entities/report';
	import { AppBar, Button, TextField } from '#shared/ui';
	import {
		DESCRIPTION_LABEL,
		FORM_TITLE,
		LOCATING_MESSAGE,
		LOCATION_ERROR_MESSAGE,
		LOCATION_LABEL,
		RETRY_LABEL,
		SEND_FAILED_MESSAGE,
		DRAFT_SAVE_FAILED_MESSAGE,
		SUBMIT_LABEL
	} from '../config/messages';
	import { cancelReportDialog } from '../model/cancel-report-dialog.svelte';
	import { reportFormPage, reportFormView } from '../model/report-form-page.svelte';
	import CancelReportDialog from './CancelReportDialog.svelte';

	interface Props {
		onDescriptionInput: (text: string) => number;
		onRetryLocation: () => void;
		onSubmit: () => void;
		onDiscard: () => void;
		onHome: () => void;
	}

	let { onDescriptionInput, onRetryLocation, onSubmit, onDiscard, onHome }: Props = $props();

	let description = $state(reportFormView.report?.description ?? '');

	const descriptionError = $derived(
		reportFormView.fieldErrors.find((error) => error.field === ReportField.description)?.message ??
			''
	);
	const photoError = $derived(
		reportFormView.fieldErrors.find((error) => error.field === ReportField.photo)?.message ?? ''
	);

	// 4a: tombol kembali Android/peramban dan tautan dicegat; goto dari control tidak (research R-11)
	beforeNavigate((navigation) => {
		if (navigation.type === 'popstate' || navigation.type === 'link') {
			navigation.cancel();
			cancelReportDialog.open();
		}
	});

	function handleDescription(text: string): void {
		reportFormPage.showCharCount(onDescriptionInput(text));
	}

	function handleSubmit(): void {
		reportFormView.fieldErrors = [];
		reportFormView.sendFailed = false;
		reportFormView.draftSaveFailed = false;
		onSubmit();
	}
</script>

<main class="layar">
	<AppBar title={FORM_TITLE} onBack={() => cancelReportDialog.open()} />

	{#if reportFormView.photoUrl}
		<img class="foto" src={reportFormView.photoUrl} alt="Foto titik api" />
	{/if}
	{#if photoError}
		<p class="pesan-galat">{photoError}</p>
	{/if}

	<section class="lokasi" aria-live="polite">
		<span class="label">{LOCATION_LABEL}</span>
		{#if reportFormView.locationStatus === 'found' && reportFormView.location}
			<span class="mono">
				{reportFormView.location.latitude.toFixed(6)}, {reportFormView.location.longitude.toFixed(
					6
				)}
				· ±{Math.round(reportFormView.location.accuracyM)} m
			</span>
		{:else if reportFormView.locationStatus === 'error'}
			<div class="kotak-info" role="alert">
				<p class="kotak-info-isi">{LOCATION_ERROR_MESSAGE}</p>
				<Button variant="garis" onclick={onRetryLocation}>{RETRY_LABEL}</Button>
			</div>
		{:else}
			<span class="isi-sekunder">{LOCATING_MESSAGE}</span>
		{/if}
	</section>

	<div class="keterangan">
		<TextField
			label={DESCRIPTION_LABEL}
			multiline
			bind:value={description}
			oninput={handleDescription}
			error={descriptionError}
		/>
		<span class="mono penghitung">{reportFormView.charCount}/{DESCRIPTION_MAX_LENGTH}</span>
	</div>

	{#if reportFormView.sendFailed}
		<div class="kotak-info" role="alert">
			<p class="kotak-info-isi">{SEND_FAILED_MESSAGE}</p>
		</div>
	{/if}

	{#if reportFormView.draftSaveFailed}
		<div class="kotak-info" role="alert">
			<p class="kotak-info-isi">{DRAFT_SAVE_FAILED_MESSAGE}</p>
		</div>
	{/if}

	<Button onclick={handleSubmit}>{SUBMIT_LABEL}</Button>
</main>

{#if reportFormView.dialogOpen}
	<CancelReportDialog {onDiscard} {onHome} />
{/if}

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.foto {
		width: 100%;
		height: var(--foto-pratinjau-tinggi);
		object-fit: cover;
		border-radius: var(--sudut-m);
	}

	.lokasi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-2);
	}

	.label {
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.mono {
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--teks-utama);
	}

	.isi-sekunder {
		color: var(--teks-sekunder);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	.keterangan {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-1);
	}

	.penghitung {
		align-self: flex-end;
		color: var(--teks-sekunder);
	}

	.kotak-info {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		padding: var(--ruang-3);
		border-radius: var(--sudut-m);
		background: var(--latar-lembut);
	}

	.kotak-info-isi {
		margin: 0;
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi-kuat);
		font-weight: var(--isi-m-tebal-kuat);
	}

	.pesan-galat {
		margin: 0;
		color: var(--galat);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
