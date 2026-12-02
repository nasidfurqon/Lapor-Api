<!--
	Tombol perubahan status (UC-09 langkah 1 dan 4; FR-001) di dalam IncidentDetailPage.
	Button Primer lebar penuh; selama mengirim: pemutar + sentuhan nonaktif (FR-008a, clarify T-07).
-->
<script lang="ts">
	import type { IncidentStatus } from '#shared/api';
	import { Button } from '#shared/ui';
	import { ACTION_LABELS, type OfficerNextStatus } from '../config/messages';

	interface Props {
		nextStatus: IncidentStatus;
		submitting: boolean;
		onclick: () => void;
	}

	let { nextStatus, submitting, onclick }: Props = $props();

	const label = $derived(
		Object.hasOwn(ACTION_LABELS, nextStatus) ? ACTION_LABELS[nextStatus as OfficerNextStatus] : null
	);
</script>

{#if label}
	<Button variant="primer" loading={submitting} onclick={() => onclick()}>{label}</Button>
{/if}
