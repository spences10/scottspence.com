<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fromAction } from 'svelte/attachments';
	import { on } from 'svelte/events';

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

	function log_animation_end() {
		console.log('=====================');
		console.log('animation ended event');
		console.log('=====================');
	}

	// custom slide animation
	const slide = (node: HTMLDivElement, open: boolean) => {
		let initialHeight = node.offsetHeight;
		node.style.height = open ? `auto` : '0px';
		node.style.overflow = 'hidden';
		let animation = node.animate(
			[{ height: '0px' }, { height: `${initialHeight}px` }],
			{
				duration: 200,
				easing: 'ease-in-out',
				fill: 'both',
				direction: open ? 'reverse' : 'normal',
			},
		);
		animation.pause();
		animation.onfinish = ({ currentTime }) => {
			if (currentTime === 0) {
				animation.reverse();
				animation.pause();
			}
			node.dispatchEvent(new CustomEvent('animation_end'));
		};
		return {
			update: () => {
				if (animation.currentTime) {
					animation.reverse();
				} else {
					animation.play();
				}
			},
		};
	};
</script>

<section class="not-prose border">
	<button
		aria-controls="accordion__content_2"
		aria-expanded={open}
		tabindex="0"
		id="accordion__title_2"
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
	<div
		{@attach fromAction(slide, () => open)}
		{@attach (node) => on(node, 'animation_end', log_animation_end)}
		id="accordion__content_2"
		role="region"
		aria-hidden={!open}
		aria-labelledby="accordion__title_2"
	>
		{@render children?.()}
	</div>
</section>

<style>
	.open {
		transform: rotate(90deg);
		transform-origin: center;
	}
</style>
