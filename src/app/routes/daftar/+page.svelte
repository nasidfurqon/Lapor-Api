<script lang="ts">
	import { RegisterPage } from '#pages/daftar';
	import { open as openLogin, openAfterRegistration } from '#pages/masuk';
</script>

<RegisterPage onRegistered={openAfterRegistration} onOpenLogin={openLogin} />
