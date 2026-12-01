<!--
	CitizenHomePage «boundary» — class-UC-02/UC-03; layar storyboard S3 Beranda Warga.
	UC-03 langkah 1: tombol LAPOR (design.md §7.9) → CH -> RS : startReport() lewat prop onReport.
	UC-04 langkah 4: tombol Draf → CH -> DRS : openDraftList() lewat prop onDrafts (CDR P-9).
	UC-04 FR-004b: tombol Keluar → CH -> LD : open(); Ya → onLogout (LD -> AS : logout()).
	Tampilan mengikuti Design System 2.0 "Pelapor · Beranda": judul ajakan, kalimat penjelas,
	tombol LAPOR bergradasi api dengan dua lingkaran halo dan simbol logo putih.
	Elemen lain di Figma (sapaan nama, lonceng, pil GPS, laporan terakhir, nomor darurat,
	tab bawah) belum ada di spec → dicatat sebagai temuan di design.md §12, tidak dibuat.
-->
<script lang="ts">
	import { Button, LogoSymbol } from '#shared/ui';
	import {
		DRAFTS_LABEL,
		HOME_HEADLINE,
		HOME_HINT,
		LOGOUT_LABEL,
		REPORT_BUTTON_LABEL
	} from '../config/messages';
	import { logoutDialog } from '../model/logout-dialog.svelte';
	import LogoutDialog from './LogoutDialog.svelte';

	interface Props {
		onReport: () => void;
		onDrafts: () => void;
		onLogout: () => void;
	}

	let { onReport, onDrafts, onLogout }: Props = $props();
</script>

<main class="layar">
	<section class="ajakan">
		<h1 class="judul">{HOME_HEADLINE}</h1>
		<p class="petunjuk">{HOME_HINT}</p>
		<div class="halo-luar">
			<div class="halo-dalam">
				<button class="lapor" type="button" onclick={onReport}>
					<LogoSymbol size="var(--tombol-lapor-logo)" />
					<span class="teks">{REPORT_BUTTON_LABEL}</span>
				</button>
			</div>
		</div>
	</section>

	<section class="aksi-lain">
		<Button variant="garis" onclick={onDrafts}>{DRAFTS_LABEL}</Button>
		<Button variant="garis" onclick={() => logoutDialog.open()}>{LOGOUT_LABEL}</Button>
	</section>
</main>

<LogoutDialog onConfirm={onLogout} />

<style>
	.aksi-lain {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}

	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: var(--ruang-6) var(--layar-padding) var(--layar-padding);
	}

	.ajakan {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-2);
		text-align: center;
	}

	.judul {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--ajakan-ukuran);
		line-height: var(--ajakan-tinggi);
		font-weight: var(--display-l-tebal);
		letter-spacing: var(--display-l-jarak);
	}

	.petunjuk {
		margin: 0 0 var(--ruang-2);
		max-width: 30ch;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	.halo-luar,
	.halo-dalam {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--sudut-penuh);
	}

	.halo-luar {
		width: var(--tombol-lapor-halo-luar);
		height: var(--tombol-lapor-halo-luar);
		background: var(--tombol-lapor-halo-luar-warna);
		animation: denyut-halo var(--tombol-lapor-denyut-durasi) ease-in-out infinite;
	}

	/* Gelombang denyut: cincin bara yang melebar dari tombol lalu memudar.
	   z-index -1 di dalam konteks .halo-dalam: di atas kedua halo, di bawah tombol */
	.halo-dalam::before,
	.halo-dalam::after {
		content: '';
		position: absolute;
		inset: 0;
		margin: auto;
		width: var(--tombol-lapor-diameter);
		height: var(--tombol-lapor-diameter);
		border-radius: var(--sudut-penuh);
		background: var(--tombol-lapor-denyut-warna);
		z-index: -1;
		pointer-events: none;
		animation: denyut-gelombang var(--tombol-lapor-denyut-durasi) ease-out infinite;
	}

	.halo-dalam::after {
		animation-delay: calc(var(--tombol-lapor-denyut-durasi) / 2);
	}

	.halo-dalam {
		position: relative;
		z-index: 1;
		width: var(--tombol-lapor-halo-dalam);
		height: var(--tombol-lapor-halo-dalam);
		background: var(--tombol-lapor-halo-dalam-warna);
		animation: denyut-halo var(--tombol-lapor-denyut-durasi) ease-in-out infinite;
		animation-delay: calc(var(--tombol-lapor-denyut-durasi) / 4);
	}

	@keyframes denyut-halo {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(var(--tombol-lapor-denyut-skala-halo));
		}
	}

	@keyframes denyut-gelombang {
		0% {
			transform: scale(1);
			opacity: 1;
		}
		100% {
			transform: scale(var(--tombol-lapor-denyut-skala-gelombang));
			opacity: 0;
		}
	}

	/* Aksesibilitas: hormati pengaturan "kurangi animasi" di perangkat */
	@media (prefers-reduced-motion: reduce) {
		.halo-luar,
		.halo-dalam,
		.halo-dalam::before,
		.halo-dalam::after {
			animation: none;
		}

		.halo-dalam::before,
		.halo-dalam::after {
			opacity: 0;
		}
	}

	.lapor {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-2);
		width: var(--tombol-lapor-diameter);
		height: var(--tombol-lapor-diameter);
		border: none;
		border-radius: var(--sudut-penuh);
		background: var(--tombol-lapor-gradasi);
		box-shadow: var(--cahaya-lapor);
		color: var(--teks-on-brand);
		cursor: pointer;
	}

	.lapor:active {
		background: var(--brand-primer-tekan);
	}

	.lapor:focus-visible {
		outline: none;
		box-shadow: var(--cincin-fokus);
	}

	.teks {
		font-family: var(--huruf-judul);
		font-size: var(--tombol-lapor-teks-ukuran);
		line-height: var(--tombol-tinggi);
		font-weight: var(--display-l-tebal);
		letter-spacing: var(--tombol-lapor-teks-jarak);
	}
</style>
