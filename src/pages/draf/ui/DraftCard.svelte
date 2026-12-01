<!--
	Kartu draf di S7 (internal pages/draf; tidak diekspor). Clarify T-03: foto mini, waktu lapor,
	potongan keterangan (bila ada), tombol Kirim ulang. Tanpa hapus/ubah (FR-005a).
	Tampilan: Kartu Laporan varian Draf (DS Mobile v0.7): lencana Draf, garis putus-putus, aksi gaya Teks.
	Waktu: format design.md §9 "17 Nov 2026 · 10.02 WIB" (research R-11).
-->
<script lang="ts">
	import type { ReportDraft } from '#entities/draft';
	import { Button, Icon, StatusBadge } from '#shared/ui';
	import { RESEND_LABEL, SENDING_LABEL } from '../config/messages';

	interface Props {
		draft: ReportDraft;
		sending: boolean;
		disabled: boolean;
		onResend: () => void;
	}

	let { draft, sending, disabled, onResend }: Props = $props();

	let photoUrl = $state('');
	$effect(() => {
		const url = URL.createObjectURL(draft.photo.blob);
		photoUrl = url;
		return () => URL.revokeObjectURL(url);
	});

	const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Asia/Jakarta'
	});
	const TIME_FORMAT = new Intl.DateTimeFormat('id-ID', {
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
		timeZone: 'Asia/Jakarta'
	});

	function formatReportedAt(date: Date): string {
		const time = TIME_FORMAT.format(date).replace(':', '.');
		return `${DATE_FORMAT.format(date)} · ${time} WIB`;
	}
</script>

<article class="kartu">
	<StatusBadge status="draft" />
	<div class="badan">
		<img class="foto" src={photoUrl} alt="" />
		<div class="isi">
			{#if draft.description !== ''}
				<p class="keterangan">{draft.description}</p>
			{/if}
			<p class="waktu">
				<Icon name="riwayat" size="var(--ikon-ukuran-s)" />
				{formatReportedAt(draft.photo.takenAt)}
			</p>
		</div>
	</div>
	<div class="aksi">
		<Button variant="teks" full={false} {disabled} loading={sending} onclick={onResend}>
			{sending ? SENDING_LABEL : RESEND_LABEL}
		</Button>
	</div>
</article>

<style>
	.kartu {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ruang-3);
		padding: var(--ruang-4);
		border: var(--tebal-garis) dashed var(--garis-kuat);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
		box-shadow: var(--elevasi-1);
	}

	.badan {
		align-self: stretch;
		display: flex;
		gap: var(--ruang-3);
	}

	.foto {
		flex: none;
		width: var(--draf-foto-mini);
		height: var(--draf-foto-mini);
		border-radius: var(--sudut-m);
		object-fit: cover;
		background: var(--latar-lembut);
	}

	.isi {
		min-width: 0;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--ruang-1);
	}

	.keterangan {
		margin: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi-kuat);
		font-weight: var(--isi-m-tebal-kuat);
	}

	.waktu {
		display: flex;
		align-items: center;
		gap: var(--isian-jarak);
		margin: 0;
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.aksi {
		margin-left: calc(-1 * var(--ruang-6));
	}
</style>
