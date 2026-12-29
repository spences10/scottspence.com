<script lang="ts">
	import {
		get_headings,
		update_toc_visibility,
	} from '#lib/utils/index.js';
	import { onMount } from 'svelte';
	import TableOfContents from './table-of-contents.svelte';

	let {
		end_of_copy,
		offset,
	}: {
		end_of_copy: HTMLElement | null;
		offset?: number;
	} = $props();

	let headings = $state<ReturnType<typeof get_headings>>();
	let visible = $state(true);

	onMount(() => {
		headings = get_headings();
	});
</script>

<svelte:window
	onscroll={() =>
		(visible = update_toc_visibility(end_of_copy, offset))
	}
/>

{#if headings}
	<svelte:boundary>
		{#snippet pending()}
			<p>Loading table of contents...</p>
		{/snippet}
		{#snippet failed(error: unknown)}
			<p>
				Error loading table of contents:
				{error instanceof Error ? error.message : String(error)}
			</p>
		{/snippet}
		{#if visible}
			<TableOfContents headings={await headings} />
		{/if}
	</svelte:boundary>
{/if}
