<script lang="ts">
	import type { Snippet } from 'svelte';
	import { slide } from 'svelte/transition';

	interface Props {
		buttonText?: string;
		open?: boolean;
		children?: Snippet;
	}

	let {
		buttonText = '',
		open = $bindable(false),
		children,
	}: Props = $props();
</script>

<section class="not-prose border">
	<button
		aria-controls="accordion__content_1"
		aria-expanded={open}
		tabindex="0"
		id="accordion__title_1"
		onclick={() => {
			open = !open;
		}}
	>
		<div class="flex items-center text-left">
			<span style="margin:0 1rem;" class={['transition', { open }]}>
				▶
			</span>
			<p style="margin:1rem 0;">{buttonText}</p>
		</div>
	</button>
	{#if open}
		<div
			transition:slide
			id="accordion__content_1"
			role="region"
			aria-hidden={!open}
			aria-labelledby="accordion__title_1"
		>
			{@render children?.()}
		</div>
	{/if}
</section>

<style>
	.open {
		transform: rotate(90deg);
		transform-origin: center;
	}
</style>
