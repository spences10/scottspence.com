<script lang="ts">
	import { PageTableOfContents } from '#lib/components/index.js';
	import { name, website } from '#lib/info.js';
	import { create_seo_config } from '#lib/seo/index.js';
	import { og_image_url } from '#lib/utils/index.js';
	import { Head } from 'svead';

	let { data } = $props();
	let Copy = $derived(data.Copy);

	let end_of_copy = $state<HTMLElement | null>(null);

	const seo_config = create_seo_config({
		title: `SEO Outreach - ${name}`,
		description: `Information for SEO outreach specialists and link requests.`,
		open_graph_image: og_image_url(
			name,
			`scottspence.com`,
			`SEO Outreach`,
		),
		url: `${website}/seo-outreach`,
		slug: 'seo-outreach',
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex, follow" />
</svelte:head>

<Head {seo_config} />

<PageTableOfContents {end_of_copy} />

<div class="all-prose mb-10">
	<Copy />
</div>

<div class="mt-10 mb-5 flex w-full flex-col" bind:this={end_of_copy}>
	<div class="divider divider-secondary"></div>
</div>
