<script lang="ts">
	import { RegisterPage } from '#pages/daftar';
	import { openAfterRegistration } from '#pages/masuk';
</script>

<RegisterPage onRegistered={openAfterRegistration} />
