<!--
	RegisterPage «boundary» — class-UC-01; layar storyboard S1 Daftar Akun / S1b Daftar (galat).
	Urutan panggilan mengikuti sequence-UC-01.puml.
-->
<script lang="ts">
	import { Citizen } from '#entities/user';
	import { RegistrationOutcomeKind, registrationService } from '#features/register';
	import { RegistrationField, type FieldError } from '#shared/api';
	import { AppBar, Button, InfoBox, LogoSymbol, TextField } from '#shared/ui';
	import {
		NETWORK_ERROR_MESSAGE,
		PHONE_REGISTERED_MESSAGE,
		REGISTRATION_FAILED_MESSAGE
	} from '../config/messages';

	interface Props {
		/** Dirangkai rute ke LoginPage.openAfterRegistration() (research R-05). */
		onRegistered: () => void;
		/** UC-01 clarify 2026-12-02: "Sudah punya akun? Masuk" kembali ke layar Masuk tanpa mendaftar. */
		onOpenLogin: () => void;
	}

	let { onRegistered, onOpenLogin }: Props = $props();

	let name = $state('');
	let phoneNumber = $state('');
	let address = $state('');
	let password = $state('');

	const emptyErrors = (): Record<RegistrationField, string> => ({
		[RegistrationField.name]: '',
		[RegistrationField.phoneNumber]: '',
		[RegistrationField.address]: '',
		[RegistrationField.password]: ''
	});

	let fieldErrorMessages = $state(emptyErrors());
	let generalMessage = $state('');
	/** Tombol Daftar menampilkan pemutar dan tidak dapat ditekan lagi selama menunggu API (2026-12-02). */
	let submitting = $state(false);

	/** 4a: tandai setiap isian yang salah beserta pesannya; nilai isian tidak diubah. */
	function showFieldErrors(fieldErrors: FieldError[]): void {
		for (const error of fieldErrors) fieldErrorMessages[error.field] = error.message;
	}

	/** 5a: "Tidak ada koneksi internet. …"; semua isian tetap. */
	function showNetworkError(): void {
		generalMessage = NETWORK_ERROR_MESSAGE;
	}

	/** 6a: "Nomor HP sudah terdaftar" pada isian nomor HP. */
	function showPhoneRegistered(): void {
		fieldErrorMessages[RegistrationField.phoneNumber] = PHONE_REGISTERED_MESSAGE;
	}

	/** 6a: isian kata sandi dikosongkan; nama, nomor HP, alamat tetap. */
	function clearPassword(): void {
		password = '';
	}

	/**
	 * 6b: pesan API pada isian yang disebut API, atau sebagai pesan umum;
	 * tanpa isian dan tanpa pesan → "Pendaftaran gagal, coba lagi". Isian tetap.
	 */
	function showApiValidationError(fieldErrors: FieldError[], message: string): void {
		if (fieldErrors.length > 0) {
			for (const error of fieldErrors) fieldErrorMessages[error.field] = error.message;
		} else {
			generalMessage = message || REGISTRATION_FAILED_MESSAGE;
		}
	}

	/** 6c: "Pendaftaran gagal, coba lagi"; isian tetap. */
	function showRegistrationFailed(): void {
		generalMessage = REGISTRATION_FAILED_MESSAGE;
	}

	/** Pesan aktor `A -> RP : tekan "Daftar"` (langkah 3). */
	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (submitting) return;
		fieldErrorMessages = emptyErrors();
		generalMessage = '';

		const citizen = new Citizen(name, phoneNumber, address, password);
		submitting = true;
		let outcome: Awaited<ReturnType<typeof registrationService.register>>;
		try {
			outcome = await registrationService.register(citizen);
		} finally {
			submitting = false;
		}

		switch (outcome.kind) {
			case RegistrationOutcomeKind.invalid:
				showFieldErrors(outcome.fieldErrors);
				break;
			case RegistrationOutcomeKind.offline:
				showNetworkError();
				break;
			case RegistrationOutcomeKind.phoneTaken:
				showPhoneRegistered();
				clearPassword();
				break;
			case RegistrationOutcomeKind.apiInvalid:
				showApiValidationError(outcome.fieldErrors, outcome.message);
				break;
			case RegistrationOutcomeKind.failed:
				showRegistrationFailed();
				break;
			case RegistrationOutcomeKind.success:
				// 7. Membuka layar Masuk (RP -> LP : openAfterRegistration())
				onRegistered();
				break;
		}
	}
</script>

<main class="layar">
	<AppBar title="Daftar Akun" />
	<div class="logo"><LogoSymbol size="var(--logo-autentikasi)" label="Lapor Api" /></div>

	<form class="formulir" novalidate onsubmit={handleSubmit}>
		<div class="kelompok">
			<TextField
				label="Nama"
				name="name"
				autocomplete="name"
				bind:value={name}
				error={fieldErrorMessages[RegistrationField.name]}
			/>
			<TextField
				label="Nomor HP"
				name="phoneNumber"
				type="tel"
				autocomplete="tel"
				bind:value={phoneNumber}
				error={fieldErrorMessages[RegistrationField.phoneNumber]}
			/>
			<TextField
				label="Alamat"
				name="address"
				autocomplete="street-address"
				bind:value={address}
				error={fieldErrorMessages[RegistrationField.address]}
			/>
			<TextField
				label="Kata sandi"
				name="password"
				type="password"
				autocomplete="new-password"
				bind:value={password}
				error={fieldErrorMessages[RegistrationField.password]}
			/>
		</div>

		{#if generalMessage}
			<InfoBox kind="galat"><p>{generalMessage}</p></InfoBox>
		{/if}

		<Button type="submit" loading={submitting}>Daftar</Button>
	</form>

	<p class="sudah-punya">
		Sudah punya akun?
		<Button variant="teks" full={false} onclick={onOpenLogin}>Masuk</Button>
	</p>
</main>

<style>
	/* Tautan kembali ke layar Masuk (UC-01 clarify 2026-12-02) */
	.sudah-punya {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-1);
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	/* Logo/Simbol Merah di bawah bilah atas (design.md §1a, §8 Autentikasi) */
	.logo {
		display: flex;
		justify-content: center;
		padding-top: var(--ruang-4);
		color: var(--brand-primer);
	}

	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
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
</style>
