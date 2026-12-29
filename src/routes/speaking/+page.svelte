<script lang="ts">
	import { PageTableOfContents } from '#lib/components/index.js';
	import { name, website } from '#lib/info.js';
	import { create_seo_config } from '#lib/seo/index.js';
	import { og_image_url } from '#lib/utils/index.js';
	import { Head } from 'svead';

	interface Props {
		data: any;
	}

	let { data }: Props = $props();
	let Copy = $derived(data.Copy);

	let end_of_copy = $state<HTMLElement | null>(null);

	const seo_config = create_seo_config({
		title: `${name} — AI and Svelte Talks and Workshops`,
		description: `Talks, workshops, podcasts, and conference appearances by ${name} about production AI engineering, coding agents, Svelte, and SvelteKit.`,
		append_site_name: false,
		open_graph_image: og_image_url(
			name,
			`scottspence.com`,
			`Scott Speaks!`,
		),
		url: `${website}/speaking`,
		slug: 'speaking',
	});
</script>

<Head {seo_config} />

<PageTableOfContents {end_of_copy} />

<div class="all-prose">
	<Copy />
</div>

<div class="mt-10 mb-5 flex w-full flex-col" bind:this={end_of_copy}>
	<div class="divider divider-secondary"></div>
</div>
