<script lang="ts">
	import SeriesBars from '../src/lib/components/charts/series-bars.svelte';
	let {
		metrics,
		months,
		series,
	}: {
		metrics: string[];
		months: {
			month: string;
			anthropic: number[] | null;
			openai: number[] | null;
		}[];
		series: { key: string; label: string; color: string }[];
	} = $props();
	let metric = $state(3);
	const data = $derived(
		months.map(({ month, anthropic, openai }) => ({
			label: month,
			anthropic: anthropic?.[metric],
			openai: openai?.[metric],
		})),
	);
</script>

<figure class="not-prose my-6">
	<label class="flex flex-wrap items-center gap-2 font-semibold">
		Monthly counts
		<select
			class="select-bordered select max-w-full"
			bind:value={metric}
		>
			{#each metrics as name, index (name)}
				<option value={index}>{name}</option>
			{/each}
		</select>
	</label>
	<SeriesBars
		rows={data}
		{series}
		left={78}
		height={480}
		description={`${metrics[metric]} by month for Anthropic and OpenAI. Exact counts are in the table below.`}
	/>
	<figcaption class="text-sm">
		Counts, not rates. Coverage starts on 13 November 2025, stops on
		23 February, resumes on 11 April and ends on 4 December 2026.
		March has no data.
	</figcaption>
</figure>

<h4>Monthly figures: session counts, praise and frustration</h4>
<p>
	Each pair is <strong>Anthropic / OpenAI</strong>. A dash means no
	qualifying follow-ups; zero means there were follow-ups but none
	matched that measure. Sessions are distinct within each month.
	Praise and frustration count messages; the last column counts words.
</p>
<div class="overflow-x-auto">
	<table>
		<thead
			><tr
				><th scope="col">Month</th>{#each metrics as name (name)}<th
						scope="col">{name}</th
					>{/each}</tr
			></thead
		>
		<tbody>
			{#each months as { month, anthropic, openai } (month)}
				<tr
					><th scope="row">{month}</th
					>{#each metrics as name, index (name)}<td
							>{anthropic?.[index] ?? '—'} / {openai?.[index] ??
								'—'}</td
						>{/each}</tr
				>
			{/each}
		</tbody>
	</table>
</div>
