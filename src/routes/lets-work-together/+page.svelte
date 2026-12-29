<script lang="ts">
	import { PageTableOfContents } from '#lib/components/index.js';
	import { name, website } from '#lib/info.js';
	import { create_seo_config } from '#lib/seo/index.js';
	import { pricing_state } from '#lib/state/pricing-client.svelte.js';
	import { og_image_url } from '#lib/utils/index.js';
	import { Head } from 'svead';

	interface Props {
		data: any;
	}

	let { data }: Props = $props();
	let Copy = $derived(data.Copy);

	// Initialise client-side state with server data (one-time hydration)
	// svelte-ignore state_referenced_locally
	pricing_state.init(
		{
			exchange_rates: data.exchange_rates,
			pricing_config: data.pricing_config,
			uk_tax_config: data.uk_tax_config,
		},
		data.country,
	);

	let end_of_copy = $state<HTMLElement | null>(null);

	const seo_config = create_seo_config({
		title: `AI Engineering and Svelte Consulting — ${name}`,
		description: `Work with ${name} on production AI systems, coding-agent infrastructure, MCP tools, SvelteKit products, workshops, and technical leadership.`,
		append_site_name: false,
		open_graph_image: og_image_url(
			name,
			`scottspence.com`,
			`Let's work together!`,
		),
		url: `${website}/lets-work-together`,
		slug: 'lets-work-together',
	});
</script>

<Head {seo_config} />

<PageTableOfContents {end_of_copy} />

<div class="all-prose mb-10">
	<Copy />
</div>

<div class="mt-10 mb-5 flex w-full flex-col" bind:this={end_of_copy}>
	<div class="divider divider-secondary"></div>
</div>
