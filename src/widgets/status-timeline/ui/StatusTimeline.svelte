<!--
	StatusTimeline — Linimasa Status (design.md §7.11; UC-05 FR-008; tasks T051).
	Urut terlama di atas. Selesai = titik dan garis status/selesai-teks; Aktif = titik brand/primer dengan
	cincin brand/lembut; Menunggu = titik bergaris garis/kuat, teks redup, tanpa tanggal.
	Setiap tahap hanya label status + tanggal-waktu; tanpa nama pengubah (T-07).
-->
<script lang="ts">
	import { STATUS_LABELS, TimelineStepState, type TimelineStep } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';

	interface Props {
		steps: TimelineStep[];
	}

	let { steps }: Props = $props();
</script>

<ol class="linimasa">
	{#each steps as step, index (index)}
		<li
			class="tahap"
			class:selesai={step.state === TimelineStepState.done}
			class:aktif={step.state === TimelineStepState.active}
			class:menunggu={step.state === TimelineStepState.pending}
			aria-current={step.state === TimelineStepState.active ? 'step' : undefined}
		>
			<span class="rel" aria-hidden="true"><span class="titik"></span></span>
			<span class="teks">
				<span class="label">{STATUS_LABELS[step.status]}</span>
				{#if step.changedAt}
					<span class="waktu">{formatReportDateTime(step.changedAt)}</span>
				{/if}
			</span>
		</li>
	{/each}
</ol>

<style>
	.linimasa {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tahap {
		display: flex;
		gap: var(--ruang-3);
	}

	.rel {
		position: relative;
		display: flex;
		justify-content: center;
		flex: none;
		width: var(--linimasa-titik);
	}

	/* garis ke tahap berikutnya */
	.tahap:not(:last-child) .rel::after {
		content: '';
		position: absolute;
		top: var(--linimasa-titik);
		bottom: 0;
		width: var(--linimasa-garis);
		background: var(--garis-kuat);
	}

	.tahap.selesai .rel::after {
		background: var(--linimasa-selesai);
	}

	.titik {
		box-sizing: border-box;
		width: var(--linimasa-titik);
		height: var(--linimasa-titik);
		border: var(--linimasa-garis) solid var(--garis-kuat);
		border-radius: var(--sudut-penuh);
		background: var(--latar-permukaan);
	}

	.tahap.selesai .titik {
		border-color: var(--linimasa-selesai);
		background: var(--linimasa-selesai);
	}

	.tahap.aktif .titik {
		border-color: var(--brand-primer);
		background: var(--brand-primer);
		box-shadow: 0 0 0 var(--linimasa-cincin) var(--brand-lembut);
	}

	.teks {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-1);
		padding-bottom: var(--ruang-4);
		font-family: var(--huruf-isi);
	}

	.label {
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi-kuat);
		font-weight: var(--isi-m-tebal-kuat);
	}

	.waktu {
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.tahap.menunggu .label {
		color: var(--teks-redup);
	}
</style>
