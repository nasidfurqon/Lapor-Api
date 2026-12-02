<!--
	ReportFormPage «boundary» — class-UC-03; layar S4 Isi Laporan dan S4b Isian Belum Lengkap.
	Tampilan: pola Formulir DS Mobile v0.7 (Slot Foto terisi, Kartu Lokasi Terkunci/Mencari/Galat, Area Teks, Kotak Info).
	Keadaan dari reportFormView (diubah ReportService lewat reportFormPage). Tindakan pengguna
	diteruskan ke rute: RF -> RS : updateDescription(), locate(), submit(); 4a lewat dialog.
	Tanpa pilihan kategori (FR-005); keterangan tanpa batas panjang di isian (clarify Q5).
-->
<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { DESCRIPTION_MAX_LENGTH, ReportField } from '#entities/report';
	import { AppBar, Button, Icon, InfoBox, LocationMap, TextField } from '#shared/ui';
	import {
		ACCURACY_LABEL,
		DESCRIPTION_LABEL,
		FORM_TITLE,
		LOCATING_MESSAGE,
		LOCATION_ERROR_MESSAGE,
		LOCATION_LABEL,
		PHOTO_LABEL,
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
		onSubmit: () => unknown;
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

	/** Tombol Kirim Laporan menampilkan pemutar dan tidak dapat ditekan lagi selama mengirim (2026-12-02). */
	let submitting = $state(false);

	async function handleSubmit(): Promise<void> {
		if (submitting) return;
		reportFormView.fieldErrors = [];
		reportFormView.sendFailed = false;
		reportFormView.draftSaveFailed = false;
		submitting = true;
		try {
			await onSubmit();
		} finally {
			submitting = false;
		}
	}
</script>

<main class="layar">
	<AppBar title={FORM_TITLE} onBack={() => cancelReportDialog.open()} />
	<section class="bagian">
		<span class="label">{PHOTO_LABEL}</span>
		{#if reportFormView.photoUrl}
			<img class="foto" src={reportFormView.photoUrl} alt="Foto titik api" />
		{/if}
		{#if photoError}
			<InfoBox kind="galat"><p>{photoError}</p></InfoBox>
		{/if}
	</section>
	<section class="bagian" aria-live="polite">
		<span class="label">{LOCATION_LABEL}</span>
		<div class="kartu-lokasi">
			{#if reportFormView.locationStatus === 'found' && reportFormView.location}
				<LocationMap
					latitude={reportFormView.location.latitude}
					longitude={reportFormView.location.longitude}
					accuracyM={reportFormView.location.accuracyM}
				/>
			{:else}
				<div class="peta" class:galat={reportFormView.locationStatus === 'error'}>
					<Icon name="lokasi" size="var(--ikon-peta)" />
				</div>
			{/if}
			<div class="info-lokasi">
				{#if reportFormView.locationStatus === 'found' && reportFormView.location}
					<span class="mono">
						{reportFormView.location.latitude.toFixed(6)}, {reportFormView.location.longitude.toFixed(
							6
						)}
					</span>
					<span class="keterangan-lokasi">
						{ACCURACY_LABEL} ±{Math.round(reportFormView.location.accuracyM)} m
					</span>
				{:else if reportFormView.locationStatus === 'error'}
					<p class="pesan-lokasi" role="alert">{LOCATION_ERROR_MESSAGE}</p>
					<Button variant="teks" full={false} onclick={onRetryLocation}>{RETRY_LABEL}</Button>
				{:else}
					<span class="mono">{LOCATING_MESSAGE}</span>
				{/if}
			</div>
		</div>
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
		<InfoBox kind="galat"><p>{SEND_FAILED_MESSAGE}</p></InfoBox>
	{/if}
	{#if reportFormView.draftSaveFailed}
		<InfoBox kind="galat"><p>{DRAFT_SAVE_FAILED_MESSAGE}</p></InfoBox>
	{/if}
	<Button loading={submitting} onclick={handleSubmit}>{SUBMIT_LABEL}</Button>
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

	.bagian {
		display: flex;
		flex-direction: column;
		gap: var(--isian-jarak);
	}

	.label {
		color: var(--teks-utama);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	/* Slot Foto keadaan Terisi (design.md §7.5) */
	.foto {
		width: var(--slot-foto);
		height: var(--slot-foto);
		object-fit: cover;
		border-radius: var(--sudut-m);
	}

	/* Kartu Lokasi (design.md §7.6a) */
	.kartu-lokasi {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
	}

	.peta {
		display: flex;
		align-items: center;
		justify-content: center;
		height: var(--peta-mini-tinggi);
		background: var(--umpan-info-latar);
		color: var(--brand-primer);
	}

	.peta.galat {
		background: var(--latar-nonaktif);
		color: var(--teks-redup);
	}

	.info-lokasi {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ruang-1);
		padding: var(--ruang-3);
	}

	.mono {
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--teks-utama);
	}

	.keterangan-lokasi {
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.pesan-lokasi {
		margin: 0;
		color: var(--umpan-galat-teks);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal-kuat);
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
</style>
