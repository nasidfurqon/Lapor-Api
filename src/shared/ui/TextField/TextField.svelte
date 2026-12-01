<!--
	TextField — design.md §7.3 (Design System Mobile v0.7, "DS Mobile/Kolom Isian" dan "DS Mobile/Area Teks":
	Default, Fokus, Galat). Komponen bersama, pertama dibuat di UC-01.
	UC-03: `multiline` (textarea tanpa batas panjang, ketikan tidak dipotong) dan `oninput` (T019).
-->
<script lang="ts">
	import type { FullAutoFill } from 'svelte/elements';

	interface Props {
		label: string;
		value?: string;
		type?: 'text' | 'tel' | 'password';
		name?: string;
		error?: string;
		autocomplete?: FullAutoFill;
		multiline?: boolean;
		oninput?: (value: string) => void;
	}

	let {
		label,
		value = $bindable(''),
		type = 'text',
		name,
		error = '',
		autocomplete,
		multiline = false,
		oninput
	}: Props = $props();

	const id = $props.id();
	const inputId = `isian-${id}`;
	const errorId = `galat-${id}`;
</script>

<div class="kolom">
	<label class="label" for={inputId}>{label}</label>
	{#if multiline}
		<textarea
			id={inputId}
			class="kotak multibaris"
			class:galat={error}
			{name}
			bind:value
			oninput={() => oninput?.(value)}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? errorId : undefined}></textarea>
	{:else}
		<input
			id={inputId}
			class="kotak"
			class:galat={error}
			{type}
			{name}
			{autocomplete}
			bind:value
			oninput={() => oninput?.(value)}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? errorId : undefined}
		/>
	{/if}
	{#if error}
		<p id={errorId} class="pesan-galat">{error}</p>
	{/if}
</div>

<style>
	.kolom {
		display: flex;
		flex-direction: column;
		gap: var(--isian-jarak);
	}

	.label {
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.kotak {
		box-sizing: border-box;
		width: 100%;
		min-height: var(--tinggi-sentuh);
		padding: 0 var(--ruang-4);
		background: var(--latar-permukaan);
		border: var(--tebal-garis) solid var(--garis-kuat);
		border-radius: var(--sudut-m);
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--isi-l-ukuran);
		line-height: var(--isi-l-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	.kotak.multibaris {
		min-height: var(--area-teks-tinggi);
		padding: var(--ruang-3) var(--ruang-4);
		resize: vertical;
	}

	.kotak:focus {
		outline: none;
		border: var(--tebal-garis-fokus) solid var(--brand-primer);
	}

	.kotak.galat {
		border: var(--tebal-garis-fokus) solid var(--galat);
		background: var(--umpan-galat-latar);
	}

	.pesan-galat {
		margin: 0;
		color: var(--umpan-galat-teks);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
