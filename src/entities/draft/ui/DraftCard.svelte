<!--
	DraftCard — kartu draf (UC-04 clarify T-03): foto mini, waktu lapor, potongan keterangan (bila ada),
	tombol Kirim ulang. Tanpa hapus/ubah (FR-005a). Dipakai S7 Daftar Draf dan bagian Draf Laporan di
	Beranda Warga (FR-005b; design D-14, dipindah dari pages/draf/ui).
	onOpen (opsional, Beranda): ketukan kartu di luar tombol Kirim ulang membuka Daftar Draf.
	Tampilan: Kartu Laporan varian Draf (DS Mobile v0.7): lencana Draf, garis putus-putus, aksi gaya Teks.
	Waktu: format design.md §9 "17 Nov 2026 · 10.02 WIB" (research R-11).
-->
<script lang="ts">
	import { StatusBadge } from '#entities/incident/@x/draft';
	import { formatReportDateTime } from '#shared/lib';
	import { Button, Icon } from '#shared/ui';
	import { RESEND_LABEL, SENDING_LABEL } from '../config/messages';
	import type { ReportDraft } from '../model/report-draft';

	interface Props {
		draft: ReportDraft;
		sending: boolean;
		disabled: boolean;
		onResend: () => void;
		onOpen?: () => void;
	}

	let { draft, sending, disabled, onResend, onOpen }: Props = $props();

	let photoUrl = $state('');
	$effect(() => {
		const url = URL.createObjectURL(draft.photo.blob);
		photoUrl = url;
		return () => URL.revokeObjectURL(url);
	});

	/** Format waktu bersama (shared/lib, UC-05 P-3); tampilan sama dengan UC-04 R-11. */
	const formatReportedAt = formatReportDateTime;
</script>

{#snippet isiKartu()}
	<StatusBadge status="draft" />
	<span class="badan">
		<img class="foto" src={photoUrl} alt="" />
		<span class="isi">
			{#if draft.description !== ''}
				<span class="keterangan">{draft.description}</span>
			{/if}
			<span class="waktu">
				<Icon name="riwayat" size="var(--ikon-ukuran-s)" />
				{formatReportedAt(draft.photo.takenAt)}
			</span>
		</span>
	</span>
{/snippet}

<article class="kartu">
	{#if onOpen}
		<button class="buka" type="button" onclick={onOpen}>{@render isiKartu()}</button>
	{:else}
		<div class="buka">{@render isiKartu()}</div>
	{/if}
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

	/* Area ketuk Beranda (≥ 44 dp): lencana + badan; tombol Kirim ulang di luar area ini */
	.buka {
		align-self: stretch;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ruang-3);
		min-height: var(--tinggi-sentuh);
		padding: 0;
		border: none;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
	}

	button.buka {
		cursor: pointer;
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
		display: block;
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
