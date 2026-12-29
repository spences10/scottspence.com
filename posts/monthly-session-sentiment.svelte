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

<h4>Monthly figures: {metrics[metric]}</h4>
<p>A dash means no qualifying follow-ups; zero means none matched.</p>
<table aria-label={`${metrics[metric]} by month`}>
	<thead>
		<tr>
			<th scope="col">Month</th>
			<th scope="col" class="text-right">Anthropic</th>
			<th scope="col" class="text-right">OpenAI</th>
		</tr>
	</thead>
	<tbody>
		{#each data as row (row.label)}
			<tr>
				<th scope="row" class="whitespace-nowrap">{row.label}</th>
				<td class="text-right tabular-nums">
					{row.anthropic ?? '—'}
				</td>
				<td class="text-right tabular-nums">{row.openai ?? '—'}</td>
			</tr>
		{/each}
	</tbody>
</table>
