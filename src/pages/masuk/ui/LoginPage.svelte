<!--
	LoginPage «boundary» — class-UC-01 dan class-UC-02; layar storyboard S2 Masuk / S2b Masuk (galat).
	UC-01: pesan berhasil daftar dan tombol "Daftar Akun". UC-02: formulir masuk.
	Urutan panggilan mengikuti sequence-UC-02.puml.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { LoginCredentials, LoginOutcomeKind, type LoginOutcome } from '#features/login';
	import { RegistrationField, type FieldError } from '#shared/api';
	import { Button, InfoBox, LogoSymbol, TextField } from '#shared/ui';
	import {
		ACCOUNT_DISABLED_MESSAGE,
		ADMIN_REJECTED_MESSAGE,
		INVALID_CREDENTIALS_MESSAGE,
		LOGIN_FAILED_MESSAGE,
		NETWORK_ERROR_MESSAGE,
		REGISTRATION_SUCCESS_MESSAGE,
		SESSION_EXPIRED_MESSAGE
	} from '../config/messages';

	interface Props {
		/** Dirangkai rute ke RegisterPage.open() (research R-05 UC-01). */
		onOpenRegister: () => void;
		/** Dirangkai rute ke AuthService.login() (pesan `LP -> S : login(credentials)`). */
		onLogin: (credentials: LoginCredentials) => Promise<LoginOutcome>;
	}

	let { onOpenRegister, onLogin }: Props = $props();

	let phoneNumber = $state('');
	let password = $state('');
	let phoneNumberError = $state('');
	let passwordError = $state('');
	let generalMessage = $state('');
	/** Tombol Masuk menampilkan pemutar dan tidak dapat ditekan lagi selama menunggu API (2026-12-02). */
	let submitting = $state(false);
	let successMessage = $state('');

	/** UC-01 langkah 7: tampilkan "Akun berhasil dibuat. Silakan masuk." */
	function showRegistrationSuccess(): void {
		successMessage = REGISTRATION_SUCCESS_MESSAGE;
	}

	/** 2a: tandai isian kosong dengan "Isian ini wajib diisi"; nilai isian tidak diubah. */
	function showFieldErrors(fieldErrors: FieldError[]): void {
		for (const error of fieldErrors) {
			if (error.field === RegistrationField.phoneNumber) phoneNumberError = error.message;
			if (error.field === RegistrationField.password) passwordError = error.message;
		}
	}

	/** 3a: "Tidak ada koneksi internet. …"; kedua isian tetap. */
	function showNetworkError(): void {
		generalMessage = NETWORK_ERROR_MESSAGE;
	}

	/** 4a: "Nomor HP atau kata sandi salah." tanpa menyebut bagian yang salah. */
	function showInvalidCredentials(): void {
		generalMessage = INVALID_CREDENTIALS_MESSAGE;
	}

	/** 4b: "Akun Anda dinonaktifkan. Hubungi Admin Polres." */
	function showAccountDisabled(): void {
		generalMessage = ACCOUNT_DISABLED_MESSAGE;
	}

	/** 4c: "Akun admin masuk melalui aplikasi web." */
	function showAdminRejected(): void {
		generalMessage = ADMIN_REJECTED_MESSAGE;
	}

	/** 4d: "Gagal masuk, coba lagi"; kedua isian tetap. */
	function showLoginFailed(): void {
		generalMessage = LOGIN_FAILED_MESSAGE;
	}

	/** 4a–4c: kata sandi dikosongkan; nomor HP tetap (FR-008a). */
	function clearPassword(): void {
		password = '';
	}

	/** *a: "Sesi Anda telah berakhir. Silakan masuk kembali." */
	function showSessionExpired(): void {
		generalMessage = SESSION_EXPIRED_MESSAGE;
	}

	$effect(() => {
		if (page.state.registered === true) showRegistrationSuccess();
	});

	$effect(() => {
		if (page.state.sessionExpired === true) showSessionExpired();
	});

	/** Pesan aktor `A -> LP : tekan "Masuk"` (langkah 2). */
	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (submitting) return;
		phoneNumberError = '';
		passwordError = '';
		generalMessage = '';

		const credentials = new LoginCredentials(phoneNumber, password);
		submitting = true;
		let outcome: Awaited<ReturnType<typeof onLogin>>;
		try {
			outcome = await onLogin(credentials);
		} finally {
			submitting = false;
		}

		switch (outcome.kind) {
			case LoginOutcomeKind.invalid:
				showFieldErrors(outcome.fieldErrors);
				break;
			case LoginOutcomeKind.offline:
				showNetworkError();
				break;
			case LoginOutcomeKind.invalidCredentials:
				showInvalidCredentials();
				clearPassword();
				break;
			case LoginOutcomeKind.accountDisabled:
				showAccountDisabled();
				clearPassword();
				break;
			case LoginOutcomeKind.adminRejected:
				showAdminRejected();
				clearPassword();
				break;
			case LoginOutcomeKind.failed:
				showLoginFailed();
				break;
			case LoginOutcomeKind.success:
				// 6. Beranda sesuai peran sudah dibuka AuthService.openHome()
				break;
		}
	}

	/** Pesan aktor `A -> LP : tekan "Daftar Akun"` (UC-01 langkah 1). */
	function handleOpenRegister(): void {
		onOpenRegister();
	}
</script>

<main class="layar">
	<div class="merek">
		<LogoSymbol size="var(--logo-autentikasi)" />
		<p class="nama-aplikasi">Lapor Api</p>
	</div>
	<h1 class="judul">Masuk</h1>

	{#if successMessage}
		<InfoBox kind="sukses"><p>{successMessage}</p></InfoBox>
	{/if}

	<form class="formulir" novalidate onsubmit={handleSubmit}>
		<div class="kelompok">
			<TextField
				label="Nomor HP"
				name="phoneNumber"
				type="tel"
				autocomplete="tel"
				bind:value={phoneNumber}
				error={phoneNumberError}
			/>
			<TextField
				label="Kata sandi"
				name="password"
				type="password"
				autocomplete="current-password"
				bind:value={password}
				error={passwordError}
			/>
		</div>

		{#if generalMessage}
			<InfoBox kind="galat"><p>{generalMessage}</p></InfoBox>
		{/if}

		<Button type="submit" loading={submitting}>Masuk</Button>
	</form>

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

	/* Logo/Simbol Merah + nama aplikasi di atas judul (design.md §1a, §8 Autentikasi) */
	.merek {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-2);
		padding-top: var(--ruang-8);
		color: var(--brand-primer);
	}

	.nama-aplikasi {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--display-l-ukuran);
		line-height: var(--display-l-tinggi);
		font-weight: var(--display-l-tebal);
		letter-spacing: var(--display-l-jarak);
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

	.formulir {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-6);
	}

	.kelompok {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
	}

	.aksi {
		margin-top: var(--ruang-2);
	}
</style>
