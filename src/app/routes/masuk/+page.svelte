<script lang="ts">
	import { open as openRegister } from '#pages/daftar';
	import { LoginPage } from '#pages/masuk';
	import { authService } from '../../providers/auth';
</script>

<LoginPage onOpenRegister={openRegister} onLogin={(credentials) => authService.login(credentials)} />
