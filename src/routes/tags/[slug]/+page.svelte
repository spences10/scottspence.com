<script lang="ts">
	import { create_seo_config } from '#lib/seo/index.js';
	import { tag_path } from '#lib/utils/tag-path.js';
	import { Head } from 'svead';

	interface Props {
		data: any;
	}

	let { data }: Props = $props();

	const posts_by_tag = $derived(data.posts_by_tag);
	const tag_slug = $derived(data.slug);
	const tag = $derived(tag_slug ?? '');

	const seo_config = $derived(
		create_seo_config({
			title: `Posts relating to ${tag}`,
			description: `A collection of posts related to the tag "${tag}"`,
			slug: tag_path(tag_slug),
		}),
	);
</script>

<Head {seo_config} />

<h1 class="mb-5 text-5xl font-bold">Posts for {tag}</h1>

<ul class="mb-20">
	{#each posts_by_tag[tag] || [] as { title, slug: post_slug }}
		<li class="my-4 text-xl">
			<a
				class="mr-6 link transition hover:text-primary"
				href={`/posts/${post_slug}`}
			>
				{title}
			</a>
		</li>
	{/each}
</ul>
