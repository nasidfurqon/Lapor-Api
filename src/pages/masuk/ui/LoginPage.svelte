<!--
	LoginPage «boundary» — class-UC-01; layar storyboard S2 Masuk.
	Kerangka untuk UC-01 saja: H1, pesan berhasil daftar, dan tombol "Daftar Akun".
	Formulir masuk dikerjakan UC-02 (plan P-4).
-->
<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '#shared/ui';
	import { REGISTRATION_SUCCESS_MESSAGE } from '../config/messages';

	interface Props {
		/** Dirangkai rute ke RegisterPage.open() (research R-05). */
		onOpenRegister: () => void;
	}

	let { onOpenRegister }: Props = $props();

	let successMessage = $state('');

	/** Langkah 7: tampilkan "Akun berhasil dibuat. Silakan masuk." */
	function showRegistrationSuccess(): void {
		successMessage = REGISTRATION_SUCCESS_MESSAGE;
	}

	$effect(() => {
		if (page.state.registered === true) showRegistrationSuccess();
	});

	/** Pesan aktor `A -> LP : tekan "Daftar Akun"` (langkah 1). */
	function handleOpenRegister(): void {
		onOpenRegister();
	}
</script>

<main class="layar">
	<h1 class="judul">Masuk</h1>

	{#if successMessage}
		<p class="pesan-berhasil" role="status">{successMessage}</p>
	{/if}

	<div class="aksi">
		<Button variant="teks" onclick={handleOpenRegister}>Daftar Akun</Button>
	</div>
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.judul {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--h1-ukuran);
		line-height: var(--h1-tinggi);
		font-weight: var(--h1-tebal);
		letter-spacing: var(--h1-jarak);
	}

	.pesan-berhasil {
		margin: 0;
		padding: var(--ruang-3);
		border-radius: var(--sudut-m);
		background: var(--latar-lembut);
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi-kuat);
		font-weight: var(--isi-m-tebal-kuat);
	}

	.aksi {
		margin-top: var(--ruang-6);
	}
</style>
