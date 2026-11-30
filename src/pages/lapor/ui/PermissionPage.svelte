<!--
	PermissionPage «boundary» — class-UC-03; layar storyboard S3a Izin Kamera dan Lokasi (spec 2a).
	Keadaan dari permissionView; tindakan diteruskan ke rute (PP -> RS, PP -> DS, PP -> CH).
-->
<script lang="ts">
	import { AppBar, Button } from '#shared/ui';
	import {
		BACK_LABEL,
		CONTINUE_LABEL,
		OPEN_SETTINGS_LABEL,
		PERMISSION_DENIED,
		PERMISSION_EXPLANATION,
		PERMISSION_TITLE
	} from '../config/messages';
	import { permissionView } from '../model/permission-page.svelte';

	interface Props {
		onContinue: () => void;
		onOpenSettings: () => void;
		onBack: () => void;
	}

	let { onContinue, onOpenSettings, onBack }: Props = $props();
</script>

<main class="layar">
	<AppBar title={PERMISSION_TITLE} />
	{#if permissionView.mode === 'explanation'}
		<p class="isi">{PERMISSION_EXPLANATION}</p>
		<div class="aksi">
			<Button onclick={onContinue}>{CONTINUE_LABEL}</Button>
		</div>
	{:else}
		<p class="isi" role="alert">{PERMISSION_DENIED}</p>
		<div class="aksi">
			<Button onclick={onOpenSettings}>{OPEN_SETTINGS_LABEL}</Button>
			<Button variant="garis" onclick={onBack}>{BACK_LABEL}</Button>
		</div>
	{/if}
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.isi {
		margin: 0;
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
